# BLUEPRINT — Aeralis entry (angka = kode, audit `window.__AERALIS__.audit()`)

Desktop-first keyboard+mouse, offline, satu file `game/index.html` + Three.js lokal.
Perubahan desain: blueprint dulu, baru kode.

## Dunia
- 27 pulau bernama, 12 biome, pusat tersebar x −5.380..5.380, z −5.090..5.090
  (bentang dunia ±11,4 km diagonal), radius pulau 180–300, laut awan y=−165.
- Tiap pulau: terrain vertex-color + underside kerucut berkristal gantung,
  vegetasi instanced per biome (skala 0,5–2,15×, tint termasuk 12% musim gugur),
  landmark khas (menara lonceng, mercusuar, kincir, observatorium, kuil,
  benteng, perpustakaan, gunung bara, puncak beku, karst, pasar, tambang,
  jamur raksasa, kristal induk, pohon kuno), rumah bervariasi di 12 pulau hunian.
- Rute angin: 12 pita cahaya melengkung antar-pulau tetangga + cincin penanda
  tiap ±420 + mote emas; 8 kolom thermal updraft (radius 58, angkat glider
  sampai +34/dtk) — mekanik khas yang dinamai banner.
- Islet horizon berlapis 8 di utara hub untuk vista spawn; pulau pengisi
  instanced ±90; awan puffs pipih 240 instanced.

## Spawn / 10 detik pertama
- Live title di atas hero vista golden-hour (waktu 0,705, cuaca clear terkunci
  di awal; siklus tetap jalan), 1 klik PLAY → kontrol langsung + audio unlock.
- Pemain (24,254), kamera yaw −0,24 pitch 0,15 dist 108: naga dominan kanan
  (skala 1,55, bentang sayap ±175 vs pemain ±23), desa+menara tengah, air
  terjun kiri, islet+rute di horizon. Prompt `F mount your wind dragon`
  langsung tampil (jarak naga <140) — terbang <10 dtk tanpa mematahkan quest.
- Tujuan pertama satu: daun langit pertama (44,196), pilar emas + jarak meter
  live di HUD; jalan 35/dtk, lari 58/dtk → small win <15 dtk.

## Mekanik + angka
- Naga: cruise 265, boost 430 (×3,6 = km/jam di HUD), naik/turun 95, belok
  0,85 rad/dtk, banking 0,42, FOV kick 55→64 saat boost, wind streaks >190,
  audio angin ikut kecepatan, raungan G = burst+shake.
- Kaki: jalan 35, lari 58, lompat 34, glider maju 58 turun maks 9, thermal
  angkat; jatuh ke laut awan = kembali desa (tanpa soft-lock).
- Quest 4 berantai: daun 3×+25 & selesai +180; roda gigi +220; foto 3 dari 9
  titik ×+80 & selesai +240; lampion 5×+50; finale +300, banner
  FESTIVAL OF WINDS — QUEST COMPLETE 4/4, kembang api, lalu delivery berputar
  +150/antar. Kristal 36×+40. Skor popup + partikel burst tiap pickup.
- HUD bukti isi: TASK x/4 + judul + jarak m; Islands x/27 (visited terdeteksi
  radius pulau, tersimpan), Crystals x/36, Photos x/9, skor, jam, cuaca;
  kompas EN, minimap, footer kontrol. Peta atlas layar penuh: 27 nama,
  garis rute, pin tugas, legenda, klik fast-travel.
- NPC 18 bernama+berperan, rutinitas jalan, melambai saat dekat, dialog Inggris.
- Save `aeralis.entry.save.v1` + backup 1 generasi, autosave 12 dtk + sesudah
  aksi penting; settings volume/sensitivitas/bayangan/mute persisten.
- Suara prosedural WebAudio: angin, pad akor, pickup/quest/bell/roar/burung/
  guntur; master ≤0,8.

## Performa
- DPR cap 1,5; shadow 2048 mengikuti pemain; instancing vegetasi/awan/
  bunting/bed bunga/islet; culling detail pulau >1.300, NPC >1.250.
- Draw call terukur (audit headless): vista naga 509, quest desa 527,
  finale 548–573, spawn/title 766–829 (desa padat; versi lama 1.042–1.387).
  Target <600 tercapai di 3 dari 4 frame bukti, belum di spawn.
- Playtest headless 0 console/page error; FPS SwiftShader ≠ GPU desktop.

## Dilarang
Pulau/quest baru, dialog bercabang, shader air berat, poles interior,
gacha/pay-to-win, emoji ikon, popup native.
