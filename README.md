# 4Locals

## Development

1. Create a `.env` file in the project root (it is git-ignored):

   ```bash
   PLACES_API_KEY=your-key-here
   ```

   For the Facebook share image, also set your site's address
   (not needed on Vercel, which fills it in):

   ```bash
   SITE_URL=https://your-domain.com
   ```

   The key needs **Places API (New)** enabled in Google Cloud. It is only
   used on the server (`src/app/api/farms/route.ts`) and never sent to the
   browser.

2. Install and run:

   ```bash
   npm install
   npm run dev
   ```

Open http://localhost:3000. Location access only works on `localhost` or
over HTTPS.
