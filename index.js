const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || 8080;
const PYTHON_BYPASS_PORT = process.env.PYTHON_PORT || 8000;

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());

const BASE_URL = 'https://v20.kuramanime.ing';
const FALLBACK_VIDEO = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

// Helper: Ambil HTML via Server Python Bypass Cloudflare dengan Proxy & timeout 60 detik
async function fetchWithBypass(targetUrl) {
    try {
        let bypassApiUrl = `http://127.0.0.1:${PYTHON_BYPASS_PORT}/html?url=${encodeURIComponent(targetUrl)}`;
        
        // Ambil proxy dari Environment variable 'PROXY' di Blitz.cloud
        const proxyUrl = process.env.PROXY;
        if (proxyUrl) {
            bypassApiUrl += `&proxy=${encodeURIComponent(proxyUrl)}`;
        }

        console.log(`🛡️ Menunggu Bypass Python untuk: ${targetUrl} (Proxy Aktif: ${proxyUrl ? 'Ya' : 'Tidak'})`);
        
        // Timeout 60 detik agar browser headless sempat menyelesaikan tantangan Cloudflare
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        const response = await fetch(bypassApiUrl, {
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ Server bypass error (${response.status}):`, errorText);
            return null;
        }
        
        const html = await response.text();
        return html;
    } catch (error) {
        console.error("❌ Gagal menghubungi server bypass Python:", error.message);
        return null;
    }
}

// Helper: Ubah Slug Kembali ke Path URL Kuramanime
function resolveAnimePath(slug) {
    if (!slug) return '';
    return slug.replace(/__/g, '/');
}

// ==========================================
// 1. ENDPOINT: Anime Terbaru (/api/latest?page=1)
// ==========================================
app.get('/api/latest', async (req, res) => {
    const pageNum = req.query.page || 1;
    const TARGET_ONGOING_URL = `${BASE_URL}/quick/ongoing?order_by=updated&page=${pageNum}`;

    try {
        const html = await fetchWithBypass(TARGET_ONGOING_URL);
        if (!html) {
            return res.status(500).json({ success: false, error: "Gagal mengambil halaman dari server bypass." });
        }

        res.json({ success: true, page: Number(pageNum), message: "Berhasil terhubung via bypass Python", htmlLength: html.length });
    } catch (error) {
        console.error("❌ Error /api/latest:", error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==========================================
// 4. SOCKET.IO LIVE CHAT
// ==========================================
io.on('connection', (socket) => {
    socket.on('join_room', (roomId) => socket.join(roomId));
    socket.on('send_message', (data) => io.to(data.roomId).emit('receive_message', data));
});

server.listen(PORT, () => {
    console.log(`🚀 Server Backend AniXp API berjalan di http://localhost:${PORT}`);
});
      
