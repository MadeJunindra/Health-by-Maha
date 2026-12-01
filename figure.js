/* Maha Health — figur manekin beranimasi & peta otot (SVG, tanpa gambar eksternal) */
window.MHFig = (() => {
  const LEN = { torso: 54, ua: 30, fa: 28, th: 44, sh: 42, foot: 13 };
  const GROUND = 182;
  const dir = a => { const r = a * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; };
  const mv = (p, v, l) => [p[0] + v[0] * l, p[1] + v[1] * l];
  const lerp = (a, b, k) => a + (b - a) * k;
  const lp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const r1 = n => Math.round(n * 10) / 10;

  // 2-ruas IK: dari P ke target Q, s = arah tekuk sendi
  function ik(P, Q, l1, l2, s) {
    let dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy) || 0.001;
    const mx = l1 + l2 - 0.01;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    const ux = dx / d, uy = dy / d;
    const J = [P[0] + ux * along - uy * h * s, P[1] + uy * along + ux * h * s];
    return [J, [P[0] + dx, P[1] + dy]];
  }

  function mix(A, B, k) {
    const g = (o, key, d) => o[key] !== undefined ? o[key] : d;
    const H = lp(A.H, B.H, k), F = lp(A.F, B.F, k);
    const H2a = g(A, "H2", [A.H[0] - 5, A.H[1] - 1]), H2b = g(B, "H2", [B.H[0] - 5, B.H[1] - 1]);
    const F2a = g(A, "F2", [A.F[0] - 5, A.F[1] - 1]), F2b = g(B, "F2", [B.F[0] - 5, B.F[1] - 1]);
    return {
      h: lp(A.h, B.h, k), t: lerp(g(A, "t", 180), g(B, "t", 180), k), H, F,
      H2: lp(H2a, H2b, k), F2: lp(F2a, F2b, k),
      fd: lerp(g(A, "fd", 90), g(B, "fd", 90), k), fd2: lerp(g(A, "fd2", g(A, "fd", 90)), g(B, "fd2", g(B, "fd", 90)), k),
      eb: g(A, "eb", 1), kb: g(A, "kb", -1), eb2: g(A, "eb2", g(A, "eb", 1)), kb2: g(A, "kb2", g(A, "kb", -1)), front: !!A.front
    };
  }

  const seg = (a, b, w, c) => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const limb = (a, b, w, near, hot) => {
    let s = seg(a, b, w, near ? "#cfd2d8" : "#7d8189");
    if (near) s += seg([a[0] - 1, a[1] - 1.2], [b[0] - 1, b[1] - 1.2], w * 0.4, "#f3f4f6");
    if (hot) s += seg(a, b, w + 6, "rgba(255,90,31,.22)") + seg(a, b, w * 0.72, near ? "url(#mhHot)" : "#b8441c");
    return s;
  };
  const circ = (p, r, fill, extra = "") => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="${fill}" ${extra}/>`;

  function props(P, J, when) {
    let s = "";
    const dark = "#24262b", edge = "#4b4f57";
    if (when === "back") {
      if (P.bench) { const [x, y, w] = P.bench; s += `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="#33363d"/><rect x="${x + 10}" y="${y + 8}" width="6" height="${GROUND - y - 8}" fill="${dark}"/><rect x="${x + w - 16}" y="${y + 8}" width="6" height="${GROUND - y - 8}" fill="${dark}"/>`; }
      if (P.incl) { const [x1, y1, x2, y2] = P.incl; s += seg([x1, y1], [x2, y2], 9, "#33363d") + seg([x1, y1], [x1, GROUND], 6, dark) + seg([(x1 + x2) / 2, (y1 + y2) / 2], [(x1 + x2) / 2 + 6, GROUND], 5, dark); }
      if (P.cable) { const [x, y] = P.cable; s += seg([x, y], [x, GROUND], 7, "#2b2d32") + circ([x, y], 6, edge); }
      if (P.pull !== undefined) s += seg([95, P.pull], [215, P.pull], 5, "#5a5e66") + seg([95, P.pull], [95, GROUND], 5, dark) + seg([215, P.pull], [215, GROUND], 5, dark);
      if (P.pbar) { const [x, y] = P.pbar; s += seg([x - 26, y], [x + 26, y], 6, "#5a5e66") + seg([x + 22, y], [x + 22, GROUND], 5, dark); }
      if (P.step) { const [x, y] = P.step; s += `<rect x="${x - 28}" y="${y}" width="44" height="${GROUND - y}" rx="3" fill="#33363d"/>`; }
      if (P.tread) s += `<path d="M48 ${GROUND - 2} L262 ${GROUND - 18}" stroke="#33363d" stroke-width="10" stroke-linecap="round"/>` + seg([250, GROUND - 18], [262, 40], 6, dark) + seg([262, 40], [232, 52], 6, dark);
      if (P.sled) s += seg([128, GROUND], [262, 50], 6, dark);
      if (P.plate) { const [x, y] = P.plate; s += `<rect x="${x}" y="${y - 22}" width="8" height="44" rx="3" fill="#33363d"/>`; }
    } else {
      const plate = p => circ(p, 21, dark, `stroke="${edge}" stroke-width="3"`) + circ(p, 5, edge);
      if (P.bar) s += seg([J.hand[0] - 6, J.hand[1]], [J.hand[0] + 6, J.hand[1]], 4, "#9aa0a8") + plate(J.hand);
      if (P.barback) s += plate([J.sho[0] - 5, J.sho[1] + 2]);
      if (P.barhip) s += plate([J.hip[0] + 2, J.hip[1] - 12]);
      if (P.db) [J.hand, J.hand2].forEach(p => s += `<rect x="${r1(p[0] - 9)}" y="${r1(p[1] - 3)}" width="18" height="6" rx="2" fill="#6b7079"/><rect x="${r1(p[0] - 10)}" y="${r1(p[1] - 7)}" width="6" height="14" rx="2" fill="${dark}" stroke="${edge}"/><rect x="${r1(p[0] + 4)}" y="${r1(p[1] - 7)}" width="6" height="14" rx="2" fill="${dark}" stroke="${edge}"/>`);
      if (P.cable) s += `<line x1="${P.cable[0]}" y1="${P.cable[1]}" x2="${r1(J.hand[0])}" y2="${r1(J.hand[1])}" stroke="#9aa0a8" stroke-width="1.6"/>` + circ(J.hand, 3.5, "#9aa0a8");
      if (P.sled) s += `<rect x="${r1(J.foot[0] - 4)}" y="${r1(J.foot[1] - 24)}" width="9" height="40" rx="3" fill="#3a3d44" transform="rotate(-40 ${r1(J.foot[0])} ${r1(J.foot[1])})"/>`;
      if (P.wheel) s += circ([J.hand[0], GROUND - 9], 9, dark, `stroke="${edge}" stroke-width="3"`);
      if (P.seat) { const [x, y, w] = P.seat; s += `<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="#3a3d44"/>`; }
    }
    return s;
  }

  // spec: {a, b, p, hot:[...] } ; k: 0..1
  function draw(spec, k) {
    const q = mix(spec.a, spec.b, k), P = spec.p || {}, hot = new Set(spec.hot || []);
    const hip = q.h;
    let sho, out = "";
    const L = LEN;
    let arms, legs;
    if (q.front) {
      sho = [hip[0], hip[1] - L.torso];
      const sR = [sho[0] + 17, sho[1] + 4], sL = [sho[0] - 17, sho[1] + 4], hR = [hip[0] + 9, hip[1] + 2], hL = [hip[0] - 9, hip[1] + 2];
      const mir = p => [2 * hip[0] - p[0], p[1]];
      const [eR, wR] = ik(sR, q.H, L.ua, L.fa, q.eb), [eL, wL] = ik(sL, mir(q.H), L.ua, L.fa, -q.eb);
      const [kR, aR] = ik(hR, q.F, L.th, L.sh, -1), [kL, aL] = ik(hL, mir(q.F), L.th, L.sh, 1);
      arms = [[sL, eL, wL, true], [sR, eR, wR, true]];
      legs = [[hL, kL, aL, true, 270], [hR, kR, aR, true, 90]];
      out += props(P, {}, "back");
      out += seg(sL, sR, 14, "#cfd2d8") + seg(hL, hR, 16, "#cfd2d8");
      legs.forEach(([h, kn, an, , fd]) => { out += limb(h, kn, 15, true, hot.has("th")) + limb(kn, an, 12, true, hot.has("sh")) + seg(an, mv(an, dir(fd), 9), 8, "#cfd2d8"); });
      out += limb(hip, sho, 24, true, false);
      if (hot.has("chest")) out += seg([hip[0], hip[1] - 34], [hip[0], hip[1] - 50], 20, "url(#mhHot)");
      if (hot.has("abs")) out += seg([hip[0], hip[1] - 6], [hip[0], hip[1] - 28], 14, "url(#mhHot)");
      const head = [sho[0], sho[1] - 15];
      out += seg(sho, head, 8, "#cfd2d8") + circ(head, 10.5, "#d8dae0");
      arms.forEach(([s, e, w]) => { out += limb(s, e, 11, true, hot.has("ua")) + limb(e, w, 9, true, hot.has("fa")); if (hot.has("delt")) out += circ(s, 7, "url(#mhHot)"); });
      out += props(P, { hand: wR, hand2: wL, sho, hip, foot: aR }, "front");
      return out;
    }
    const td = dir(q.t);
    sho = mv(hip, td, L.torso);
    const [el, wr] = ik(sho, q.H, L.ua, L.fa, q.eb);
    const [el2, wr2] = ik([sho[0] - 2, sho[1]], q.H2, L.ua, L.fa, q.eb2);
    const [kn, an] = ik(hip, q.F, L.th, L.sh, q.kb);
    const [kn2, an2] = ik([hip[0] - 2, hip[1]], q.F2, L.th, L.sh, q.kb2);
    out += props(P, {}, "back");
    // sisi jauh
    out += limb([hip[0] - 2, hip[1]], kn2, 15, false, hot.has("th")) + limb(kn2, an2, 12, false, hot.has("sh")) + seg(an2, mv(an2, dir(q.fd2), LEN.foot), 7, "#7d8189");
    out += limb([sho[0] - 2, sho[1]], el2, 11, false, hot.has("ua")) + limb(el2, wr2, 9, false, hot.has("fa"));
    // badan
    out += limb(hip, sho, 23, true, false);
    const mid = mv(hip, td, L.torso * 0.5);
    if (hot.has("chest")) out += seg(mv(hip, td, 32), mv(hip, td, 50), 17, "url(#mhHot)");
    if (hot.has("abs")) out += seg(mv(hip, td, 6), mv(hip, td, 28), 15, "url(#mhHot)");
    if (hot.has("back")) out += seg(mv(hip, td, 8), mv(hip, td, 48), 11, "url(#mhHot)");
    if (hot.has("glute")) out += circ(hip, 10, "url(#mhHot)");
    const neck = mv(sho, td, 6), head = mv(sho, td, 17);
    out += seg(sho, neck, 8, "#cfd2d8") + circ(head, 10.5, "#d8dae0") + circ([head[0] - 2, head[1] - 2], 6, "#eef0f3");
    // sisi dekat
    out += limb(hip, kn, 16, true, hot.has("th")) + limb(kn, an, 13, true, hot.has("sh")) + seg(an, mv(an, dir(q.fd), LEN.foot), 8, "#cfd2d8");
    out += limb(sho, el, 12, true, hot.has("ua")) + limb(el, wr, 10, true, hot.has("fa"));
    if (hot.has("delt")) out += circ(sho, 7.5, "url(#mhHot)");
    out += props(P, { hand: wr, hand2: wr2, sho, hip, foot: an, mid }, "front");
    return out;
  }

  const DEFS = `<defs><radialGradient id="mhSpot" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#3a3d44"/><stop offset="1" stop-color="#0d0e10"/></radialGradient><linearGradient id="mhHot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a3d"/><stop offset=".55" stop-color="#ff3b30"/><stop offset="1" stop-color="#c2185b"/></linearGradient></defs>`;
  const stage = (bg = true) => (bg ? `<rect x="0" y="-30" width="300" height="230" fill="url(#mhSpot)"/>` : "") + `<ellipse cx="150" cy="${GROUND + 4}" rx="128" ry="9" fill="#000" opacity=".35"/><rect x="26" y="${GROUND}" width="248" height="6" rx="3" fill="#2b2e35"/>`;
  const svg = (spec, k, bg = true) => DEFS + stage(bg) + draw(spec, k);

  // ---------- Peta otot depan / belakang ----------
  const MUS = {
    front: [
      ["delt", '<ellipse cx="28" cy="38" rx="7" ry="8"/>'],
      ["chest", '<path d="M34 42Q42 37 49 41L49 57Q41 61 34 54Z"/>'],
      ["biceps", '<ellipse cx="23" cy="58" rx="5" ry="12"/>'],
      ["forearm", '<ellipse cx="19" cy="97" rx="4.5" ry="13"/>'],
      ["abs", '<rect x="43" y="62" width="6" height="9" rx="2"/><rect x="43" y="73" width="6" height="9" rx="2"/><rect x="43" y="84" width="6" height="9" rx="2"/>'],
      ["oblique", '<ellipse cx="37" cy="79" rx="3.6" ry="11"/>'],
      ["quads", '<ellipse cx="41" cy="136" rx="8" ry="21"/>'],
      ["calves", '<ellipse cx="38.5" cy="181" rx="4.6" ry="13"/>']
    ],
    back: [
      ["traps", '<path d="M41 31L50 29L50 58L43 46Z"/>'],
      ["reardelt", '<ellipse cx="28" cy="38" rx="7" ry="8"/>'],
      ["triceps", '<ellipse cx="23" cy="60" rx="5" ry="12"/>'],
      ["forearm", '<ellipse cx="19" cy="97" rx="4.5" ry="13"/>'],
      ["upperback", '<path d="M43 48L50 47L50 64L45 62Z"/>'],
      ["lats", '<path d="M33 48Q38 46 43 56L46 86Q39 80 35 66Z"/>'],
      ["lowerback", '<rect x="44" y="80" width="6" height="18" rx="2"/>'],
      ["glutes", '<ellipse cx="42.5" cy="110" rx="9" ry="9"/>'],
      ["hams", '<ellipse cx="41" cy="140" rx="7.5" ry="19"/>'],
      ["calves", '<ellipse cx="39" cy="178" rx="6" ry="14"/>']
    ]
  };
  const BODY = '<circle cx="50" cy="14" r="10"/><path d="M45 22h10v9H45z"/><path d="M30 32Q50 27 70 32L68 64Q66 90 62 100L38 100Q34 90 32 64Z"/><path d="M37 98L63 98L67 113L33 113Z"/>' +
    ["M28 36L22 78","M22 80L17 116","M41 112L39 160","M39 164L39 199"].map((d, i) => `<path d="${d}" stroke="#2e3137" stroke-width="${[12, 10, 17, 12][i]}" stroke-linecap="round" fill="none"/>`).join("") +
    ["M72 36L78 78","M78 80L83 116","M59 112L61 160","M61 164L61 199"].map((d, i) => `<path d="${d}" stroke="#2e3137" stroke-width="${[12, 10, 17, 12][i]}" stroke-linecap="round" fill="none"/>`).join("");
  function bodyMap(active) {
    const on = new Set(active || []);
    const half = side => MUS[side].map(([k, s]) => `<g fill="${on.has(k) ? "url(#mhMus)" : "#4a4e57"}">${s}</g>`).join("");
    const fig = (side, x) => `<g transform="translate(${x} 4)"><g fill="#2e3137">${BODY}</g>${half(side)}<g transform="translate(100 0) scale(-1 1)">${half(side)}</g></g>`;
    return `<svg viewBox="0 0 230 212" role="img" aria-label="Peta otot target"><defs><linearGradient id="mhMus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a3d"/><stop offset="1" stop-color="#e0262b"/></linearGradient></defs>${fig("front", 4)}${fig("back", 126)}<text x="54" y="211" text-anchor="middle" font-size="10" fill="#8b9099">Depan</text><text x="176" y="211" text-anchor="middle" font-size="10" fill="#8b9099">Belakang</text></svg>`;
  }

  return { svg, draw, bodyMap, DEFS };
})();
