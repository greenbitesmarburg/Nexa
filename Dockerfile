# Builds and serves the admin dashboard + widget bundle as static files.
# Optional — Phase 1 needs no server runtime; use this only for self-hosting
# without a separate CDN/static host.
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist-admin /usr/share/nginx/html
COPY --from=build /app/dist /usr/share/nginx/html/widget
EXPOSE 80
