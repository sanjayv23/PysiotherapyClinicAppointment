# Stage 1: Build the application
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
# Use npm ci for faster, more reliable builds
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Create the production image
FROM node:18-alpine
WORKDIR /app
# Copy package.json and package-lock.json to install only production dependencies
COPY --from=build /app/package*.json ./
# Install only production dependencies
RUN npm ci --only=production
# Copy the built application from the build stage
COPY --from=build /app/dist ./dist

EXPOSE 3001

# Use node directly to run the application
CMD ["node", "dist/main.js"]
