# AI Algo Virtual Department - Dockerfile

FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (all deps — vite/tsc are needed to build, tsx runs the server)
RUN npm ci

# Copy source code
COPY . .

# Build the application (client bundle + typecheck)
RUN npm run build

# Expose port
EXPOSE 3001

# Set environment
ENV NODE_ENV=production
ENV PORT=3001

# Start the application
CMD ["npm", "start"]
