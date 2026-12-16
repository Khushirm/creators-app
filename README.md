# Creators.app — login & booking flows

A pixel-faithful implementation of the **login** and **booking** flows from the assignment's Figma file. It's a
front-end prototype: every screen, state and edge case in the design works, backed by an in-browser mock API.

**Live demo:** https://creators-app-theta.vercel.app

## Try it

| Flow                       | How                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign up (new creator)      | Enter any new email → create a password → profile → website → bookings                                                                      |
| Sign in (existing account) | `aanya@example.com` / `Creator@2026`                                                                                                        |
| Sign in with phone         | Any valid Indian mobile (e.g. `98765 43210`). The one-time code is shown in a toast: `482916`                                               |
| Username taken             | Try `aanya`, `maya`, `creators`, `admin` or `support`                                                                                       |
| Booking states             | Use the **Demo clock** pill (bottom-left on Bookings) to jump between _call in 2h 15m_, _lobby open_ (3:52 PM) and _call is live_ (4:02 PM) |
| Start over                 | Account menu → **Reset demo data**                                                                                                          |

The app runs on a clock anchored to the design's "today" (**Mon, Oct 5 2026, 1:45 PM IST**) so countdowns, "Respond in
22h" badges and join windows match the frames. The clock keeps ticking in real time.

## What's covered

**Login & onboarding**

- Sign in / sign up with email or phone, password, create password (live strength rules), reset password + check
  inbox, OTP verification (paste, arrow keys, backspace, SMS autofill, resend timer)
- Google / Apple buttons (simulated)
- Profile: photo upload with drag-and-drop, crop & zoom dialog, upload-failed state, type/size errors, live username
  availability with suggestions
- "Here's your website": live preview of the creator site with theme colour and font pickers
- Route guards: signed-in users skip auth, unfinished onboarding resumes where it left off

**Bookings**

- First-run intro → availability setup → bookings dashboard
- Requests: details side sheet, accept, decline with reason / message / booking link, **Undo** toasts, slot-conflict
  notes, "respond in" deadlines
- Upcoming calls: next-call card (countdown → lobby open → live), call lobby with mic/camera toggles, cancel with undo,
  add to calendar (.ics), past calls
- Call notifications on other pages 10 minutes before and when a call starts, with snooze
- **Availability**: weekly hours with inline add/edit/remove, overlap validation and "in use" times, copy hours to other
  days, unavailable days with a range calendar and booked-call conflict warnings, booking rules, time zone, save states,
  and an unsaved-changes guard on navigation
- Public creator page at `/site/{username}` (the booking link's **Open** button)

Placeholder sections (Messages, Analytics, …) are routed and navigable but out of scope.

## Engineering notes

- **Next.js 16** App Router with Cache Components and Partial Prefetching — every route prerenders a static shell;
  `npm run build` reports no blocking routes
- **TypeScript** throughout, **Tailwind CSS v4** with design tokens from the Figma file (`src/app/globals.css`)
- **Radix UI** primitives for dialogs, menus, selects, popovers and checkboxes — focus management, keyboard support and
  ARIA come from well-tested components; custom widgets (OTP input, range calendar, time pickers) follow the same
  patterns
- **Zustand** stores persisted to `localStorage`, rehydrated after mount to avoid hydration mismatches
- Mock API (`src/lib/mock`) with realistic latency and typed errors, so the UI handles loading and failure paths the
  way it would against a real backend
- Responsive down to mobile: the sidebar becomes a drawer and layouts reflow

```
src/
  app/            routes (auth, onboarding, (dashboard), site)
  components/ui/  design-system primitives (button, dialog, toast, …)
  features/       auth · onboarding · website · dashboard · bookings · availability
  lib/            validation, mock API, utilities
  stores/         auth, bookings, demo clock
```

## Scripts

Requires Node.js 20.9+.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run lint         # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck    # route types + tsc
npm test             # Vitest + Testing Library
npm run format       # Prettier (with Tailwind class sorting)
```
