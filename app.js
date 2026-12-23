/* Maha Health by Maha Digital — logika aplikasi */
(() => {
"use strict";
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const toast = t => { const el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2600); };
const today = () => new Date().toDateString();

/* ---------- Data & profil ---------- */
const P = Object.assign({ w: 70, kcal: 1800, steps: 8000 }, load("mh_prof", {}));
const saveProf = () => store("mh_prof", P);
const mkFood = (f) => ({ id: f[0] + "|" + f[2], n: f[0], cat: f[1], por: f[2], k: f[3], p: f[4], c: f[5], fa: f[6], su: f[7], na: f[8], r: f[9], fl: f[10] || "" });
const FOODS = (window.MH_FOODS || []).map(mkFood);
let CUSTOM = load("mh_custom", []);
let FMAP = {};
const remap = () => { FMAP = {}; [...FOODS, ...CUSTOM].forEach(f => FMAP[f.id] = f); };
remap();
const RLBL = ["Terbaik","Baik","Batasi","Hindari","Terburuk"];
const RCLS = ["t0b","t0","t1","t3","t4"];
const MEALS = ["Pagi","Siang","Malam","Camilan"];
const newDay = () => ({ day: today(), steps: 0, water: 0, eaten: [] });
let S = load("mh_day", null);
if (!S || S.day !== today()) S = newDay();
if (!Array.isArray(S.eaten) || S.eaten.some(e => typeof e !== "object")) S.eaten = [];
delete S.ex;
const saveDay = () => store("mh_day", S);
let RUNS = load("mh_runs", []);

/* Gym */
const EXL = window.MH_EX || {}, SESS = window.MH_SESS || {}, PROGS = window.MH_PROGRAMS || {};
const G = Object.assign({ prog: "ppl", custom: null, logs: {}, daySess: {} }, load("mh_gym", {}));
if (!G.daySess) G.daySess = {};
const saveGym = () => store("mh_gym", G);
const dkey = d => { const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; };
const wd = d => (d.getDay() + 6) % 7;              // Senin = 0
const DAYS = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
const sched = () => G.custom || (PROGS[G.prog] || PROGS.ppl)[2];
const todaySess = () => SESS[G.daySess[dkey(new Date())] || sched()[wd(new Date())]] || SESS.rest;
const gymCount = () => {
  const s = todaySess(), lg = G.logs[dkey(new Date())] || {};
  const total = s[2].reduce((a, e) => a + e[1], 0);
  const done = s[2].reduce((a, e) => a + Math.min(e[1], (lg[e[0]] || []).filter(x => x && x[2]).length), 0);
  return { total, done };
};

const runKmToday = () => RUNS.filter(r => new Date(r.start).toDateString() === today()).reduce((a, r) => a + r.dist, 0) / 1000;
const BADGES = [
  ["Langkah pertama",()=>"2.000 langkah",()=>S.steps>=2000,'<path d="M8 20c-2 0-3-2-3-5s1-6 3-6 3 3 3 6-1 5-3 5zM16 15c-2 0-3-2-3-5s1-6 3-6 3 3 3 6-1 5-3 5z"/>'],
  ["Target tercapai",()=>fmt(P.steps)+" langkah",()=>S.steps>=P.steps,'<path d="M6 4h12v5a6 6 0 0 1-12 0zM9 20h6M12 15v5"/>'],
  ["Pelari",()=>"Lari 3 km",()=>runKmToday()>=3,'<circle cx="15" cy="4.5" r="2"/><path d="M5 20l4-5 3 2 2-5 4 3M8 11l3-3 4 1 2 3"/>'],
  ["Gym tuntas",()=>"Semua set hari ini",()=>{const g=gymCount();return g.total>0&&g.done>=g.total},'<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>'],
  ["Terhidrasi",()=>"8 gelas air",()=>S.water>=8,'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'],
  ["Makan bersih",()=>"Nilai makan A",()=>analyze().grade==="A",'<path d="M5 13l4 4L19 7"/>']
];

/* ---------- Helpers lari ---------- */
const hav = (a, b) => { const R = 6371000, r = Math.PI / 180; const dLa = (b[0]-a[0])*r, dLo = (b[1]-a[1])*r; const h = Math.sin(dLa/2)**2 + Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; const p = n => String(n).padStart(2,"0"); return h ? `${h}:${p(m)}:${p(x)}` : `${p(m)}:${p(x)}`; };
const pace = (sec, m) => { if (m < 50 || sec <= 0) return "–:–"; const p = sec / (m/1000); if (p > 3600) return "–:–"; return `${Math.floor(p/60)}:${String(Math.round(p%60)).padStart(2,"0")}`.replace(/:60$/, ":59"); };
const km = m => (m/1000).toFixed(2).replace(".", ",");
const thumb = (pts, size) => {
  if (!pts || pts.length < 2) return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"></svg>`;
  let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;
  pts.forEach(p=>{a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);});
  const k = Math.cos((a+b)/2*Math.PI/180), sp = Math.max(b-a,(d-c)*k,1e-6), pad = size*.16, sc = (size-2*pad)/sp;
  const ox = (size - (d-c)*k*sc)/2, oy = (size - (b-a)*sc)/2;
  const line = pts.map(p => `${(ox+(p[1]-c)*k*sc).toFixed(1)},${(oy+(b-p[0])*sc).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><polyline points="${line}" fill="none" stroke="var(--or)" stroke-width="${size/18}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};

/* ---------- Analisis makanan ---------- */
function analyze() {
  const items = S.eaten.map(e => ({ e, f: e.f || FMAP[e.id] })).filter(x => x.f);
  const T = { k: 0, p: 0, c: 0, fa: 0, su: 0, na: 0 };
  items.forEach(({ e, f }) => ["k","p","c","fa","su","na"].forEach(k => T[k] += (f[k] || 0) * e.q));
  const res = { T, items, issues: [], grade: "–", score: null };
  if (!items.length) return res;
  const top = (key, n = 3) => items.filter(x => x.f[key] > 0).sort((a, b) => b.f[key]*b.e.q - a.f[key]*a.e.q).slice(0, n)
    .map(x => `${x.f.n}${x.e.q > 1 ? " ×" + x.e.q : ""} (${fmt(x.f[key]*x.e.q)}${key === "k" ? " kkal" : key === "na" ? " mg" : " g"})`).join(", ");
  const add = (sev, title, detail, fix) => res.issues.push({ sev, title, detail, fix });
  const pT = Math.round(P.w * 1.6);
  if (T.k > P.kcal * 1.1) add("bad", `Kalori lewat ${fmt(T.k - P.kcal)} kkal dari target`, "Penyumbang terbesar: " + top("k"), "Kurangi porsi nasi dan pilih lauk yang dibakar atau dikukus.");
  if (T.su > 50) add("bad", `Gula ${fmt(T.su)} g, ${(T.su/25).toFixed(1).replace(".",",")}× batas ideal 25 g`, "Dari: " + top("su"), "Ganti minuman manis dengan air putih, teh, atau kopi tanpa gula.");
  else if (T.su > 25) add("warn", `Gula ${fmt(T.su)} g, di atas batas ideal 25 g`, "Dari: " + top("su"), "Kurangi minuman dan camilan manis.");
  const fp = T.k ? T.fa * 9 / T.k : 0;
  if (T.k > 300 && fp > 0.38) add("bad", `Lemak ${Math.round(fp*100)}% dari kalori (ideal ≤ 30%)`, "Dari: " + top("fa"), "Hindari gorengan dan santan; pilih bakar, kukus, atau rebus.");
  else if (T.k > 300 && fp > 0.30) add("warn", `Lemak ${Math.round(fp*100)}% dari kalori (ideal ≤ 30%)`, "Dari: " + top("fa"), "Kurangi makanan yang digoreng.");
  if (T.na > 2300) add("bad", `Garam tinggi: natrium ${fmt(T.na)} mg (batas 2.000 mg)`, "Dari: " + top("na"), "Kurangi mi instan, makanan olahan, dan kuah asin.");
  else if (T.na > 2000) add("warn", `Natrium ${fmt(T.na)} mg, sedikit di atas 2.000 mg`, "Dari: " + top("na"), "Kurangi kecap, saus, dan kerupuk.");
  const fried = items.filter(x => x.f.fl.includes("g")).reduce((a, x) => a + x.e.q, 0);
  if (fried >= 2) add(fried >= 3 ? "bad" : "warn", `${fried} porsi gorengan hari ini`, items.filter(x => x.f.fl.includes("g")).map(x => x.f.n).join(", "), "Batasi gorengan maksimal 1 porsi sehari.");
  items.filter(x => x.f.r >= 3).sort((a, b) => b.f.r - a.f.r || b.f.k - a.f.k).slice(0, 4).forEach(x => {
    const why = [...x.f.fl].map(c => (window.MH_FLAGS || {})[c]).filter(Boolean);
    add(x.f.r === 4 ? "bad" : "warn", `${x.f.n}${x.e.q > 1 ? " ×" + x.e.q : ""}: ${RLBL[x.f.r].toLowerCase()}`, (x.f.why || why.map(w => w[0]).join(" · ") || "Kalori tinggi, gizi rendah") + ` (${fmt(x.f.k*x.e.q)} kkal)`, x.f.swap ? "Lain kali: " + x.f.swap + "." : why.length ? "Lain kali " + why[0][1] + "." : "Ganti dengan pilihan berlabel Terbaik atau Baik.");
  });
  if (T.p >= pT) add("good", `Protein tercukupi: ${fmt(T.p)} g dari ${pT} g`, "Bagus untuk pemulihan otot setelah gym.", "");
  else if (T.k > P.kcal * 0.5) add(T.p < pT * 0.6 && new Date().getHours() >= 17 ? "bad" : "warn", `Protein kurang: ${fmt(T.p)} g dari ${pT} g`, `Target 1,6 g × ${P.w} kg berat badan untuk yang rutin gym.`, `Tambah ±${fmt(pT - T.p)} g: dada ayam (31 g), telur (6 g/butir), tempe, ikan, atau whey (24 g).`);
  const veg = items.filter(x => x.f.cat === "Sayur" || x.f.cat === "Buah").reduce((a, x) => a + x.e.q, 0);
  if (veg >= 4) add("good", `Sayur & buah ${veg} porsi`, "Serat dan vitamin aman.", "");
  else if (items.length >= 3) add("warn", `Sayur & buah baru ${veg} porsi (target 5)`, "Serat membantu kenyang lebih lama.", "Tambah lalapan, sayur bening, atau buah.");
  if (!res.issues.some(i => i.sev !== "good")) add("good", "Tidak ada kesalahan berarti", "Pilihan makanan hari ini sudah baik.", "");
  const order = { bad: 0, warn: 1, good: 2 };
  res.issues.sort((a, b) => order[a.sev] - order[b.sev]);
  const score = 100 - 18 * res.issues.filter(i => i.sev === "bad").length - 8 * res.issues.filter(i => i.sev === "warn").length;
  res.score = Math.max(0, score);
  res.grade = score >= 88 ? "A" : score >= 72 ? "B" : score >= 56 ? "C" : score >= 40 ? "D" : "E";
  return res;
}

/* ---------- Render Hari Ini & Makanan ---------- */
const ring = (el, r, p) => { const c = 2*Math.PI*r; el.style.strokeDasharray = c; el.style.strokeDashoffset = c*(1-Math.min(Math.max(p,0),1)); };
let prevOn = null, catF = "Semua", rateF = -1, openFood = null, showAll = false;
let meal = (h => h < 10 ? 0 : h < 15 ? 1 : h < 18 ? 3 : 2)(new Date().getHours());
function render() {
  const g = gymCount();
  $("steps").textContent = fmt(S.steps); $("goal").textContent = fmt(P.steps);
  $("km").textContent = (S.steps*0.00075 + runKmToday()).toFixed(1).replace(".", ",") + " km";
  $("wo").textContent = g.total ? g.done + "/" + g.total : "Libur"; $("wt").textContent = S.water + "/8";
  ring($("r1"),88,S.steps/P.steps); ring($("r2"),66,g.total ? g.done/g.total : 0); ring($("r3"),48,S.water/8);
  const on = BADGES.map(b => b[2]());
  if (prevOn) on.forEach((v,i) => { if (v && !prevOn[i]) toast("Pencapaian baru: " + BADGES[i][0]); });
  prevOn = on;
  $("bcount").textContent = on.filter(Boolean).length + " dari " + BADGES.length;
  $("badges").innerHTML = BADGES.map((b,i) => `<div class="badge${on[i]?" on":""}"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b[3]}</svg></div><p>${b[0]}</p><em>${b[1]()}</em></div>`).join("");
  $("water").innerHTML = Array.from({length:8},(_,i) => `<button class="cup${i<S.water?" on":""}" data-w="${i}" aria-label="Gelas ${i+1}"></button>`).join("");
  const last = RUNS[0];
  $("lastRun").hidden = !last;
  if (last) $("lastRun").innerHTML = `${thumb(last.pts,64)}<div><div class="sub">Lari terakhir · ${esc(new Date(last.start).toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"short"}))}</div><b style="font-size:20px">${km(last.dist)} km</b> <span class="sub">· ${clock(last.dur)} · ${pace(last.dur,last.dist)} /km</span></div>`;
  renderFood(); renderPlate();
  if (S.photos) Object.keys(S.photos).forEach(k => { if (!S.eaten.some(e => e.ph === k)) delete S.photos[k]; });
  saveDay();
}
function renderFood() {
  const A = analyze(), T = A.T, pT = Math.round(P.w * 1.6);
  $("kcal").textContent = fmt(T.k); $("kcalT").textContent = fmt(P.kcal);
  $("kbar").style.width = Math.min(T.k/P.kcal*100,100) + "%";
  $("kbar").style.background = T.k > P.kcal*1.1 ? "var(--rd)" : "";
  const gr = $("grade"); gr.textContent = A.grade; gr.className = "grade" + (A.grade !== "–" ? " g" + A.grade : "");
  const mac = (n, v, t, unit, lim) => { const over = lim ? v > t : false, ok = !lim && v >= t; return `<div class="mac${over?" over":ok?" ok":""}">${n} <b>${fmt(v)}</b> / ${fmt(t)} ${unit}<div class="bar"><i style="width:${Math.min(v/t*100,100)}%"></i></div></div>`; };
  $("macros").innerHTML = mac("Protein", T.p, pT, "g", false) + mac("Gula", T.su, 25, "g", true) + mac("Lemak", T.fa, Math.round(P.kcal*0.3/9), "g", true) + mac("Natrium", T.na, 2000, "mg", true);
  $("evalSub").textContent = A.score == null ? "" : `skor ${A.score}/100`;
  $("evals").innerHTML = A.issues.length ? A.issues.map(i => `<div class="ev"><div class="sv ${i.sev}">${i.sev === "good" ? "✓" : "!"}</div><div><b>${esc(i.title)}</b><span>${esc(i.detail)}</span>${i.fix ? `<span class="fix">${esc(i.fix)}</span>` : ""}</div></div>`).join("")
    : '<p class="empty">Catat makanan yang Anda makan di bawah. Saya akan hitung kalori, gula, lemak, garam, dan protein, lalu tunjukkan bagian mana yang perlu diperbaiki.</p>';
  $("logSub").textContent = A.items.length ? `${A.items.reduce((a, x) => a + x.e.q, 0)} porsi` : "";
  $("log").innerHTML = A.items.length ? MEALS.map((m, mi) => {
    const rows = A.items.filter(x => x.e.m === mi); if (!rows.length) return "";
    return `<div class="mealh">${m} · ${fmt(rows.reduce((a, x) => a + x.f.k*x.e.q, 0))} kkal</div>` + rows.map(({ e, f }) => `<div class="food">${e.ph && S.photos && S.photos[e.ph] ? `<img class="lph" src="${S.photos[e.ph]}" alt="">` : ""}<span class="tag ${RCLS[f.r]}">${RLBL[f.r]}</span><div class="fn"><b>${esc(f.n)}</b><span>${qfmt(e.q)} × ${esc(f.por)} · ${fmt(f.k*e.q)} kkal</span></div><div class="qty"><button data-dec="${S.eaten.indexOf(e)}" aria-label="Kurangi">−</button><b>${qfmt(e.q)}</b><button data-inc="${S.eaten.indexOf(e)}" aria-label="Tambah">+</button></div></div>`).join("");
  }).join("") : '<p class="empty">Belum ada yang dicatat hari ini.</p>';
  document.querySelectorAll("#mealSeg button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.m === meal));
  const cats = ["Semua", ...new Set([...FOODS, ...CUSTOM].map(f => f.cat))];
  $("cats").innerHTML = cats.map(c => `<button data-cat="${esc(c)}" aria-pressed="${c === catF}">${esc(c)}</button>`).join("");
  $("rates").innerHTML = [-1,0,1,2,3,4].map(r => `<button data-rate="${r}" aria-pressed="${r === rateF}">${r < 0 ? "Semua nilai" : RLBL[r]}</button>`).join("");
  const q = $("q").value.trim().toLowerCase();
  const list = [...CUSTOM, ...FOODS].filter(f => (catF === "Semua" || f.cat === catF) && (rateF < 0 || f.r === rateF) && (f.n.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)))
    .sort((a, b) => a.r - b.r || a.k - b.k);
  const lim = showAll || q || catF !== "Semua" || rateF >= 0 ? list.length : 25;
  $("foods").innerHTML = list.slice(0, lim).map(f => {
    const why = [...f.fl].map(c => (window.MH_FLAGS || {})[c]).filter(Boolean);
    const det = openFood === f.id ? `<div class="fdet"><div class="nut"><span>${fmt(f.k)} kkal</span><span>Protein ${fmt(f.p)} g</span><span>Karbo ${fmt(f.c)} g</span><span>Lemak ${fmt(f.fa)} g</span><span>Gula ${fmt(f.su)} g</span><span>Natrium ${fmt(f.na)} mg</span></div>${why.map(w => `<p>• ${w[0]}: ${w[1]}.</p>`).join("")}${f.custom ? `<p><button class="sec" data-delc="${esc(f.id)}" style="min-height:36px">Hapus dari daftar saya</button></p>` : ""}</div>` : "";
    return `<div class="food" data-open="${esc(f.id)}"><span class="tag ${RCLS[f.r]}">${RLBL[f.r]}</span><div class="fn"><b>${esc(f.n)}</b><span>${esc(f.por)} · ${fmt(f.k)} kkal${f.p >= 15 ? ` · protein ${fmt(f.p)} g` : ""}</span></div><button class="add" data-add="${esc(f.id)}" aria-label="Catat ${esc(f.n)}">+</button></div>${det}`;
  }).join("") + (lim < list.length ? `<button class="sec wide" data-all="1" style="margin:10px 0">Tampilkan semua (${list.length} makanan)</button>` : "") || '<p class="empty">Tidak ketemu. Tambahkan sendiri lewat formulir di bawah.</p>';
}
function addFood(id) {
  const ex = S.eaten.find(e => e.id === id && e.m === meal);
  if (ex) ex.q++; else S.eaten.push({ id, q: 1, m: meal });
  const f = FMAP[id]; toast(`${f.n} dicatat (${MEALS[meal].toLowerCase()})`);
  render();
}

/* ---------- Foto → gizi (AI) ---------- */
const API = "api/analyze";
const DEMO = { demo: true, jenis: "campuran", judul: "Pecel lele + nasi + es teh manis", items: [
  { nama: "Lele goreng", porsi: "1 ekor sedang (120 g)", gram: 120, kkal: 290, protein: 22, karbo: 6, lemak: 20, gula: 0, serat: 0, natrium: 380, nilai: 3, flags: ["g"], alasan: "Protein bagus, tapi digoreng sehingga menyerap banyak minyak.", ganti: "Lele bakar atau pepes ikan", yakin: 0.9 },
  { nama: "Nasi putih", porsi: "1 piring (200 g)", gram: 200, kkal: 260, protein: 5, karbo: 57, lemak: 0.5, gula: 0, serat: 0.8, natrium: 2, nilai: 2, flags: ["t"], alasan: "Karbo olahan, porsinya cukup besar.", ganti: "Setengah porsi atau nasi merah", yakin: 0.95 },
  { nama: "Sambal terasi", porsi: "1 sdm (20 g)", gram: 20, kkal: 35, protein: 0.6, karbo: 3, lemak: 2.5, gula: 1.5, serat: 0.6, natrium: 260, nilai: 2, flags: [], alasan: "Pedas boleh, tapi garamnya lumayan.", ganti: "", yakin: 0.8 },
  { nama: "Lalapan (kol, timun, kemangi)", porsi: "1 genggam (60 g)", gram: 60, kkal: 12, protein: 0.7, karbo: 2.5, lemak: 0.1, gula: 1.2, serat: 1.2, natrium: 8, nilai: 0, flags: [], alasan: "Serat dan vitamin tanpa kalori berarti.", ganti: "", yakin: 0.85 },
  { nama: "Es teh manis", porsi: "1 gelas (300 ml)", gram: 300, kkal: 110, protein: 0, karbo: 27, lemak: 0, gula: 26, serat: 0, natrium: 10, nilai: 4, flags: ["m"], alasan: "Sekitar 26 g gula: lebih dari batas ideal sehari.", ganti: "Es teh tawar atau air putih", yakin: 0.9 }
], ringkasan: "Lauknya kaya protein, tapi gorengan dan es teh manis menyumbang lemak dan gula yang tidak perlu.", saran: "Ganti es teh manis dengan teh tawar: hemat ±110 kkal dan 26 g gula." };
const SC = { img: null, thumb: null, res: null, q: [], meal: 0, busy: false, err: "" };
const r1 = n => Math.round(n * 10) / 10;
const qfmt = q => String(q).replace(".", ",");
const sumAI = () => {
  const T = { k: 0, p: 0, c: 0, fa: 0, su: 0, na: 0 };
  if (SC.res) SC.res.items.forEach((it, i) => { const q = SC.q[i]; T.k += it.kkal*q; T.p += it.protein*q; T.c += it.karbo*q; T.fa += it.lemak*q; T.su += it.gula*q; T.na += it.natrium*q; });
  return T;
};
function shrink(file, max, qual) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth*s); c.height = Math.round(im.naturalHeight*s);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", qual));
    };
    im.onerror = () => { URL.revokeObjectURL(url); bad(new Error("Foto tidak bisa dibuka")); };
    im.src = url;
  });
}
function openScan() { $("camIn").value = ""; $("camIn").click(); }
$("camIn").addEventListener("change", async () => {
  const f = $("camIn").files && $("camIn").files[0]; if (!f) return;
  try {
    SC.img = await shrink(f, 1280, 0.82); SC.thumb = await shrink(f, 240, 0.7);
  } catch (e) { toast("Foto tidak bisa dibuka"); return; }
  SC.meal = meal; SC.res = null; SC.err = "";
  $("scan").hidden = false; document.body.style.overflow = "hidden";
  $("sImg").src = SC.img; runScan("");
});
async function runScan(hint) {
  SC.busy = true; SC.err = ""; scanUI();
  let data = null, demoWhy = "";
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json", "x-app-key": P.code || "" }, body: JSON.stringify({ image: SC.img, hint, jam: MEALS[SC.meal] }) });
    const ct = r.headers.get("content-type") || "";
    if (!ct.includes("json")) { if (r.status === 404 || r.status === 405 || r.status === 501) demoWhy = `Server AI tidak ditemukan di ${location.host || "halaman ini"} (kode ${r.status}).`; else SC.err = r.status === 504 ? "Server terlalu lama menunggu AI (kode 504). Coba lagi." : `Server AI error (kode ${r.status}). Coba lagi.`; }
    else { const j = await r.json(); if (r.ok) data = j; else if (r.status === 503) demoWhy = j.error; else SC.err = j.error || "Gagal menganalisis."; }
  } catch (e) { if (!navigator.onLine) SC.err = "Tidak ada internet. Coba lagi saat online."; else demoWhy = "Server AI tidak bisa dihubungi."; }
  if (!data && demoWhy) data = Object.assign({}, DEMO, { why: demoWhy });
  SC.busy = false;
  if (data) { SC.res = data; SC.q = data.items.map(() => 1); }
  scanUI();
}
function scanUI() {
  $("sBeam").hidden = !SC.busy; $("sPhoto").classList.toggle("busy", SC.busy);
  $("sStat").textContent = SC.busy ? "Membaca makanan…" : "";
  const B = $("sBody");
  if (SC.busy) { B.innerHTML = `<div class="sload"><i></i><i></i><i></i><p>Mengenali makanan, memperkirakan porsi, dan menghitung gizi…</p></div>`; return; }
  if (SC.err && !SC.res) { B.innerHTML = `<div class="serr"><b>${esc(SC.err)}</b><button class="pri wide" id="sAgain">Coba lagi</button></div>`; return; }
  const R = SC.res; if (!R) { B.innerHTML = ""; return; }
  if (R.jenis === "bukan_makanan" || !R.items.length) { B.innerHTML = `<div class="serr"><b>Tidak terlihat makanan atau minuman</b><p>${esc(R.ringkasan || "")}</p><button class="pri wide" id="sRe2">Foto ulang</button></div>`; return; }
  const T = sumAI(), pT = Math.round(P.w * 1.6);
  const left = P.kcal - (analyze().T.k);
  const worst = Math.max(...R.items.map((it, i) => SC.q[i] > 0 ? it.nilai : 0));
  const avg = R.items.reduce((a, it, i) => a + it.nilai * it.kkal * SC.q[i], 0) / Math.max(1, T.k);
  const g = avg < 0.8 ? "A" : avg < 1.6 ? "B" : avg < 2.4 ? "C" : avg < 3.2 ? "D" : "E";
  B.innerHTML = `${R.demo ? `<div class="sdemo"><b>Mode contoh</b> · ${esc(R.why || "")} Hasil di bawah hanya contoh. Lihat README untuk mengaktifkan AI.</div>` : ""}
  <div class="shead"><div><h3>${esc(R.judul)}</h3><span class="sub">${R.items.length} item terdeteksi</span></div><div class="grade g${g}">${g}</div></div>
  <div class="skc"><div><b>${fmt(T.k)}</b><small>kkal</small></div><p>${left - T.k >= 0 ? `Sisa ${fmt(left - T.k)} kkal dari target hari ini` : `Lewat ${fmt(T.k - left)} kkal dari target hari ini`}</p></div>
  <div class="smac">
    <div><b>${fmt(T.p)} g</b><span>Protein</span><i style="--w:${Math.min(100, T.p/pT*100)}%"></i></div>
    <div><b>${fmt(T.c)} g</b><span>Karbo</span><i style="--w:${Math.min(100, T.c/250*100)}%"></i></div>
    <div class="${T.fa > P.kcal*0.3/9*0.5 ? "hi" : ""}"><b>${fmt(T.fa)} g</b><span>Lemak</span><i style="--w:${Math.min(100, T.fa/(P.kcal*0.3/9)*100)}%"></i></div>
    <div class="${T.su > 12 ? "hi" : ""}"><b>${fmt(T.su)} g</b><span>Gula</span><i style="--w:${Math.min(100, T.su/25*100)}%"></i></div>
  </div>
  <div class="sverd ${worst >= 3 ? "bad" : worst >= 2 ? "warn" : "good"}"><p>${esc(R.ringkasan)}</p>${R.saran ? `<p class="fix">${esc(R.saran)}</p>` : ""}</div>
  <h4>Rincian <small>atur porsi bila perlu</small></h4>
  ${R.items.map((it, i) => { const q = SC.q[i]; return `<div class="sitem${q ? "" : " off"}">
    <div class="sit1"><span class="tag ${RCLS[it.nilai]}">${RLBL[it.nilai]}</span><b>${esc(it.nama)}</b><em>${fmt(it.kkal*q)} kkal</em></div>
    <div class="sit2">${esc(it.porsi)}${it.yakin < 0.6 ? ` · <span class="unsure">kurang yakin</span>` : ""}</div>
    <div class="sit3"><span>P ${r1(it.protein*q)} g</span><span>K ${r1(it.karbo*q)} g</span><span>L ${r1(it.lemak*q)} g</span><span>Gula ${r1(it.gula*q)} g</span><span>Na ${fmt(it.natrium*q)} mg</span></div>
    ${it.alasan ? `<p class="why">${esc(it.alasan)}</p>` : ""}${it.ganti && it.nilai >= 2 ? `<p class="swap">Lebih baik: ${esc(it.ganti)}</p>` : ""}
    <div class="sq"><button data-sq="${i}:-0.5" aria-label="Kurangi porsi">−</button><b>${q ? "×" + qfmt(q) : "Tidak dimakan"}</b><button data-sq="${i}:0.5" aria-label="Tambah porsi">+</button></div>
  </div>`; }).join("")}
  <details class="sfix"><summary>Hasil kurang tepat? Beri koreksi</summary>
    <textarea id="sHint" rows="2" maxlength="300" placeholder="mis. ini lele bakar, nasinya setengah porsi, tehnya tawar"></textarea>
    <button class="sec wide" id="sRedo">Analisis ulang</button>
  </details>
  <div class="seg meal" role="group" aria-label="Waktu makan">${MEALS.map((m, i) => `<button data-sm="${i}" aria-pressed="${i === SC.meal}">${m}</button>`).join("")}</div>
  <button class="logbtn" id="sSave">Catat ke jurnal · ${fmt(T.k)} kkal</button>
  <p class="note">Angka adalah perkiraan AI dari foto. ${SC.err ? esc(SC.err) : ""}</p>`;
}
function closeScan() { $("scan").hidden = true; document.body.style.overflow = ""; SC.res = null; SC.img = null; }
function saveScan() {
  const R = SC.res; if (!R) return;
  const sid = "p" + Date.now();
  S.photos = S.photos || {}; S.photos[sid] = SC.thumb;
  let n = 0;
  R.items.forEach((it, i) => {
    const q = SC.q[i]; if (!q) return; n++;
    S.eaten.push({ id: sid + "|" + i, q, m: SC.meal, ph: sid, f: { id: sid + "|" + i, n: it.nama, cat: "Foto", por: it.porsi, k: it.kkal, p: it.protein, c: it.karbo, fa: it.lemak, su: it.gula, na: it.natrium, r: it.nilai, fl: (it.flags || []).join(""), why: it.alasan, swap: it.ganti, ai: true } });
  });
  if (!n) { toast("Tidak ada item yang dicatat"); return; }
  if (!saveDay()) { delete S.photos[sid]; saveDay(); }
  closeScan(); meal = SC.meal; render(); toast(`${n} item dicatat dari foto`);
}
$("scan").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  e.stopPropagation();
  if (b.id === "sClose") closeScan();
  else if (b.id === "sRetake" || b.id === "sRe2") openScan();
  else if (b.id === "sAgain") runScan("");
  else if (b.id === "sRedo") runScan($("sHint").value.trim());
  else if (b.id === "sSave") saveScan();
  else if (b.dataset.sq) { const [i, d] = b.dataset.sq.split(":"); SC.q[+i] = Math.max(0, Math.min(5, SC.q[+i] + +d)); scanUI(); }
  else if (b.dataset.sm !== undefined) { SC.meal = +b.dataset.sm; scanUI(); }
});
function renderPlate() {
  const el = $("plate"), A = analyze();
  const ph = Object.keys(S.photos || {}).filter(k => S.eaten.some(e => e.ph === k)).reverse();
  el.hidden = !A.items.length;
  if (!A.items.length) return;
  el.innerHTML = `<div class="plh"><div><div class="sub">Makan hari ini</div><b>${fmt(A.T.k)}</b> <span class="sub">/ ${fmt(P.kcal)} kkal · protein ${fmt(A.T.p)} g</span></div><div class="grade g${A.grade}">${A.grade}</div></div>
  ${ph.length ? `<div class="phs">${ph.map(k => `<img src="${S.photos[k]}" alt="Foto makanan">`).join("")}</div>` : ""}
  ${A.issues[0] && A.issues[0].sev !== "good" ? `<p class="pltip">${esc(A.issues[0].title)}</p>` : ""}
  <button class="sec wide" data-v="food">Lihat evaluasi lengkap</button>`;
}

/* ---------- Gym ---------- */
const ANIM = window.MH_ANIM || {}, MUS = window.MH_MUS || {}, MUSN = window.MH_MUSNAME || {}, BW = new Set(window.MH_BW || []);
const HOTSEG = { chest:"chest", abs:"abs", oblique:"abs", traps:"back", upperback:"back", lats:"back", lowerback:"back", delt:"delt", reardelt:"delt", biceps:"ua", triceps:"ua", forearm:"fa", glutes:"glute", quads:"th", hams:"th", calves:"sh" };
const specOf = id => ANIM[id] ? { ...ANIM[id], hot: (MUS[id] || []).map(m => HOTSEG[m]) } : null;
const figSvg = (id, k, cls = "") => { const s = specOf(id); return s ? `<svg class="${cls}" viewBox="0 -30 300 230" aria-hidden="true">${MHFig.svg(s, k)}</svg>` : ""; };
const repNum = r => { const m = String(r).match(/\d+/g); return m ? +m[m.length > 1 ? 1 : 0] : 10; };
const repUnit = r => /dtk/.test(r) ? "detik" : /mnt/.test(r) ? "menit" : "rep";
let gymSel = wd(new Date());
const tkey = () => dkey(new Date());
const logsFor = id => { const k = tkey(); G.logs[k] = G.logs[k] || {}; return G.logs[k][id] = G.logs[k][id] || []; };
const doneSets = id => ((G.logs[tkey()] || {})[id] || []).filter(s => s && s[2]).length;
const lastPerf = exId => {
  const k = tkey();
  const ds = Object.keys(G.logs).filter(d => d < k && G.logs[d][exId] && G.logs[d][exId].some(s => s && s[2])).sort();
  if (!ds.length) return null;
  const d = ds[ds.length - 1], sets = G.logs[d][exId].filter(s => s && s[2]);
  const best = sets.reduce((a, s) => (+s[0] || 0) > (+a[0] || 0) ? s : a, sets[0]);
  return { d, kg: best[0], reps: best[1] };
};
const sessTargets = s => { const c = {}; s[2].forEach(([id]) => (MUS[id] || []).forEach((m, i) => c[m] = (c[m] || 0) + (i === 0 ? 2 : 1))); return Object.keys(c).sort((a, b) => c[b] - c[a]); };
const sessMins = s => Math.round(s[2].reduce((a, e) => a + e[1] * ((/mnt/.test(e[2]) ? repNum(e[2]) * 60 : 45) + e[3]), 0) / 60) + 8;

function renderGym() {
  const sc = sched(), ti = wd(new Date());
  $("progs").innerHTML = Object.entries(PROGS).map(([k, p]) => `<button data-prog="${k}" aria-pressed="${!G.custom && G.prog === k}">${p[0]} · ${p[1]}</button>`).join("") + (G.custom ? `<button aria-pressed="true" data-prog="custom">Jadwal saya</button>` : "");
  $("week").innerHTML = DAYS.map((d, i) => { const s = SESS[i === ti && G.daySess[tkey()] ? G.daySess[tkey()] : sc[i]] || SESS.rest; return `<button class="day${i === ti ? " today" : ""}${s === SESS.rest ? " rest" : ""}" data-day="${i}" aria-pressed="${i === gymSel}"><span>${d.slice(0,3)}</span><b>${new Date(Date.now() + (i - ti) * 864e5).getDate()}</b><small>${s[0]}</small></button>`; }).join("");
  const isToday = gymSel === ti;
  const sid = isToday ? (G.daySess[tkey()] || sc[ti]) : sc[gymSel], s = SESS[sid] || SESS.rest;
  const tom = SESS[sc[(ti + 1) % 7]] || SESS.rest;
  const label = isToday ? "Hari ini" : gymSel === (ti + 1) % 7 ? "Besok" : DAYS[gymSel];
  const nSets = s[2].reduce((a, e) => a + e[1], 0), tg = sessTargets(s);
  const g = gymCount();
  $("sessHead").innerHTML = `<div class="glabel">${label}</div><h3>${s[2].length ? s[1].split(/, | dan /).map(w => w[0].toUpperCase() + w.slice(1)).join(" · ") : s[0]}</h3><div class="gsub">${s[0]}${s[2].length ? ` · ${s[2].length} gerakan` : ""}</div>
    ${s[2].length ? `<div class="gmap"><div class="bm">${MHFig.bodyMap(tg)}</div><div class="tg"><div class="glabel">Target hari ini</div><ul>${tg.slice(0, 6).map(m => `<li>${MUSN[m]}</li>`).join("")}</ul></div></div>
    <div class="gchips"><span>⏱ ±${sessMins(s)} menit</span><span>☰ ${s[2].length} gerakan</span><span>↻ ${nSets} set</span></div>
    ${isToday && g.total ? `<div class="gprog"><div class="bar"><i style="width:${g.done / g.total * 100}%"></i></div><span>${g.done}/${g.total} set</span></div>` : ""}`
    : `<p class="gsub" style="margin-top:12px">Otot tumbuh saat istirahat. Jalan santai 20–30 menit, peregangan, tidur 7–9 jam, dan cukupi protein.</p>`}
    <div class="gtom">Besok: <b>${tom[0]}</b>${tom[2].length ? " · " + tom[1] : ""}</div>`;
  $("exSub").textContent = s[2].length ? `${s[2].length} gerakan` : "";
  $("exList").innerHTML = s[2].map(([id, sets, reps], n) => {
    const x = EXL[id]; if (!x) return "";
    const d = isToday ? doneSets(id) : 0;
    return `<button class="exrow${d >= sets ? " done" : ""}" data-openex="${n}" data-sid="${sid}"><span class="exnum">${n + 1}</span><span class="exthumb">${figSvg(id, 0.65)}</span><span class="exinfo"><b>${x[0]}</b><span>${sets} × ${reps}${repUnit(reps) === "rep" ? " rep" : ""} · ${MUSN[(MUS[id] || [])[0]] || ""}</span>${d ? `<span class="exdone">${d}/${sets} set selesai</span>` : ""}</span><span class="exgo" aria-hidden="true">›</span></button>`;
  }).join("");
  const started = isToday && g.done > 0;
  $("startBar").hidden = !s[2].length;
  $("startW").dataset.sid = sid;
  $("startW").innerHTML = isToday ? (g.total && g.done >= g.total ? "Latihan selesai ✓ Lihat lagi" : started ? "Lanjutkan latihan ▶" : "Mulai latihan ▶") : `Latih ${s[0]} sekarang ▶`;
  const opts = Object.entries(SESS).map(([k, v]) => [k, v[0] + (v[2].length ? " · " + v[1] : "")]);
  $("sched").innerHTML = DAYS.map((d, i) => `<label>${d}<select data-sch="${i}">${opts.map(([k, n]) => `<option value="${k}"${sc[i] === k ? " selected" : ""}>${n}</option>`).join("")}</select></label>`).join("");
}

/* ---------- Layar latihan (player) ---------- */
const W = { sid: null, i: 0, start: 0, raf: 0, restEnd: 0, restDur: 0, kg: {}, reps: {}, clockT: 0 };
const curEx = () => SESS[W.sid][2][W.i];
function openPlayer(sid, i) {
  W.sid = sid; W.i = i || 0;
  const firstOpen = !G.daySess[tkey()] || G.daySess[tkey()] !== sid;
  G.daySess[tkey()] = sid; G.wStart = G.wStart && G.wStartDay === tkey() && !firstOpen ? G.wStart : Date.now(); G.wStartDay = tkey(); saveGym();
  if (i === undefined) { const k = SESS[sid][2].findIndex(([id, sets]) => doneSets(id) < sets); W.i = k < 0 ? 0 : k; }
  $("player").hidden = false; $("player").scrollTop = 0; document.body.classList.add("noscroll");
  $("pSum").hidden = true; $("pMain").hidden = false;
  renderPlayer(); loop();
  clearInterval(W.clockT); W.clockT = setInterval(() => { $("pClock").textContent = clock((Date.now() - G.wStart) / 1000); restUI(); }, 250);
}
function closePlayer() {
  $("player").hidden = true; document.body.classList.remove("noscroll");
  cancelAnimationFrame(W.raf); clearInterval(W.clockT); W.restEnd = 0; $("pRest").hidden = true;
  renderGym(); render();
}
function loop() {
  cancelAnimationFrame(W.raf);
  const id = curEx()[0], spec = specOf(id), svg = $("pFig");
  if (!spec) { svg.innerHTML = ""; return; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = 0; const t0 = performance.now();
  const f = now => {
    if (now - last > 32) { last = now; const ph = ((now - t0) / 2600) % 1; const k = still ? 1 : (1 - Math.cos(ph * 2 * Math.PI)) / 2; svg.innerHTML = MHFig.svg(spec, k); }
    if (!$("player").hidden) W.raf = requestAnimationFrame(f);
  };
  W.raf = requestAnimationFrame(f);
}
function renderPlayer() {
  const S2 = SESS[W.sid], [id, sets, reps, rest] = curEx(), x = EXL[id], L = logsFor(id);
  const done = L.filter(s => s && s[2]).length, bw = BW.has(id), lp = lastPerf(id), unit = repUnit(reps);
  const lastDone = [...L].reverse().find(s => s && s[2]);
  if (W.kg[id] == null) W.kg[id] = lastDone ? +lastDone[0] || 0 : lp ? +lp.kg || 0 : 0;
  if (W.reps[id] == null) W.reps[id] = lastDone ? +lastDone[1] || repNum(reps) : repNum(reps);
  $("pSess").textContent = `${S2[0]} · ${W.i + 1}/${S2[2].length}`;
  $("pThumbs").innerHTML = S2[2].map(([eid, es], n) => `<button class="pth${n === W.i ? " on" : ""}${doneSets(eid) >= es ? " ok" : ""}" data-jump="${n}" aria-label="${EXL[eid] ? EXL[eid][0] : eid}">${figSvg(eid, 0.65)}${doneSets(eid) >= es ? '<i aria-hidden="true">✓</i>' : ""}</button>`).join("");
  const box = $("pThumbs"), th = box.children[W.i]; if (th) box.scrollTo({ left: th.offsetLeft - box.clientWidth / 2 + th.clientWidth / 2, behavior: "smooth" });
  $("pName").textContent = x[0];
  $("pMeta").textContent = `${reps} ${unit === "rep" ? "rep" : ""} · ${done >= sets ? "semua set selesai" : `set ${Math.min(done + 1, sets)} dari ${sets}`}${rest ? ` · istirahat ${clock(rest)}` : ""}`;
  $("pMus").innerHTML = (MUS[id] || []).map((m, n) => `<span class="${n === 0 ? "pri" : ""}">${MUSN[m]}</span>`).join("") + `<span>${x[2]}</span>`;
  $("pKgBox").hidden = bw;
  $("pKg").textContent = (W.kg[id] || 0).toLocaleString("id-ID");
  $("pRep").textContent = W.reps[id]; $("pRepU").textContent = unit;
  $("pDots").innerHTML = Array.from({ length: Math.max(sets, L.length) }, (_, k) => { const s = L[k]; return `<button class="dot2${s && s[2] ? " on" : ""}" data-undo="${k}" aria-label="Set ${k + 1}${s && s[2] ? " selesai, ketuk untuk batal" : ""}">${s && s[2] ? "✓" : k + 1}</button>`; }).join("") + `<button class="dot2 plus" id="pPlus" aria-label="Tambah set">+</button>`;
  $("pLast").textContent = lp ? `Terakhir: ${bw ? "" : (lp.kg || 0) + " kg × "}${lp.reps || "–"} ${unit}` : "Pertama kali: mulai dari beban yang terasa ringan–sedang.";
  $("pLog").textContent = done >= sets ? (W.i < S2[2].length - 1 ? "Gerakan berikutnya →" : "Selesaikan latihan") : `Catat set ${done + 1}`;
  $("pHow").innerHTML = `<summary>Cara melakukan</summary><ol>${x[3].map(t => `<li>${t}</li>`).join("")}</ol><p>Hindari: ${x[4]}</p>`;
  $("pPrev").disabled = W.i === 0; $("pNext").disabled = W.i >= S2[2].length - 1;
}
function goEx(i) { W.i = Math.max(0, Math.min(i, SESS[W.sid][2].length - 1)); renderPlayer(); loop(); $("player").scrollTo({ top: 0, behavior: "smooth" }); }
function logSet() {
  const S2 = SESS[W.sid], [id, sets, , rest] = curEx(), L = logsFor(id);
  const done = L.filter(s => s && s[2]).length;
  if (done >= sets) { if (W.i < S2[2].length - 1) goEx(W.i + 1); else finishWorkout(); return; }
  const k = L.findIndex(s => !s || !s[2]); const at = k < 0 ? L.length : k;
  L[at] = [BW.has(id) ? null : W.kg[id], W.reps[id], true, Date.now()];
  saveGym();
  const nowDone = done + 1;
  const allDone = S2[2].every(([eid, es]) => doneSets(eid) >= es);
  if (allDone) { finishWorkout(); return; }
  if (nowDone >= sets) { toast(`${EXL[id][0]} selesai`); const nx = S2[2].findIndex(([eid, es], n) => n > W.i && doneSets(eid) < es); goEx(nx < 0 ? S2[2].findIndex(([eid, es]) => doneSets(eid) < es) : nx); }
  else renderPlayer();
  startRest(rest);
  render();
}
function startRest(sec) { if (!sec) return; W.restDur = sec; W.restEnd = Date.now() + sec * 1000; $("pRest").hidden = false; restUI(); }
function restUI() {
  if (!W.restEnd) return;
  const left = Math.max(0, (W.restEnd - Date.now()) / 1000);
  $("pRestT").textContent = clock(Math.ceil(left));
  const c = 2 * Math.PI * 52; $("pRestRing").style.strokeDasharray = c; $("pRestRing").style.strokeDashoffset = c * (1 - left / W.restDur);
  $("pRestNext").textContent = `Berikutnya: ${EXL[curEx()[0]][0]}`;
  if (left <= 0) { W.restEnd = 0; $("pRest").hidden = true; toast("Waktunya set berikutnya 💪"); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} }
}
function finishWorkout() {
  const S2 = SESS[W.sid], k = tkey(), lg = G.logs[k] || {};
  let sets = 0, vol = 0; const prs = [];
  S2[2].forEach(([id]) => { const L = (lg[id] || []).filter(s => s && s[2]); sets += L.length; L.forEach(s => vol += (+s[0] || 0) * (+s[1] || 0)); const lp = lastPerf(id), mx = Math.max(0, ...L.map(s => +s[0] || 0)); if (lp && mx > (+lp.kg || 0)) prs.push(`${EXL[id][0]}: ${mx} kg (sebelumnya ${lp.kg} kg)`); });
  const dur = (Date.now() - (G.wStart || Date.now())) / 1000;
  W.restEnd = 0; $("pRest").hidden = true; $("pMain").hidden = true; $("pSum").hidden = false;
  $("pSum").innerHTML = `<div class="sumicon">🏆</div><h3>Latihan selesai!</h3><p class="gsub">${S2[0]} · ${S2[1]}</p>
    <div class="sumgrid"><div><b>${clock(dur)}</b><span>Durasi</span></div><div><b>${sets}</b><span>Set</span></div><div><b>${fmt(vol)}</b><span>Volume (kg)</span></div></div>
    ${prs.length ? `<div class="prs"><b>Rekor baru</b>${prs.map(p => `<span>${esc(p)}</span>`).join("")}</div>` : `<p class="gsub">Lain kali coba naikkan beban 2,5 kg bila semua set terasa ringan.</p>`}
    <p class="gsub">Makan protein 20–40 g dalam 2 jam ke depan untuk pemulihan otot.</p>
    <button class="logbtn" id="pDone">Selesai</button>`;
  render();
}
$("player").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const id = W.sid ? curEx()[0] : null;
  if (b.id === "pClose" || b.id === "pDone") closePlayer();
  else if (b.id === "pFinish") finishWorkout();
  else if (b.id === "pPrev") goEx(W.i - 1);
  else if (b.id === "pNext") goEx(W.i + 1);
  else if (b.dataset.jump !== undefined) goEx(+b.dataset.jump);
  else if (b.id === "pLog") logSet();
  else if (b.dataset.st) {
    const [f, d] = b.dataset.st.split(":");
    if (f === "kg") W.kg[id] = Math.max(0, Math.round(((W.kg[id] || 0) + +d) * 10) / 10);
    else W.reps[id] = Math.max(1, (W.reps[id] || 0) + +d * (repUnit(curEx()[2]) === "detik" ? 5 : 1));
    renderPlayer();
  }
  else if (b.dataset.undo !== undefined) { const L = logsFor(id), s = L[+b.dataset.undo]; if (s && s[2]) { s[2] = false; saveGym(); renderPlayer(); render(); toast("Set dibatalkan"); } }
  else if (b.id === "pPlus") { const L = logsFor(id); L.length = Math.max(L.length, curEx()[1]); L.push(null); saveGym(); renderPlayer(); }
  else if (b.id === "pRestSkip") { W.restEnd = 0; $("pRest").hidden = true; }
  else if (b.id === "pRestAdd") { W.restEnd += 30000; W.restDur += 30; restUI(); }
});
$("exList").addEventListener("click", e => { const b = e.target.closest("[data-openex]"); if (b) openPlayer(b.dataset.sid, +b.dataset.openex); });
$("startW").onclick = () => openPlayer($("startW").dataset.sid);
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.sch !== undefined) { const sc = [...sched()]; sc[+t.dataset.sch] = t.value; G.custom = sc; delete G.daySess[tkey()]; saveGym(); renderGym(); render(); }
});

/* ---------- Pedometer (sensor gerak) ---------- */
let pedoOn = false, lp = 9.8, base = 9.8, above = false, lastStep = 0;
function onMotion(e) {
  const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
  const mag = Math.sqrt(a.x*a.x + a.y*a.y + a.z*a.z);
  lp = lp*0.75 + mag*0.25;          // haluskan getaran kecil
  base = base*0.98 + lp*0.02;       // garis dasar (gravitasi + postur)
  const now = performance.now();
  if (!above && lp > base + 1.3) {
    above = true;
    const gap = now - lastStep;
    if (gap > 270) { lastStep = now; S.steps++; if (S.steps % 5 === 0) render(); else $("steps").textContent = fmt(S.steps); }
  } else if (above && lp < base + 0.3) above = false;
}
async function startPedo() {
  if (typeof DeviceMotionEvent === "undefined") { toast("Perangkat ini tidak punya sensor gerak"); return false; }
  try {
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      const r = await DeviceMotionEvent.requestPermission();
      if (r !== "granted") { toast("Izin sensor gerak ditolak"); return false; }
    }
  } catch (e) { toast("Buka dari Layar Utama (https) untuk izin sensor"); return false; }
  window.addEventListener("devicemotion", onMotion);
  pedoOn = true; return true;
}
function stopPedo() { window.removeEventListener("devicemotion", onMotion); pedoOn = false; render(); }
$("walk").onclick = async () => {
  if (pedoOn) { stopPedo(); $("walk").textContent = "Mulai hitung langkah"; $("walk").classList.remove("live"); return; }
  if (await startPedo()) { $("walk").textContent = "Menghitung… ketuk untuk berhenti"; $("walk").classList.add("live"); toast("Simpan HP di saku atau genggam saat berjalan"); }
};
$("plus").onclick = () => { S.steps += 100; render(); };

/* ---------- Peta ---------- */
let map = null, liveLine = null, meDot = null, viewLine = null;
function ensureMap() {
  if (map || typeof L === "undefined") { if (map) setTimeout(() => map.invalidateSize(), 50); return; }
  map = L.map("map", { zoomControl: false, attributionControl: true }).setView([-6.2183, 106.8022], 14);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  liveLine = L.polyline([], { color: "#ff5a1f", weight: 6, lineCap: "round", lineJoin: "round" }).addTo(map);
  meDot = L.circleMarker([0,0], { radius: 8, color: "#fff", weight: 3, fillColor: "#1e6bff", fillOpacity: 1 });
}
function showRoute(pts) {
  ensureMap(); if (!map) return;
  if (viewLine) { map.removeLayer(viewLine); viewLine = null; }
  if (pts.length > 1) { viewLine = L.polyline(pts.map(p => [p[0],p[1]]), { color: "#ff5a1f", weight: 6, lineCap: "round" }).addTo(map); map.fitBounds(viewLine.getBounds(), { padding: [30,30] }); }
}

/* ---------- Rekam lari (GPS) ---------- */
// R.state: idle | running | paused
let R = load("mh_active", null) || { state: "idle" };
let watchId = null, tick = null, wake = null, lastFix = 0, demoT = null, finishArm = 0;
const fresh = () => ({ state: "running", start: Date.now(), moving: 0, resumedAt: Date.now(), seg: 0, dist: 0, pts: [], splits: [] });
const elapsed = () => (R.moving || 0) + (R.state === "running" ? (Date.now() - R.resumedAt)/1000 : 0);
const saveActive = () => { if (R.state === "running") { R.moving = elapsed(); R.resumedAt = Date.now(); } store("mh_active", R.state === "idle" ? null : R); };

function setGps(cls, txt) { const g = $("gps"); g.className = "gps " + cls; g.querySelector("span").textContent = txt; }
function onPos(p) {
  lastFix = Date.now();
  const c = p.coords, acc = Math.round(c.accuracy);
  setGps(acc <= 20 ? "ok" : "weak", `GPS ±${acc} m`);
  const pt = [c.latitude, c.longitude, c.altitude == null ? null : Math.round(c.altitude*10)/10, p.timestamp || Date.now(), R.seg || 0];
  if (map) { meDot.setLatLng([pt[0],pt[1]]); if (!map.hasLayer(meDot)) { meDot.addTo(map); map.setView([pt[0],pt[1]], 16); } }
  if (R.state !== "running" || acc > 35) return;
  const prev = R.pts[R.pts.length-1];
  if (prev && prev[4] === pt[4]) {
    const d = hav(prev, pt), dt = (pt[3]-prev[3])/1000;
    if (d < 3) return;                       // abaikan getaran GPS saat diam
    if (dt > 0 && d/dt > 12) return;          // lompatan tidak wajar (>43 km/j)
    R.dist += d;
  }
  R.pts.push(pt);
  while (R.dist >= (R.splits.length+1)*1000) { const t = elapsed(); R.splits.push(t - R.splits.reduce((a,b)=>a+b,0)); toast(`Km ${R.splits.length} · ${clock(R.splits[R.splits.length-1])}`); }
  if (map) { liveLine.addLatLng([pt[0],pt[1]]); map.panTo([pt[0],pt[1]], { animate: true }); }
  if (R.pts.length % 5 === 0) saveActive();
}
function onPosErr(e) {
  if (e.code === 1) setGps("", "Izin lokasi ditolak");
  else setGps("weak", "Mencari sinyal GPS…");
}
function startGps() {
  if (watchId != null) return;
  if (!("geolocation" in navigator)) { setGps("", "GPS tidak tersedia"); return; }
  setGps("weak", "Mencari sinyal GPS…");
  watchId = navigator.geolocation.watchPosition(onPos, onPosErr, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}
function stopGps() { if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; }
async function keepAwake(on) {
  try {
    if (on && "wakeLock" in navigator && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => wake = null); }
    if (!on && wake) { await wake.release(); wake = null; }
  } catch (e) {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && R.state === "running") keepAwake(true); });

function runUI() {
  const t = elapsed();
  $("rDist").textContent = km(R.dist || 0);
  $("rTime").textContent = clock(t);
  $("rPace").textContent = R.state === "idle" ? "–:–" : pace(t, R.dist);
  // pace sekarang: 30 detik terakhir
  let cur = "–:–";
  if (R.state === "running" && R.pts.length > 2) {
    const end = R.pts[R.pts.length-1]; let d = 0, i = R.pts.length-1;
    while (i > 0 && end[3] - R.pts[i-1][3] < 30000 && R.pts[i-1][4] === end[4]) { d += hav(R.pts[i-1], R.pts[i]); i--; }
    cur = pace((end[3]-R.pts[i][3])/1000, d);
  }
  $("rNow").textContent = cur;
  const c = $("ctrl");
  const want = R.state;
  if (c.dataset.s !== want) {
    c.dataset.s = want;
    c.innerHTML = want === "idle" ? `<button class="go" id="bStart">Mulai lari</button>`
      : want === "running" ? `<button class="sec" id="bPause">Jeda</button><button class="stop" id="bStop">Selesai</button>`
      : `<button class="go" id="bResume">Lanjut</button><button class="stop" id="bStop">Selesai</button>`;
  }
  const sc = $("splitsCard"); sc.hidden = !(R.splits && R.splits.length);
  if (!sc.hidden) { const mx = Math.max(...R.splits); $("splits").innerHTML = R.splits.map((s,i) => `<div class="sp"><span>Km ${i+1}</span><i style="width:${(s/mx*100).toFixed(0)}%"></i><b>${clock(s)}</b></div>`).join(""); }
}
function startRun() {
  ensureMap();
  if (viewLine) { map.removeLayer(viewLine); viewLine = null; }
  R = fresh(); if (liveLine) liveLine.setLatLngs([]);
  startGps(); keepAwake(true); saveActive();
  tick = setInterval(runUI, 1000); runUI();
  setTimeout(() => { if (R.state === "running" && !lastFix) offerDemo(); }, 9000);
}
function pauseRun() { R.moving = elapsed(); R.state = "paused"; saveActive(); runUI(); }
function resumeRun() { R.state = "running"; R.resumedAt = Date.now(); R.seg++; saveActive(); runUI(); }
function finishRun() {
  if (R.state === "running") R.moving = elapsed();
  clearInterval(tick); tick = null; stopDemo(); keepAwake(false);
  if (R.dist >= 20 && R.pts.length > 1) {
    const run = { id: R.start, start: R.start, dur: Math.round(R.moving), dist: Math.round(R.dist), pts: R.pts, splits: R.splits.map(Math.round), demo: !!R.demo };
    RUNS.unshift(run);
    if (!store("mh_runs", RUNS)) toast("Memori penuh: ekspor & hapus lari lama");
    else toast(`Lari tersimpan: ${km(run.dist)} km`);
  } else toast("Lari terlalu pendek, tidak disimpan");
  R = { state: "idle" }; saveActive(); runUI(); renderHistory(); render();
  if (RUNS[0]) showRoute(RUNS[0].pts);
}
$("ctrl").addEventListener("click", e => {
  const id = e.target.closest("button")?.id;
  if (id === "bStart") startRun();
  else if (id === "bPause") pauseRun();
  else if (id === "bResume") resumeRun();
  else if (id === "bStop") {
    if (Date.now() - finishArm < 3000) { finishArm = 0; finishRun(); }
    else { finishArm = Date.now(); e.target.textContent = "Ketuk lagi"; setTimeout(() => { const b = $("bStop"); if (b) b.textContent = "Selesai"; }, 3000); }
  }
});

/* Demo rute: dipakai bila GPS tidak tersedia (mis. pratinjau di browser) */
function offerDemo() {
  setGps("weak", "GPS belum terkunci");
  $("runNote").innerHTML = 'GPS belum mendapat sinyal. Pastikan izin lokasi aktif dan Anda di ruang terbuka. <button class="sec" id="bDemo" style="min-height:36px;margin-top:8px">Coba dengan rute demo</button>';
}
function stopDemo() { if (demoT) clearInterval(demoT); demoT = null; }
document.addEventListener("click", e => {
  if (e.target.id !== "bDemo") return;
  stopGps(); R.demo = true; $("runNote").textContent = "Mode demo: rute simulasi mengelilingi GBK Senayan.";
  let k = 0; const cx = -6.2183, cy = 106.8022, t0 = Date.now();
  demoT = setInterval(() => {
    const a = k/90*2*Math.PI, j = () => (Math.random()-.5)*0.00003;
    const lat = cx + 0.0042*Math.sin(a) + j(), lon = cy + 0.0058*Math.cos(a) + j();
    onPos({ coords: { latitude: lat, longitude: lon, accuracy: 6, altitude: 12 }, timestamp: t0 + k*5000 });
    // percepat waktu demo: 5 detik nyata per titik
    if (R.state === "running") R.resumedAt -= 4000;
    k++;
  }, 1000);
});

/* ---------- Riwayat & ekspor GPX ---------- */
function gpx(run) {
  const iso = t => new Date(t).toISOString();
  const name = `Lari ${new Date(run.start).toLocaleDateString("id-ID")} ${new Date(run.start).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})}`;
  const segs = []; run.pts.forEach(p => { (segs[p[4]||0] = segs[p[4]||0] || []).push(p); });
  const body = segs.filter(Boolean).map(s => "    <trkseg>\n" + s.map(p => `      <trkpt lat="${p[0].toFixed(7)}" lon="${p[1].toFixed(7)}">${p[2]!=null?`<ele>${p[2]}</ele>`:""}<time>${iso(p[3])}</time></trkpt>`).join("\n") + "\n    </trkseg>").join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Maha Health by Maha Digital" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${esc(name)}</name><time>${iso(run.start)}</time></metadata>\n  <trk>\n    <name>${esc(name)}</name>\n    <type>running</type>\n${body}\n  </trk>\n</gpx>\n`;
}
async function exportRun(run) {
  const d = new Date(run.start), p = n => String(n).padStart(2,"0");
  const fname = `MahaHealth-lari-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.gpx`;
  const blob = new Blob([gpx(run)], { type: "application/gpx+xml" });
  try {
    const file = new File([blob], fname, { type: "application/gpx+xml" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: fname }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("File GPX diunduh");
}
let delArm = { id: null, t: 0 };
function renderHistory() {
  $("runCount").textContent = RUNS.length ? `${RUNS.length} lari · ${km(RUNS.reduce((a,r)=>a+r.dist,0))} km` : "";
  $("history").innerHTML = RUNS.length ? RUNS.map(r => `<div class="card run">${thumb(r.pts,72)}<div class="meta"><span>${esc(new Date(r.start).toLocaleDateString("id-ID",{weekday:"short",day:"numeric",month:"short",year:"numeric"}))} · ${esc(new Date(r.start).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}))}${r.demo?" · demo":""}</span><b>${km(r.dist)} km</b><span>${clock(r.dur)} · ${pace(r.dur,r.dist)} /km</span></div><div class="acts"><button class="sec" data-show="${r.id}">Lihat rute</button><button class="go" data-gpx="${r.id}">Ekspor GPX</button><button class="sec" data-del="${r.id}">Hapus</button></div></div>`).join("")
    : '<div class="card empty">Belum ada lari. Tekan <b>Mulai lari</b> di atas, dan rute Anda akan tersimpan di sini lengkap dengan tombol ekspor GPX.</div>';
}
$("history").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const find = id => RUNS.find(r => String(r.id) === id);
  if (b.dataset.show) { const r = find(b.dataset.show); if (r) { showRoute(r.pts); scrollTo({ top: 0, behavior: "smooth" }); } }
  else if (b.dataset.gpx) { const r = find(b.dataset.gpx); if (r) exportRun(r); }
  else if (b.dataset.del) {
    if (delArm.id === b.dataset.del && Date.now() - delArm.t < 3000) { RUNS = RUNS.filter(r => String(r.id) !== b.dataset.del); store("mh_runs", RUNS); renderHistory(); render(); toast("Lari dihapus"); }
    else { delArm = { id: b.dataset.del, t: Date.now() }; b.textContent = "Ketuk lagi untuk hapus"; }
  }
});

/* ---------- Navigasi & interaksi ---------- */
const TITLES = { today: "Hari ini", run: "Lari", food: "Makanan", gym: "Gym" };
function go(v) {
  if (!TITLES[v]) v = "today";
  Object.keys(TITLES).forEach(n => $("v-" + n).hidden = n !== v);
  document.querySelectorAll("nav button").forEach(b => b.dataset.v === v ? b.setAttribute("aria-current","page") : b.removeAttribute("aria-current"));
  $("ttl").textContent = TITLES[v]; scrollTo(0, 0);
  if (v === "run") { ensureMap(); if (R.state === "idle" && RUNS[0] && !viewLine) showRoute(RUNS[0].pts); startGps(); }
  else if (R.state === "idle") { stopGps(); setGps("", "GPS belum aktif"); }
  if (v === "gym") { gymSel = wd(new Date()); renderGym(); }
  if (history.replaceState) history.replaceState(null, "", "#" + v);
}
document.addEventListener("click", e => {
  const t = e.target.closest("button");
  if (!t) { const row = e.target.closest("[data-open]"); if (row) { openFood = openFood === row.dataset.open ? null : row.dataset.open; renderFood(); } return; }
  const d = t.dataset;
  if (d.w !== undefined) { const i = +d.w; S.water = S.water === i+1 ? i : i+1; render(); }
  else if (d.add) addFood(d.add);
  else if (d.inc !== undefined) { const e2 = S.eaten[+d.inc]; e2.q = r1(e2.q + (e2.f ? 0.5 : 1)); render(); }
  else if (d.dec !== undefined) { const e2 = S.eaten[+d.dec]; e2.q = r1(e2.q - (e2.f ? 0.5 : 1)); if (e2.q <= 0) S.eaten.splice(+d.dec, 1); render(); }
  else if (d.scan) openScan();
  else if (d.m !== undefined) { meal = +d.m; renderFood(); }
  else if (d.cat) { catF = d.cat; renderFood(); }
  else if (d.all) { showAll = true; renderFood(); }
  else if (d.rate !== undefined) { rateF = +d.rate; renderFood(); }
  else if (d.delc) { CUSTOM = CUSTOM.filter(f => f.id !== d.delc); S.eaten = S.eaten.filter(x => x.id !== d.delc); store("mh_custom", CUSTOM); remap(); render(); toast("Dihapus dari daftar"); }
  else if (d.prog) { if (d.prog !== "custom") { G.prog = d.prog; G.custom = null; delete G.daySess[dkey(new Date())]; saveGym(); renderGym(); render(); toast("Program: " + PROGS[d.prog][0]); } }
  else if (d.day !== undefined) { gymSel = +d.day; renderGym(); }
  else if (d.v) go(d.v);
});
$("q").addEventListener("input", renderFood);
$("cf").addEventListener("submit", e => {
  e.preventDefault();
  const n = $("cfN").value.trim(); if (!n) return;
  const v = id => Math.max(0, +$(id).value || 0);
  const f = { id: "c" + Date.now(), n, cat: "Buatan saya", por: "1 porsi", k: v("cfK"), p: v("cfP"), c: v("cfC"), fa: v("cfF"), su: v("cfS"), na: 0, r: +$("cfR").value, fl: "", custom: true };
  CUSTOM.unshift(f); store("mh_custom", CUSTOM); remap();
  e.target.reset(); addFood(f.id);
});
const profIn = () => {
  $("pW").value = P.w; $("pK").value = P.kcal; $("pS").value = P.steps;
  $("pP").textContent = Math.round(P.w * 1.6) + " g/hari"; $("pA").value = P.code || "";
};
$("prof").addEventListener("change", () => {
  const n = (id, lo, hi, d) => { const x = +$(id).value; return x >= lo && x <= hi ? x : d; };
  P.w = n("pW", 30, 250, P.w); P.kcal = n("pK", 1000, 5000, P.kcal); P.steps = n("pS", 1000, 40000, P.steps); P.code = $("pA").value.trim();
  saveProf(); profIn(); render();
});
$("prof").addEventListener("submit", e => e.preventDefault());
// Ganti hari otomatis bila aplikasi dibiarkan terbuka melewati tengah malam
setInterval(() => { if (S.day !== today()) { S = newDay(); prevOn = null; render(); renderGym(); } }, 60000);

/* ---------- Mulai ---------- */
$("date").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
profIn(); render(); renderHistory(); runUI(); renderGym();
const start = (location.hash || "").slice(1);
if (R.state !== "idle") {        // lanjutkan lari yang terputus (mis. aplikasi tertutup)
  go("run");
  if (R.state === "running") { R.resumedAt = Date.now(); } R.seg = (R.seg || 0) + 1;
  if (liveLine) R.pts.forEach(p => liveLine.addLatLng([p[0],p[1]]));
  startGps(); keepAwake(R.state === "running"); tick = setInterval(runUI, 1000); runUI();
  toast("Melanjutkan lari yang belum selesai");
} else if (TITLES[start]) go(start); else if (start === "work") go("gym");

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
})();
