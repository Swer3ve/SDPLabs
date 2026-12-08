FROM node:22-slim

WORKDIR /app

# Dependencies first: this layer stays cached until package*.json changes.
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
RUN mkdir -p uploads

EXPOSE 3000
CMD ["node", "app.js"]
