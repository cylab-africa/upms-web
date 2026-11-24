FROM node:20-alpine

WORKDIR /usr/src/app

# NEXT_PUBLIC_* variables are NOT baked in at build time. docker-entrypoint.sh
# writes them into public/env.js when the container starts, so one image works
# in any environment. See .env.example for what each variable means.
#
# Example:
#   docker build -t upms-frontend .
#   docker run -p 3005:3000 \
#     -e NEXT_PUBLIC_MAIN_API=https://your-api-domain.example.com \
#     -e NEXT_PUBLIC_MIDDLEWARE_URL=https://your-middleware-domain.example.com/ \
#     -e NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://your-api-domain.example.com/programs/mosip/callback \
#     upms-frontend

COPY package*.json ./

RUN npm ci --legacy-peer-deps

COPY . .

RUN npm run build

EXPOSE 3000
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENTRYPOINT ["docker-entrypoint.sh"]
CMD [ "npm", "start" ]
