# LMS Mobile Design System (Premium Minimal)

## Product Context
- **Type:** SaaS mobile app for LMS
- **Users:** Students and lecturers
- **Design intent:** premium, calm, trustworthy workflows
- **Visual style:** Stripe-like minimalism (quiet surfaces, crisp typography, subtle depth)

## Layout
- **Shell pattern:** AppBar + BottomNavigation (3-5 top destinations max).
- **Primary navigation:** fixed bottom tabs with active-state color and label.
- **AppBar rules:** clear page title, max 1 primary action + optional overflow.
- **Content container:** one-column mobile-first; avoid nested scrolls in main flows.
- **State surfaces:** loading, empty, error, success must exist for every async screen.

## Color System (Stripe-like Blue + Gray)
- `Primary`: `#635BFF`
- `Secondary`: `#4F46E5`
- `Accent/CTA`: `#0EA5E9`
- `Background`: `#F6F9FC`
- `Surface`: `#FFFFFF`
- `Border`: `#E6EBF1`
- `Text Primary`: `#0A2540`
- `Text Secondary`: `#425466`

Rules:
- Keep semantic colors for status (`success/warning/danger/info`).
- Contrast minimum 4.5:1 for body text.
- Do not encode critical meaning with color only; add icon/text state.

## Typography
- **Family:** Inter
- **Scale:**
  - `H1`: 30/600
  - `H2`: 24/600
  - `H3`: 20/600
  - `Title`: 18/600
  - `Body`: 15/400
  - `Body Strong`: 15/600
  - `Caption`: 13/500
  - `Label`: 12/600

Rules:
- Prefer sentence case in mobile UI.
- Max 2 text hierarchy levels inside compact list rows.
- Keep line-length short for key academic info (class codes, grades, status).

## Spacing (8pt System)
- Base step: **8**
- Tokens: `4, 8, 12, 16, 24, 32, 40`
- Screen padding: `16`
- Card padding: `16`
- Intra-row spacing: `8-12`
- Section spacing: `24`

## Components
- **Button**
  - Variants: primary, secondary, ghost, danger
  - Sizes: `42` and `50` heights
  - Loading state blocks re-submit
  - Primary CTA: one per section, never stacked with another high-emphasis CTA
- **Card**
  - White surface + ultra-light border + soft depth shadow
  - Rounded corners (`18`)
  - Use to group related info blocks (profile, class detail, grade summary)
- **List Item**
  - Optional leading/trailing
  - Single tap target row
  - Title required; subtitle optional

## UX Rules
- Keep pages intentionally sparse; show only highest-value information.
- Prefer progressive disclosure over dense one-screen data dumps.
- Show loading indicator for operations > 300ms.
- Every empty state must provide a next action.
- Prevent duplicate submissions (disable buttons while sending).
- Preserve user context after async refresh (do not reset tab/filter unexpectedly).
- Touch targets minimum 44x44.
- Use semantic labels for icon-only actions.
- Keep chat and grade updates optimistic only with rollback strategy on failure.

## Anti-Patterns (Do Not)
- No heavy gradients, noisy backgrounds, or decorative shadows.
- No cluttered dashboards with too many metrics on one screen.
- No hidden critical actions behind multiple taps.
- No infinite shimmer/loading without timeout/error fallback.
- No weak contrast gray text on white backgrounds.
- No multiple competing primary CTAs in the same viewport.
- No inconsistent component radius, spacing, or typography weights.

## Suggested Adoption
- Use `lms_tokens.dart` for all colors/spacing/typography.
- Apply `LMSTheme.lightTheme` in app root.
- Use `LMSShell` for dashboard-level navigation scaffolding.
- Refactor screen-by-screen (not big-bang) to avoid regressions.
