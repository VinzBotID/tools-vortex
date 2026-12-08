// /go/<id> -> redirect ke URL asli (hanya untuk tools yang tidak disembunyikan)
const { sb } = require('../lib/supa');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

module.exports = async (req, res) => {
  const id = String(req.query.id || '');
  if (!UUID.test(id)) return res.status(404).send('Tools tidak ditemukan');
  try {
    const rows = await sb(`tools?select=url&id=eq.${id}&hidden=eq.false&limit=1`);
    if (!rows.length) return res.status(404).send('Tools tidak ditemukan');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.redirect(302, rows[0].url);
  } catch (e) {
    console.error(e);
    res.status(500).send('Terjadi kesalahan');
  }
};
