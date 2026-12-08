const crypto = require('crypto');

const PASSWORD = process.env.ADMIN_PASSWORD || '';
const SECRET = (process.env.SUPABASE_SERVICE_KEY || '') + '|' + PASSWORD;
const TTL_MS = 12 * 60 * 60 * 1000; // sesi login 12 jam

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const sign = (exp) => crypto.createHmac('sha256', SECRET).update(String(exp)).digest('hex');

function passwordOk(input) {
  if (!PASSWORD) return false;
  return crypto.timingSafeEqual(sha(input), sha(PASSWORD));
}

function makeToken() {
  const exp = Date.now() + TTL_MS;
  return exp + '.' + sign(exp);
}

function tokenOk(header) {
  if (!PASSWORD) return false;
  const t = String(header || '').replace(/^Bearer\s+/i, '');
  const [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { passwordOk, makeToken, tokenOk };
