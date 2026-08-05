#!/bin/sh
set -eu

: "${NEXT_PUBLIC_MAIN_API:=}"
: "${NEXT_PUBLIC_MAIN_API_LOCAL:=}"
: "${NEXT_PUBLIC_MAIN_API_LIVE:=}"
: "${NEXT_PUBLIC_MOSIP_CALLBACK_URL:=}"
: "${NEXT_PUBLIC_MIDDLEWARE_URL:=}"

if [ -z "$NEXT_PUBLIC_MAIN_API" ]; then
  echo "WARNING: NEXT_PUBLIC_MAIN_API is not set — API calls from the browser will fail"
fi

# Write runtime environment variables into the static public directory
cat > /usr/src/app/public/env.js <<EOF
window.__ENV = {
  NEXT_PUBLIC_MAIN_API: "${NEXT_PUBLIC_MAIN_API}",
  NEXT_PUBLIC_MAIN_API_LOCAL: "${NEXT_PUBLIC_MAIN_API_LOCAL}",
  NEXT_PUBLIC_MAIN_API_LIVE: "${NEXT_PUBLIC_MAIN_API_LIVE}",
  NEXT_PUBLIC_MOSIP_CALLBACK_URL: "${NEXT_PUBLIC_MOSIP_CALLBACK_URL}",
  NEXT_PUBLIC_MIDDLEWARE_URL: "${NEXT_PUBLIC_MIDDLEWARE_URL}"
};
EOF

echo "INFO: Frontend runtime environment configured."
echo "NEXT_PUBLIC_MAIN_API=${NEXT_PUBLIC_MAIN_API}"

exec "$@"
