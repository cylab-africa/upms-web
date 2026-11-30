# Deployment

The frontend stores no data on the server. This repository doesn't deploy it anywhere, so use your own pipeline.

## Before you deploy

- Run the [API Gateway](https://github.com/cylab-africa/upms-api-gateway) and its services. The browser calls it directly, so **your users' browsers** must be able to reach it.
- For MOSIP verification, also run the Digital ID middleware.
- Use HTTPS for anything beyond local testing.

## Configuration

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_MAIN_API` | API Gateway URL, without a trailing slash. Required. | `https://api.example.com` |
| `NEXT_PUBLIC_MIDDLEWARE_URL` | Digital ID middleware URL, **with** a trailing slash. MOSIP only. | `https://middleware.example.com/` |
| `NEXT_PUBLIC_MOSIP_CALLBACK_URL` | Gateway address that receives the verification result. MOSIP only. | `https://api.example.com/programs/mosip/callback` |

These values are visible in the browser, so never put a secret in them.

## Docker

The URLs are read when the container starts, so one image works in every environment.

```bash
docker build -t upms-web .

docker run -p 3005:3000 \
  -e NEXT_PUBLIC_MAIN_API=https://api.example.com \
  -e NEXT_PUBLIC_MIDDLEWARE_URL=https://middleware.example.com/ \
  -e NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://api.example.com/programs/mosip/callback \
  upms-web
```

Then open <http://localhost:3005>.

## Without Docker

You need Node.js 24. Here the URLs are built into the app, so set them **before** you build, and rebuild after changing them.

```bash
npm ci --legacy-peer-deps

export NEXT_PUBLIC_MAIN_API=https://api.example.com
export NEXT_PUBLIC_MIDDLEWARE_URL=https://middleware.example.com/
export NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://api.example.com/programs/mosip/callback

npm run build
npm start          # port 3000; set PORT to change it
```

## Troubleshooting

| Problem | What to check |
| --- | --- |
| Sign-in or data requests fail | The gateway is running and `NEXT_PUBLIC_MAIN_API` is correct. |
| CORS errors in the browser | The gateway must allow your frontend's address. |
| "Mixed content" errors | An HTTPS page can't call `http://` addresses. Use HTTPS for all three URLs. |
| A changed URL has no effect | With Docker, recreate the container with the new value. Without Docker, rebuild. |
| The MOSIP window is blank | `NEXT_PUBLIC_MIDDLEWARE_URL` is correct, and the middleware allows your site to show it in an iframe. |
