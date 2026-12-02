# Statischer Astro-Build (kein Adapter), ausgeliefert von nginx.
# Gebaut wird in der CI aus dem Commit, nicht aus dem Working Tree: lokal
# lägen sonst uncommittete Entwürfe mit im Image.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Ohne Renovate in diesem Repo: Minor-Tag, damit nginx-Patches beim nächsten Build mitkommen.
FROM nginx:1.31-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
