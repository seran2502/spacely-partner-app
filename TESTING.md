# Spacely and Spacely Partner: testing report

Date: 29 Dec 2026. The orange, cream and cocoa design, the only one in both apps.

| Check | Spacely | Spacely Partner |
|---|---|---|
| Type check and production build | Passed | Passed |
| Screens drawn and compared with Figma by picture | 118 | 106 |
| Page never scrolls, app inside the window, no cut-off buttons or titles (9 window sizes) | Passed | Passed |
| Everything that can be tapped, tapped once on every screen | Passed | Passed |
| 35 seconds of random taps in 8 windows (8,515 taps in both apps) | No errors, no dead ends | No errors, no dead ends |

Also walked through: guest log in from a space and back, each kind of space, enquiry and visit for the new spaces, tabs, Back in the app and in the browser, an old `?v=` address, and the sample review console (`admin.html`).

Window sizes: 320×568, 360×800, 375×667, 393×852, 430×932, 768×1024, 1024×768, 1366×768, 1920×1080. Browser: Chromium. Not tested on a real phone, in Safari or in Firefox.

Known: white text on the orange buttons has a contrast of 2.4 to 1, as in Figma. The accessibility guideline asks for 4.5 to 1.
