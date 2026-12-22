# OctoSuite Admin

B2B multichannel admin portal for eBill, email, print and EDI management. Built with React 19, Vite, React Router and Tailwind CSS.

The UI comes from the **OctoSuite web component library** (`Docker-wc-library`) through Module Federation: the admin is the federation host, the library is the remote `web_component_library`. The admin's own components remain as fallbacks, so the app also runs when the library is offline.

## Run locally

Requires Node.js 20 or later. Start the library first, then the admin.

```bash
# 1. Web component library (port 3003)
cd ../Docker-wc-library-main/Docker-wc-library-main
npm install
npm run dev

# 2. Admin (port 3002), in a second terminal
cd "../Octosuite Admin"
cp .env.example .env      # then set VITE_API_URL
npm install
npm run dev
```

Open http://localhost:3002 and sign in with any e-mail (the login is still a mock).

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server on port 3002 |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Type-check with TypeScript |

## Configuration (.env)

| Variable | Purpose |
|---|---|
| `VITE_WC_LIB_URL` | URL of the library's `remoteEntry.js`. Default `http://localhost:3003/wc/remoteEntry.js` |
| `VITE_API_URL` | Backend (API gateway) the library components call. **Not set yet**: the library falls back to `https://dummy.iomarket.in`, so its screens show empty or error states (401s in the console) |
| `VITE_SERVER_MODE`, `VITE_*_VERSION` | Service versioning used by the library's API client |
| `VITE_TENANT_NAME`, `VITE_THEME_TENANT_NAME`, `VITE_PRODUCT_NAME` | Tenant theme and naming |
| `VITE_GATEWAY_INBOUND_EMAIL` | Inbound e-mail gateway address |

All `VITE_*` values are passed to the library at runtime as `window._env_` (see `vite.config.ts`), the same mechanism as the library's Docker `env.sh`.

## How the library is wired in

All integration code is in `src/wc/`:

| File | What it does |
|---|---|
| `core.ts` | Loads the library's `core` once before the first render (6 s timeout). `getWcCore()` / `isWcLibraryAvailable()` |
| `library.tsx` | `<Wc name="..." fallback={...} />` renders any library component, with loading state, error boundary and fallback |
| `WcProviders.tsx` | Library `ThemeProvider`, `LanguageProvider`, `AuthProvider` (fed from the admin's mock login) and `Toaster` |
| `WcTopbar.tsx`, `WcLanguageBridge.tsx` | Header, and DE/EN kept in sync between admin and library |
| `hooks.ts` | `useUnsavedChanges`, `useLibraryT`, `getWcToast`, date helpers, each with a local fallback |
| `adapters.ts` | Maps the admin's mock data (`src/data`) to the library's data shapes |
| `screens/` | Routes rendered entirely by library components (falls back to the admin's original page) |
| `sections/UsersDirectory.tsx` | Users list and "Add user" modal used in Organisation profile and Company detail |

To use another library component: `<Wc name="ComponentName" {...props} fallback={<LocalVersion />} />`. New exposed modules need a loader line in `moduleLoaders` in `library.tsx`.

## Where each library component is used

| Library component | Admin location | Backend it needs (search `TODO(backend)`) |
|---|---|---|
| `Topbar` | Header on every page | `/search` (API search is off until then) |
| `ThemeProvider`, `LanguageProvider`, `AuthProvider`, `Toaster` | Around the whole app (`App.tsx`) | Tenant theme, `/cdm/user/me`, `/rbac/roles/{role}/permission-categories` |
| `DigitalTransformationChart`, `FlowDiagram` | Dashboard | Chart uses mock data; diagram calls `/txn`, `/cdm` |
| `OrganisationList`, `CreateCompanyModal` | Companies | `/cdm` (mock list and create until then) |
| `InvoiceTable`, `DocumentPreview` | Debtors / Creditors invoice, Company detail › Invoices | `/txn/transactions`, file service |
| `DirectoryUserList`, `AddUserModal` | Organisation profile › Users, Company detail › Users | `/rbac`, `/cdm` |
| `UserDetailPage`, `UserForm` | `/settings/users/:id` | `/cdm` |
| `ProfilePage` | My profile | user service |
| `Logs`, `SettingsLogs` | Logs, Settings › Logs, Company detail › Logs tabs | Grafana / Loki |
| `EBillConfiguration` | Channel settings › eBill | eBill service |
| `EmailConfiguration`, `PrintConfiguration`, `EdiConfiguration` | Channel settings › eMail / Print / EDI | email, print, EDI services |
| `SftpConfiguration`, `EmailInboundConfiguration`, `ApiConfiguration` | Settings › Inbound › SFTP / eMail / API | channel settings service |
| `ProcessConfiguration` | Channel settings › Process, Company detail › Process configuration | process config service |
| `DebitDirectTab` | Company detail › Debit direct | eBill service |
| `Pagination`, `DateRangeFilter`, `EmptyTableState`, `UnsavedChangesModal` | Tables, filters, empty states, configuration forms | none |

Not used: `smartdocs/*` (SmartDoc app). Present in the library but not exposed, so the admin keeps its own: `UI.tsx`, `ChannelPriority`, `BrandLogo`, `InitialsAvatar`.

Configuration pages take the company from `?company=<id or name>` and optional ids from `?service=` / `?channel=`.

## Design system (draft)

A sample design system built from the current admin and library styles lives in [src/design-system/](src/design-system/README.md). Preview it at http://localhost:3002/design-system (no login needed, light/dark switch in the top bar). Once approved, it moves into the WC library.

## Run with Docker

```bash
VITE_WC_LIB_URL=https://<library-host>/wc/remoteEntry.js docker compose up --build
```

Then open http://localhost:8080. The library URL is baked in at build time.

## Project structure

```
index.html            Page shell, Tailwind config and global styles
src/
  index.tsx           Entry point (loads the library core, then renders)
  App.tsx             Routes and layout
  wc/                 Web component library integration (see above)
  components/         Admin components (also the fallbacks for library components)
  constants/          Theme and product tour steps
  contexts/           Auth, language, logs, toast and tour state
  data/               Mock data and translations
  pages/              Admin screens (also the fallbacks for library screens)
docs/
  design-reference/   Reference screenshots from AI Studio (not used by the app)
  example-config.yaml Sample channel configuration
```
