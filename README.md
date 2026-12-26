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

## 45 versions

The app can be shown in 45 different designs. They share the same screens, words and taps; colours, type, shapes, cards, navigation, home page and dashboard change.

Use the version button to switch: at the bottom right on a computer (the arrows go to the next or previous one), at the right edge on a phone. The open screen stays open. The choice is kept in the address and in the browser.

| Address | Version | Look |
|---|---|---|
| `?v=00` | Original | The design this app had before. It opens first. |
| `?v=01` | Paper | Minimal. Black on white, thin rules, no boxes. |
| `?v=02` | Swiss Red | Poster grid. Red, black, white and very large type. |
| `?v=03` | Night Shift | Dark. Warm black, one orange and large photos. |
| `?v=04` | Block | Bold. Thick outlines, hard shadows, pink, yellow and blue. |
| `?v=05` | Pebble | Soft. Round shapes in lavender, peach and mint. |
| `?v=06` | Harbour | Immersive. Full photos behind frosted glass, deep teal. |
| `?v=07` | Broadsheet | Editorial. Salmon newsprint, serif headlines, columns. |
| `?v=08` | Cobalt | Map first. One strong blue in several shades. |
| `?v=09` | Signage | Road sign. Yellow and black, spaces on a departure board. |
| `?v=10` | Waybill | Paperwork. Kraft paper, typewriter labels, tickets. |
| `?v=11` | Tonal | Android feel. Tonal sage greens, rounded search, two columns. |
| `?v=12` | Cupertino | iPhone feel. Grouped lists, large titles, system blue. |
| `?v=13` | Chettinad | Local. Floor-tile maroon, mustard and teal, arched doors. |
| `?v=14` | Quick | Fast compare. Type rail on the left, compact cards in green. |
| `?v=15` | Lilac | Minimal. Pale lilac, plum text, search as one sentence. |
| `?v=16` | Seventies | Retro. Brown, orange and mustard bands, round lettering. |
| `?v=17` | Bento | Tiles. Calm colour blocks of different sizes. |
| `?v=18` | Gallery | Premium. Aubergine and blush, tall photos, thin capitals. |
| `?v=19` | Pop | Playful. Magenta and tangerine, big rails like a food app. |
| `?v=20` | Clear | Easy to read. Larger text, very strong contrast, few choices. |
| `?v=21` | Brutalist | News page. Bare links, black rules and very large type. |
| `?v=22` | Neumorphic | Smart-home panel. Keys pressed in or raised from one grey. |
| `?v=23` | Clay | Like a lesson. Soft modelled shapes, one step at a time. |
| `?v=24` | Skeuomorphic | Truck dashboard. Real dials, metal and keys. |
| `?v=25` | Futuristic | AI assistant. Search is a conversation. |
| `?v=26` | Illustrated | Food delivery feel. Drawings and rows that slide. |
| `?v=27` | Maximalist | Busy shop window. Patterns, uneven columns, side menu. |
| `?v=28` | Retro-futuristic | Fifties TV. Starbursts and screen-shaped photos. |
| `?v=29` | Bauhaus | Portfolio. Circle, square and triangle, full-page menu. |
| `?v=30` | Memphis | Social feed. Squiggles, dots and confetti. |
| `?v=31` | Organic | Fitness feel. Leaf shapes, rings, one calm column. |
| `?v=32` | Gradient | Travel. A dawn sky, areas as places to go. |
| `?v=33` | 3D | Logistics. A container yard and blocks you press. |
| `?v=34` | Liquid Glass | Marketplace. Clear glass over full photos. |
| `?v=35` | Spatial | Real estate. Dark windows floating over a map table. |
| `?v=36` | Motion | Booking. Full-screen spaces, moving type, swipe to change. |
| `?v=37` | Modular | Online tool. Equal blocks on one grid, tabs on top. |
| `?v=38` | Corporate | Business software. Two columns, tables and a path. |
| `?v=39` | Gamified | Game. A path with stops to complete. |
| `?v=40` | Cyberpunk | Trading screen at night. Side menu, neon rents. |
| `?v=41` | Data-driven | Analytics. Charts first, then a table to compare. |
| `?v=42` | Human-centred | Health-care calm. People first, plain words, big targets. |
| `?v=43` | Light | To-do app. Bright white, thin lines, lists. |
| `?v=44` | Card Stack | Banking. Spaces as cards in a wallet. |
| `?v=45` | Flat | Messaging. Solid colour, list beside the talk. |

Add `switcher=0` to the address to hide the button, for example `?v=07&switcher=0`. `?v=07&screen=P-019` opens one screen.

[docs/VERSIONS.md](docs/VERSIONS.md) shows which version uses each design style, layout, navigation type and category.

### Where it lives

- `src/versions/NN-name/`: one folder per version. `theme.css` holds the colours, corner sizes, fonts and own rules; `index.js` holds the home page and says which kind of card, navigation, details page and dashboard it uses.
- `src/versions/index.js`: the list in the switcher. A version is only downloaded when it is chosen.
- `src/skin/`: what all versions share. `data/screens.json` has the screens without a style, `render.js` dresses them, `engine.js` runs them (taps, typing, going back), `parts.js` has the cards and dashboards, `navs.js` has the navigation patterns.
- `src/flow/`: what the Original design and all versions share. `flow.js` has the way back, the Home button, the bar that stays while a page scrolls and the photo carousel; `spaces.js` has the photos of each space and keeps the chosen space through log in, enquiry and visit.
- `src/hooks/useVersion.ts`, `src/components/VersionSwitcher.tsx`: the choice and the button.
- `public/versions/`: fonts and photos.

`src/flow`, `src/skin`, `src/versions` and `public/versions` are the same in both apps, except for `src/skin/data/screens.json`. Change both when you change one.

To add a version, copy a folder in `src/versions`, change its id and colours, and add a line to `src/versions/index.js` and `src/versions/all.js`. To open the app in another version first, change `ORIGINAL` in the last lines of `initial()` in `src/hooks/useVersion.ts` to its id.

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
