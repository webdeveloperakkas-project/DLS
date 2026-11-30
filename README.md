# DLS — Life & Daily Assistance

DLS is a Next.js App Router application prepared for Cloudflare Workers using the OpenNext adapter.

## Deploy to Cloudflare Workers

Connect this GitHub repository to Cloudflare Workers Builds:
- Repository: `webdeveloperexpertbd-wq/DLS`
- Production branch: `main`
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Root directory: `/`

Cloudflare will provide a `*.workers.dev` URL. Enable the workers.dev subdomain for the Worker. Subsequent commits to `main` can trigger automatic deployments.

## Local development

- `npm install`
- `npm run dev`
- Cloudflare preview: `npm run preview`

## Environment variables

Configure application environment variables in the Cloudflare Worker settings (Settings → Variables and Secrets). Add Supabase public URL and publishable/anon key only when the app is ready to use them. Keep service-role keys, Cloudinary API secrets, payment secrets, and other privileged credentials as server-side secrets only. Never commit secrets to GitHub.

## Important current status

The Admin routes are an initial UI scaffold, not a production CMS yet. Supabase authentication, server-side admin authorization, persistent content CRUD, upload signing, booking/payment workflows, and provider verification still need implementation. Do not expose sensitive data or allow public admin access until authentication and authorization policies are complete.

## Hosting note

This is a dynamic Next.js application deployed on Cloudflare Workers, not a GitHub Pages static export. The GitHub repository remains the source of truth; Cloudflare hosts the live application.
