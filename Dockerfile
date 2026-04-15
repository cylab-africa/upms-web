FROM node:20-alpine

WORKDIR /usr/src/app

# NEXT_PUBLIC_* vars are inlined into the client bundle at build time by Next.js.
# Pass your own values via --build-arg when building locally, or via your CI/CD pipeline.
# See .env.example for descriptions of each variable.
#
# Example:
#   docker build \
#     --build-arg NEXT_PUBLIC_MAIN_API=https://your-api-domain.example.com \
#     --build-arg NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://your-api-domain.example.com/programs/mosip/callback \
#     --build-arg NEXT_PUBLIC_MIDDLEWARE_URL=https://your-middleware-domain.example.com/ \
#     -t ceb-frontend:latest .
ARG NEXT_PUBLIC_MAIN_API
ARG NEXT_PUBLIC_MOSIP_CALLBACK_URL
ARG NEXT_PUBLIC_MIDDLEWARE_URL

ENV NEXT_PUBLIC_MAIN_API=$NEXT_PUBLIC_MAIN_API
ENV NEXT_PUBLIC_MOSIP_CALLBACK_URL=$NEXT_PUBLIC_MOSIP_CALLBACK_URL
ENV NEXT_PUBLIC_MIDDLEWARE_URL=$NEXT_PUBLIC_MIDDLEWARE_URL

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build

EXPOSE 3000
CMD [ "npm", "start" ]
