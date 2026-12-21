# Spacely Partner

Warehouse space host app: an interactive, responsive web showcase of the Spacely Partner mobile app design. This is a UI/UX portfolio concept, not a production app. All names, prices, photos and messages are sample data; nothing is sent, charged or verified.

The browser opens straight into the app. On phones it fills the screen; on tablets, laptops and desktops it sits centred at its original phone proportions, and only the content inside the app scrolls.

## What you can do

- Splash animation, Welcome, Log in, Sign up with partner type, business details and a 6-digit code
- Forgot password with code
- Home dashboard with visit requests, availability check and last 7 days stats; first-time Home for new partners
- Add a space in steps: basic info, location, area, pricing, facilities, photos, permission, review, preview, submit
- My listings with Live, Under review, Paused, Draft and Changes required states; fix and resubmit
- Enquiries (New, In progress, Closed) and enquiry details; reply, not suitable
- Visits: confirm, suggest another time, decline, cancel, rate a finished visit
- Notifications, Profile and log out

52 screens are included. Demo progress (logged-in state, saved spaces, enquiries, visits, listings) is kept in the browser's local storage. Log out to start again.

## Run it

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-checks, then builds to dist/
npm run preview   # serves the production build
```

Add `?debug` to the address to expose `window.__spacely` for automated tests.

## Deploy to Vercel

1. Create a GitHub repository named `spacely-partner-app` and push this folder to it.
2. In Vercel choose Add New > Project, import the repository and keep the detected Vite settings (build `npm run build`, output `dist`).
3. Deploy. `vercel.json` sends every path to `index.html` and caches the hashed assets.

Or from this folder: `npx vercel --prod`.

## How it is built

- React 19, Vite and TypeScript. No other runtime dependencies.
- `src/App.tsx` and `src/hooks/useViewportFit.ts`: the responsive shell. The 393 px wide design is scaled to fit; on short screens the app gets shorter instead of tiny. Safe areas and dynamic viewport height are respected.
- `src/components/AppStage.tsx`: the app screen and the outgoing screen used for transitions.
- `src/hooks/useBrowserBack.ts`: the browser and Android back button go back inside the app.
- `src/kit/kit.js`: the approved Phase 1B screens (generated from the preview kit), the tap table that links them, and the engine that shows them. The drawn iPhone status bar and home bar are left out; the device's own safe areas are used instead.
- `src/kit/kit.css`, `src/kit/kit-app.css`: the Phase 1B design tokens and components, plus the app-only rules (real scrolling, no status bar or home bar).
- `public/kit/`: photos, avatars, illustrations and fonts used by the screens.
- `src/engine/types.ts`: the engine interface the app shell uses.
- `src/styles/`: brand fonts (Poppins, DM Sans), colours and component styles from the design. Photos are local WebP files in `src/assets/images`.

## Limits

- Log in and social log-in open a sample account; typed details are not checked. Codes are not sent; any 6 digits work.
- There is no payment, booking checkout or in-app chat, because the designs have none. Calls, WhatsApp, maps, uploads and sharing show a short message instead.
- Photos are samples, not real listings.
