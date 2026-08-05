// Next.js only inlines `process.env.NEXT_PUBLIC_*` when accessed via a
// **static** string literal (e.g. `process.env.NEXT_PUBLIC_MAIN_API`).
// Dynamic access like `process.env[key]` silently returns `undefined` on the
// client because the Next.js compiler can't trace it.
//
// For Docker/K8s deployments the `docker-entrypoint.sh` injects real values
// into `public/env.js` → `window.__ENV`, which takes priority when non-empty.

const getEnvValue = (windowKey, staticValue) => {
    if (typeof window !== "undefined" && window.__ENV && window.__ENV[windowKey]) {
        return window.__ENV[windowKey];
    }
    return staticValue;
};

export const defaultConfig = {
    mainApi: getEnvValue("NEXT_PUBLIC_MAIN_API", process.env.NEXT_PUBLIC_MAIN_API),
    mainApiLocal: getEnvValue("NEXT_PUBLIC_MAIN_API_LOCAL", process.env.NEXT_PUBLIC_MAIN_API_LOCAL),
    mainApiLive: getEnvValue("NEXT_PUBLIC_MAIN_API_LIVE", process.env.NEXT_PUBLIC_MAIN_API_LIVE),
    mosipCallbackUrl: getEnvValue("NEXT_PUBLIC_MOSIP_CALLBACK_URL", process.env.NEXT_PUBLIC_MOSIP_CALLBACK_URL),
    middlewareUrl: getEnvValue("NEXT_PUBLIC_MIDDLEWARE_URL", process.env.NEXT_PUBLIC_MIDDLEWARE_URL),
};
