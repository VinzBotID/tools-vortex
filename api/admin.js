// Semua aksi admin lewat satu endpoint: POST /api/admin  { action, ... }
const { sb } = require('../lib/supa');
const { passwordOk, makeToken, tokenOk } = require('../lib/auth');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLOR = /^#[0-9a-f]{6}$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Bad extends Error {}

function cleanFields(d, partial) {
  const out = {};
  if (!partial || d.title !== undefined) {
    const v = String(d.title || '').trim();
    if (!v || v.length > 80) throw new Bad('Judul wajib diisi (maks 80 karakter)');
    out.title = v;
  }
  if (!partial || d.description !== undefined) {
    const v = String(d.description || '').trim();
    if (v.length > 200) throw new Bad('Deskripsi maksimal 200 karakter');
    out.description = v;
  }
  if (!partial || d.url !== undefined) {
    const v = String(d.url || '').trim();
    let ok = false;
    try { ok = /^https?:$/.test(new URL(v).protocol) && v.length <= 2000; } catch (_) {}
    if (!ok) throw new Bad('URL harus diawali http:// atau https://');
    out.url = v;
  }
  for (const k of ['c1', 'c2']) {
    if (d[k] !== undefined) {
      if (d[k] && !COLOR.test(d[k])) throw new Bad('Format warna tidak valid');
      out[k] = d[k] || null;
    }
  }
  if (d.hidden !== undefined) out.hidden = !!d.hidden;
  return out;
}

const needId = (id) => {
  if (!UUID.test(String(id))) throw new Bad('ID tidak valid');
  return id;
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan' });

  const d = req.body && typeof req.body === 'object' ? req.body : {};

  try {
    if (d.action === 'login') {
      if (!passwordOk(d.password)) {
        await sleep(800);
        return res.status(401).json({ error: 'Password salah' });
      }
      return res.status(200).json({ token: makeToken() });
    }

    if (!tokenOk(req.headers.authorization)) {
      return res.status(401).json({ error: 'Belum login' });
    }

    switch (d.action) {
      case 'list': {
        const rows = await sb('tools?select=*&order=sort_order.asc,created_at.asc');
        return res.status(200).json({ tools: rows });
      }
      case 'create': {
        const fields = cleanFields(d, false);
        const last = await sb('tools?select=sort_order&order=sort_order.desc&limit=1');
        fields.sort_order = last.length ? last[0].sort_order + 1 : 0;
        const row = await sb('tools', { method: 'POST', body: fields });
        return res.status(200).json({ tool: row[0] });
      }
      case 'update': {
        const id = needId(d.id);
        const fields = cleanFields(d, true);
        if (!Object.keys(fields).length) throw new Bad('Tidak ada yang diubah');
        const row = await sb(`tools?id=eq.${id}`, { method: 'PATCH', body: fields });
        return res.status(200).json({ tool: row[0] });
      }
      case 'delete': {
        await sb(`tools?id=eq.${needId(d.id)}`, { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }
      case 'reorder': {
        if (!Array.isArray(d.ids) || d.ids.length > 500) throw new Bad('Data urutan tidak valid');
        d.ids.forEach(needId);
        await Promise.all(
          d.ids.map((id, i) => sb(`tools?id=eq.${id}`, { method: 'PATCH', body: { sort_order: i } }))
        );
        return res.status(200).json({ ok: true });
      }
      default:
        throw new Bad('Aksi tidak dikenal');
    }
  } catch (e) {
    if (e instanceof Bad) return res.status(400).json({ error: e.message });
    console.error(e);
    // Detail hanya dikirim ke admin yang sudah login (tidak memuat key)
    const cause = e && e.cause && (e.cause.code || e.cause.message) ? ' [' + (e.cause.code || e.cause.message) + ']' : '';
    const detail = String((e && e.message) || e).slice(0, 300) + cause;
    return res.status(500).json({ error: 'Server error: ' + detail });
  }
};
