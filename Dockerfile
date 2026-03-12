FROM nginx:1.26-alpine

RUN apk update && \
    apk upgrade --available && \
    rm -rf /var/cache/apk/*

# Copy the custom NGINX configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built frontend DIRECTLY from the GitLab CI artifact context
COPY dist/Front/browser /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]