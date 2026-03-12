# Stage 1: Build the frontend
FROM node:22-alpine AS builder

WORKDIR /app

# Copy and install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build -- --configuration=production

# Stage 2: Serve with nginx (secure)
FROM nginx:1.26-alpine

# Upgrade all packages to latest patched versions
RUN apk update && \
    apk upgrade --available && \
    rm -rf /var/cache/apk/*

# Copy built frontend from builder stage
COPY --from=builder /app/dist/Front/browser /usr/share/nginx/html

# Expose default HTTP port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]