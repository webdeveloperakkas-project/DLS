// DLA road routing proxy — keep the OpenRouteService API key server-side.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Sign in to request road directions." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const orsApiKey = Deno.env.get("ORS_API_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return json({ error: "Routing service is not configured on the server." }, 503);
    }
    if (!orsApiKey) return json({ error: "Road routing provider API key is not configured." }, 503);

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Your session is not valid. Please sign in again." }, 401);

    const body = await req.json();
    const serviceId = String(body?.service_id || "");
    const originLat = Number(body?.origin_lat);
    const originLng = Number(body?.origin_lng);
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(serviceId) || !Number.isFinite(originLat) || !Number.isFinite(originLng) ||
        originLat < -90 || originLat > 90 || originLng < -180 || originLng > 180) {
      return json({ error: "A valid service ID and GPS origin are required." }, 400);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: service, error: serviceError } = await adminClient
      .from("dla_services").select("id,status").eq("id", serviceId).eq("status", "active").maybeSingle();
    if (serviceError || !service) return json({ error: "This service is not currently available." }, 404);

    const { data: privateGeo, error: geoError } = await adminClient
      .from("dla_service_geo_private").select("latitude,longitude").eq("service_id", serviceId).maybeSingle();
    if (geoError || !privateGeo) return json({ error: "Road directions are unavailable for this service location." }, 404);

    // Coordinates are used only on the server and are never included in the response.
    const routeResponse = await fetch("https://api.heigit.org/openrouteservice/v2/directions/driving-car/json", {
      method: "POST",
      headers: { Authorization: orsApiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        coordinates: [
          [originLng, originLat],
          [Number(privateGeo.longitude), Number(privateGeo.latitude)],
        ],
        instructions: false,
        units: "km",
      }),
    });
    if (!routeResponse.ok) {
      const upstreamStatus = routeResponse.status;
      console.error("OpenRouteService request failed:", upstreamStatus);
      return json({ error: upstreamStatus === 429 ? "Routing provider rate limit reached." : "The routing provider could not calculate this route." }, 502);
    }
    const routeData = await routeResponse.json();
    const summary = routeData?.routes?.[0]?.summary;
    const distanceKm = Number(summary?.distance);
    const durationMinutes = Number(summary?.duration) / 60;
    if (!Number.isFinite(distanceKm) || !Number.isFinite(durationMinutes)) {
      return json({ error: "The routing provider returned no usable route." }, 502);
    }

    return json({
      distance_km: Math.round(distanceKm * 10) / 10,
      duration_minutes: Math.round(durationMinutes),
      provider: "openrouteservice",
      profile: "driving-car",
      traffic_aware: false,
    });
  } catch (error) {
    console.error("DLA route metrics error:", error);
    return json({ error: "Unable to calculate this road route right now." }, 500);
  }
});
