const { sb } = require('../lib/supa');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  // Web utama cuma butuh GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method tidak diizinkan' });
  }

  try {
    // Ambil tools yang TIDAK hidden, urutkan sesuai sort_order
    const rows = await sb('tools?select=id,title,description,c1,c2&hidden=eq.false&order=sort_order.asc,created_at.asc');
    
    // Kirim array-nya langsung (sesuai kode frontend kamu yang expect array)
    return res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    const detail = String((e && e.message) || e).slice(0, 300);
    return res.status(500).json({ error: 'Server error: ' + detail });
  }
};
