# BLUEPRINT V2 — AERALIS: Blow the Islands Into a Road

Fondasi game berikutnya (BUKAN submit bounty; bounty open-world $175 final
2780/7575, judge 57,74%, $0). Perintah Gun 2026-12-27: "Ubah lah", tempo
berjam-jam, bedah per frame, gaboleh asal jadi. Pelajaran L-103: juara 1–10
(judge 83–90%) = SATU mekanik pengubah dunia jadi judul + screenshot pertama;
daftar fitur mentok 57%. Repo lama `open-world-entry2-bot` commit 7f77064
tidak diubah; v2 hidup di repo ini. Desktop keyboard+mouse, offline, satu
file `game/index.html` + Three.js lokal. Angka di bawah = angka kode, diaudit
`window.__AERALIS__.audit()` + `roadState()`.

## Satu mekanik pengubah dunia (judul = kata kerjanya)

**AERALIS — Blow the Islands Into a Road.** Naga meniup rute angin yang
menggeser pulau-pulau melayang sampai tersambung jadi jalan permanen.

- Tahan **Space atau klik-tahan mouse** saat terbang naik naga = TIUP.
  (Naik naga: Space bukan lagi climb; climb = **R**, dive = **C**.)
- Target = pulau berikutnya dalam rantai jalan (beacon emas + HUD jarak).
  Tiup bekerja bila jarak naga→pusat pulau ≤ **1.650** dan naga menghadap
  pulau (dot arah hadap ≥ 0,15 bila jarak > 650; di bawah 650 bebas arah).
- Pulau target benar-benar **bergeser + berputar halus** di dunia 3D menuju
  slot jalannya: kecepatan target `clamp(sisaGeser×0,55, 46, 330)` unit/dtk,
  kecepatan aktual dihaluskan (lerp dt×1,6 naik, dt×2,2 turun saat tiup
  dilepas — pulau melambat berhenti, progres tersimpan, tidak lompat).
  Rotasi pulau menuju `slotRot` sebanding progres geser; badan pulau miring
  (lean ≤ 0,035 rad) ke arah gerak + bob ±6 unit. Semua isi pulau ikut:
  terrain, rumah, landmark, NPC, kristal, titik foto, collider, kristal
  gantung bawah pulau, air terjun raksasa.
- Pulau **berikutnya lagi** (target+1) ikut pra-geser 0,32× bila dalam
  1.900 dari naga, berhenti di sisa 55 sampai pendahulunya tersambung —
  rantai menyambung pulau demi pulau, tidak bisa loncat urutan.
- Tersambung (sisa < 7): pulau mengunci di slot (snap halus), **jembatan
  permanen terbangun** (animasi tumbuh 1,2 dtk), banner
  `ISLAND LINKED — <nama>`, skor +250, bunyi lonceng. Jembatan bisa
  **diinjak jalan kaki** menyeberang antar-pulau (groundAt membaca dek).
- Selesai 27/27: banner `THE SKY ROAD IS COMPLETE — 27/27 ISLANDS LINKED`,
  kembang api, skor +1.500. Jalan tetap permanen di save.
- Visual tiup: kerucut partikel angin 260 titik dari moncong naga ke pulau,
  cincin hantu emas berdenyut di slot tujuan, garis putus-putus emas rute
  jalan dari pulau terakhir tersambung ke slot, pulau miring + jejak awan.

## Rantai jalan terukur (urutan + slot = kode)

Urutan rantai (tour nearest-neighbor + 2-opt dari hub, dihitung offline,
dikunci di kode `ROAD_ORDER`):
`[0,1,5,12,22,26,16,20,14,18,24,7,3,10,2,8,11,17,19,13,25,15,9,6,4,21,23]`
(Sky Village → Mushroom → Ruins → Fisher → Aurora → Lavender → Tea →
Temple → Flower → Windmill → Waterfall → Rainforest → Frozen → Market →
Crystal → Savanna → Karst → Observatory → Mine → Port → Fortress →
Library → Lighthouse → Sky Lake → Volcanic → Whale → Night Market).

- Slot pulau i = slot pendahulu + arah(pendahulu→rumah i) ×
  (rPendahulu + rI + **320**) — celah tepi-ke-tepi 320 untuk dek jembatan.
- Geser tiap pulau (rumah→slot): min 110 (Mushroom, win pertama cepat),
  median ±2.065, maks 4.586 (Waterfall). Slot akhir Night Market
  (2063, −2274). Audit offline: 0 tumpang-tindih slot non-tetangga,
  0 jalur geser menembus pulau lain (faktor 0,82× jumlah radius).
- `slotRot` = ((indeksRantai×53) mod 90 − 45) derajat — pulau berputar
  terlihat saat bergeser, orientasi akhir bervariasi.
- Jembatan: dek lebar 34, panjang celah+120 (menumpang tepi kedua pulau),
  5 segmen melengkung naik +8 di tengah, y dek dasar 10, pagar dua sisi +
  tiang tiap ±64, lampion tiap ±128, 2 pilar penopang turun ke laut awan.
  Dek terbaca groundAt hanya bila sudah tersambung.

## Dunia (warisan v1, tidak dikurangi)

27 pulau bernama, 12 biome, radius 180–300, laut awan y=−165, landmark per
pulau, rumah di 12 pulau hunian, 18 NPC bernama+berperan, 36 kristal,
9 titik foto, quest 4 berantai → Festival of Winds, lalu delivery berputar.
Isi samping tetap, tapi judul/screenshot pertama/HUD utama = geser pulau.
Rute angin lama (pita+ring statis antar-rumah) diganti rute jalan dinamis;
8 thermal updraft tetap. Pulau pengisi latar menghindari rumah DAN slot.

## HUD utama = mekanik

- Panel objektif: kicker `ISLANDS LINKED x/27`, judul
  `Blow <pulau berikut> into the road`, deskripsi tahan Space/klik,
  baris jarak `◆ <nama> — 1.234m · shift left 856m` + bar progres geser.
  Sesudah 27/27 panel kembali ke quest/delivery.
- Meta kanan atas: `ISLANDS LINKED x/27` baris pertama, lalu kristal/foto/
  skor/jam/cuaca + quest ringkas. Beacon emas di pulau target berikut.
- Atlas (M): rantai jalan digambar — tersambung garis emas tebal solid,
  belum = putus-putus ke ring slot, target berikut berdenyut; statistik
  `ISLANDS LINKED x/27`. Minimap: segmen tersambung + penanda target.
- Layar judul live: `AERALIS` + `Blow the islands into a road — 27 floating
  islands, one sky road you build by flying` + chip
  `27 ISLANDS TO LINK · HOLD SPACE TO BLOW · BRIDGES YOU BUILD ·
  DRAGON FLIGHT · FESTIVAL FINALE`. Vista spawn menghadap barat: naga
  dominan kanan, desa tengah, Mushroom Forest + ring slot hantu di horizon.

## Kontrol (desktop)

WASD jalan · Shift lari · Space lompat/glide (kaki) · E interaksi ·
F naik/turun naga · terbang: W maju, A/D belok, **Space/klik-tahan TIUP**,
R climb, C dive, Shift boost, G raungan · M atlas · H bantuan · T cuaca ·
Y waktu · N mute. Naga cruise 265, boost 430, naik/turun 95.

## Save

`aeralis.v2.save.v1` (+backup 1 generasi): posisi+rotasi+status linked tiap
pulau, quest/kristal/foto/visited/skor. Settings `aeralis.v2.settings.v1`.

## Screenshot plan (bukti asli headless SwiftShader 1280×800)

1. `road` — vista mekanik: naga dominan meniup, 1 jembatan tersambung +
   jembatan terlihat, pulau target mid-shift miring + kerucut angin,
   HUD `ISLANDS LINKED 2/27` (Mushroom tersambung, Ruins mid-shift) terbaca. Penasaran 1 detik, bukan dashboard.
2. `midshift` — dekat pulau sedang bergeser: lean, ring slot, garis rute,
   isi pulau (rumah/pohon) ikut bergerak, tidak clip/melayang salah.
3. `maproad` — atlas: rantai jalan sebagian tersambung emas solid,
   sisa putus-putus ke slot, 27 nama terbaca.
4. `finale-road` — jalan lengkap 27/27 dari udara: rantai pulau+jembatan
   melengkung sejauh mata, banner complete, HUD 27/27.
Plus `title` layar judul. QC per frame: penempatan teliti, HUD angka
terbaca, animasi geser halus (uji programatis: tiup → pulau bergerak
monoton tanpa lompat → linked bertambah → jembatan ada), playtest
0 console/page error.

## Dilarang

Submit bounty dari repo ini, mengubah repo terkirim, gacha/pay-to-win,
emoji ikon, popup native, mengklaim FPS SwiftShader sebagai GPU asli.
