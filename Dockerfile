# Production: builds the Android APK on EAS with the "preview" profile.
# Requires EXPO_TOKEN at runtime, e.g.
#   docker build -t beerly-frontend .
#   docker run --rm -e EXPO_TOKEN=... beerly-frontend
FROM node:22-slim
ENV CI=1 \
    EAS_NO_VCS=1 \
    EXPO_NO_TELEMETRY=1
RUN npm install -g eas-cli
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["eas", "build", "--platform", "android", "--profile", "preview", "--non-interactive"]
