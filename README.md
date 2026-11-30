# DLS — Life & Daily Assistance

DLS is a Next.js App Router application prepared for Cloudflare Workers using the OpenNext adapter.

## Hosting target

**Cloudflare Workers** is the planned production host. GitHub remains the source-code repository and deployment trigger.

## Manual Cloudflare setup

The Cloudflare setup is performed manually by the account owner in the Cloudflare Dashboard. No ChatGPT browser setup or ChatGPT Cloudflare API connection is required.

Follow the Bengali step-by-step guide in **[cloudflare/README.md](cloudflare/README.md)**.

Deployment configuration:
- Repository: `webdeveloperexpertbd-wq/DLS`
- Production branch: `main`
- Root directory: `/`
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Wrangler config: `wrangler.jsonc`

Cloudflare should provide a `*.workers.dev` URL after the first successful deployment. A successful GitHub commit alone does not mean the site is already deployed.

## Local development

- `npm install`
- `npm run dev`
- Cloudflare preview: `npm run preview`

## Environment variables

Configure application environment variables in the Cloudflare Worker settings (Settings → Variables and Secrets). Add Supabase public URL and publishable/anon key only when the app is ready to use them. Keep service-role keys, Cloudinary API secrets, payment secrets, and other privileged credentials as server-side secrets only. Never commit secrets to GitHub.

## Important current status

The Admin routes are an initial UI scaffold, not a production CMS yet. Supabase authentication, server-side admin authorization, persistent content CRUD, upload signing, booking/payment workflows, and provider verification still need implementation. Do not expose sensitive data or allow public admin access until authentication and authorization policies are complete.

## Hosting status

The repository is configured for Cloudflare Workers, but the live deployment must still be completed and verified in the Cloudflare Dashboard. Do not disable the legacy GitHub Pages configuration or delete its URL until the Cloudflare deployment is confirmed working.
