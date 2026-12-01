# DLA Routing and Live GPS setup

The website now has a Live Tracking control and calls a server-side Supabase Edge Function named `dla-route-metrics` for road distance and estimated driving time.

## Routing provider

The integration uses **OpenRouteService (ORS)** with the `driving-car` profile. It returns road-network distance and a standard estimated driving duration. It does **not** currently include live traffic-aware ETA.

1. Create an API key in your OpenRouteService account.
2. Link the Supabase CLI to the same Supabase project used by DLA.
3. Add the API key as a server-side Edge Function secret (never put it in website JavaScript):

   ```sh
   supabase secrets set ORS_API_KEY=your_openrouteservice_key
   ```

4. Deploy the Edge Function:

   ```sh
   supabase functions deploy dla-route-metrics
   ```

Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge Functions. Do not copy the service-role key into the frontend or commit it to GitHub.

## Live GPS behavior

- A visitor must deliberately click **Live Tracking** and grant the browser's location permission.
- The browser's `watchPosition` API then updates the viewer's own location while the DLA page remains open and the browser/device continues providing location updates.
- The dashboard refreshes its nearby results periodically; route estimates are recalculated periodically and cached briefly to reduce routing API requests.
- Clicking the control again stops the GPS watch. Denying permission or losing the GPS signal also stops tracking.
- This tracks the searching user's device location only. It does not track a service provider or another person.
- Browser geolocation requires HTTPS (the GitHub Pages site is HTTPS).

## Privacy and limitations

The provider's exact stored GPS coordinates are read only by the server-side Edge Function. The browser receives only road distance and estimated duration, never the provider's coordinates.

Straight-line distance remains a separate value calculated by the existing database discovery function. Road distance and duration are provided by ORS. ORS standard driving duration is an estimate, not a promise of arrival time and not live-traffic ETA.

The website code can be committed before the Edge Function is deployed and the ORS secret is configured. Until both setup steps are complete, route cards will show that road distance and ETA are unavailable; straight-line distance continues to work.
