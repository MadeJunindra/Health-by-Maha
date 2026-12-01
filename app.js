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

/* ---------- Data ---------- */
const GOAL = 8000;
const FOODS = [
  ["Dada ayam rebus/panggang",165,0],["Ikan kukus / pepes",140,0],["Tempe kukus",160,0],["Tahu kukus",80,0],["Telur rebus",78,0],
  ["Nasi merah (½ piring)",110,0],["Ubi / singkong rebus",120,0],["Oatmeal",150,0],["Sayur bening",45,0],["Gado-gado tanpa kerupuk",250,0],
  ["Pepaya potong",55,0],["Pisang",90,0],["Apel",80,0],["Yogurt tawar",100,0],
  ["Nasi putih (1 piring)",200,1],["Sate ayam + bumbu kacang",320,1],["Rendang (1 potong)",270,1],["Mie ayam",420,1],["Bakso kuah",300,1],
  ["Gorengan (2 buah)",280,2],["Martabak manis (2 potong)",500,2],["Es teh manis",120,2],["Boba milk tea",350,2],["Mi instan goreng",380,2],["Keripik kemasan",270,2]
];
const EXS = [["Pemanasan & peregangan","5 menit"],["Push-up","3 set × 12"],["Squat","3 set × 15"],["Plank","3 set × 30 detik"],["Jalan cepat","20 menit"]];

let S = load("mh_day", null);
if (!S || S.day !== today()) S = { day: today(), steps: 0, water: 0, ex: EXS.map(() => false), eaten: [] };
const saveDay = () => store("mh_day", S);
let RUNS = load("mh_runs", []);

const runKmToday = () => RUNS.filter(r => new Date(r.start).toDateString() === today()).reduce((a, r) => a + r.dist, 0) / 1000;
const BADGES = [
  ["Langkah pertama","2.000 langkah",()=>S.steps>=2000,'<path d="M8 20c-2 0-3-2-3-5s1-6 3-6 3 3 3 6-1 5-3 5zM16 15c-2 0-3-2-3-5s1-6 3-6 3 3 3 6-1 5-3 5z"/>'],
  ["Target tercapai","8.000 langkah",()=>S.steps>=GOAL,'<path d="M6 4h12v5a6 6 0 0 1-12 0zM9 20h6M12 15v5"/>'],
  ["Pelari","Lari 3 km",()=>runKmToday()>=3,'<circle cx="15" cy="4.5" r="2"/><path d="M5 20l4-5 3 2 2-5 4 3M8 11l3-3 4 1 2 3"/>'],
  ["Latihan tuntas","5 gerakan",()=>S.ex.every(Boolean),'<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>'],
  ["Terhidrasi","8 gelas air",()=>S.water>=8,'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'],
  ["Makan bersih","3+ boleh, 0 hindari",()=>{const e=S.eaten.map(i=>FOODS[i][2]);return e.filter(x=>x===0).length>=3&&!e.includes(2)},'<path d="M5 13l4 4L19 7"/>']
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

/* ---------- Render Hari Ini / Makanan / Latihan ---------- */
const ring = (el, r, p) => { const c = 2*Math.PI*r; el.style.strokeDasharray = c; el.style.strokeDashoffset = c*(1-Math.min(Math.max(p,0),1)); };
let prevOn = null, filt = "all";
function render() {
  const done = S.ex.filter(Boolean).length;
  $("steps").textContent = fmt(S.steps); $("goal").textContent = fmt(GOAL);
  $("km").textContent = (S.steps*0.00075 + runKmToday()).toFixed(1).replace(".", ",") + " km";
  $("wo").textContent = done + "/" + EXS.length; $("wt").textContent = S.water + "/8";
  ring($("r1"),88,S.steps/GOAL); ring($("r2"),66,done/EXS.length); ring($("r3"),48,S.water/8);
  const on = BADGES.map(b => b[2]());
  if (prevOn) on.forEach((v,i) => { if (v && !prevOn[i]) toast("Pencapaian baru: " + BADGES[i][0]); });
  prevOn = on;
  $("bcount").textContent = on.filter(Boolean).length + " dari " + BADGES.length;
  $("badges").innerHTML = BADGES.map((b,i) => `<div class="badge${on[i]?" on":""}"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b[3]}</svg></div><p>${b[0]}</p><em>${b[1]}</em></div>`).join("");
  $("water").innerHTML = Array.from({length:8},(_,i) => `<button class="cup${i<S.water?" on":""}" data-w="${i}" aria-label="Gelas ${i+1}"></button>`).join("");
  const kc = S.eaten.reduce((a,i) => a + FOODS[i][1], 0);
  $("kcal").textContent = fmt(kc); $("kbar").style.width = Math.min(kc/1800*100,100) + "%";
  const q = $("q").value.trim().toLowerCase(), lbl = ["Boleh","Batasi","Hindari"];
  $("foods").innerHTML = FOODS.map((f,i)=>[f,i]).filter(([f]) => (filt==="all"||f[2]==filt) && f[0].toLowerCase().includes(q)).map(([f,i]) => {
    const d = S.eaten.includes(i);
    return `<div class="food"><span class="tag t${f[2]}">${lbl[f[2]]}</span><div class="fn"><b>${f[0]}</b><span>± ${f[1]} kkal / porsi</span></div><button class="add${d?" done":""}" data-e="${i}" aria-label="${d?"Hapus":"Catat"} ${f[0]}">${d?"✓":"+"}</button></div>`;
  }).join("") || '<p class="empty">Tidak ada makanan yang cocok.</p>';
  $("exs").innerHTML = EXS.map((e,i) => `<div class="ex${S.ex[i]?" done":""}"><button class="chk${S.ex[i]?" on":""}" data-x="${i}" aria-label="Tandai ${e[0]}">${S.ex[i]?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>':""}</button><div class="fn"><b>${e[0]}</b><span>${e[1]}</span></div></div>`).join("");
  $("wpct").textContent = Math.round(done/EXS.length*100); $("wbar").style.width = done/EXS.length*100 + "%";
  const last = RUNS[0];
  $("lastRun").hidden = !last;
  if (last) $("lastRun").innerHTML = `${thumb(last.pts,64)}<div><div class="sub">Lari terakhir · ${esc(new Date(last.start).toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"short"}))}</div><b style="font-size:20px">${km(last.dist)} km</b> <span class="sub">· ${clock(last.dur)} · ${pace(last.dur,last.dist)} /km</span></div>`;
  saveDay();
}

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
const TITLES = { today: "Hari ini", run: "Lari", food: "Makanan", work: "Latihan" };
function go(v) {
  Object.keys(TITLES).forEach(n => $("v-" + n).hidden = n !== v);
  document.querySelectorAll("nav button").forEach(b => b.dataset.v === v ? b.setAttribute("aria-current","page") : b.removeAttribute("aria-current"));
  $("ttl").textContent = TITLES[v]; scrollTo(0, 0);
  if (v === "run") { ensureMap(); if (R.state === "idle" && RUNS[0] && !viewLine) showRoute(RUNS[0].pts); startGps(); }
  else if (R.state === "idle") { stopGps(); setGps("", "GPS belum aktif"); }
  if (history.replaceState) history.replaceState(null, "", "#" + v);
}
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.w !== undefined) { const i = +t.dataset.w; S.water = S.water === i+1 ? i : i+1; render(); }
  else if (t.dataset.e !== undefined) { const i = +t.dataset.e; S.eaten = S.eaten.includes(i) ? S.eaten.filter(x => x !== i) : [...S.eaten, i]; render(); }
  else if (t.dataset.x !== undefined) { const i = +t.dataset.x; S.ex[i] = !S.ex[i]; render(); }
  else if (t.dataset.f) { filt = t.dataset.f; document.querySelectorAll(".seg button").forEach(b => b.setAttribute("aria-pressed", b === t)); render(); }
  else if (t.dataset.v) go(t.dataset.v);
});
$("q").addEventListener("input", render);
$("reset").onclick = e => {
  if (e.target.dataset.arm && Date.now() - e.target.dataset.arm < 3000) { S = { day: today(), steps: 0, water: 0, ex: EXS.map(() => false), eaten: [] }; prevOn = null; render(); toast("Data hari ini direset"); e.target.textContent = "Reset data hari ini"; delete e.target.dataset.arm; }
  else { e.target.dataset.arm = Date.now(); e.target.textContent = "Ketuk lagi untuk reset"; }
};
// Ganti hari otomatis bila aplikasi dibiarkan terbuka melewati tengah malam
setInterval(() => { if (S.day !== today()) { S = { day: today(), steps: 0, water: 0, ex: EXS.map(() => false), eaten: [] }; prevOn = null; render(); } }, 60000);

/* ---------- Mulai ---------- */
$("date").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
render(); renderHistory(); runUI();
const start = (location.hash || "").slice(1);
if (R.state !== "idle") {        // lanjutkan lari yang terputus (mis. aplikasi tertutup)
  go("run");
  if (R.state === "running") { R.resumedAt = Date.now(); } R.seg = (R.seg || 0) + 1;
  if (liveLine) R.pts.forEach(p => liveLine.addLatLng([p[0],p[1]]));
  startGps(); keepAwake(R.state === "running"); tick = setInterval(runUI, 1000); runUI();
  toast("Melanjutkan lari yang belum selesai");
} else if (TITLES[start]) go(start);

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
})();
