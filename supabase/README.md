# Supabase backend

This project uses Supabase Edge Functions for trusted operations. The
`create-match` function validates the signed-in user and both reports, then
creates a match with status `menunggu`.

## Requirements

The SQL schema must already be installed in Supabase, including the
`reports` and `matches` tables and their columns. Reports must use
`jenis = 'hilang'` or `jenis = 'temuan'` and active reports must have
status = 'aktif'.

After running the initial schema query, run these migrations in order in the
Supabase SQL Editor:

1. `migrations/202612130001_match_participant_approved_only.sql`
2. `migrations/202612130002_find_similar_reports.sql`
3. `migrations/202612130003_private_chat.sql`
4. `migrations/202612130004_table_grants.sql`
5. `migrations/202612130005_admin_reports.sql`

They restrict match/message access, provide safe similarity results, add
private match requests and chat RPCs, grant required table permissions, and
add RLS-protected report administration.

## Create the admin account

Create the user in Supabase Authentication → Users using a new, private
password. Then assign the server-managed admin claim in the SQL Editor:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object('role', 'admin')
where lower(email) = lower('Supreme@gmail.com')
returning id, email;
```

Sign out and sign back in so the new role is included in the session token.
Never put an admin password or service-role key in frontend code.

## Deploy

Install and authenticate the Supabase CLI, link this directory to your
Supabase project, then deploy:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-match
```

The function uses Supabase's Edge Function environment variables:
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
Do not put the service-role key in frontend environment variables or commit it
into this repository.

## Invoke from the frontend

Call the function with the signed-in user's Supabase session. The Supabase JS
client attaches the session token:

```js
const { data, error } = await supabase.functions.invoke("create-match", {
  body: {
    lost_report_id: lostReportId,
    found_report_id: foundReportId,
  },
});
```

A successful request returns a match with status `menunggu`. The other report
owner can approve or reject it in the app. Only after approval can both parties
read and send private messages. Deploy the `create-match` Edge Function after
applying all five migrations.
