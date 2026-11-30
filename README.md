# DLS — Life & Daily Assistance

Next.js starter for the DLS public website and CMS foundation.

## Run locally
1. Install Node.js 20.9+.
2. Copy .env.example to .env.local and add Supabase values when ready.
3. Run npm install, then npm run dev.
4. Open http://localhost:3000. CMS: http://localhost:3000/admin.

## Stack
Next.js App Router, React, TypeScript, Tailwind CSS, Supabase foundation, Cloudinary environment placeholders.

## Location
The server route /api/location estimates city/region/country from IP geolocation. IP-derived location is approximate, not a street address. Users can override it manually; raw IP is not shown in the UI.

## Production work still required
Secure Supabase Auth and admin role policies, persistent CMS CRUD, signed Cloudinary uploads, real booking/payment workflows, provider verification, notifications, audit logs and security review. Never expose service-role or Cloudinary secrets to the browser. Do not claim provider verification until checks are actually completed.
