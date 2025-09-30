FROM node:20-alpine

# its like 'Cd' command in the terminal, If the directory doesn't exist, Docker creates it automatically
# It becomes the default directory when you start a container
WORKDIR /app

# we are already in the 'node_inventory' dir so we copy to root
COPY package*.json ./
COPY nodemon.json ./
COPY .env.production .env.production

# Install all dependencies (including dev dependencies)
# npm ci is a command designed specifically for automated environments like CI/CD pipelines and Docker builds. 
# It's faster and more reliable than npm install for production deployments.
RUN npm install


COPY ./dist /app

# Build command - "docker build -t node_inventory ." ((dot) at the end! The dot tells Docker to use the current directory as the build context.)