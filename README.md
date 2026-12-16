# Tequila Vault

Public showcase site, investor portal and admin panel for the House of Brands private barrel program.

- **Public page** (`/`): photos, the offer, aging path, cost breakdown, protections, FAQ and a returns calculator. The calculator reads its numbers from the admin's program settings.
- **Investor accounts** (`/signup`, `/login`): anyone can request access; new accounts start as *pending* until an admin approves them. Admins can revoke access at any time.
- **Investor portal** (`/portal`): the investor's barrels and their current aging stage, payment history, and receipts and documents.
- **Admin panel** (`/admin`): every investor, approve/revoke, make admins, assign barrels, record wire/ACH payments, upload receipts, bills of sale and quarterly reports, and edit program settings (`/admin/settings`).

No payments are processed on the site. Money moves by wire or ACH outside the site; admins record it here.

## Stack

Next.js 16 (App Router) · Supabase (Auth, Postgres with row-level security, Storage) · hosted on Render.

## Setup

1. **Supabase**: create a project. In the SQL editor, run `supabase/migrations/0001_init.sql`. It creates the tables, security policies and a private `documents` storage bucket.
2. **Supabase Auth**: under Authentication → URL Configuration, set the Site URL to the live site and add `https://YOUR-SITE/auth/confirm` to the redirect URLs.
3. **Render**: New → Blueprint, pick this repo. It reads `render.yaml`. Fill in the three environment variables from `.env.example` (Supabase: Project Settings → API).
4. **First admin**: sign up on the live site with the owner's email, then run in the Supabase SQL editor:
   ```sql
   update public.profiles set role = 'admin', status = 'approved', status_changed_at = now()
   where email = 'owner@example.com';
   ```
   From then on, admins approve everyone else from `/admin`.

## Local development

```bash
cp .env.example .env.local   # fill in your Supabase URL and anon key
npm install
npm run dev
```

## Security model

All access rules live in the database (row-level security), not only in the app:
investors can read only their own barrels, payments and documents, and only while approved;
only approved admins can write anything or change anyone's status. Documents sit in a private
bucket under `<investor_id>/…` and are served through short-lived signed links.
