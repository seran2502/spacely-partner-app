# Spacely and Spacely Partner: testing report

Date: 30 Dec 2026. The orange, cream and cocoa design, with everything a person does remembered by the app.

| Check | Result, both apps |
|---|---|
| Type check and production build | Passed |
| Every screen opened, no script errors | Passed |
| 35 journeys (394 checks): sign up, log in, reset and change password, search, filters, sorting, map, saving, enquiry, visit, new time, cancelling, rating, chats, account, adding a space in 8 steps, fixing, pausing, deleting, answering visits, outcomes, boost, papers check, reloading | Passed |
| 68 older checks of spaces, tabs and Back | Passed |
| Page never scrolls, app inside the window, no cut-off buttons or titles (9 window sizes) | Passed |
| Every button tapped once on every screen (more than 2,400 taps) | No dead buttons |
| Random taps (more than 10,000) | No errors, no dead ends |
| Spelling of every word on every screen | No mistakes |

Window sizes: 320x568, 360x800, 375x667, 393x852, 430x932, 768x1024, 1024x768, 1366x768, 1920x1080. Browser: Chromium. Not tested on a real phone, in Safari or in Firefox.

Known: white text on the orange buttons has a contrast of 2.4 to 1, as in Figma. The accessibility guideline asks for 4.5 to 1. Messages, codes, payments and file uploads are samples, and the two apps are not connected.
