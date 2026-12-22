# Build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# URL of the shared web component library's remoteEntry.js, baked in at build time.
ARG VITE_WC_LIB_URL=http://localhost:3003/wc/remoteEntry.js
ENV VITE_WC_LIB_URL=$VITE_WC_LIB_URL
RUN npm run build

# Serve stage
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
