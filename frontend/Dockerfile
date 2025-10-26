# Use Node.js base image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all project files
COPY . .

# Expose the port that Vite will run on
EXPOSE 5173


CMD ["npm", "run", "dev"]
