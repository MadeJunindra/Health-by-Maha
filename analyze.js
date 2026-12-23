// Maha Health — fungsi server (Vercel) untuk membaca gizi dari foto makanan/minuman.
// Kunci API disimpan di Environment Variable Vercel, TIDAK pernah dikirim ke HP.
//   ANTHROPIC_API_KEY  (wajib)  kunci dari console.anthropic.com
//   APP_PASSCODE       (opsional) kode rahasia; aplikasi harus mengirim kode yang sama
import Anthropic from "@anthropic-ai/sdk";

export const config = { maxDuration: 60 };

const MODEL = "claude-opus-5-6";
const client = new Anthropic(); // membaca ANTHROPIC_API_KEY dari environment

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

const send = (res, code, body) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(body)); };

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  let raw = ""; for await (const c of req) raw += c; return JSON.parse(raw || "{}");
}

export default async function handler(req, res) {
  if (req.method === "GET") return send(res, 200, { ok: true, ready: !!process.env.ANTHROPIC_API_KEY, locked: !!process.env.APP_PASSCODE });
  if (req.method !== "POST") return send(res, 405, { error: "Gunakan POST" });
  if (!process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: "Server belum diatur: ANTHROPIC_API_KEY belum diisi di Vercel." });
  if (process.env.APP_PASSCODE && req.headers["x-app-key"] !== process.env.APP_PASSCODE) return send(res, 401, { error: "Kode akses salah. Isi kode akses di Profil." });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "Data tidak valid" }); }
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image || ""));
  if (!m) return send(res, 400, { error: "Foto tidak terbaca" });
  if (m[2].length > 5_000_000) return send(res, 413, { error: "Foto terlalu besar" });
  const hint = String(body.hint || "").slice(0, 300).trim();
  const jam = String(body.jam || "").slice(0, 20);

  try {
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
          { type: "text", text: `Analisis gizi foto ini.${jam ? ` Waktu makan: ${jam}.` : ""}${hint ? `\nKeterangan dari pengguna: ${hint}` : ""}` }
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
