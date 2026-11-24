# Development guide

Everything you need to work on the UPMS frontend. For first-time setup, start with the [README](../README.md#quick-start).

- [Setup](#setup)
- [Project layout](#project-layout)
- [Conventions](#conventions)
- [Adding an API endpoint](#adding-an-api-endpoint)
- [Adding a page](#adding-a-page)
- [Working with roles](#working-with-roles)
- [Linting and checks](#linting-and-checks)
- [Making a change](#making-a-change)

## Setup

```bash
git clone https://github.com/cylab-africa/upms-frontend.git
cd upms-frontend
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

The app runs at <http://localhost:3005> and needs the [API Gateway](https://github.com/cylab-africa/upms-api-gateway) running. Next.js reloads the page when you save a file.

**Tools**: Node.js 20 or later, npm. The editor setup is up to you. ESLint runs through `npm run lint`.

## Project layout

```
components/        Reusable UI, grouped by feature (Program/, FaceAuth/, AuditLog/, ...)
config/            default.js reads the API and middleware URLs
context/           React context providers
docs/              Documentation (you are here)
lib/
  api/baseQuery.js   Shared API client: auth header + token refresh
  features/          One RTK Query slice per area (program, citizen, user, reports, ...)
  store.js           Redux store
  AuthenticationManager.js   Token storage (localStorage + cookies)
pages/             Routes. One folder per role: admin, program_admin, coordinator, viewer
proxy.js           Redirects unauthenticated visitors to the login page
public/            Static assets, sample CSV screenshots, runtime env.js
styles/            Global Sass and the MUI theme
utils/             Small helpers
```

For how these parts connect, see [architecture.md](architecture.md).

## Conventions

- **Data fetching goes through RTK Query** (`lib/features/*`). Don't call `fetch` directly from components for normal API access, because you'd bypass token handling and caching.
- **UI uses Material UI (MUI) v6.** Reuse existing components in `components/` before writing new ones, and follow the theme in `styles/theme.js`.
- **Page-specific styles** live next to the page as `*.module.scss`. Shared styles go in `styles/`.
- **Every screen needs loading and error states.** Show a spinner while loading and a toast (`sonner`) on failure.
- **Never hard-code URLs.** Read them from `config/default.js`.
- **Never commit secrets.** `.env.local` is git-ignored. Keep it that way.

## Adding an API endpoint

Endpoints are added to the shared API with `injectEndpoints`. Create the slice in `lib/features/<area>/`, or add to an existing one.

```js
// lib/features/example/exampleApi.js
import { apiSlice } from "../../api/baseQuery";

export const exampleApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getThings: builder.query({
            query: () => "/things",
            providesTags: ["Thing"],
        }),
        createThing: builder.mutation({
            query: (body) => ({ url: "/things", method: "POST", body }),
            invalidatesTags: ["Thing"],   // refetches getThings automatically
        }),
    }),
});

export const { useGetThingsQuery, useCreateThingMutation } = exampleApiSlice;
```

Then use the generated hook in a component:

```jsx
const { data, isLoading, error } = useGetThingsQuery();
```

If you introduce a new tag name (like `"Thing"`), add it to the `tagTypes` list in `lib/api/baseQuery.js`. The access token and token refresh are handled for you.

## Adding a page

Pages follow Next.js [pages-router](https://nextjs.org/docs/pages) conventions: a file in `pages/` becomes a route.

1. Put the file under the right role folder, for example `pages/admin/things/index.jsx` for `/admin/things`.
2. Wrap the page content in `components/Layout/Layout.js`, which provides the app bar and navigation: `<Layout user_role={role} title="Things" appBarTitle="Things">`. See `pages/admin/citizens/index.jsx` for a complete example.
3. Add a link in `components/NavDrawer/NavDrawer.jsx` if it should appear in the menu for that role.
4. If several roles need the page, add it to each role's folder. Share the UI by putting it in `components/`.

## Working with roles

| Role | Folder | Typical access |
| --- | --- | --- |
| Admin | `pages/admin` | Everything |
| Program Admin | `pages/program_admin` | Programs, coordinators and integrators |
| Coordinator | `pages/coordinator` | Their assigned programs and beneficiary verification |
| Viewer | `pages/viewer` | Read-only |

The full permission tables are in [user-roles.md](user-roles.md). Note that the backend names the Program Admin role `event_admin`.

The route guard in `proxy.js` only checks that a token cookie exists and the URL starts with a known role. **It is not a security boundary.** Authorization is enforced by the API Gateway, so never rely on hiding a button or a page to protect data.

## Linting and checks

```bash
npm run lint      # ESLint with the Next.js config
npm run build     # catches compile errors across all pages
```

Run both before opening a pull request. The repository does not have an automated test suite yet, so please also check your change by hand in the browser, for each role it affects.

## Making a change

1. Fork the repository and create a branch from `uat` (or `main`, if instructed).
2. Make your change in small, focused commits.
3. Run `npm run lint` and `npm run build`.
4. Open a pull request using the template and describe what changed and why. Include screenshots for UI changes.

More detail, including how to report bugs and security issues, is in [CONTRIBUTING.md](../CONTRIBUTING.md).
