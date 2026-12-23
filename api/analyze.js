// Maha Health — fungsi server (Vercel) untuk membaca gizi dari foto makanan/minuman.
// Kunci API disimpan di Environment Variable Vercel, TIDAK pernah dikirim ke HP.
// Isi SALAH SATU kunci berikut:
//   GEMINI_API_KEY     kunci gratis dari aistudio.google.com (dipakai lebih dulu bila diisi)
//   ANTHROPIC_API_KEY  kunci berbayar dari console.anthropic.com (Claude)
// Opsional:
//   GEMINI_MODEL       nama model Gemini (bawaan: gemini-flash-latest)
//   APP_PASSCODE       kode rahasia; aplikasi harus mengirim kode yang sama
import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 60;
export const config = { maxDuration: 60 };

const MODEL = "claude-opus-5-6";
let client = null; // dibuat saat dipakai, membaca ANTHROPIC_API_KEY dari environment

const num = { type: "number" };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["jenis", "judul", "items", "ringkasan", "saran"],
  properties: {
    jenis: { type: "string", enum: ["makanan", "minuman", "campuran", "bukan_makanan"] },
    judul: { type: "string", description: "Nama singkat hidangan, mis. 'Pecel lele + nasi + es teh'" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["nama", "porsi", "gram", "kkal", "protein", "karbo", "lemak", "gula", "serat", "natrium", "nilai", "flags", "alasan", "ganti", "yakin"],
        properties: {
          nama: { type: "string" },
          porsi: { type: "string", description: "Perkiraan porsi yang terlihat, mis. '1 piring (200 g)' atau '1 gelas (300 ml)'" },
          gram: num, kkal: num, protein: num, karbo: num, lemak: num, gula: num, serat: num,
          natrium: { type: "number", description: "mg" },
          nilai: { type: "integer", enum: [0, 1, 2, 3, 4], description: "0 Terbaik, 1 Baik, 2 Batasi, 3 Hindari, 4 Terburuk" },
          flags: { type: "array", items: { type: "string", enum: ["g", "m", "s", "o", "t", "l"] } },
          alasan: { type: "string" },
          ganti: { type: "string" },
          yakin: { type: "number", description: "0 sampai 1" }
        }
      }
    },
    ringkasan: { type: "string" },
    saran: { type: "string" }
  }
};

const SYSTEM = `Anda ahli gizi yang menilai foto makanan dan minuman untuk aplikasi kebugaran Maha Health (pengguna di Indonesia, rutin gym).
Tugas: kenali setiap makanan/minuman di foto, perkirakan porsi yang BENAR-BENAR terlihat (pakai piring, gelas, sendok, tangan sebagai pembanding ukuran), lalu hitung gizinya untuk porsi itu.
- Kenali masakan Indonesia dengan teliti (mis. pecel lele, nasi uduk, gado-gado, soto, bakso, martabak, gorengan, es teh manis, kopi susu gula aren, boba). Perhatikan cara masak: digoreng, bakar, kukus, bersantan.
- Pisahkan komponen yang dimakan terpisah (nasi, lauk, sambal, lalapan, kerupuk, minuman) menjadi item sendiri.
- Untuk minuman manis, perkirakan gula tambahan secara realistis (es teh manis 1 gelas ≈ 20–30 g gula).
- Angka gizi: kkal, protein/karbo/lemak/gula/serat dalam gram, natrium dalam mg. Bulatkan wajar.
- nilai: 0 Terbaik (utuh, protein tanpa lemak, sayur), 1 Baik, 2 Batasi, 3 Hindari, 4 Terburuk (gorengan + gula tinggi, ultra-olahan).
- flags: g digoreng, m gula tambahan tinggi, s bersantan, o makanan olahan, t tepung/karbo olahan, l jeroan/kulit/lemak hewani.
- alasan: 1 kalimat kenapa nilainya begitu. ganti: 1 saran pengganti yang lebih sehat dan mudah didapat di Indonesia (kosongkan bila sudah Terbaik).
- yakin: seberapa yakin Anda mengenali item itu (0–1).
- ringkasan: 1–2 kalimat penilaian keseluruhan untuk orang yang sedang membentuk badan. saran: 1 tindakan paling berdampak.
- Bila foto bukan makanan/minuman, isi jenis "bukan_makanan", items kosong, dan jelaskan di ringkasan.
- Bila pengguna memberi koreksi/keterangan, utamakan keterangan itu.
Semua teks dalam Bahasa Indonesia yang singkat dan jelas.`;


// ---------- Gemini ----------
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
// Gemini memakai format skema OpenAPI: tanpa additionalProperties, enum hanya untuk teks.
const toGemini = (x) => {
  if (Array.isArray(x)) return x.map(toGemini);
  if (!x || typeof x !== "object") return x;
  const o = {};
  for (const [k, v] of Object.entries(x)) {
    if (k === "additionalProperties") continue;
    if (k === "enum" && x.type !== "string") continue;
    o[k] = toGemini(v);
  }
  return o;
};
const GSCHEMA = toGemini(SCHEMA);
class GeminiError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
async function askGemini(mime, data, prompt) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 50000);
  let r;
  try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: mime, data } }, { text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: GSCHEMA, temperature: 0.2 }
    }),
    signal: ctl.signal
  }); } catch (e) {
    throw new GeminiError(504, e.name === "AbortError" ? "Gemini terlalu lama menjawab. Coba lagi." : "Tidak bisa menghubungi Gemini.");
  } finally { clearTimeout(tm); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error("Gemini", r.status, j.error && j.error.message);
    if (r.status === 429) throw new GeminiError(429, "Kuota gratis Gemini habis untuk saat ini. Coba lagi nanti (kuota harian reset sekitar jam 14–15 WIB).");
    if (r.status === 400 && /API key/i.test((j.error && j.error.message) || "")) throw new GeminiError(500, "Kunci Gemini di server salah.");
    if (r.status === 403) throw new GeminiError(500, "Kunci Gemini ditolak. Cek GEMINI_API_KEY di Vercel.");
    if (r.status === 404) throw new GeminiError(500, `Model "${GEMINI_MODEL}" tidak ditemukan. Atur GEMINI_MODEL di Vercel.`);
    const why = String((j.error && (j.error.status ? j.error.status + ": " : "") + (j.error.message || "")) || "").replace(/key=[^&\s]+/g, "key=…").slice(0, 300);
    if (r.status === 401) throw new GeminiError(500, `Kunci Gemini tidak diterima (401). Detail: ${why}`);
    if (r.status === 503 || r.status === 500) throw new GeminiError(503, `Gemini sedang sibuk (${r.status}). Coba lagi sebentar. Detail: ${why}`);
    throw new GeminiError(502, `Gemini menolak permintaan (kode ${r.status}). Detail: ${why}`);
  }
  if (j.promptFeedback && j.promptFeedback.blockReason) throw new GeminiError(422, "Foto ini tidak bisa dianalisis. Coba foto lain.");
  const c = (j.candidates || [])[0];
  const text = c && c.content && (c.content.parts || []).map(p => p.text || "").join("");
  if (!text) throw new GeminiError(502, "Analisis belum lengkap, coba lagi.");
  try { return JSON.parse(text); } catch { throw new GeminiError(502, "Jawaban AI tidak terbaca, coba lagi."); }
}

const send = (res, code, body) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(body)); };

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  let raw = ""; for await (const c of req) raw += c; return JSON.parse(raw || "{}");
}

export default async function handler(req, res) {
  const useGemini = !!process.env.GEMINI_API_KEY;
  if (req.method === "GET") return send(res, 200, { ok: true, ready: useGemini || !!process.env.ANTHROPIC_API_KEY, ai: useGemini ? "gemini:" + GEMINI_MODEL : process.env.ANTHROPIC_API_KEY ? "claude" : "none", locked: !!process.env.APP_PASSCODE });
  if (req.method !== "POST") return send(res, 405, { error: "Gunakan POST" });
  if (!useGemini && !process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: "Server belum diatur: GEMINI_API_KEY belum diisi di Vercel." });
  if (process.env.APP_PASSCODE && req.headers["x-app-key"] !== process.env.APP_PASSCODE) return send(res, 401, { error: "Kode akses salah. Isi kode akses di Profil." });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "Data tidak valid" }); }
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image || ""));
  if (!m) return send(res, 400, { error: "Foto tidak terbaca" });
  if (m[2].length > 5_000_000) return send(res, 413, { error: "Foto terlalu besar" });
  const hint = String(body.hint || "").slice(0, 300).trim();
  const jam = String(body.jam || "").slice(0, 20);

  const prompt = `Analisis gizi foto ini.${jam ? ` Waktu makan: ${jam}.` : ""}${hint ? `\nKeterangan dari pengguna: ${hint}` : ""}`;
  if (useGemini) {
    try {
      const data = await askGemini(m[1], m[2], prompt);
      if (!data || !Array.isArray(data.items)) return send(res, 502, { error: "Jawaban AI tidak lengkap, coba lagi." });
      data.items.forEach(it => { ["gram","kkal","protein","karbo","lemak","gula","serat","natrium","yakin"].forEach(k => { it[k] = Math.max(0, +it[k] || 0); }); it.nilai = Math.max(0, Math.min(4, Math.round(+it.nilai || 0))); it.flags = Array.isArray(it.flags) ? it.flags : []; });
      return send(res, 200, data);
    } catch (err) {
      if (err instanceof GeminiError) return send(res, err.code, { error: err.message });
      console.error(err);
      return send(res, 504, { error: "Tidak bisa menghubungi layanan AI." });
    }
  }

  try {
    client = client || new Anthropic();
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } },
          { type: "text", text: prompt }
        ]
      }]
    });

    if (response.stop_reason === "refusal") return send(res, 422, { error: "Foto ini tidak bisa dianalisis. Coba foto lain." });
    if (response.stop_reason !== "end_turn") return send(res, 502, { error: "Analisis belum lengkap, coba lagi." });
    const text = response.content.filter(b => b.type === "text").map(b => b.text).join("");
    let data;
    try { data = JSON.parse(text); } catch { return send(res, 502, { error: "Jawaban AI tidak terbaca, coba lagi." }); }
    if (!data || !Array.isArray(data.items)) return send(res, 502, { error: "Jawaban AI tidak lengkap, coba lagi." });
    return send(res, 200, data);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return send(res, 429, { error: "Terlalu banyak permintaan, tunggu sebentar." });
    if (err instanceof Anthropic.AuthenticationError) return send(res, 500, { error: "Kunci API di server salah." });
    if (err instanceof Anthropic.APIStatusError) { console.error("Anthropic", err.status, err.message); return send(res, 502, { error: "Layanan AI sedang bermasalah, coba lagi." }); }
    if (err instanceof Anthropic.APIConnectionError) return send(res, 504, { error: "Tidak bisa menghubungi layanan AI." });
    console.error(err);
    return send(res, 500, { error: "Terjadi kesalahan di server." });
  }
}
