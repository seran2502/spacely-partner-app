# Spacely and Spacely Partner: testing report

Date: 20 Dec 2026. Built from the latest clickable prototype design (v26). Both projects are React 19 + Vite + TypeScript.

## Result

| Check | Spacely | Spacely Partner |
|---|---|---|
| `npm run build` (type check + production build) | Passed, no errors | Passed, no errors |
| Screens included | 83 | 52 |
| Every screen opened at all 11 viewport sizes | Passed | Passed |
| Page never scrolls horizontally or vertically (all 11 sizes) | Passed | Passed |
| App stays fully inside the viewport (all 11 sizes) | Passed | Passed |
| Nothing sticks out past the screen edge, no cut-off text (all 11 sizes) | Passed | Passed |
| User-flow test: 81 checks across both apps, at all 11 sizes | 891 of 891 passed | (included) |
| Browser console errors during flows | None | None |

Viewports tested: 320×568, 360×800, 375×667, 393×852, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1440. Phones were tested with touch and mobile mode on. Browser: Chromium (Playwright 1.63).

## How it adapts

- **Phones (up to 600 px wide, portrait):** full screen, scaled to the screen width, as tall as the screen. Safe areas and dynamic viewport height are used.
- **Tablets, laptops, desktops:** the app is centred at its original proportions, up to 1.2× on large screens. On 768 px tall laptops it shrinks slightly (0.87×) so the whole design fits.
- **Short phones (320×568, 375×667):** backgrounds are cropped, welcome artwork shrinks, and the middle of success pages and sheets scrolls above their fixed buttons. The navbar and fixed action buttons stay visible.

## User flows checked (at every size)

Spacely: splash, welcome, guest browse
  ✓ opens on splash
  ✓ splash moves to Welcome
  ✓ Browse spaces opens Home as guest (Home_Guest)
  ✓ search bar opens Search
  ✓ typed search shows results
  ✓ result count shown: 1 space
  ✓ filter button opens Filters sheet
  ✓ filter button updates live: No match · see options
  ✓ applying filters returns to results
  ✓ applied filters are visible as removable chips (2)
  ✓ result card opens Space details
  ✓ guest tapping save gets the log-in prompt
  ✓ Not now returns to the space
  ✓ photo opens gallery
  ✓ gallery next image: 1 of 5 → 2 of 5
  ✓ closing gallery returns to the space
  ✓ guest enquiry asks to log in
  ✓ prompt opens Log in
  ✓ after log in the guest returns to the enquiry form (Enquiry_Form)
  ✓ enquiry sends and shows success
  ✓ View my enquiry opens Activity › Enquiries
  ✓ browser back from a main tab goes to Home, inside the app (Home_Main)
  ✓ Account tab
  ✓ after reload the logged-in demo state is kept (opens Home)
  ✓ bell opens Notifications (Notifications)
  ✓ back from Notifications
  ✓ Activity tab (Saved_Spaces)
  ✓ Visits segment (My_Visits)
  ✓ Log out asks to confirm
  ✓ logging out returns to Welcome
  ✓ no console errors 
Spacely: forgot password with code
  ✓ Forgot password opens Reset
  ✓ Send code opens code entry
  ✓ Verify is disabled with no code
  ✓ tapping disabled Verify stays
  ✓ 6 digits then Verify opens New password
  ✓ Save password shows done
  ✓ done → Log in
  ✓ back does not reopen password steps (Welcome_Screen)
  ✓ no console errors
Spacely: sign up starts empty
  ✓ Sign up
  ✓ new account opens Home
  ✓ new account Activity is empty
  ✓ no console errors
Spacely: guest privacy
  ✓ guest Account shows guest page
  ✓ no personal details for guests
  ✓ guest Activity asks to log in
Partner: log in, enquiry → confirm visit
  ✓ opens on splash
  ✓ splash → Welcome
  ✓ Log in
  ✓ log in opens Home dashboard
  ✓ Listings tab
  ✓ Activity tab opens Enquiries
  ✓ enquiry opens details
  ✓ Answer visit
  ✓ Confirm visit shows confirmation
  ✓ back to enquiries
  ✓ Visits segment
  ✓ confirmed visit opens
  ✓ Cancel asks to confirm
  ✓ Keep visit returns
  ✓ reload keeps the logged-in demo
  ✓ no console errors 
Partner: add a space
  ✓ Add space starts listing
  ✓ steps reach Review: Listing_Basic_Info → Listing_Location → Listing_Area_Availability → Listing_Pricing → Listing_Facilities → Listing_Photos → Listing_Authorisation → Listing_Review
  ✓ Submit shows success
  ✓ View my listings
  ✓ new listing appears (4 cards)
  ✓ no console errors 
Partner: sign up with code
  ✓ Sign up
  ✓ type
  ✓ business
  ✓ verification
  ✓ code → first-time Home
  ✓ first space
  ✓ no console errors
Spacely: keyboard and reduced motion
  ✓ reduced motion: splash is shorter and still reaches Welcome
  ✓ Tab reaches "Browse spaces" with a visible focus target
  ✓ focus ring visible (solid)
  ✓ Enter activates it
  ✓ reduced motion uses a cross-fade instead of sliding


## Known limits

- On 320×568 and 375×667 phones, four form screens scroll as a whole page inside the app instead of fitting: Spacely Sign up and Log in error, and Partner Sign up and Log in error (50 to 72 px extra). Everything can be reached by scrolling.
- Log in opens a sample account and typed details aren't checked. Codes aren't sent; any 6 digits work.
- The designs have no payment, booking checkout or in-app chat, so these were not added. Call, WhatsApp, maps, uploads and share show a message instead.
- Photos are samples. Demo progress is stored in the browser only.

## Not tested

- Safari, Firefox and real phones (only Chromium was available here). The code uses standard features (CSS `dvh`, safe-area insets, Web Animations), which current Safari and Firefox support.
- A real Vercel deployment and GitHub upload. `vercel.json` is set up but wasn't deployed from here.
- Screen readers. Keyboard focus, Enter to activate and visible focus rings were checked.
