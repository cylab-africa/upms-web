# Development guide

How the frontend works and how to change it. To run it locally, follow the [Quick start](../README.md#quick-start).

## Project layout

```
components/   Reusable UI, grouped by feature
config/       Reads the API and middleware URLs
context/      React context
lib/          Redux store, token storage and API calls (lib/features/*)
pages/        Routes, with one folder per role
public/       Static assets and the runtime env.js
styles/       Global Sass and the MUI theme
utils/        Small helpers
proxy.js      Redirects signed-out visitors to the home page
```

## How it works

**API calls.** Most go through RTK Query. The shared client in `lib/api/baseQuery.js` adds the `auth-token` header. On a 401 or 403, it requests new tokens and retries. If that fails, it signs the user out. The report pages are an exception: they call `fetch` directly.

**Sessions.** Sign-in saves the session in Redux (kept in `localStorage`) and sets a 24-hour cookie, which a token refresh renews. `proxy.js` sends visitors without that cookie to the home page. It only checks that the cookie exists, not that the token is valid. If you add a public page or file, add it to the lists in `proxy.js`.

**Roles.** The sign-in response includes the user's role, which decides where they go: `/admin`, `/program_admin`, `/coordinator` or `/viewer`. The backend calls the Program Admin role `event_admin`. Pages check the role in the browser. That check is **not** security: the backend must enforce permissions.

**Verification.**

| Method | What the frontend does |
| --- | --- |
| Face | Takes a webcam photo and sends it to `POST /programs/:id/verify-face`. Faces are enrolled with `POST /citizens/onboard-face`. |
| MOSIP | Opens the Digital ID middleware in an iframe. The iframe address includes the beneficiary's UIN, a value from `GET /mosip/secrets` and the callback URL for the result. |
| Manual | Calls `PATCH /programs/:id/citizen/:uin`. |

**Configuration.** In Docker, `docker-entrypoint.sh` writes the [three URLs](deployment.md#configuration) to `public/env.js` when the container starts. `config/default.js` uses those values first, then the build-time ones. It must name each `process.env.NEXT_PUBLIC_*` variable in full, or Next.js won't include it in the browser code.

## Add an API call

Add it to a slice in `lib/features/<area>/` with `injectEndpoints`:

```js
import { apiSlice } from "../../api/baseQuery";

export const exampleApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getThings: builder.query({
            query: () => "/things",
            providesTags: ["Thing"],
        }),
    }),
});

export const { useGetThingsQuery } = exampleApiSlice;
```

Add any new tag, such as `"Thing"`, to `tagTypes` in `lib/api/baseQuery.js`.

## Add a page

1. Create the file in the role's folder, for example `pages/admin/things/index.jsx`.
2. Wrap its content in `components/Layout/Layout.js`. See `pages/admin/citizens/index.jsx` for an example.
3. To show it in the menu, add it to `components/NavDrawer/NavDrawer.jsx`.

## Conventions

- Reuse the existing components and the theme in `styles/theme.js`.
- Show loading and error states. Errors use `sonner` toasts.
- Read URLs from `config/default.js`. Don't hard-code them.

GitHub runs `npm run lint` and `npm run build` on pull requests into `uat` and `main`. There is no automated test suite yet, so also test your change in the browser.

## Known gaps

Good places to contribute:

- **Sign-out:** it clears the session in the browser but doesn't call the backend's `POST /users/logout`.
- **Subsidies:** the beneficiary panel only displays them. Its add, edit and remove buttons are commented out, and the Add Participant form sends an empty list.
- **Reports:** the pages at `/admin/reports` and `/program_admin/reports` aren't linked from the app.
- **Missing files:** the "Upload missing files" button is commented out.
- **Token refresh:** requests that fail while another request is refreshing the tokens aren't retried.
