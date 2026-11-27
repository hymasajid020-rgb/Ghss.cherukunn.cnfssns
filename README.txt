GHSS CHERUKUNN CONFESSIONS — SETUP GUIDE

WHAT'S INCLUDED
- index.html: website structure
- style.css: black/white JHK-inspired styling
- script.js: confession submission, public wall, admin login and moderation
- setup.sql: database table and access rules

IMPORTANT PRIVACY NOTE
This starter site does not collect Instagram IDs or secretly identify visitors.
It stores only the confession text and submission time. Do not ask students to
post names, phone numbers, private information, accusations, threats, or
bullying. Review every submission before publishing it.

STEP 1 — CREATE A SUPABASE PROJECT
1. Visit https://supabase.com/ and create a project.
2. Open Project Settings -> API (or API Keys).
3. Copy the Project URL and the anon/publishable key.
4. Open script.js and replace:
   PASTE_YOUR_SUPABASE_PROJECT_URL_HERE
   PASTE_YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY_HERE

The public anon/publishable key belongs in browser code. NEVER put a
service_role key or secret key in script.js or any public website file.

STEP 2 — CREATE THE DATABASE
1. In Supabase, open SQL Editor.
2. Paste all of setup.sql and run it.
3. Check that the confessions table exists.

STEP 3 — CREATE AN ADMIN LOGIN
1. In Supabase, open Authentication -> Users.
2. Create an admin user with an email and a strong password.
3. Open that user's details and set app_metadata to:
   {"role":"admin"}
   Use app_metadata (not user_metadata), because users must not be able to
   grant themselves admin access.
4. Sign in through the ADMIN button on your website.

For multiple admins, create separate accounts and assign the same app_metadata
role to each trusted admin. Do not share one password among students.

STEP 4 — TEST BEFORE SHARING
1. Open the site and submit a test confession.
2. Sign in as admin and approve it.
3. Confirm it appears on the public wall.
4. Test delete and sign-out.
5. Keep the admin password private.

STEP 5 — PUBLISH ON RENDER
1. Create a GitHub account at https://github.com/
2. Create a new repository and upload the four files.
3. Sign in at https://render.com/
4. Choose New -> Static Site and connect the repository.
5. Build command: leave blank.
6. Publish directory: .
7. Deploy. Render will give you a *.onrender.com URL.
8. To change the subdomain, open the Render service settings and edit the
   service name if the name is available.

LIMITATIONS / SAFETY
- This is a starter project, not a fully managed social network.
- Add rate limiting/CAPTCHA and stronger spam moderation before a large launch.
- Do not publish private, identifying, harassing, or unverified claims.
- Make sure the school and a responsible adult approve the site before sharing
  it with students. Follow school rules and applicable privacy requirements.
