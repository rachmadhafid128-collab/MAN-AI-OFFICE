'use strict';

// Daftar model Gemini yang bisa dipanggil kunci ini + cek generateContent singkat.
// Pemakaian: GEMINI_API_KEY=... node list-models.js  (kunci dibaca dari environment, tidak pernah dicetak)
const BASE = (process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
const KEY = process.env.GEMINI_API_KEY || '';

function mask(v) { return v ? v.slice(0, 4) + '…' + v.slice(-2) : '(kosong)'; }

async function main() {
  if (!KEY) {
    console.error('GEMINI_API_KEY belum diisi. Set lewat environment, contoh: GEMINI_API_KEY=<key> node list-models.js');
    process.exit(2);
  }
  console.log('Memakai kunci', mask(KEY), 'pada', BASE);
  let res;
  try {
    res = await fetch(BASE + '/models?pageSize=200', { headers: { 'x-goog-api-key': KEY }, signal: AbortSignal.timeout(30000) });
  } catch (error) {
    console.error('Gagal menghubungi Gemini:', error.message);
    process.exit(1);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const status = data && data.error && data.error.status ? data.error.status : 'HTTP ' + res.status;
    console.error('Daftar model ditolak:', status);
    if (res.status === 403) console.error('Aktifkan Generative Language API pada project, atau pastikan kunci tidak dibatasi.');
    if (res.status === 401) console.error('Periksa nilai GEMINI_API_KEY (tanpa spasi, tanpa kutip).');
    process.exit(1);
  }
  const models = (data.models || []).filter(m => ((m.supportedMethods || []).length === 0 || (m.supportedMethods || []).includes('generateContent')));
  console.log('Model dengan generateContent:', models.length);
  for (const m of models) {
    const inp = m.inputTokenLimit ? ' input ' + m.inputTokenLimit : '';
    const out = m.outputTokenLimit ? ' output ' + m.outputTokenLimit : '';
    console.log(' -', (m.name || '').replace(/^models\//, '') + inp + out);
  }
  const wanted = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const ids = models.map(m => (m.name || '').replace(/^models\//, ''));
  console.log(ids.includes(wanted) ? '\nModel default ' + wanted + ' tersedia untuk kunci ini.' : '\nPerhatian: ' + wanted + ' tidak ada dalam daftar. Set GEMINI_MODEL ke salah satu ID di atas.');
}
main();
