# Smart Bookmark App

A simple bookmark manager built with Next.js App Router and Supabase.

## Submission Details

- Live Vercel URL: `ADD_YOUR_VERCEL_URL_HERE`
- GitHub Repo (Public): `ADD_YOUR_GITHUB_REPO_URL_HERE`

## Assignment Requirements Coverage

1. Google OAuth only login/signup  
   Implemented with Supabase Auth + Google provider. No email/password flow is used.

2. Add bookmarks (URL + title)  
   Logged-in users can add bookmarks from the main form.

3. Private bookmarks per user  
   Bookmarks are stored with `user_id`, and access is restricted with Row Level Security (RLS).

4. Realtime updates across tabs  
   Supabase Realtime subscription listens for changes on `bookmarks` and updates UI without refresh.

5. Delete own bookmarks  
   Users can delete bookmarks from their list, controlled by RLS to only allow deleting their own records.

6. Deployed on Vercel  
   Ready for Vercel deployment (instructions below). Add the deployed URL above before submission.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Supabase
  - Auth (Google OAuth)
  - Postgres Database
  - Realtime subscriptions
- Tailwind CSS v4

## UI Changes Implemented

- Purple and white themed background.
- Top header with:
  - `Bookmark` title on the left.
  - `Login` or `Logout` button on the right.
- Centered login card for unauthenticated users.
- Monospace/code-editor style typography for `Bookmark` branding and bookmark headings.

## Project Structure

- `app/page.tsx`: Main app UI (auth states, bookmark CRUD, realtime list updates)
- `app/layout.tsx`: Root layout, global providers, font setup
- `app/globals.css`: Tailwind import + theme classes
- `app/auth/callback/route.ts`: OAuth callback handler
- `context/AuthContext.tsx`: Auth state, Google login/logout actions
- `lib/supabase.ts`: Supabase client creation (browser singleton)

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Supabase Setup

### 1. Enable Google OAuth

- In Supabase dashboard: `Authentication -> Providers -> Google`.
- Enable Google provider.
- Add Google OAuth credentials from Google Cloud Console.
- Configure redirect URL:
  - Local: `http://localhost:3000/auth/callback`
  - Production: `https://YOUR_VERCEL_DOMAIN/auth/callback`

### 2. Create `bookmarks` table

Run SQL in Supabase SQL editor:

```sql
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  url text not null,
  created_at timestamptz not null default now()
);

alter table public.bookmarks enable row level security;
```

### 3. Add RLS policies (privacy + ownership)

```sql
create policy "Users can view own bookmarks"
on public.bookmarks
for select
using (auth.uid() = user_id);

create policy "Users can insert own bookmarks"
on public.bookmarks
for insert
with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
on public.bookmarks
for delete
using (auth.uid() = user_id);
```

### 4. Enable Realtime for `bookmarks`

- In Supabase dashboard, enable Realtime for the `bookmarks` table.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deployment (Vercel)

1. Push repository to GitHub (public).
2. Import project into Vercel.
3. Set environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.
5. Add production callback URL in Supabase and Google OAuth settings:
   - `https://YOUR_VERCEL_DOMAIN/auth/callback`

## Testing Checklist

- Login works with Google account.
- Bookmark add works with valid URL + title.
- User A cannot view User B bookmarks.
- Open two tabs as same user and add bookmark in one tab.
- New bookmark appears in second tab without refresh.
- Delete works and realtime removal is reflected across tabs.

## Problems Faced and How They Were Solved

1. Runtime `AbortError` from Supabase auth locks  
   Problem: Runtime showed `signal is aborted without reason` from Supabase auth internals.  
   Cause: Multiple client instances were competing for auth lock handling in the browser.  
   Solution:
   - Implemented browser singleton Supabase client in `lib/supabase.ts`.
   - Memoized `createClient()` usage in `AuthContext` and main page.
   - Stabilized session load flow to avoid unnecessary lock contention.

2. Auth loading flicker and inconsistent initial state  
   Problem: UI could render unauthenticated state before session resolved.  
   Solution:
   - Set `loading` default to `true`.
   - Resolve session first, then update user/loading state.

3. UI requirement changes (purple/white theme + layout)  
   Problem: Needed assignment-specific visual structure and typography.  
   Solution:
   - Added global theme styles in `app/globals.css`.
   - Introduced top header layout with left brand + right auth action.
   - Added centered login panel and monospace editor-style branding.

## Notes

- The app currently focuses on core assignment requirements.
- Replace submission placeholders (`Vercel URL` and `GitHub URL`) before final submission.
