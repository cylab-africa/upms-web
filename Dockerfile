FROM node:20-alpine

WORKDIR /usr/src/app

# NEXT_PUBLIC_* vars are inlined into the client bundle at build time by Next.js.
# They are not secrets — just API endpoint URLs — so it is safe to set them here.
# To override for a different environment, pass --build-arg at docker build time.
ARG NEXT_PUBLIC_MAIN_API=https://example.com
ARG NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://example.com/programs/mosip/callback
ARG NEXT_PUBLIC_MIDDLEWARE_URL=https://example.com/

ENV NEXT_PUBLIC_MAIN_API=$NEXT_PUBLIC_MAIN_API
ENV NEXT_PUBLIC_MOSIP_CALLBACK_URL=$NEXT_PUBLIC_MOSIP_CALLBACK_URL
ENV NEXT_PUBLIC_MIDDLEWARE_URL=$NEXT_PUBLIC_MIDDLEWARE_URL

# GOOGLE_CHAT_WEBHOOK_URL is a server-side secret (no NEXT_PUBLIC_ prefix).
# Do NOT set it here — inject it at runtime via Kubernetes secretRef.
# Next.js reads it at request time, so Kubernetes injection works correctly.

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build

EXPOSE 3000
CMD [ "npm", "start" ]
