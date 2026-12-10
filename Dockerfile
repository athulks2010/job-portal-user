# Stage 1: Build Angular App
FROM node:22 AS build

WORKDIR /app

# Copy only package files first
COPY frontend/package*.json ./
RUN npm install

# Copy the full Angular app source
COPY frontend/ ./

# Build Angular
RUN npm run build:prod

# Stage 2: Serve with NGINX
FROM nginx:alpine AS production

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/dist/* /usr/share/nginx/html/

# Copy custom nginx config
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
