FROM node:22-slim AS build
WORKDIR /app

# EXPO_PUBLIC_* values are inlined at build time. On Railway, service variables with these
# names are passed as build args automatically.
ARG EXPO_PUBLIC_API_URL
ARG EXPO_PUBLIC_DATAFORSYNINGEN_TOKEN
ARG EXPO_PUBLIC_GEOAPIFY_TOKEN
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL \
    EXPO_PUBLIC_DATAFORSYNINGEN_TOKEN=$EXPO_PUBLIC_DATAFORSYNINGEN_TOKEN \
    EXPO_PUBLIC_GEOAPIFY_TOKEN=$EXPO_PUBLIC_GEOAPIFY_TOKEN \
    CI=1

COPY package*.json ./
RUN npm ci
COPY . .
RUN npx expo export --platform web

FROM nginx:1.27-alpine
ENV PORT=8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
