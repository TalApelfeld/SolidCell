FROM node:20-alpine

# its like 'Cd' command in the terminal, If the directory doesn't exist, Docker creates it automatically
# It becomes the default directory when you start a container
WORKDIR /app

# Copy package files first for better caching
# we are already in the 'node_inventory' dir so we copy to root
COPY package*.json ./
COPY nodemon.json ./
# COPY tsconfig.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY ./dist /app

