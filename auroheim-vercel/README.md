# AuroHeim website

The AuroHeim site and booking system, set up for Vercel.

| Page | What it does |
|---|---|
| `/` | Homepage with packages, photos and how booking works |
| `/rooms` | Rooms and shared spaces |
| `/booking` | Live calendar and booking form |
| `/track` | Guests check a booking with their code |
| `/admin` | Staff confirm, reject or delete bookings |

## Put it online

1. **Add the project to Vercel.** Upload this folder to a GitHub repository, then in Vercel choose
   **Add New > Project** and import it. Leave the build settings alone; `vercel.json` sets them.
2. **Connect a database.** In the project, open **Storage**, choose **Upstash for Redis**, pick the
   Singapore region and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
3. **Set the admin login.** In **Settings > Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `ADMIN_USERNAME` | a username you choose |
   | `ADMIN_PASSWORD` | a **new** password, not the one from the old site |
   | `ADMIN_SECRET` | 32 or more random characters, for example from `openssl rand -hex 32` |

4. **Redeploy.** Open **Deployments**, then **Redeploy** the latest one so it picks up steps 2 and 3.
5. **Try it.** Make a test booking at `/booking`, confirm it at `/admin`, then delete it.

Until step 2 is done, the booking page says online booking is unavailable. It never pretends to save a booking.

Adding your own domain later? Redeploy once after connecting it, so Facebook link previews use the new address.

## Change things

- **Prices, guest limits, rooms, downpayment, Facebook link:** `lib/catalog.js`. Every page and the server read from it.
- **Wording:** `site/pages/`
- **Photos:** `site/static/img/`. Each photo has two files, 1000 and 560 pixels wide.
- **Colours and layout:** `site/static/css/site.css`

## How bookings work

- A new booking is *pending* and holds its dates until staff confirm or reject it.
- After 24 hours a pending booking is marked "Over 24 hours" in admin. It is not cancelled automatically.
- Nobody can book dates that are pending or confirmed. The check-out day stays open for the next guest.
- The server works out every price itself.

## Run it on your computer

Needs Node 24.

```
npm install
npm run dev     # http://localhost:3000
npm test
```

Bookings made locally are kept in memory and disappear when you stop the server. To try the admin page,
copy `.env.example` to `.env.local` and fill in the three `ADMIN_` values.
