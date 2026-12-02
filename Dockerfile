
FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

# Tentukan lokasi browser agar konsisten saat build dan runtime
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Install Chromium beserta dependensi sistemnya
RUN npx playwright install --with-deps chromium

# Berikan akses browser kepada user node
RUN mkdir -p /home/node \
    && chmod -R a+rX /ms-playwright \
    && chown -R node:node /app /home/node

ENV HOME=/home/node
ENV PORT=8080
ENV NODE_ENV=production

COPY index.js ./

EXPOSE 8080

USER node

CMD ["node", "index.js"]
