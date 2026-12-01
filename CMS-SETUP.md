# DLA CMS setup
1. Create a Supabase project.
2. In Authentication > Users, create the first administrator account (email + password).
3. Open SQL Editor and run all of `supabase/schema.sql`.
4. Copy the Auth user's UUID and run the final commented INSERT in the SQL file to grant administrator access.
5. In Project Settings > API, copy the Project URL and publishable key (or legacy anon key) into `config/supabase.js`. Never use the service_role / secret key in browser code.
6. Open `/admin/` on the deployed DLA site and sign in.
7. The public category, language and media records are readable by visitors; writes are restricted to rows in `dla_admins` through RLS.

## Current CMS modules
- Header category CRUD and active/hidden state
- Language CRUD and active/default state
- Image upload to the public `dla-media` Storage bucket for the four hero slots
- Homepage text fields saved as published content

## Important integration note
The CMS database and secure admin UI are added, but the existing homepage header and hero renderer still need their public-side data binding pass before all CMS changes appear on the public site. Language records currently manage the selector options; complete translation dictionaries for every page section are a separate content task.


## Personal profile verification setup
Run `supabase/profile-verification.sql` in the Supabase SQL Editor after the main schema. This creates a private `dla-private-verification` Storage bucket and owner-only row-level security for ID and address verification submissions. Do not make this bucket public and never place identity documents in the public `dla-media` bucket. Browser camera capture requires HTTPS and explicit user permission. Verification review/approval is an admin workflow and is not automatic.
