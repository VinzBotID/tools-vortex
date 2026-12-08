// Daftar tools untuk halaman utama. URL asli TIDAK dikirim.
const { sb } = require('../lib/supa');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const rows = await sb(
      'tools?select=id,title,description,c1,c2&hidden=eq.false&order=sort_order.asc,created_at.asc'
    );
    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Gagal memuat data' });
  }
};
