# Gunakan image resmi Node.js versi LTS berbasis Debian
FROM node:20-slim

# Install dependensi sistem Linux yang dibutuhkan oleh Chromium/Playwright (termasuk libatk, libnss, dll)
RUN apt-get update && apt-get install -y \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libdbus-1-3 \
    libgdk-pixbuf2.0-0 \
    libgtk-3-0 \
    libgbm-dev \
    libasound2 \
    libatspi2.0-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libpango-1.0-0 \
    libcairo2 \
    && rm -rf /var/lib/apt/lists/*

# Tentukan direktori kerja di dalam container
WORKDIR /app

# Salin package.json dan package-lock.json terlebih dahulu
COPY package.json package-lock.json ./

# Install dependensi Node.js
RUN npm install

# Download browser Chromium bawaan Playwright di dalam container
RUN npx playwright install chromium

# Salin seluruh file proyek lainnya ke dalam container
COPY . .

# Tentukan port default aplikasi
EXPOSE 3000

# Perintah untuk menjalankan server
CMD ["node", "index.js"]
