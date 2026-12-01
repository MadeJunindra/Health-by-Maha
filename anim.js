/* Maha Health — pose animasi tiap gerakan, otot target, dan tambahan gerakan perut / di rumah.
   Pose: h = pinggul, t = sudut badan (180 = tegak), H/H2 = tangan dekat/jauh, F/F2 = kaki dekat/jauh,
   fd = arah telapak kaki, eb/kb = arah tekuk siku/lutut. Figur menghadap ke kanan, lantai y = 182. */

Object.assign(window.MH_EX, {
  bwsquat: ["Squat (tanpa beban)","Paha depan, bokong","Tanpa alat",["Kaki selebar bahu, ujung kaki sedikit keluar.","Duduk ke belakang sambil luruskan tangan ke depan.","Turun sampai paha sejajar lantai.","Dorong naik lewat tumit."],"Tumit terangkat dan lutut masuk ke dalam."],
  crunch: ["Crunch","Perut atas","Matras",["Berbaring, lutut ditekuk, tangan di belakang kepala.","Angkat bahu dari lantai dengan meremas perut.","Tahan 1 detik, turun perlahan."],"Menarik leher dengan tangan."],
  bicycle: ["Bicycle crunch","Perut, perut samping","Matras",["Berbaring, tangan di belakang kepala, kaki diangkat.","Dekatkan siku ke lutut lawan sambil kaki lain diluruskan.","Ganti sisi bergantian seperti mengayuh."],"Gerakan terlalu cepat tanpa memutar badan."],
  lyingraise: ["Lying leg raise","Perut bawah","Matras",["Berbaring, tangan di samping badan, kaki lurus.","Angkat kaki sampai tegak lurus lantai.","Turunkan perlahan tanpa menyentuh lantai."],"Punggung bawah terangkat dari matras."],
  russian: ["Russian twist","Perut samping","Matras / beban ringan",["Duduk, condong ke belakang ±45°, kaki diangkat.","Putar badan ke kanan dan kiri bergantian.","Pandangan mengikuti tangan."],"Hanya menggerakkan tangan, badan tidak berputar."],
  mountain: ["Mountain climber","Perut, bahu, kardio","Tanpa alat",["Posisi push-up dengan lengan lurus.","Tarik satu lutut ke dada, lalu ganti cepat.","Pinggul tetap rendah dan stabil."],"Pinggul naik terlalu tinggi."],
  deadbug: ["Dead bug","Perut dalam (inti)","Matras",["Berbaring, tangan lurus ke atas, lutut 90°.","Turunkan tangan dan kaki yang berlawanan perlahan.","Kembali, lalu ganti sisi."],"Punggung bawah melengkung dari matras."],
  flutter: ["Flutter kicks","Perut bawah","Matras",["Berbaring, kaki lurus diangkat sedikit.","Gerakkan kaki naik-turun bergantian dengan cepat.","Perut tetap kencang."],"Punggung bawah terangkat."],
  revcrunch: ["Reverse crunch","Perut bawah","Matras",["Berbaring, lutut 90° di atas pinggul.","Gulung pinggul ke arah dada.","Turunkan perlahan."],"Mengayun kaki dengan momentum."],
  abwheel: ["Ab wheel rollout","Perut, inti, punggung","Ab roller",["Berlutut, pegang roda di bawah bahu.","Dorong roda ke depan sejauh perut masih kuat.","Tarik kembali dengan kekuatan perut."],"Pinggang melengkung ke bawah (punggung bawah sakit)."]
});

Object.assign(window.MH_SESS, {
  abs: ["Perut (Abs)","Perut, perut samping, inti",[["crunch",3,"15",45],["bicycle",3,"20",45],["lyingraise",3,"12",45],["russian",3,"20",45],["mountain",3,"30 dtk",45],["deadbug",3,"10/sisi",45],["flutter",3,"30 dtk",45],["plank",3,"45 dtk",60]]],
  home: ["Di rumah","Seluruh badan tanpa alat",[["pushup",4,"10–15",60],["bwsquat",4,"15–20",60],["lunge",3,"12/kaki",60],["dips",3,"10–12",60],["mountain",3,"30 dtk",45],["plank",3,"45 dtk",45]]],
  core: ["Inti & perut","Perut dan stabilitas",[["abwheel",3,"8–10",60],["revcrunch",3,"12",45],["legraise",3,"10",60],["deadbug",3,"10/sisi",45],["plank",3,"60 dtk",60]]]
});
window.MH_PROGRAMS.home = ["Di rumah (tanpa alat)","4 hari",["home","abs","rest","home","abs","cardio","rest"]];
window.MH_PROGRAMS.ppl[2] = ["push","pull","legs","push","pull","legs","abs"]; window.MH_PROGRAMS.ppl[1] = "6 hari + perut";

/* Otot target (untuk peta otot) */
window.MH_MUS = {
  bench:["chest","triceps","delt"], incdb:["chest","delt"], fly:["chest"], pushup:["chest","triceps","abs"], ohp:["delt","triceps"], lateral:["delt"],
  pushdown:["triceps"], ohtri:["triceps"], dips:["triceps","chest"], deadlift:["lowerback","glutes","hams","traps"], latpull:["lats","biceps"],
  pullup:["lats","biceps"], row:["upperback","lats","reardelt"], cablerow:["upperback","lats"], facepull:["reardelt","upperback","traps"],
  curl:["biceps","forearm"], hammer:["biceps","forearm"], squat:["quads","glutes"], bwsquat:["quads","glutes"], legpress:["quads","glutes"],
  rdl:["hams","glutes","lowerback"], lunge:["quads","glutes"], legcurl:["hams"], legext:["quads"], hipthrust:["glutes","hams"], calf:["calves"],
  plank:["abs","oblique"], legraise:["abs"], cardio:["quads","calves","hams"], crunch:["abs"], bicycle:["abs","oblique"], lyingraise:["abs"],
  russian:["oblique","abs"], mountain:["abs","quads","delt"], deadbug:["abs"], flutter:["abs"], revcrunch:["abs"], abwheel:["abs","lats"]
};
window.MH_MUSNAME = { chest:"Dada", delt:"Bahu", reardelt:"Bahu belakang", biceps:"Bisep", triceps:"Trisep", forearm:"Lengan bawah", abs:"Perut", oblique:"Perut samping", traps:"Trapezius", lats:"Sayap (lats)", upperback:"Punggung atas", lowerback:"Punggung bawah", glutes:"Bokong", quads:"Paha depan", hams:"Paha belakang", calves:"Betis" };
/* Gerakan tanpa beban (kg disembunyikan) */
window.MH_BW = ["pushup","dips","pullup","plank","legraise","cardio","bwsquat","crunch","bicycle","lyingraise","russian","mountain","deadbug","flutter","revcrunch","abwheel"];

const STD = { h:[150,96], t:180, H:[153,98], F:[150,180] };
window.MH_ANIM = {
  squat:   { p:{barback:1}, a:{h:[150,96],t:180,H:[134,44],F:[152,180],eb:-1}, b:{h:[122,140],t:140,H:[141,98],F:[152,180]} },
  bwsquat: { a:{...STD,F:[152,180]}, b:{h:[122,140],t:140,H:[206,96],F:[152,180]} },
  bench:   { p:{bar:1,bench:[70,142,150]}, a:{h:[170,132],t:270,H:[117,74],F:[214,180]}, b:{h:[170,132],t:270,H:[121,114],F:[214,180]} },
  incdb:   { p:{db:1,incl:[156,150,92,112]}, a:{h:[150,142],t:240,H:[131,66],F:[206,180]}, b:{h:[150,142],t:240,H:[116,96],F:[206,180]} },
  fly:     { p:{cable:[48,8]}, a:{h:[150,96],t:172,H:[116,54],F:[152,180],eb:-1}, b:{h:[150,96],t:172,H:[206,62],F:[152,180],eb:-1} },
  pushup:  { a:{h:[140,131],t:100,H:[196,180],F:[54,172],fd:20}, b:{h:[138,160],t:97,H:[196,180],F:[54,172],fd:20} },
  ohp:     { p:{bar:1}, a:{...STD,H:[168,40]}, b:{...STD,H:[154,-14]} },
  lateral: { p:{db:1}, a:{h:[150,96],front:true,H:[170,100],F:[162,186]}, b:{h:[150,96],front:true,H:[222,46],F:[162,186]} },
  pushdown:{ p:{cable:[206,-18]}, a:{...STD,H:[176,62]}, b:{...STD,H:[170,96]} },
  ohtri:   { p:{db:1}, a:{...STD,H:[146,8]}, b:{...STD,H:[152,-14]} },
  dips:    { p:{pbar:[150,62]}, a:{h:[150,60],t:180,H:[152,62],F:[130,132]}, b:{h:[148,92],t:172,H:[152,62],F:[126,162]} },
  deadlift:{ p:{bar:1}, a:{h:[122,122],t:115,H:[173,158],F:[164,180]}, b:{...STD,H:[156,104],F:[152,180]} },
  latpull: { p:{cable:[162,-28],seat:[126,142,48]}, a:{h:[150,136],t:186,H:[160,26],F:[200,180]}, b:{h:[150,136],t:186,H:[166,74],F:[200,180]} },
  pullup:  { p:{pull:-14}, a:{h:[148,104],t:180,H:[154,-12],F:[136,172]}, b:{h:[150,60],t:180,H:[154,-12],F:[138,128]} },
  row:     { p:{bar:1}, a:{h:[128,110],t:112,H:[180,146],F:[158,180]}, b:{h:[128,110],t:112,H:[162,118],F:[158,180]} },
  cablerow:{ p:{cable:[262,146],bench:[78,150,82],plate:[214,152]}, a:{h:[122,144],t:186,H:[174,112],F:[206,154]}, b:{h:[122,144],t:176,H:[142,116],F:[206,154]} },
  facepull:{ p:{cable:[248,34]}, a:{h:[150,96],t:178,H:[206,48],F:[152,180],eb:-1}, b:{h:[150,96],t:178,H:[166,24],F:[152,180],eb:-1} },
  curl:    { p:{db:1}, a:{...STD}, b:{...STD,H:[170,50]} },
  hammer:  { p:{db:1}, a:{...STD}, b:{...STD,H:[168,46]} },
  legpress:{ p:{incl:[128,158,80,118],sled:1}, a:{h:[130,150],t:235,H:[118,160],F:[196,96]}, b:{h:[130,150],t:235,H:[118,160],F:[168,112]} },
  rdl:     { p:{bar:1}, a:{...STD,H:[156,104],F:[152,180]}, b:{h:[128,100],t:98,H:[183,150],F:[152,180]} },
  lunge:   { p:{db:1}, a:{...STD,F:[154,180],F2:[146,180]}, b:{h:[146,128],t:180,H:[150,128],F:[194,180],F2:[100,174],fd2:20} },
  legcurl: { p:{bench:[70,148,160]}, a:{h:[150,138],t:270,H:[100,162],F:[236,140],kb:1}, b:{h:[150,138],t:270,H:[100,162],F:[188,98],kb:1} },
  legext:  { p:{bench:[96,140,80]}, a:{h:[150,132],t:192,H:[148,140],F:[178,180]}, b:{h:[150,132],t:192,H:[148,140],F:[236,122]} },
  hipthrust:{ p:{barhip:1,bench:[56,128,62]}, a:{h:[140,162],t:217,H:[146,150],F:[200,180]}, b:{h:[164,118],t:268,H:[168,108],F:[204,180]} },
  calf:    { p:{step:[150,174]}, a:{h:[150,88],t:180,H:[153,90],F:[150,172]}, b:{h:[150,80],t:180,H:[153,82],F:[150,164],fd:30} },
  plank:   { a:{h:[138,151],t:92,H:[222,180],F:[54,172],fd:20}, b:{h:[138,147],t:93,H:[222,180],F:[54,172],fd:20} },
  legraise:{ p:{pull:-14}, a:{h:[148,104],t:180,H:[154,-12],F:[146,182]}, b:{h:[148,104],t:180,H:[154,-12],F:[232,98]} },
  cardio:  { p:{tread:1}, a:{h:[150,94],t:176,H:[168,94],H2:[132,92],F:[174,176],F2:[124,178],fd2:60}, b:{h:[150,94],t:176,H:[134,92],H2:[168,94],F:[126,178],F2:[174,176],fd:60,fd2:90} },
  crunch:  { a:{h:[150,166],t:270,H:[86,150],F:[200,180]}, b:{h:[150,166],t:245,H:[92,128],F:[200,180]} },
  bicycle: { a:{h:[150,164],t:248,H:[92,128],F:[180,124],F2:[238,154]}, b:{h:[150,164],t:248,H:[92,128],F:[238,154],F2:[180,124]} },
  lyingraise:{ a:{h:[150,170],t:270,H:[128,180],F:[236,166],fd:0}, b:{h:[150,170],t:270,H:[128,180],F:[160,86],fd:180} },
  russian: { a:{h:[150,168],t:215,H:[172,130],H2:[168,136],F:[204,150]}, b:{h:[150,168],t:215,H:[118,158],H2:[122,162],F:[204,150]} },
  mountain:{ a:{h:[142,131],t:100,H:[198,180],F:[170,156],F2:[54,172],fd:20,fd2:20}, b:{h:[142,131],t:100,H:[198,180],F:[54,172],F2:[170,156],fd:20,fd2:20} },
  deadbug: { a:{h:[150,170],t:270,H:[98,114],H2:[94,114],F:[200,132],F2:[196,132]}, b:{h:[150,170],t:270,H:[44,164],H2:[94,114],F:[240,164],F2:[196,132]} },
  flutter: { a:{h:[150,170],t:270,H:[120,180],F:[234,148],F2:[236,170],fd:20,fd2:20}, b:{h:[150,170],t:270,H:[120,180],F:[236,170],F2:[234,148],fd:20,fd2:20} },
  revcrunch:{ a:{h:[150,170],t:270,H:[124,180],F:[200,130]}, b:{h:[156,160],t:275,H:[124,180],F:[168,112]} },
  abwheel: { p:{wheel:1}, a:{h:[128,132],t:100,H:[184,173],F:[84,178],fd:0}, b:{h:[150,156],t:95,H:[252,173],F:[84,178],fd:0} }
};
