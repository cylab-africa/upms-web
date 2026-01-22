FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

ENV NEXT_PUBLIC_MAIN_API=https://example.com
ENV NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://example.com/programs/mosip/callback
ENV NEXT_PUBLIC_MIDDLEWARE_URL=https://example.com/
ENV GOOGLE_CHAT_WEBHOOK_URL=REMOVED


# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
# where available (npm@5+)
COPY package*.json ./

RUN npm install --legacy-peer-deps
# If you are building your code for production
# RUN npm ci --only=production

# Bundle app source
COPY . .

RUN npm run build

EXPOSE 3000
CMD [ "npm", "start" ]
