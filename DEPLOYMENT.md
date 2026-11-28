# Deployment Guide — Javohir Qobilov Portfolio

## 1. Local / Full-Stack Preview (Node.js + Express)
- Set environment variables (optional in preview — first-run Admin password claim modal activates automatically if `ADMIN_PASSWORD` is unset):
  - `ADMIN_EMAIL` (default `qobilov797@gmail.com`)
  - `ADMIN_PASSWORD`
  - `TELEGRAM_BOT_TOKEN`
  - `TELEGRAM_CHAT_ID`
- Run `npm install` and `npm run dev` (starts Express + Vite on port `3000`).

## 2. Supabase Database & Auth Setup
1. Create a new Supabase project.
2. Open the **SQL Editor** and execute `supabase/schema.sql`.
   - Creates `admin_users`, `portfolio_cms`, `skills`, `projects`, `experience_items`, `achievements`, `contact_submissions`, `telegram_settings`, and the `portfolio-media` Storage bucket with Row-Level Security (RLS).
3. In **Authentication -> Users**, create your Admin user (`qobilov797@gmail.com`), copy the user UUID, and insert it into `public.admin_users`:
   ```sql
   insert into public.admin_users (user_id, email, role)
   values ('<YOUR_AUTH_USER_UUID>', 'qobilov797@gmail.com', 'super_admin');
   ```

## 3. Telegram Bot Setup
1. Message `@BotFather` on Telegram and run `/newbot` to obtain your `TELEGRAM_BOT_TOKEN`.
2. Send a message to your bot, then fetch your `TELEGRAM_CHAT_ID` via `https://api.telegram.org/bot<TOKEN>/getUpdates` (or use `@userinfobot`).
3. Never place `TELEGRAM_BOT_TOKEN` in client-side `VITE_*` variables. Set it only in server-side environment variables or via the Admin Dashboard's server-protected Telegram panel.

## 4. Netlify Deployment
1. Connect your repository to Netlify (`netlify.toml` is preconfigured).
2. Add the following **Environment Variables** in **Netlify Site Settings -> Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
3. Deploy. Public contact inquiries route to `/.netlify/functions/contact`, keeping all secrets strictly server-side.
