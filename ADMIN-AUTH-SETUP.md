# Ish Kevin admin authentication

## Routes
- `/admin/login/` — email/password sign-in
- `/admin/forgot-password/` — send a password recovery email
- `/admin/update-password/` — set a new password from the recovery link
- `/admin/` — protected admin landing page

## Environment variables
Create a local `.env.local` from `.env.example` and fill in the Supabase project's URL and publishable key. These are public client values. Never put a Supabase service-role key in a `NEXT_PUBLIC_` variable or browser code.

## Supabase Auth URL configuration
In the Supabase project, open Authentication → URL Configuration:
- Site URL: `https://13440075.ish-kevin.pages.dev`
- Redirect URLs:
  - `http://localhost:3000/**`
  - `https://13440075.ish-kevin.pages.dev/**`

If the site is later moved to a custom domain, add that domain and its local preview URLs here too.

## Administrator authorization
The `claim-admin` Edge Function is deployed with JWT verification enabled. It only grants `app_metadata.role = admin` to the allowlisted email address `nkurunzizadan250@gmail.com`, after validating the signed-in user with Supabase Auth. The function uses the server-side `SUPABASE_SERVICE_ROLE_KEY` environment secret; that key is never sent to the browser.

The login page invokes this function after a successful password sign-in. The admin page checks the trusted `app_metadata.role` claim. Do not use editable `user_metadata` for authorization.

## Local setup
After pulling the changes:
1. Run `npm.cmd install` to update dependencies and `package-lock.json`.
2. Create `.env.local` with the two public values.
3. Run `npm.cmd run dev`.
4. Open `http://localhost:3000/admin/login/`.

## Password setup
For the existing confirmed Auth user, use Forgot password to create the first password. Check the inbox and spam folder. The reset email must return to the allowed update-password URL above.
