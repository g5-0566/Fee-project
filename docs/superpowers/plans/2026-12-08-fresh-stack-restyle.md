# Fresh stack restyle and new landing page: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole QueLess client in the "Fresh stack" direction and replace the landing page with a new one that has a moving Three.js 3D hero.

**Architecture:** New design tokens at the top of `client/src/styles.css` drive the restyle; existing class names are kept so pages inherit the look, and markup changes only where the new look needs it. Landing page styles live in a new `client/src/landing.css`. The 3D hero is a lazily loaded `@react-three/fiber` scene that is replaced by a static SVG when WebGL is missing or reduced motion is set.

**Tech Stack:** React 19, Vite 7, react-router-dom 7, lucide-react, recharts, zustand, three, @react-three/fiber, Node 22 (`node --test` for the one unit test).

**Spec:** `docs/superpowers/specs/2026-12-08-fresh-stack-restyle-design.md`

## Global Constraints

- Work only on branch `ui-restyle`; never merge to or push `main`.
- No changes to `server/`, `database/`, `client/src/services/`, `client/src/context/`, `client/src/store/`, route paths in `App.jsx`, or any API call or auth logic.
- Brand palette stays rooted in teal `#0f8f83`, coral `#ff6b4a`, lime accent; light and dark themes (`:root` and `:root[data-theme='dark']`) must both work and the existing `ThemeToggle` keeps working.
- Existing class names in `styles.css` are kept; restyle by changing their rules, not by renaming.
- Respect `prefers-reduced-motion` for every new animation.
- Three.js and `@react-three/fiber` load only through `React.lazy` from the landing page; no other page imports them.
- Do not use `@react-three/drei` (its text helper fetches fonts from a CDN at runtime); card labels are drawn onto canvas textures.
- `npm run build` in `client/` must pass after every task. The build runs under `GITHUB_PAGES=true` with base `/Fee-project/` in the deploy workflow.
- Commit messages end with the two trailer lines `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_017Lufi2fQbeeK4XM76duURU`.

## Review Focus

1. No WebGL (or context creation throws): the hero shows the static SVG, nothing crashes, the rest of the page is intact.
2. `prefers-reduced-motion: reduce`: no 3D canvas, no CSS float or sway animations anywhere on the landing page.
3. Theme toggled while on the landing page: hero card colors and all text stay readable in both themes without a reload.
4. 360px-wide phone: landing, login, customer dashboard, and staff dashboard have no horizontal page scroll; sidebar becomes usable; the hero stack scales down.
5. GitHub Pages base path (`/Fee-project/`): the fallback SVG and every new asset resolve; navigating away from the landing page and back leaves no stale canvas or leaked GPU context.

---

### Task 1: Design tokens and base elements

**Files:**
- Modify: `client/src/styles.css` (top `:root` and dark `:root[data-theme='dark']` blocks; base `body`, headings, `.button`, `.card`/panel, input, and field rules)

**Interfaces:**
- Produces (CSS custom properties, defined in both themes where color-dependent): `--r-sm: 10px`, `--r-md: 16px`, `--r-lg: 24px`, `--r-pill: 999px`; `--sp-1..--sp-6` = 4, 8, 12, 16, 24, 40px; `--shadow-sm`, `--shadow`, `--shadow-lg`; `--fs-sm`, `--fs-base`, `--fs-lg`, `--fs-xl`, `--fs-hero`; `--brand-soft` (pale teal wash for chips and highlights); plus the existing `--bg --surface --surface-2 --text --muted --line --brand --brand-2 --accent --danger` retuned to the Fresh stack palette (pale mint page background, white cards, teal primary, coral secondary).

- [ ] **Step 1: Build baseline.** Run `cd client && npm ci && npm run build`. Expected: build succeeds (record the JS bundle size for Task 8).
- [ ] **Step 2: Set up the screenshot harness outside the repo.** In the session scratchpad create `shots.mjs` that uses Playwright to start `npm run preview`, then screenshots a list of routes at 1280x800 and 360x740 in light and dark (set `localStorage` theme key used by `ThemeContext.jsx`, which the implementer must read first). For the customer and staff dashboards, read `AuthContext.jsx` and `services/mockData.js` to find how demo login works and reuse it. If Playwright or a browser cannot be installed in the workspace, say so in the final report and verify with `npm run build` only.
- [ ] **Step 3: Define the tokens** listed under Interfaces in both theme blocks, and update `body`, heading sizes, `.button` (pill radius, `.secondary`, `.ghost`, `.small` variants), card/panel surfaces, and text input rules to use them.
- [ ] **Step 4: Verify.** Run `npm run build` (expect success) and take screenshots of `/` and `/login` in light and dark; look for broken contrast or layout.
- [ ] **Step 5: Commit** `style: add Fresh stack design tokens and base elements` with the trailers.

### Task 2: Shared components

**Files:**
- Modify: `client/src/styles.css` (rules for `.topbar` and nav, logo, theme toggle, `FormField`, `Modal`, `Tabs`, `Toast`, `Pagination`, table controls, `StatusBadge`, `StatCard`, skeleton rows, demo banner)
- Modify (markup only if the new look needs it): `client/src/components/Logo.jsx`, `PublicNav.jsx`, `StatCard.jsx`, `StatusBadge.jsx`

**Interfaces:**
- Consumes: tokens from Task 1.
- Produces: restyled shared components with unchanged props and exports.

- [ ] **Step 1: Restyle** each listed component group using only Task 1 tokens (rounded `--r-md` cards, soft `--shadow-sm`, pill badges, roomier padding, visible focus rings).
- [ ] **Step 2: Verify the mobile nav drawer** still opens, closes, and has no overflow at 360px (`PublicNav` has its own drawer logic; do not change it).
- [ ] **Step 3: Verify.** `npm run build` passes; screenshot `/about` and `/businesses` in both themes at both widths.
- [ ] **Step 4: Commit** `style: restyle shared components` with the trailers.

### Task 3: Login, signup, and forgot-password pages

**Files:**
- Modify: `client/src/styles.css` (`.auth-page`, `.auth-card-container`, `.auth-card`, `.auth-card-header`, `.auth-pill-badge`, `.auth-fields-body`, `.auth-alert`, password field, strength meter, auth sub links)
- Modify (only if needed for layout): `client/src/pages/AuthPages.jsx` (markup and class names only; no handler, validation, or navigation changes)

**Interfaces:**
- Consumes: tokens and shared components from Tasks 1 and 2.
- Produces: one auth look used by `CustomerLogin`, `CustomerSignup`, `StaffLogin`, `StaffSignup`, `ForgotPassword`.

- [ ] **Step 1: Restyle** the auth classes: centered rounded card on a soft teal-washed page, clear pill eyebrow, roomy fields, visible error and success alerts in both themes.
- [ ] **Step 2: Verify.** Submit an empty login form in the preview and confirm field errors and the alert render legibly; `npm run build` passes; screenshot `/login`, `/signup`, `/staff/login`, `/forgot-password` in both themes at both widths.
- [ ] **Step 3: Commit** `style: restyle auth pages` with the trailers.

### Task 4: Dashboard shell and customer pages

**Files:**
- Modify: `client/src/styles.css` (`.dashboard-shell`, `.sidebar`, `.side-links`, `.dashboard-main`, `.dashboard-header`, `.header-actions`, customer dashboard cards, queue tracking, QR pass, Smart recommendation card, business search and details, navigation modal, notifications)
- Modify (markup only if needed): `client/src/components/DashboardShell.jsx`, `SmartRecommendationCard.jsx`, `QRCodePass.jsx`

**Interfaces:**
- Consumes: tokens and shared components.
- Produces: restyled shell used by both customer and staff pages (`DashboardShell` props unchanged: `title, subtitle, links, children, onLogout`).

- [ ] **Step 1: Restyle the shell:** soft rounded sidebar with a clear active-link pill, roomy header; on narrow widths the sidebar collapses so there is no horizontal scroll at 360px.
- [ ] **Step 2: Restyle the customer pages** (`CustomerPages.jsx`, `BusinessPages.jsx` classes) so stat cards, queue tracking, token and progress displays, and history lists use the new look.
- [ ] **Step 3: Verify.** `npm run build` passes; screenshot the customer dashboard, queue tracking, business search, and business details in both themes at both widths.
- [ ] **Step 4: Commit** `style: restyle dashboard shell and customer pages` with the trailers.

### Task 5: Staff pages and public display

**Files:**
- Modify: `client/src/styles.css` (staff spotlight, today's queue table and controls, walk-in form, service management, statistics and chart panel, history, public TV screen, 404 and About pages)
- Modify (only chart color props and class names): `client/src/pages/StaffPages.jsx`, `PublicDisplay.jsx`, `NotFoundPage.jsx`, `AboutPage.jsx`

**Interfaces:**
- Consumes: tokens, shared components, restyled shell.

- [ ] **Step 1: Restyle** the staff classes listed above; recolor Recharts series to the new palette (teal, coral, lime) through props or CSS variables, with legible axes in both themes.
- [ ] **Step 2: Verify.** `npm run build` passes; screenshot staff dashboard, today's queue, statistics, `/display/<businessId>` (use an id from `mockData.js`), `/about`, and a bogus URL in both themes at both widths.
- [ ] **Step 3: Commit** `style: restyle staff pages and public display` with the trailers.

### Task 6: 3D hero component with fallback

**Files:**
- Modify: `client/package.json`, `client/package-lock.json` (add `three`, `@react-three/fiber`)
- Create: `client/src/utils/webgl.js`
- Create: `client/tests/webgl.test.mjs`
- Create: `client/src/assets/hero-stack-fallback.svg` (flat three-card stack in the Fresh stack teal tones, with "Your token #47", "Now serving #39", "About 35 min")
- Create: `client/src/components/hero/QueueStackScene.jsx`
- Create: `client/src/components/hero/HeroStack.jsx`

**Interfaces:**
- Produces: `canRender3D(env?: { matchMedia?: (q: string) => { matches: boolean }, document?: { createElement(tag: string): { getContext(kind: string): unknown } } }): boolean`, in `utils/webgl.js`. It defaults `env` to `globalThis`, returns `false` when `(prefers-reduced-motion: reduce)` matches, when no `matchMedia` or `document` exists, when `getContext('webgl2')` and `getContext('webgl')` both return null, or when either throws; otherwise `true`.
- Produces: `default export function HeroStack(): JSX.Element` in `HeroStack.jsx`. It renders `<img src={fallback} alt="...">` when `canRender3D()` is false, otherwise `<Suspense fallback={img}>` around `React.lazy(() => import('./QueueStackScene.jsx'))`. The fallback `src` comes from `import fallback from '../../assets/hero-stack-fallback.svg'` so Vite applies the base path.
- Produces: `default export function QueueStackScene(): JSX.Element` in `QueueStackScene.jsx`: an `@react-three/fiber` `<Canvas>` with three rounded-box token cards stacked in z, a sine float and sway in `useFrame`, a small pointer-driven rotation, card faces drawn with `THREE.CanvasTexture` (labels as in the SVG), colors read from the CSS variables `--brand`, `--brand-soft`, `--surface` at mount and again on the `data-theme` attribute change (a `MutationObserver` on `document.documentElement`), and cleanup on unmount (dispose textures and geometries, stop the observer).

- [ ] **Step 1: Write the failing test** `client/tests/webgl.test.mjs` with `node:test`: `canRender3D` is `false` when `matchMedia('(prefers-reduced-motion: reduce)')` returns `{ matches: true }`; `false` when `getContext` returns `null` for both kinds; `false` when `getContext` throws; `false` when `document` is undefined; `true` when matchMedia matches `false` and `getContext('webgl2')` returns an object.
- [ ] **Step 2: Run** `cd client && node --test tests/webgl.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `canRender3D` in `client/src/utils/webgl.js`.
- [ ] **Step 4: Run** the same command. Expected: all 5 tests PASS.
- [ ] **Step 5: Add dependencies** with `npm install three @react-three/fiber --prefix client` (pin to the versions npm resolves; React 19 requires fiber 9 or newer).
- [ ] **Step 6: Implement** the SVG, `QueueStackScene.jsx`, and `HeroStack.jsx` per the Interfaces above.
- [ ] **Step 7: Verify.** Run `npm run build`; expected: build succeeds and the output lists a separate chunk containing three.js (confirms lazy loading) and `index-*.js` has not grown by the size of three.js. Check `client/dist/assets/` for the `.svg`.
- [ ] **Step 8: Commit** `feat: add lazy 3D hero stack with static fallback` with the trailers.

### Task 7: New landing page

**Files:**
- Modify: `client/src/pages/LandingPage.jsx` (rewrite sections; keep the `useLocation` scroll-to-hash effect and the exports)
- Create: `client/src/landing.css` (imported by `LandingPage.jsx`)

**Interfaces:**
- Consumes: `HeroStack` from Task 6; tokens, shared nav and footer styles from Tasks 1 and 2; `PublicNav`, `Logo`.
- Produces: the page at route `/` (route in `App.jsx` unchanged).

- [ ] **Step 1: Rewrite `LandingPage.jsx`** with these sections in order: hero (eyebrow, headline, tagline, "Get started" button to `/signup`, "Staff login" to `/staff/login`, `<HeroStack />` on the right); live-queue demo strip (keep the existing "ABC Clinic" token numbers and the statement that the numbers are sample data); the problem; how it works with the existing five-step flow (keep `id="how-it-works"` because the nav links to it); features; for customers and for businesses; FAQs (reuse the existing `faqs` array); footer. Keep the existing copy where it is accurate, and keep the "Sample" label on statistics.
- [ ] **Step 2: Write `landing.css`:** hero grid that stacks on narrow screens with the 3D stack scaling to container width (min height 260px), section spacing from `--sp-*`, card styles from the tokens, and a `@media (prefers-reduced-motion: reduce)` block disabling every animation and transition defined in this file.
- [ ] **Step 3: Verify.** `npm run build` passes; screenshots of `/` in both themes at both widths with WebGL on (default) and with WebGL forced off (launch Chromium with `--disable-gpu --disable-webgl`) to confirm the fallback image shows; with reduced motion emulated (`colorScheme` and `reducedMotion: 'reduce'` in the Playwright context) confirm the static image and no animation. Click the nav "How it works" link and confirm it scrolls.
- [ ] **Step 4: Commit** `feat: new landing page` with the trailers.

### Task 8: Final verification

**Files:**
- Modify: none expected (fixes only).

- [ ] **Step 1: Full build** with `GITHUB_PAGES=true npm run build --prefix client`. Expected: success; then `cp client/dist/index.html client/dist/404.html` as the deploy workflow does, to prove the workflow's steps still work.
- [ ] **Step 2: Run** `cd client && node --test tests/`. Expected: all tests PASS.
- [ ] **Step 3: Walk the screenshots** for landing, all auth pages, customer dashboard, staff dashboard, public display, About, and 404 in both themes at 1280 and 360 widths; fix any horizontal overflow, low contrast, or unstyled leftovers.
- [ ] **Step 4: Check bundle impact:** compare the main JS chunk size with the Task 1 baseline; the extra weight must be in the lazy chunk only.
- [ ] **Step 5: Check no forbidden files changed:** `git diff --stat main -- server database client/src/services client/src/context client/src/store client/src/App.jsx` shows no changes.
- [ ] **Step 6: Commit** any fixes as `fix: polish after full visual pass` with the trailers, then report to the owner with the branch name and screenshots; do not merge.
