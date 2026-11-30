# DLA — Daily Life Assistant

DLA (Daily Life Assistant) is a Next.js App Router application for discovering personal, practical and family assistance. The GitHub repository remains the source of truth; the project is prepared for Cloudflare Workers through the OpenNext adapter.

## Project direction

- Brand: **DLA — Daily Life Assistant**
- Framework: Next.js App Router, React, TypeScript and Tailwind CSS
- Planned data and authentication: Supabase with Row Level Security
- Planned media uploads: signed Cloudinary uploads
- Production hosting: Cloudflare Workers
- Source control: GitHub

## Development workflow

All ongoing work should happen on a development branch and be reviewed through a pull request. Keep `main` unchanged until the website has been reviewed and the release is approved.

Cloudflare Builds are currently disabled in the dashboard to avoid automatic deployments during development. GitHub remains connected. This means a GitHub commit updates source code only; it does not create a live website preview or deploy the Worker.

A GitHub Actions workflow may run code checks and a production build without deploying to Cloudflare. A successful build is a code validation result, not a live preview.

## Cloudflare production configuration

The planned Cloudflare configuration is:

- Repository: `webdeveloperexpertbd-wq/DLS`
- Production branch: `main`
- Root directory: `/`
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Wrangler configuration: `wrangler.jsonc`

Do not merge the development pull request or re-enable Cloudflare Builds for production until the release has been reviewed and approved.

## Application readiness

The current work includes the public-facing DLA page structure and design system. Several product capabilities still require implementation before launch:

- Supabase authentication, email verification and account recovery
- Server-side authorization and protected admin routes
- Persistent CMS content and media management
- Provider profiles, verification workflows and availability
- Booking lifecycle, family permissions and notifications
- Payments, refunds and service-area rules
- Privacy, terms, support and operational policies

Login, registration and CMS interfaces must remain clearly marked as unavailable until their secure backend workflows are connected. Never commit API tokens, service-role keys, passwords or other secrets to this repository.

## Local commands

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run build`

Cloudflare preview and deployment commands are documented in [cloudflare/README.md](cloudflare/README.md). The account owner performs final Cloudflare dashboard configuration manually.
