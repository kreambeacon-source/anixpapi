const express = require('express');
const { chromium } = require('playwright');

const app = express();
const PORT = process.env.PORT || 3000;

// Endpoint utama untuk mengecek status API
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'AniXpapi is running successfully with Playwright & Express!',
    endpoints: {
      latest_anime: '/api/anime/latest'
    }
  });
});

// Endpoint untuk melakukan scraping data anime terbaru dari Samehadaku
app.get('/api/anime/latest', async (req, res) => {
  let browser = null;
  try {
    // Meluncurkan browser dengan argumen stabil untuk lingkungan server/Docker
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu'
      ]
    });

    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });

    const page = await context.newPage();

    // Mengakses domain tujuan akhir secara langsung
    await page.goto('https://v2.samehadaku.how', { waitUntil: 'domcontentloaded', timeout: 40000 });

    // Mengambil judul halaman dan daftar anime terbaru
    const pageTitle = await page.title();
    const animeList = await page.$$eval('h2, h3, .entry-title', elements =>
      elements.map(el => el.innerText.trim()).filter(text => text.length > 0).slice(0, 10)
    );

    await browser.close();

    res.json({
      status: 'success',
      source_url: 'https://v2.samehadaku.how',
      page_title: pageTitle,
      total_items: animeList.length,
      data: animeList
    });

  } catch (error) {
    if (browser) {
      await browser.close();
    }
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
