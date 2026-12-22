Mr Informative website

1. Create a Supabase project. In SQL Editor, run each file once:
   setup.sql, videos.sql, stories.sql, books.sql, apps-jobs.sql
2. In index.html, fill SUPABASE_URL and SUPABASE_KEY (publishable key only, never the secret key).
3. In index.html, fill INSTAGRAM, FACEBOOK, X_LINK, SNAPCHAT and EMAIL.
4. Upload images, thumbnails and free PDFs in Supabase Storage, and add rows in Table Editor.
5. Host index.html on Netlify, GitHub Pages or Vercel.

Accounts (sign up / log in / log out)
- Uses the same SUPABASE_URL and SUPABASE_KEY in script.js. No extra SQL needed.
- Supabase > Authentication > URL Configuration: set Site URL to your live website address
  (e.g. https://yoursite.netlify.app) and add it under Redirect URLs, so email confirmation links come back to your site.
- To let people log in right after signing up (no confirmation email), turn off
  Authentication > Sign In / Providers > Email > "Confirm email".
