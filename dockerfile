# Use official Nginx image
FROM nginx:stable-alpine

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Add your own config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy prebuilt Vite files (from local dist/)
COPY dist /var/www/html

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
