# Caddy serves the React build (made by deploy.sh), proxies /api and handles HTTPS.
FROM caddy:2-alpine

COPY build/dist /srv
