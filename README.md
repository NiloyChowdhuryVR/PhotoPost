# PhotoPost – Auto Facebook Poster (Next.js + TypeScript + Tailwind)

A dark, modern web app that posts photos and captions to a Facebook Page on a schedule. Uses dummy content today; later you can plug in AI to generate captions and images.

## Features
- **Live/Pause toggle** in navbar to control posting
- **Posts every 5 minutes** when Live
- **Homepage** shows status and recent activity
- **Admin page** to set topic (stored in localStorage)
- **Secure server API route** for Facebook Graph `/{page-id}/photos`
- **Dark UI** (TailwindCSS)

## Quick Start

```bash
pnpm install  # or npm install / yarn
# create .env.local and fill values (see below)
pnpm dev      # or npm run dev / yarn dev
```

## Environment Variables
Create `.env.local` in the project root:

```
FACEBOOK_PAGE_ID=785342908004741
FACEBOOK_PAGE_ACCESS_TOKEN=YOUR_PAGE_ACCESS_TOKEN
```

- **PAGE ID** is the numeric id of your Facebook Page.
- **ACCESS TOKEN** should be a Page Access Token with permissions to post photos.

## How it works
- Client interval runs every 5 minutes while Live and calls `POST /api/post` with dummy image+caption.
- Server API route posts to `https://graph.facebook.com/{PAGE_ID}/photos` with form data: `url`, `message`, `access_token`.
- All secrets stay server-side via environment variables.

## Notes
- For production deployments (serverless), long-running background jobs aren’t persistent; this demo uses client-driven intervals when Live.
- Replace the dummy content generator in `src/app/page.tsx` with your AI pipeline later.

## Customization
- Update allowed image domains in `next.config.js` if needed.
- Tweak colors in `tailwind.config.ts`.
- UI components live in `src/components`.
