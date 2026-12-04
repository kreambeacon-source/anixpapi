FROM node:22-bookworm-slim

# Instal Python3, pip, xvfb, dan chromium sistem
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    xvfb \
    chromium \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Salin konfigurasi package dan requirements Python
COPY package.json ./
COPY server_requirements.txt ./

# Instal dependensi Node.js dan Python
RUN npm install --omit-dev
RUN pip3 install --no-cache-dir -r server_requirements.txt --break-system-packages

# Tentukan path browser sistem agar otomatis dideteksi Python bypass
ENV CF_BROWSER_PATH=/usr/bin/chromium

ENV HOME=/home/node
ENV PORT=8080
ENV NODE_ENV=production

# Salin seluruh kode aplikasi termasuk folder cf_bypasser dan server.py
COPY . .

EXPOSE 8080

USER node

CMD ["npm", "start"]
