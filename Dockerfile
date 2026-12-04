FROM node:22-bookworm-slim

# Instal Python3, pip, dan xvfb untuk menjalankan browser headless/DrissionPage
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    xvfb \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Salin konfigurasi package dan requirements Python
COPY package.json ./
COPY server_requirements.txt ./

# Instal dependensi Node.js dan Python
RUN npm install --omit-dev
RUN pip3 install --no-cache-dir -r server_requirements.txt --break-system-packages

# Tentukan lokasi browser agar konsisten saat build dan runtime
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Install Chromium beserta dependensi sistemnya untuk Playwright
RUN npx playwright install --with-deps chromium

# Berikan akses browser kepada user node
RUN mkdir -p /home/node \
    && chmod -R a+rX /ms-playwright \
    && chown -R node:node /app /home/node

ENV HOME=/home/node
ENV PORT=8080
ENV NODE_ENV=production

# Salin seluruh kode aplikasi termasuk folder cf_bypasser dan server.py
COPY . .

EXPOSE 8080

USER node

CMD ["node", "index.js"]
