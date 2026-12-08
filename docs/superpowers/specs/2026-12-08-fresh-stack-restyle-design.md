# QueLess "Fresh stack" restyle and new landing page

Date: 2026-12-08. Status: approved by the project owner in conversation.

## Intent

The owner wants QueLess (a React + Vite queue-management app for a BE CSE DBMS project) to look completely new, with a new landing page featuring a moving 3D object. They chose the "Fresh stack" direction from four mockups: friendly, calm, rounded, roomy, keeping the current teal and coral identity.

## Goals

- New landing page with a Three.js hero: a floating stack of token cards that sways and reacts to the mouse.
- One consistent visual system across: landing page, customer and staff login/signup/forgot-password pages, customer dashboard (and its sibling customer pages), staff dashboard (and its sibling staff pages), business search/details, public display, About, 404.
- Light and dark themes both work; the existing theme toggle keeps working.
- The app still builds with `npm run build` and still deploys through the existing GitHub Pages workflow.

## Non-goals

- No changes to API calls, auth logic, routing, queue logic, server code, or the database.
- No new pages or features beyond the landing page content.
- No switch to Tailwind, CSS modules, or a component library.

## Anti-goals

- A restyle that only changes colors and leaves layouts feeling the same.
- Heavy 3D that slows the landing page, or breaks on phones or devices without WebGL.
- Any regression in existing behavior (forms, dashboards, queue actions, charts).

## Constraints

- Frontend is in `client/` (React 19, Vite 7, react-router, lucide-react, recharts, zustand). All styling lives in one file, `client/src/styles.css` (about 3,500 lines), with light and dark theme variables on `:root`.
- Palette stays rooted in the current brand: teal `#0f8f83`, coral `#ff6b4a`, lime accent.
- Work happens on branch `ui-restyle`. Nothing is merged to `main` without the owner's review.
- Respect `prefers-reduced-motion`.

## Approaches considered

1. Rewrite `styles.css` around new design tokens (colors, radii, spacing, type scale, shadows) and keep existing class names; touch component markup only where the new look needs it. Picked: every page inherits the new look at low risk, and screens do not need to be rewritten one by one.
2. Move to Tailwind. Same visual result, but every page must be rewritten and re-verified. Rejected.
3. Adopt a component library. Fights the custom look and adds a large dependency. Rejected.

For the 3D hero: CSS 3D transforms (no dependency, limited lighting and interaction) versus Three.js via `@react-three/fiber` (about 150 KB more JavaScript, real lighting and mouse response). Picked Three.js, loaded lazily on the landing page only, with a static fallback.

## Decisions

- Tokens first: define new color, radius, spacing, type, and shadow variables for both themes, then restyle shared components (buttons, cards, inputs, tabs, modals, nav, toasts, badges, tables, skeletons), then pages.
- Landing page sections: hero with 3D stack, live-queue demo strip, how it works, features for customers and businesses, FAQs, footer. Existing copy is kept and tidied.
- 3D hero: three stacked rounded token cards in teal tones showing "Your token", "Now serving", and wait estimate; gentle float and sway, slight response to the pointer; lazy loaded; static image fallback when WebGL is unavailable or reduced motion is set.
- Auth pages, customer pages, and staff pages share the same card, form, and navigation styling as the landing page.

## Left to the builder

- Exact type scale, spacing values, and shadow strengths.
- Component-level layout details (sidebar/topbar treatment, table density, chart colors).
- Fallback image for the 3D hero.
- Whether any small shared components should be added to avoid duplicated markup.

## Verification

- `npm run build` in `client/` passes.
- Screenshots of landing, login, customer dashboard, and staff dashboard in light and dark mode, on desktop and phone widths.
