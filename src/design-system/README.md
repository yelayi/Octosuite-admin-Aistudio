# OctoSuite Design System (sample)

A draft of the design system, built from the styles the admin and the WC library already use.
It lives in the admin for review. Once approved, it moves into the WC library as its own folder.

**Live preview:** run `npm run dev` and open <http://localhost:3002/design-system>. The page needs no login and has a light/dark switch in the top right.

## What's inside

| File | Contents |
| --- | --- |
| `tokens.ts` | Colours (brand, light/dark surfaces, status, channels), type scale, radius, elevation, spacing, motion, sizes, status tones, shared class recipes (`tw.surface`, `tw.field`, …) |
| `components/Button.tsx` | `Button` (primary, secondary, outline, ghost, danger, link · sm/md/lg · loading, icons), `IconButton`, `ButtonGroup` |
| `components/Form.tsx` | `Field`, `Input`, `SearchInput`, `Textarea`, `Select` (custom dropdown), `Checkbox` (incl. indeterminate), `Radio`, `Toggle`, `SelectionCard` |
| `components/Tabs.tsx` | `Tabs` with three variants: `underline` (page sections), `segmented` (inside cards), `pill` (filters) |
| `components/Sidebar.tsx` | `Sidebar` with sections, three nesting levels, badges, collapsed mode, auto-open of the active branch |
| `components/Layout.tsx` | `Panel` (header/actions/footer/accent), `Card`, `StatCard`, `Breadcrumbs`, `PageHeader`, `Divider`, `Modal` |
| `components/Table.tsx` | `Table`/`Thead`/`Tbody`/`Tr`/`Th`/`Td` primitives, `DataTable` (sort, select, loading, empty, pagination), `Pagination`, `EmptyState` |
| `components/Feedback.tsx` | `Badge`, `StatusBadge` + `STATUS_TONE`, `ProgressBar` (thresholds, indeterminate), `SegmentedProgress`, `CircularProgress`, `Steps`, `Spinner`, `Skeleton`, `Alert`, `ToastCard`, `Tooltip`, `Avatar` |
| `showcase/DesignSystemPage.tsx` | The preview page at `/design-system` |

```tsx
import { Button, Input, Tabs, DataTable, ProgressBar } from '@/design-system'; // path alias optional
```

## Rules drawn from the current UI

- **Flat:** 1 px borders, 6 px radius, no shadows on cards. Shadows only on things that float (menus, modals, toasts).
- **Olive primary:** `#474D22` in light mode and `#717C26` in dark mode. One primary button per view.
- **Labels:** 10 px bold grey. This is the most common text style in the product (300+ uses), used for form labels, table headers and badges.
- **Page titles:** 30 px light with tight tracking. KPI numbers: 30 px black.
- **Dark mode:** `#050505` canvas, `#0A0A0A` sidebar, `#111` cards, `#161616` fields and table header, `#1A1A1A` hover, `#262626` borders.
- **Controls:** buttons 32/40/48 px, inputs 44 px, sidebar items 40 px, topbar 48 px.

## Portability

- Depends only on `react` and `lucide-react`. Styling is Tailwind classes plus `design-system.css` (keyframes).
- Colour classes use the names that exist in **both** Tailwind configs (`brand-dark`, `brand-medium`, `brand-card-dark`, `brand-border-dark`, …). So the files work unchanged in the admin (Tailwind v3 CDN) and in the library (Tailwind v4).
- `brand-dark` and `brand-secondary` read `--color-primary` / `--color-secondary`, so tenant theming from the library's `ThemeProvider` carries through.

## Plan for moving into the WC library (after approval)

1. Copy this folder to `Docker-wc-library-main/src/design-system/`.
2. Export it from the library: add `"./design-system": "./src/design-system/index.ts"` to `exposes` in the library's `vite.config.ts`, and re-export it from `src/index.ts`.
3. Replace the library's own `components/UI.tsx` primitives (Button, Input, Select, Toggle, Radio, Table, Badge, Modal, PageHeader) with these, one component at a time. The props are close to the current ones.
4. In the admin, point `src/components/UI.tsx` at `web_component_library/design-system`, keeping the local copy as the offline fallback (the same pattern as `src/wc/library.tsx`).
5. Remove the showcase route from the admin, or keep it as living documentation.

## Fixed while building this

The admin loads Tailwind v3 (CDN, `transform`) and the library's Tailwind v4 CSS (`translate`/`rotate`/`scale` properties) together, so classes like `translate-x-5`, `-translate-y-1/2` and `rotate-180` were applied twice across the **whole admin**: toggle knobs overshot, centred icons sat high, and chevrons turned 360°. A single un-layered rule in `index.html` now disables the v4 individual-transform properties.
