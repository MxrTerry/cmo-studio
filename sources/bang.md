<!-- 8 files of the open project `bang` in one, word for word, each after its FILE line. Do not read it whole: take the line number below and read from there. -->
<!-- INDEX
line 12: bang/LICENSE
line 35: bang/anti-ppt.md
line 147: bang/kartun-lentur.md
line 476: bang/kartun-panggung.md
line 915: bang/opener-konsep.md
line 1734: bang/peta-satelit.md
line 1934: bang/techniques.md
line 2644: bang/kata-dari-transkrip.py
-->
<!-- FILE: bang/LICENSE -->
MIT License

Copyright (c) 2026 Bang Tutorial

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

<!-- FILE: bang/anti-ppt.md -->
# Anti-PPT — hukum desain adegan

Dokumen ini adalah alasan skill ini ada: hasil yang "secara teknis benar" tetap
gagal bila terasa seperti presentasi PPT.

## Kenapa model selalu jatuh ke pola slide

Model dilatih menyusun INFORMASI: judul → penjelas → bukti pendukung.
Struktur itu bagus untuk dokumen, dan fatal untuk motion graphic.
Video promosi tidak menjelaskan — ia **menyatakan**, satu pukulan per shot,
dan membiarkan gerakan + musik yang membawa emosinya. Kalau kamu merasa
sebuah adegan "kurang informasi", itu justru tanda adegannya sudah benar.

## Tabel pelanggaran → perbaikan

| Pelanggaran | Perbaikan |
|---|---|
| Kicker "02 — FITUR" + judul 2 baris + body copy 2 baris + 4 chip badge, layout kolom kiri-kanan | Satu kalimat ≤ 5 kata di tengah-atas + satu objek produk naik ke tengah |
| Tiga baris teks besar berisi tiga klaim "TANPA …" | Headline 2 kata + satu cara dari menu fitur (`opener-konsep.md`): satu fitur didemokan, kata berganti, objek bertransformasi, kartu dikocok, grid tile… — dipilih per proyek |
| Opener produk B memakai kulit opener produk A (palet, glow, nebula, font yang sama) karena diambil dari starter/proyek lama | Gaya diturunkan dari brand B lewat style brief: palet dari logo/ikon B, font berkarakter lain, bahasa latar lain, tanda tangan gerak lain (SKILL.md Hukum #3) |
| Semua judul KAPITAL SEMUA, font lebar bobot 800, selalu di tengah, masuk dengan stagger huruf yang sama — terasa kaku | Sentence case bobot 500, penekanan pada kata kunci (sorotan kata opsional — bisa juga kata per kata, ukuran, jeda, objek di samping kata), tanpa titik otomatis (tanda baca hanya bila mengubah arti), ukuran/arah/posisi bergantian (techniques.md §1) |
| Setiap judul/klaim diakhiri titik, termasuk frase dua kata — terasa kaku dan seperti template | Default tanpa titik; `?` untuk pertanyaan sungguhan, titik hanya untuk gaya dua kalimat pendek yang disengaja dan konsisten (techniques.md §1 aturan 5) |
| Ladang 96 batang cahaya putih ber-bloom di belakang judul — latar ramai, teks tidak kontras | Kantong gelap di bawah teks, partikel berwarna sisi gelap palet dan redup, ≤ 40 elemen terang, bloom hanya di objek (techniques.md §1b) |
| Semua opener gelap dengan nebula/partikel, latar tidak pernah dipertimbangkan per segmen | Latar dari tema (gradien terang, warna lembut, blok warna, kertas, foto, atau gelap); pergantian diputuskan per segmen di style brief dan terjadi di balik cut/wipe (techniques.md §7b) |
| Setiap opener memberi kata sorotan (garis bawah/pill) di setiap kalimat, atau memakai pill + bintang yang sama persis dengan proyek lain | Sorotan kata opsional dan diputuskan di style brief; bila dipakai, satu bentuk per video yang dipilih per proyek, tidak di setiap kalimat, ornamen hanya dari bentuk brand (techniques.md §1) |
| Opener app/SaaS hanya menampilkan screenshot diam yang di-zoom atau digeser | UI dirakit ulang dari komponen produk, dipakai (kursor, jari, atau UI yang bereaksi sendiri), data mengisi, transisi dibawa UI (`opener-konsep.md` bagian animasi UI) |
| Video ditempel layar penuh dengan `autoplay loop`, berjalan dengan jamnya sendiri, dan animasi lain berhenti selama klip diputar | Klip dipasang lewat `clip()` sebagai layer footage yang terikat timeline, dibungkus wadah/perangkat/bingkai yang ikut dianimasikan, teks dan anotasi tetap hidup di atasnya (techniques.md §9b) |
| Dua opener untuk produk berbeda sama-sama berlatar batang/potongan cahaya melesat ke samping ("lane" / "range") — hasil aturan "objek melintas tiap detik" | Gerak latar dipilih dari menu techniques.md §7c (gradien berpindah, blob, grain hidup, sapuan cahaya, bentuk berputar, partikel naik, grid bernapas…) dan berbeda dari proyek sebelumnya; aliran horizontal hanya untuk tema kecepatan/aliran |
| Transisi: balok/persegi warna datar raksasa menyapu miring di setiap cut ("kotak persegi aneh"), atau garis tipis menyapu | Menu transisi techniques.md §4c: push-through 3D, kartu berputar dari kedalaman, objek berketebalan melewati lensa, mask bentuk brand, sapuan cahaya; minimal dua jenis, satu berkedalaman, wipe ≤ 2 |
| Latar flat satu warna (gelap atau terang) dari awal sampai akhir | Permukaan latar ≥ 2 lapis dari menu §7d: glow horizon, duotone diagonal, mesh blob, spotlight + tint, langit berlapis, tekstur — warna dari palet |
| Latar diam, atau warna latar tidak pernah berganti walau segmen/energi berubah | Latar selalu bergerak (§7c); warna latar boleh berganti kapan dibutuhkan asal ada pemicu terlihat: benda menutup lensa, aksi UI, push ke bidang warna, medan menyapu, cut di ketukan (techniques.md §7b) |
| Menyalin palet, font, dan tata letak video referensi yang disodorkan user | Ambil ritme dan energinya saja; kulit lahir dari tema produk — katakan itu ke user satu kalimat |
| Menampilkan `com.example.app` (nama package) di adegan CTA | Dihapus. User tidak peduli; kalau perlu, cukup baris hasil pencarian store |
| Teks in/out dengan kamera statis | Ukuran shot berganti ke elemen yang sedang bercerita (techniques.md §3b) + koreografi elemen beririsan (§4b); napas kamera sebagai lapisan dasar; push-through hanya bila termotivasi, ±1 per video |
| "Zoom in-out" dikerjakan sebagai napas kamera beberapa persen — tidak terlihat, video tetap terasa statis | Pergantian ukuran shot yang jelas: kamera mendekat ke elemen (medium close-up / close-up) lalu mundur ke wide saat komposisi butuh seluruh frame; label di lapisan layar supaya tidak terpotong (techniques.md §3b) |
| Glow tebal 4 lapis di semua judul | Judul putih bersih + drop shadow tipis; glow disimpan untuk OBJEK (objek produk, ornamen) |
| Latar warp 520 garis putih panjang | 300 partikel pendek berwarna gelap senada — latar tidak boleh bersaing dengan subjek |
| Latar biru merata (flat) | Gradasi vertikal tegas: nyaris hitam di atas, menyala di horizon bawah |
| Elemen UI (badge status) muncul mendahului kalimat utamanya | Urutan atensi: kalimat → objek utama → detail pendukung |
| Zoom push-through dipakai di SEMUA transisi | Perpustakaan gerakan: spin, yaw 3D, roll, elemen terbang melewati lensa; zoom hanya saat termotivasi (mis. menyelam ke layar mockup). "Satu jenis transisi di semua cut" = template transisi PPT, cuma versi mahal |
| Whip-pan translasi — tepi panggung tersingkap jadi gap hitam | Terbaca "pindah halaman". Jangan pernah menggeser dunia sampai tepinya terlihat |
| Spin/yaw/roll kejut (zoom+putar tiba-tiba dengan blur di tiap cut) | Itu bahasa PRESET editor video, bukan motion design. Ganti: kamera bernapas + koreografi elemen beririsan + object wipe |
| Demo UI terasa statis: UI penuh di frame, kamera diam, hanya kursor bergerak, klik terlalu kecil untuk terbaca | Kamera mengikuti interaksi bila perlu: dekati area yang akan diklik (scale 1,4–2,2, 0,6–0,9 dtk ease in-out), klik terbaca, lalu mundur/geser ke hasilnya; tidak di setiap klik (techniques.md §8) |
| Opener produk berbeda-beda keluar dengan kerangka sama: teks zoom lalu keluar ke kiri, tiga tile fitur, kotak input diketik, hook → fitur → fitur → janji → logo → CTA — kesannya template walau warnanya baru | Tiga kandidat konsep dari `opener-konsep.md`, satu dipilih dari sifat produk; sidik jari struktur berbeda dari opener sebelumnya; komponen kanonik maks dua dan hanya bila dituntut konsep |

## Pola gagal yang umum pada explainer

Contoh explainer sejarah 30 dtk, 6 adegan, yang terasa seperti PPT. Kodenya:

| Yang dibuat | Kenapa PPT | Yang seharusnya |
|---|---|---|
| 6 × `<section class="scene">` berisi foto full-bleed, dinyalakan `autoAlpha` bergantian | Ganti section = ganti slide, apa pun transisinya | Satu dunia yang mengalir; adegan berganti karena kamera/dunia bergerak atau whip ke sudut lain |
| Tiap section: eyebrow (kicker) + judul 2 baris + kredit | Tiga tingkat teks = layout slide | Satu angka/kalimat besar + satu label yang hidup di dunia |
| Gerak hanya Ken Burns foto 1.08 → 1.015 dan scale bump `#world` 1.12 → .96 di tiap cut | Gerak yang sama di semua cut = template | Parallax, objek melintas, whip, instrumen (peta/profil/speedometer), kamera bernapas beda per momen |
| Light leak di setiap cut | Preset editor video | Simpan untuk satu momen istimewa |
| Tidak ada subjek yang bertahan antar adegan | Tidak ada yang "dibawa" penonton | Hero hadir > 60 % durasi |

Pelajaran: hukum naratif saja tidak cukup; perlu larangan struktural yang bisa diperiksa dari kode
(SKILL.md → "Larangan struktural") dan starter yang memaksa rig yang benar
(`assets/starter-explainer.html`).

## Prinsip yang bisa dibawa ke proyek mana pun

1. **Satu shot = satu pernyataan.** Kalimat ≤ 5 kata lebih kuat daripada
   kalimat lengkap. "Dua kata. Satu pukulan." mengalahkan "Aplikasi ini
   bisa melakukan X, Y, dan Z untuk kamu".
2. **Hierarki atensi per adegan:** kalimat dulu, objek utama menyusul,
   detail paling akhir — jangan pernah terbalik.
3. **Teks panjang adalah bug.** Kalau sebuah klaim butuh > 6 kata,
   pecah jadi dua adegan atau ubah jadi visual (ikon, angka, mockup).
4. **Metadata bukan konten.** Nama package, URL panjang, versi, footnote —
   buang. Penonton awam tidak membacanya, penonton teknis tidak membutuhkannya.
5. **Mockup UI adalah pengecualian teks banyak** — layar aplikasi boleh penuh
   teks kecil karena ia dibaca sebagai GAMBAR, bukan sebagai teks. Justru
   itu: mockup harus setia pada aplikasi aslinya (font, warna, layout).
6. **Gerakan adalah kalimatnya juga.** Zoom masuk = penekanan; pan menyusur =
   pengungkapan bertahap; pull-back = reveal; bounce kecil = playful.
   Pilih gerakan yang searti dengan kalimatnya, jangan acak.
7. **Transisi ala motion designer, bukan preset editor.** Dua kegagalan
   umum: whip translasi menyingkap tepi ("pindah halaman"); spin/yaw kejut
   terbaca efek preset editor. Yang benar:
   (a) kamera BERNAPAS — drift zoom pelan tanpa henti, tak pernah
   menyentak; (b) perpindahan dikerjakan KOREOGRAFI ELEMEN yang keluar-
   masuk beririsan waktu; (c) OBJECT WIPE — sebuah elemen/ornamen menyapu
   dekat lensa menutup frame, adegan berganti di baliknya; (d) zoom cepat
   hanya bila TERMOTIVASI (menyelam ke layar mockup). Efek kejut apa pun
   (zoom/putar tiba-tiba + blur di tiap cut) adalah tanda bahaya.
8. **Kamera adalah pemersatu.** Sekali kamu punya rig kamera yang menggerakkan
   seluruh dunia, adegan-adegan terpisah terasa satu film. Tanpa itu,
   berapapun polesan per adegan, hasilnya tetap deck yang di-autoplay.
9. **Ritme keluar-masuk asimetris.** Masuk pelan-tegas (0.7–1.3 detik,
   `power4.out`), keluar cepat (0.35–0.55 detik, `power2.in`). Simetris
   terasa mekanis.
10. **Pilih 1–2 momen istimewa.** Efek paling mahal (pan 3D per kata, logo
   build-on) dipakai sekali-dua kali saja. Dipakai di semua tempat,
   berhenti terasa istimewa.
11. **Kalau ragu, gelapkan latarnya dan besarkan teksnya.** Kontras adalah
    produksi termurah yang paling sering dilupakan.

## Kalibrasi rasa (heuristik cepat)

Screenshot sebuah frame lalu tanya:

- Bisakah frame ini jadi slide korporat tanpa diubah? → gagal, rombak.
- Apakah mataku tahu harus melihat ke mana dalam 0,2 detik? → kalau tidak,
  kurangi elemen.
- Kalau semua teks disembunyikan, apakah latarnya masih menarik tapi tidak
  berisik? → keduanya harus ya.
- Apakah ada sesuatu yang BERGERAK karena kamera, bukan karena elemen
  menganimasikan dirinya sendiri? → harus ya di tiap transisi.

<!-- FILE: bang/kartun-lentur.md -->
# Kartun lentur — tokoh, gerak, kamera, dan suara untuk kartun panggung

Panduan `assets/starter-explainer-panggung-lentur.html`: **bawaan untuk semua kartun panggung yang punya
tokoh**. Aturan umum gaya panggung (satu panggung per adegan, nol caption, palet cerah) tetap di
`kartun-panggung.md`; berkas ini mengatur apa yang membuatnya bergerak seperti animasi 2D buatan tangan.

| Kebutuhan | Starter |
|---|---|
| Kartun bertokoh, makhluk kecil, akting, lelucon | **`starter-explainer-panggung-lentur.html`** |
| Sama, tapi tokohnya dari generator gambar (bertekstur) | `starter-explainer-panggung-lentur-gambar.html`, lihat "Tokoh gambar" di bawah |
| Tokoh generator gambar + daftar shot dan depth of field | `starter-explainer-panggung-raster.html` + aturan gerak di bawah |
| Harus jadi After Effects lewat ekspor JSX | `starter-explainer-panggung.html` (SVG/GSAP; canvas tidak ikut terekspor) |

Isi starter: satu berkas Canvas 2D, tanpa pustaka, tanpa aset, ±60 fps. Bagian 1–6 dan 8 adalah mesin yang
dipakai ulang; **bagian 7 (cerita) diganti seluruhnya**. Jangan menyisakan taman, balon, atau dua tokoh demo
kecuali memang itu ceritanya. Tokoh, warna, benda, dan panggung diturunkan dari naskah.

## Kenapa kartun terlihat kaku, dan obatnya

| Penyebab kaku | Obat di mesin ini |
|---|---|
| Semua bagian mulai dan berhenti bersamaan | **Selisih waktu.** Mata mendahului kepala ±0,1 dtk, kepala mendahului badan 0,05–0,08 dtk, rambut dan kain menyusul lewat pegas |
| Gerak lurus dari A ke B lalu berhenti mati | Tiap kanal lewat **pegas** (`f` 2,4–6 Hz, `z` .4–.6): lewat sedikit, lalu tenang |
| Tidak ada ancang-ancang | Aksi besar didahului gerak berlawanan ±0,2 dtk: jongkok sebelum lompat, menarik napas sebelum bersin |
| Tubuh seperti papan | Squash & stretch yang menjaga volume: `sq` badan ±.05–.19, `hs` kepala ±.07–.12 |
| Tangan bergerak di garis lurus | Y berangkat lebih dulu, X menyusul 0,03 dtk, jadi jalurnya melengkung |
| Diam = beku | Napas, ayunan kecil, dan kedip tak teratur selalu jalan. Jangan matikan |
| Kejadian beruntun tanpa jeda | Sesudah kejadian besar **tahan 0,3–0,6 dtk**; tatapan datar ke penonton membuat leluconnya kena |

Aksi yang meledak punya perbandingan yang jelas: ancang-ancang lama, ledakan sangat cepat (0,05–0,07 dtk),
pulih sedang (0,3–0,4 dtk). Kalau ketiganya sama panjang, hasilnya lembek.

## Tokoh

```js
const ibu = tokoh('ibu', {
  x: 1200, lantai: 900, s: .74, benih: 8,                      // benih = napas & kedip yang berbeda tiap tokoh
  ukur: { kaki: 362, badan: 224, kepala: .9, bahu: .93 },       // anak: kaki 286, badan 196, kepala 1
  gaya: { model: 'hijab', kulit: '#E3AE80', baju: '#FFF1D6', lengan: 'panjang', bawah: 'rok' },
  awal: { yaw: -.4 },                                           // keadaan sebelum detik 0
  main: a => { a.toleh(.6, -.5).lambai(1, 1.0, 2.4).jalan(3, 4.6, 700).jempol(1, 5); },
});
ibu.gambar(t);      // di dalam layer(cam, 1, …)
```

- `model`: `jabrik` `belah` `bob` `kuncir` `keriting` `hijab`. `bawah`: `pendek` `panjang` `rok`. `motif`: `polos` `garis` `saku`. `kacamata`: warna.
- Dua tokoh dalam satu video harus beda **siluet**, bukan cuma beda warna: tinggi, rambut, bentuk pakaian.
- Tiap warna punya pasangan gelapnya (`…G`) untuk bayangan. Bayangan selalu dari arah yang sama (kiri atas terang).
- Titik tubuh di dunia untuk benda, partikel, dan kamera: `mulut(t)`, `tangan(t, sisi)`, `kaki(t, sisi)`, `diKepala(t, x, y)`, `X(t)`, `H(t)`.

### Proporsi

Kepala boleh besar, tapi badan, lengan, dan kaki harus terbaca sebagai manusia. Lengan yang lebih panjang dari kaki adalah
kesalahan yang paling cepat terlihat aneh.

| Bagian | Ukuran |
|---|---|
| Kaki : badan | dewasa ±1,6 : 1, anak ±1,45 : 1 |
| Bahu → pergelangan | .88 × badan, dihitung mesin. Pergelangan jatuh di pinggul |
| Ujung jari saat menggantung | paha atas, tidak pernah sampai lutut |
| Lengan + tangan | selalu lebih pendek dari kaki; `ukur.kaki` yang terlalu kecil dinaikkan mesin |

Jadi cukup atur `kaki` dan `badan` (satuan lokal), lalu `kepala`, `bahu`, `lengan`, dan `tangan` sebagai pengali bila perlu.

### Aksi siap pakai (pakai ini dulu)

Satu aksi menulis ke banyak kanal dengan selisih waktu yang benar. Semua bisa dirangkai dan ditumpuk.

| Aksi | Untuk |
|---|---|
| `lihat(t, x, y)` `toleh(t, yaw, pitch)` | arah mata saja / mata → kepala → badan (−1..1) |
| `rasa(t, nama)` | `netral senang girang kaget cemas kesal mikir puas sedih tahan bersin bengong` |
| `angguk` `geleng` `kedip` | ya, tidak, kedip tambahan |
| `kaget(t, kuat, arah)` `lega(t)` `jongkok(t)` | reaksi seluruh badan |
| `tangan(sisi, t, [x, y], pose)` `lepas(sisi, t)` | gerak tangan bebas / kembali menggantung |
| `tunjuk(sisi, t, [x, y])` `jempol` `lambai(sisi, t0, t1)` `pikir` `dekap` `girang` | gestur jadi |
| `jalan(t0, t1, x)` `lompat(t, tinggi)` `angkat(t0, t1, fn)` | kaki menapak, melompat, mengambang |
| `bicara(t0, t1)` | mulut mengikuti VO; **hanya bila tokoh itu yang bicara**, bukan saat narator bicara |
| `pegang(sisi, t0, t1, fn)` | tangan menempel ke titik dunia `fn(t)` yang bergerak |
| `kunci(kanal, [t, nilai, durasi, ancang])` | akting khusus; tulis beberapa kanal dengan selisih, bukan satu |

Akting khusus (bersin di demo) disusun dari `kunci`: `pitch`, `hy`, `sq`, `lean`, `naik`, `mo`, `lid`, `brow`.
Kalau sebuah aksi akan dipakai lebih dari sekali, jadikan fungsi di `sutradara()`.

### Tangan, lengan, bahu

Bagian yang paling cepat membongkar kesan "buatan mesin". Aturannya sudah tertanam di mesin; jangan dilonggarkan.

- **Lima jari di semua pose**, tebal menirus, tiap jari kurva empat titik (pangkal, buku, ruas, ujung). Pose baru
  ditambah di `HP` dengan format yang sama, lalu diperiksa dari dekat.
- Lengan bawah, telapak, dan jari **satu siluet**. Tidak ada lingkaran sendi, tidak ada garis di pergelangan.
- **Lengan baju keluar dari dalam bahu.** Pangkalnya sewarna dan berada di dalam siluet badan, jadi tidak terlihat bulatan
  sendi. Satu lipatan tipis di ketiak sudah cukup. Manset dipotong dari bentuk lengan baju, tidak lebih lebar darinya.
- **Kain yang menutup bahu digambar di atas lengan** (hijab, selendang, tudung). Lengan yang menumpuk di atas kain terlihat
  seperti ditempel. Hanya tangan yang memang ke dada atau wajah yang muncul lagi di depan kain.
- Lengan = **dua ruas lurus dengan siku membulat**, bukan satu lengkungan mi. Siku jatuh ke luar-bawah; saat berjalan, ke
  belakang badan; saat tangan di dada atau wajah, siku tinggal di samping rusuk.
- **Arah telapak saat menggantung:** jempol di sisi badan, jari menekuk ke arah badan, punggung tangan di luar. Saat berjalan,
  jempol menghadap arah jalan. Jari yang menekuk ke luar terbaca sebagai tangan terbalik.
- **Tekuk pergelangan maksimal ±45°** dari arah lengan bawah. Lebih dari itu terbaca patah.
- **Lengan tidak memanjang seperti karet.** Target `tangan()` yang terlalu jauh ditahan di ujung jangkauan (±.99 panjang lengan).
  Hanya `pegang()` yang tetap menempel ke titiknya, jadi dekatkan tokohnya: jarak bahu ke titik ≤ badan × .98 × s.
- Mengangkat tangan = di **samping** kepala, `[±234, -156]`. Tangan tidak sampai ke puncak kepala. Target di depan wajah
  menutupi ekspresi; hindari kecuali memang maksudnya.
- Tangan di depan wajah otomatis diberi garis tepi supaya kulit tidak lebur dengan kulit.
- Benda yang dipegang digambar dari `tangan(t, sisi)`, jadi ikut semua gerak kecil. Benda yang lebih lambat dari tangan
  (balon, kain, tali) diberi pegas sendiri: `bake` dengan `add: t => tokoh.tangan(t, 1)[0]`.
- Koordinat 0,0 = tengah garis bahu. Kembali menggantung = `lepas()`, bukan angka: letaknya mengikuti panjang lengan.

### Kaki

- Telapak yang menapak **diam di dunia**; badan yang lewat di atasnya. Jangan menggeser tokoh tanpa langkah.
- Panjang langkah dihitung dari jarak dan waktu (±138 px pada skala 1). Kalau langkahnya terlihat menyeret, ubah
  waktunya, bukan jumlah langkahnya.
- Lompat: jongkok 0,28 dtk → melayang memanjang → memendek saat mendarat + debu + guncang kecil.
- Rok melebar mengikuti kaki yang melangkah, jadi tungkai tidak pernah menembus kain.

### Makhluk kecil

`makhluk({ warna, gelap, terang, bentuk, s }, keadaan, t, i)` untuk benda yang diberi nyawa: molekul, kuman, uang,
data, ide. `nyala` (lancip), `bulat`, `gempal`. Beri tiap kubu bentuk dan ukuran berbeda supaya perbandingannya terbaca
tanpa teks. Kaki kecilnya berlari sendiri saat `jalan: 1` dan `x` berubah.

**Personifikasi harus menjelaskan sebabnya**, bukan sekadar lucu. Demo: udara berat dan helium ringan di
jungkat-jungkit, sehingga penonton melihat *kenapa* balon naik.

## Kamera

```js
const kam = kamera([420, 575, 1.24],                    // awal: x, y, zoom
  [[2.9, 950, 556, 1.2, .7], [3.45, 930, 478, 1.72, 1]], // [t, x, y, zoom, durasi]
  { ikuti: [[0, 3.3, t => [anak.X(t), 575], { depan: .3, dx: 120, ky: 0 }]],
    guncang: [[4.57, 13, 7]], tukik: [7.95, 8.9, t => pusatBalon(t), { kuat: 3.3 }] });
```

- Geser dan zoom dikunci ke satu titik tetap, lalu dihaluskan pegas. Berangkat dan berhentinya tidak pernah mendadak.
- **Kamera punya alasan.** Mendekat *sebelum* ekspresi penting, terlempar mundur saat ledakan, mengejar benda yang pergi.
- `ikuti` memandang ke depan (`depan` ±.25 dtk) dan memberi ruang di arah gerak (`dx`).
- `guncang` hanya di benturan: 5–9 px kecil, 13 px sedang, 22 px untuk puncak cerita. Satu puncak per video.
- Semua digambar di dalam `layer(cam, kedalaman, pusat, fn)`: langit .12, awan .3, bukit .42, pepohonan .62–.84,
  panggung 1, semak depan 1.34. Tanpa kedalaman, gerak kamera terlihat seperti gambar yang digeser.
- Zoom di panggung tetap 1,08 ke atas, sama seperti Hukum 1 di `kartun-panggung.md`.

## Transisi: dibawa benda, bukan potongan

| Cara | Kapan |
|---|---|
| `tukik` + `tembus(t, T, [warna benda, …])` | masuk **ke dalam** sesuatu: mulut, balon, layar, sel. Warna pertama harus sama dengan benda yang ditembus |
| `tutup(t, T, warna, arah)` | awan, air, asap, dedaunan menggulung menutup layar; panggung diganti tepat di `T` |
| mengikuti benda | kamera mengejar pulsa, paket, atau tetes sampai ke tempat berikutnya |

Cari benda di cerita yang wajar membawa penonton ke adegan berikutnya, baru pilih caranya. Kembali ke tempat awal
di akhir lebih kuat daripada adegan baru, asal ada akibat yang berubah.

## Suara

Urutan kerja: **VO → waktu aksi → gambar → SFX.** Tulis kejadian sebagai konstanta (`tLepas`, `tLompat`), pakai
konstanta yang sama untuk akting, kamera, dan `CUE`. Menggeser satu angka menggeser semuanya.

1. **VO.** Buat per kalimat (TTS apa pun), beri jeda 0,25–0,5 dtk, gabungkan jadi satu berkas, isi `<audio id="vo">`.
   Waktu tiap kata diambil dari Whisper; aksi utama jatuh di kata kuncinya atau 0,1 dtk sebelumnya.
   Tokoh yang berbicara: `python scripts/sfx.py amplop vo.mp3 amplop.js`, lalu tempel isinya sebelum bagian 4.
2. **CUE.** Daftar di akhir bagian 7. `t` = saat kejadian terlihat. `pan` dari posisi di layar. Langkah diambil dari
   `tokoh.langkah`, bukan ditulis tangan.
3. **Buat treknya:**

```
node scripts/kanvas.mjs cue index.html sfx.json
python scripts/sfx.py campur sfx.json audio/sfx.wav --redam audio/vo.mp3
python scripts/sfx.py ukur sfx.json audio/sfx.wav audio/vo.mp3
```

- Yang diberi suara: benturan, lompatan, benda muncul, tangan menangkap, transisi, reaksi lucu. Kira-kira 1–2 per detik.
  Kedip, napas, dan gerak tangan kecil dibiarkan senyap.
- Tingkat keras (`db`): puncak cerita −6..−9, benturan biasa −10..−14, aksi ringan −15..−20, langkah −17..−21, suasana −28..−36.
- **Suara tidak boleh menutup kata.** Bunyi tajam (kaca, klik, desis) di tengah kata membuat VO sulit dimengerti; geser
  ke sela kata atau ganti yang lebih lembut. Dengarkan lagi lewat Whisper: kalau transkripnya berubah, SFX-nya terlalu keras.
- `gema` .2–.5 di dalam benda atau ruangan, 0 di luar ruang. Ganti panggung = ganti suasana.
- Suara buatan kode yang paling jauh dari aslinya: `semprot`, `hirup`, `lega`, `kayu`. Kalau ada rekaman, pakai `"berkas"`.

## Periksa sebelum menyerahkan

```
node scripts/kanvas.mjs lembar   index.html lembar.jpg 4 640 0:19:1.2
node scripts/kanvas.mjs dekat    index.html tangan.jpg 6 anak:tangan:4.6:1 anak:kepala:5.6 ibu:kaki:15.9:-1
node scripts/kanvas.mjs lompatan index.html
node scripts/kanvas.mjs mp4      index.html hasil.mp4 60 audio/campuran.wav
```

1. **Badan penuh saat berdiri diam** (`tokoh:badan:detik`): lengan + tangan lebih pendek dari kaki, tidak ada bulatan di bahu, jempol di sisi badan.
2. **Tangan dari dekat di setiap pose**, termasuk 2–3 frame di tengah pergantian pose. Lembar kontak kecil menyembunyikan jari yang rusak.
3. **Wajah** tidak tertutup tangan, benda, atau partikel pada saat ekspresinya penting.
4. **Kaki** satu siklus jalan penuh (6 potret berjarak 0,1 dtk): ada kaki yang menapak di setiap potret.
5. **Bahu, siku, pinggul** (`tokoh:bahu:detik:sisi`): lengan keluar dari dalam badan. Wajib untuk tokoh gambar, di setiap tokoh baru.
6. `lompatan`: yang boleh muncul hanya benturan yang disengaja. Sentakan di pergantian panggung berarti warna atau penutupnya belum pas.
7. **Bisukan suaranya, tonton sekali.** Sebab-akibatnya harus tetap terbaca.
8. Putar `?debug=1` di 0,25× untuk melihat apakah mata benar-benar mendahului kepala.

## Kegagalan yang umum

- **Menulis satu kanal per aksi** (`kunci('yaw', …)` saja). Kepala berputar seperti boneka. Pakai `toleh`.
- **Semua tokoh bereaksi di frame yang sama.** Beri selisih 0,1–0,2 dtk; yang paling dekat dengan kejadian lebih dulu.
- **Aksi ditumpuk terlalu rapat** di kanal yang sama: pegas belum sampai sudah ditarik lagi, hasilnya gemetar. Sela minimal 0,15 dtk.
- **`pegang()` ke titik yang terlalu jauh.** Lengan terpaksa memanjang. Dekatkan tokohnya atau condongkan badannya (`lean`).
- **Partikel lahir di titik yang ikut bergerak**: semburannya melengkung mengikuti kepala. Kunci titik lahirnya di satu waktu.
- **Garis percik di atas wajah.** Percik dipasang di titik benturan, bukan di sekeliling kepala.
- **`Math.random()` atau `Date.now()` di dalam gambar.** Hasil render jadi berbeda tiap frame. Pakai `hash(i)` dan `wob(t, i)`.

## Tokoh gambar: bagian tubuh dari generator gambar

Pilihan di samping tokoh vektor, **bukan bawaan**. Mesin, aksi, kamera, dan cara menulis ceritanya sama persis; yang berganti
hanya gambarnya. Mulai dari `assets/starter-explainer-panggung-lentur-gambar.html` (salin bersama
`assets/contoh-tokoh/lentur/tokoh-gambar.js`, lalu sesuaikan `src`-nya).

| | Tokoh vektor (bawaan) | Tokoh gambar |
|---|---|---|
| Rupa | datar, bersih, menyatu dengan panggung kode | bertekstur: rambut, kain, sepatu berdetail |
| Tokoh baru | beberapa baris `gaya` | 1 gambar acuan + 3 lembar per tokoh, lalu dipotong dan dicek |
| Ganti baju/warna | satu nilai warna | buat ulang lembarnya |
| Pilih bila | banyak tokoh, figuran, waktu pendek | satu sampai tiga tokoh utama yang sering tampil dekat |

Jangan mencampur keduanya dalam satu panggung. Panggung datar di belakang tokoh bertekstur juga terlihat tidak sekelas: beri
panggungnya butir dan bayangan lembut, atau pakai latar gambar dengan gaya lukis yang sama.

### 1. Buat lembarnya

Butuh generator gambar yang bisa menerima gambar acuan dan menghasilkan **latar transparan** (GPT Image 2.6: `quality high`,
`2k`, `3:2`, `background transparent`). Beri tahu user perkiraan biayanya sebelum mulai. Urutannya:

1. **Acuan** (1:1, latar polos): semua tokoh berdiri tegak menghadap depan, lengan menggantung. Tulis proporsinya di prompt:
   *arms clearly shorter than legs, wrists at hip height, thumbs toward the body, five well-formed fingers, no outlines*.
   Minta user menyetujui rupa tokohnya di tahap ini; sesudahnya setiap perubahan berarti membuat ulang semua lembar.
2. **Lembar badan** per tokoh, acuan = gambar 1.
3. **Lembar lengan** per tokoh: tujuh lengan lurus, hanya tangannya yang berbeda. Acuan = `contoh-tokoh/lentur/anak-lengan.webp`
   (untuk susunan dan pose) + gambar 1 (untuk baju dan kulit).
4. **Lembar telapak** per tokoh: tiga lengan yang sama dilihat dari sisi telapak. Acuan = lembar 3 tokoh itu.

Kerangka prompt lembar badan (ganti yang di dalam `<…>`):

```text
Cut-out animation puppet PART SHEET of <the character> of the reference image. Same painting style, colours, texture, lighting
and proportions. Transparent background. Exactly seven separate isolated pieces, all seen straight from the front, upright, not
touching each other, wide empty gaps, no labels, no text, no shadows.
Top row, left to right: 1) HEAD: bare bald head with both ears, COMPLETELY BLANK FACE (no eyes, eyebrows, nose, mouth, blush),
no hair, no neck. 2) HAIR: only the hairpiece as a wig, front view, same width as the head; nothing below the fringe.
3) TORSO: <shirt> body plus a short skin-coloured neck stub. NO arms, NO sleeves: smooth rounded shoulders, no armholes.
Bottom row: 4) HIPS: only the waist-and-hip part of <the trousers>, ending just below the crotch. 5) LEG: ONE full straight
vertical leg, <trouser leg, knee, sock>, rounded top end, no shoe. 6) SHOE: exact side view, toe pointing right.
7) The same shoe in front view.
```

Berhijab: potongan 1–3 menjadi `HEAD wrapped in the hijab, blank face, fabric ends under the chin`, `SHAWL: only the draped part over
shoulders and chest`, `TORSO` tanpa leher. Ber-rok: potongan 4–5 menjadi satu `SKIRT`, sepatunya dengan kaus kaki pendek.

Kerangka prompt lembar lengan:

```text
Cut-out animation puppet ARM SHEET. Exactly SEVEN separate full arms in one horizontal row, evenly spaced, nothing touching,
transparent background, no text. Every arm hangs perfectly straight and vertical, shoulder at the top, elbow not bent, and is
IDENTICAL from shoulder to wrist: <sleeve>, then bare arm. Even soft lighting. Only the HAND differs, five well-formed fingers,
same hand size, THUMB ALWAYS ON THE LEFT:
1) relaxed hanging hand seen from its back  2) closed fist from the back of the hand  3) open hand, fingers spread, palm facing the
viewer  4) index finger pointing straight down, back of the hand  5) thumbs-up fist, thumb straight to the left  6) thumb and index
tips touching in a small ring, back of the hand  7) flat hand, four fingers together bent slightly to the left, back of the hand
```

Lembar telapak: `Exactly THREE arms … seen from the PALM SIDE, fingertips tucked into the palm, never the knuckles: 1) gripping fist
2) pointing hand 3) pinching hand`. Tanpa lembar ini telapak terlihat terbalik setiap kali lengan menyilang ke sisi lain.

**Periksa tiap lembar sebelum lanjut:** jumlah potongan pas, tidak ada yang bersentuhan, lima jari di setiap tangan, semua jempol
di kiri, muka benar-benar polos. Yang gagal dibuat ulang; menambal di kode selalu lebih lama.

### 2. Potong

```bash
python scripts/potong-tokoh.py tokoh.json          # -> tokoh-gambar.js, potongan/, periksa.jpg
```

`tokoh.json` (contoh jadi: `assets/contoh-tokoh/lentur/tokoh.json`; pilihan lengkap di kepala skrip):

```json
{ "budi": { "dasar": "anak",   "badan": "budi-badan.png", "lengan": ["budi-lengan.png", "budi-telapak.png"] },
  "sari": { "dasar": "dewasa", "badan": "sari-badan.png", "lengan": ["sari-lengan.png", "sari-telapak.png"],
            "kepala": "kerudung", "bawah": "rok", "lengan_baju": "panjang" } }
```

Skripnya mengukur dagu, telinga, manset, pergelangan, dan lebar dada, meluruskan sumbu lengan, menyamakan warna kulit antar-lembar,
lalu menulis `TOKOH_GAMBAR` (isi `ukur` dan `gaya`) dan `BAHAN` (gambar tertanam). Buka `periksa.jpg`: garis merah = sumbu, garis
biru = sendi. Garis pergelangan harus jatuh di bagian lengan yang paling ramping, dan garis manset di ujung lengan baju.

### 3. Pakai

```js
const budi = tokoh('budi', { x: 600, lantai: 900, s: .735, benih: 3, ...TOKOH_GAMBAR.budi, main: a => { a.lambai(1, .5, 2); } });
// menyetel satu angka saja: ukur: { ...TOKOH_GAMBAR.budi.ukur, mata: 62 }
```

Yang biasanya perlu disetel: `mata` (jarak mata dari tengah), `leher` (negatif = kepala turun), `bahuY` (bahu naik/turun), `s`.
Untuk diserahkan sebagai satu berkas: `python scripts/potong-tokoh.py tanam index.html satu.html`.

### Aturan yang membuat sambungannya hilang

- **Lengan dan kaki dilengkungkan, bukan diputar per potong.** Gambarnya diiris melintang tipis-tipis lalu tiap irisan diletakkan di
  garis tengah yang melengkung. Tidak ada lengan atas/lengan bawah terpisah, jadi tidak ada sambungan siku yang harus ditutup.
- **Tumpang tindih irisan dihitung dari arah irisan berikutnya**, dan penuh hanya di sisi luar belokan. Di sisi dalam ia mencuat.
- **Pergelangan** menekuk di rentang ±30 px, tidak di satu baris. Terlalu tajam: garis tengahnya berbalik dan lengannya robek.
- **Pangkal lengan berada di dalam badan**, lalu potongan bahu digambar lagi di atasnya dengan tepi memudar. Kalau lengan baju
  terlihat berdiri di samping badan, `bahu` terlalu besar.
- **Urutan lapis:** pangkal lengan → kepala → lengan bawah dan tangan. Kalau seluruh lengan di depan kepala, kerah menutupi dagu.
- **Wajah tetap digambar kode** di atas kepala polos, supaya ekspresi, kedip, dan lirikan berubah halus.
- **Jari tidak bisa berubah bentuk sedikit demi sedikit.** Gambar tangan diganti di tengah gerak dengan sedikit pipih, jadi ganti pose
  bersamaan dengan gerak lengan, jangan saat tangan diam.

### Batasnya

- Rambut harus muat di satu potongan depan. Rambut panjang yang jatuh di belakang badan belum didukung; pakai tokoh vektor.
- Tokoh berhijab dengan lengan lurus ke atas: lengan bajunya memudar di tepi kerudung. Pilih `lambai` atau tangan setinggi bahu.
- Wajah hanya menoleh sebatas `yaw` ±1, tidak ada tampak samping penuh.
- Sama seperti versi vektor, Canvas tidak ikut diekspor lewat JSX.

`starter-explainer-panggung-raster.html` (SVG, part terpisah per sendi) tetap ada untuk video yang butuh daftar shot, depth of field, dan
cahaya per tubuh; aturan gerak di berkas ini berlaku juga di sana.

## Rasio 9:16

Ubah `W` dan `H` di bagian 1 menjadi 1080 × 1920, lalu susun ulang panggung dan posisi tokoh (`lantai` ±1500, `s` ±.95).
Jangan memotong komposisi 16:9. Isi penting di dalam 1080 × 1420 bagian tengah.

<!-- FILE: bang/kartun-panggung.md -->
# Kartun panggung — explainer kartun edukasi flat, satu panggung per adegan

Gaya keenam explainer. Angka acuannya dari dua jenis video: cerita kartun ±40 dtk
dengan satu tokoh di lima lingkungan, dan explainer ±80 dtk (7 panggung, 2 tokoh,
tanpa caption). Kegagalan yang umum dicatat di bawah karena model mudah yakin
hasilnya sudah benar.

> **Ada tokohnya? Baca [kartun-lentur.md](kartun-lentur.md) lebih dulu** dan mulai dari
> `starter-explainer-panggung-lentur.html`. Hukum 1–3, 6, dan 7 di bawah tetap berlaku. Hukum 4, 5, dan 8
> khusus starter SVG/GSAP dan raster (tokoh dari generator gambar kini punya jalur yang lebih halus sambungannya:
> "Tokoh gambar" di `kartun-lentur.md`); di starter lentur sendi, proporsi, dan transform sudah diurus mesinnya,
> dan pergantian panggung lebih baik dibawa benda daripada cut.

**Definisi.** Tiap adegan adalah *panggung* sendiri seukuran frame (1920×1080 +
overscan), digambar vektor, hidup penuh (≥10 benda bergerak), punya kamera sendiri.
Kamera hanya bergerak **di dalam** panggung (zoom 1,08–1,95, tidak pernah wide).
Antar panggung: **cut**, atau geser 96 px / 72 px dengan blur ≤10 px. VO membawa
kalimat; gambar membawa makna; **tidak ada caption**.

Bedakan dari mode lain di skill ini:

| | Kartun kolase (`starter-explainer-kartun`) | Kartun panggung (`starter-explainer-panggung*`) |
|---|---|---|
| Dunia | satu kertas besar berisi cutout diam | banyak panggung, tiap panggung satu frame |
| Gerak utama | kamera menyusuri aset diam | isi panggung beraksi; kamera menemani |
| Pergantian adegan | push-through kamera | cut / geser 96 px |
| Latar | kertas krem + grain + noda | flat cerah, tanpa tekstur |
| Teks | kalimat + pill highlighter | nol caption; label diegetik saja |
| Aset | ilustrasi generate → cutout | vektor digambar + kepala raster bersendi |

## Hukum 1 — Satu panggung per adegan, kamera tidak pernah wide

Contoh rencana kamera: 1,95 → 1,08 · 1,65 → 1,14 → 1,18 · 1,90 → 1,12 → 1,36 ·
1,45 → 1,57 → 1,17. **Tidak ada satu pun di bawah 1,08.** Karakter di close-up
mengisi ~55–65 % tinggi frame, di wide masih ~35 %.

Kegagalan yang umum: dunia dibangun sebagai satu peta raksasa (20.000 px) yang
dijelajahi kamera dengan zoom 0,2–0,7. Semua bergerak, tapi separuh video jadi
miniatur — rumah sebesar ibu jari, tanah kosong 60 % layar. Itu tetap terasa
"slide dengan gambar kecil di tengah". Perbaikannya bukan tambal sulam: dunia
harus dipecah jadi panggung-panggung seukuran frame.

Pola kamera per panggung: **tahan 0,45–0,7 dtk → satu gerak per beat VO → tahan.**
Gerak yang sah: push-in ke objek (1,12 → 1,45), tilt ke atap / ke bawah tanah
dalam panggung yang sengaja dibuat lebih tinggi dari frame, mengikuti subjek
(lompatan: tinggi kamera mengikuti busur, framing longgar di udara). Zoom
diinterpolasi logaritmik supaya terasa rata.

**Zoom = satu gerak, bukan geser + zoom.** Bila kamera di-tween `x/y` dan `z` secara
linear terpisah, tidak ada lompatan posisi, tetapi gambar terlihat bergeser dulu baru
membesar: di awal gerak, pergeseran sudah jelas sementara pembesaran 10–20 % belum terasa.
Perbaikan yang terbukti (`cam()` di starter):

- **Zoom ke subjek** = skala murni di sekitar **titik tetap F**, yaitu titik dunia yang
  posisinya di layar tidak berubah: `F = (x0·z0 − x1·z1)/(z0 − z1)`,
  `x(t) = F − (F − x0)·z0/z(t)`, dengan `z(t)` logaritmik. Semua titik bergerak lurus menjauh
  dari F dengan kurva yang sama, jadi geser dan zoom terkunci.
- Bila F jatuh **di luar layar** (tujuan terlalu jauh di samping), gerak tetap terbaca
  sebagai geser. Jepit F ke area aman (≈220–1700 × 180–900 px) dan terima subjek berakhir
  sedikit di luar tengah. Periksa snapshot akhir gerak: subjek harus tetap dalam frame.
- **Pindah subjek** (kalender → ruangan, tokoh → monster, tilt turun ke barisan orang,
  mundur ke komposisi lain) memang geser: pakai `pan=true`. Kalau dipaksa jadi zoom
  titik-tetap, subjeknya keluar frame. Porsinya kecil: kira-kira 4 dari 26 gerak adalah pan.
- Titik awal tiap gerak dilacak di JS (`sc._c`, `camSet()` untuk lompatan di balik cut
  atau kedip), bukan dibaca GSAP saat render, supaya scrub dan export tetap deterministik.
  Konsekuensinya, panggilan `cam()` per panggung harus ditulis berurutan menurut waktu.

## Hukum 2 — Kontinu di dalam panggung, cut di antaranya

Kalimat VO berganti ≠ panggung berganti. Selama hubungan ruang/sebab-akibatnya
masih membantu penonton, tetap di panggung yang sama dan ubah **aksinya**:
dinding terangkat memperlihatkan rak, jarum meter naik, lampu hijau menyala,
tanaman tumbuh berurutan. Pindah panggung hanya saat lokasi, skala, atau cara
menjelaskan memang berganti. Acuan: ±40 dtk = 5 panggung; ±80 dtk = 7.

Transisi beraksen hanya pada perpindahan tempat yang sungguh-sungguh (2 dari 6
pergantian), sisanya cut langsung. Angka yang terbukti:

```
keluar  0,28 dtk  offset = -d · q²        (q = 0→1)
cut
masuk   0,42 dtk  offset = +d · (1-q)³
d = 96 px horizontal atau 72 px vertikal, blur ≤ 10 px pada kontainer,
TANPA scale bump, TANPA garis-garis sapuan tambahan.
```

Offset diterapkan ke rig kamera panggung, bukan dengan menggeser frame yang
sudah di-crop. Jangan terbang lintas dunia 3 detik (naik ke langit, menyelam ke
bawah tanah, zoom keluar) — itu pola "tahan → pan jauh sambil zoom → cut → ulangi"
yang melelahkan.

Cut antar panggung **bukan** pelanggaran "Larangan struktural #1" di SKILL.md
selama tiap panggung hidup (isinya beraksi). Yang dilarang adalah gambar diam
yang di-fade.

## Hukum 3 — Tiap panggung ≥10 benda yang bergerak

Bukan hiasan: tiap benda menjelaskan tempat, kegiatan, atau hubungan. Contoh
yang terbukti: kipas berputar (`t·100°`), jarum meter bergoyang, lampu status
berdenyut, tetes air merambat **mengikuti jalur pipa** (parametrik
`getPointAtLength`, bukan dash-offset), riak sungai bergeser, asap/uap naik
dengan opacity berkeyframe, debu tertiup, burung melintas, jemuran bergoyang,
daun pohon bernapas, ayam berjalan dengan kaki bergerak, lampu rak menyala
berurutan lalu berkedip acak-deterministik, tanaman tumbuh lalu layu, retakan
menjalar (stroke-dashoffset), lapisan tanah menumpuk, muka air turun.

Partikel: **satu tween gerak + satu tween opacity berkeyframe**
(`keyframes:{opacity:[0,.9,.9,0]}`), keduanya `repeat:-1`. Dua tween opacity
tak-hingga pada elemen yang sama saling menimpa — uapnya tidak pernah muncul.

## Hukum 4 — Rig sendi, bukan gambar utuh

Gambar utuh tidak punya sendi. Hierarki yang terbukti (koordinat lokal, kaki di y=0):

```
root (pelvis di 0,-214)
├─ thigh_L/R  translate(±26,-214)   paha 118 → lutut di +102
│  └─ shin     translate(0,102)     betis 108 → mata kaki di +96
│     └─ foot  translate(0,96)
└─ torso       translate(0,-214)    badan -152..+8, leher -178..-138
   ├─ arm_R    translate(63,-128)   lengan atas 98 → siku +78    (digambar SEBELUM badan)
   │  └─ fore  translate(0,78)      lengan bawah 90 → pergelangan +74
   │     └─ hand translate(0,74)
   ├─ arm_L    (sama, -63; digambar SESUDAH badan)
   └─ head     translate(0,-142)    dagu vektor (≈-20 lokal) menumpuk 16–18 px ke leher
```

**Tiga cacat rig yang umum — cek di close-up sebelum menyerahkan:**

| Cacat | Penyebab | Angka yang benar |
|---|---|---|
| Kepala "melayang", terpisah dari leher | sendi kepala di -160 → dagu vektor (≈-20) jatuh di -180, persis di atas leher (-178); celah terlihat begitu kepala miring | sendi kepala -142 (dagu ≈-162, di dalam leher -178..-138). Kepala raster: offset dagu `-cy*hs-4` supaya tetap di -146 |
| Rambut "turun", kepala tampak botak | puncak rambut (≈-159) lebih rendah dari puncak kulit kepala (≈-165), dan lebarnya hampir sama | rambut puncak ≈-173 (kontrol kurva -200) dan ±80 (kulit ±74); konde naik ke -196 |
| Tangan "masuk ke dalam badan" | bahu ±50 dengan lengan selebar 34 → 2/3 lengan menumpuk di torso (±66) | bahu ±63 → lengan menonjol ±13 px di sisi badan. Pose turunan (pegang cangkir `Larm -30 / Lfore -100`, tangan di kepala `±150 / ±49`) tetap pas |

Bila bahu digeser, selimut/benda yang menutup tokoh berbaring harus lebih tinggi: lengan kini
menonjol ±80 px dari garis badan.

Idle yang membuat tokoh hidup tanpa "melakukan" apa-apa:
badan `±1,1° / 1,7 dtk`, kepala `±1,7° / 2,3 dtk`, lengan `±1–1,5° / 1,9 dtk`,
**kedip tiap ≈3,5 dtk selama 0,13 dtk** (offset per tokoh supaya tidak serempak).
Jalan: `step = sin(t·8)`; paha `step·15°`, betis `max(0,step)·18°`, badan
naik-turun `|step|·3–4 px`, **bayangan elips di kaki ikut bergeser**. Lompat: paha,
betis, lengan, bayangan (mengecil di udara) semua fungsi satu kurva `jump(t)`.
Aksi kecil di tiap kalimat: menunjuk (lengan atas 6° → -72° dalam 0,7 dtk),
melambai, menimba (lengan -62°/-10° yoyo 0,42 dtk + engkol `+=180°`), mengipas
wajah (lengan bawah -40° ↔ -70°, 0,35 dtk).

Ekspresi = tukar gambar kepala (senang / cemas / kaget), bukan morph. Kedip =
gambar kepala kedua dengan mata tertutup, opacity 0 → 1 → 0.

Bayangan kaki: elips `rx ≈ 72·skala, ry 16, opacity .13`, digambar **sebelum**
tokoh, ikut bergerak saat jalan.

## Hukum 5 — Transform ditulis manual; GSAP tidak boleh menyentuh sendi

Dua jebakan yang paling sering terjadi:

1. **`transformOrigin` GSAP pada SVG relatif ke bounding box**, dan bbox grup
   berubah saat anaknya bergerak. Akibatnya bahu, leher, poros kipas, kaki ayam
   — semuanya berputar di titik yang bergeser: kepala terlihat lepas, baling-baling
   melayang keluar dari porosnya, kaki tertinggal di belakang badan.
2. **Tween `x`/`y` GSAP pada grup yang sudah punya `translate(...)` menimpa
   translate itu** (nilai absolut, bukan tambahan). Tiang listrik lenyap, awan
   tidak pernah pindah.

Solusi (pola null-per-sendi): tiap sendi punya proxy `{tx,ty,x,y,r,sx,sy}` dan
atribut `transform` ditulis sendiri —

```js
function J(el,tx=0,ty=0){const j={el,tx,ty,x:0,y:0,r:0,sx:1,sy:1,
  apply(){el.setAttribute('transform',
    `translate(${j.tx+j.x},${j.ty+j.y}) rotate(${j.r}) scale(${j.sx},${j.sy})`);}};
  j.apply();return j;}
tl.to(j,{r:-62,duration:.42,onUpdate:j.apply},at);     // sumbu putar = titik asal lokal
```

Aturan turunannya: grup **penempatan** (`translate`) dan grup **yang
dianimasikan** selalu dua elemen berbeda. GSAP boleh langsung menyentuh
`opacity`, `attr`, dan `x/y` pada elemen **tanpa** transform (rect/circle
dengan `x/cx`), atau `scaleX/scaleY` pada elemen tunggal (bbox-nya tetap).

## Hukum 6 — Nol caption, teks hanya diegetik

Tidak ada satu pun kalimat di layar. Teks yang ada adalah bagian
dunia: papan "AIRLOCK", tabung "O2", plat "PUSAT DATA", papan "DIJUAL". Kalimat
VO tidak ditulis ulang di layar — kalau penonton butuh membaca, gambarnya yang
belum menjelaskan. Kalimat sorotan + pill highlighter milik mode kolase, bukan
mode ini.

## Hukum 7 — Palet cerah flat; bukan kertas, bukan grain

Kertas krem + grain + noda air adalah kulit *kartun kolase* — di mode ini
terlihat vintage dan salah. Yang terbukti: langit gradien pucat
(`#BFDDE3 → #F6EFDD` atau `#EDB095 → #F8D8AD`), tanah `#D88560`/`#E6D5AC`, krem
`#FFF3DC`, navy `#345867`, teal `#237C80`, mint `#8DD3C3`, emas `#F4BC52`, koral
`#E0714F`. Flat fill, tanpa outline, tanpa tekstur, tanpa vignette. Bayangan hanya
elips kontak di tanah dan sisi gelap bangunan 0,86–0,9× warna dasar. Pilih palet
dari tema tetap berlaku (Hukum #3 SKILL.md) — yang dikunci di sini hanya
**tanpa tekstur**.

## Karakter: kepala raster + tubuh vektor

Pipeline yang terbukti (identitas boleh dari foto user, boleh anonim):

1. **Generate hanya KEPALA** (satu gambar, latar transparan). Prompt yang
   berhasil (tanpa menyebut merek apa pun):
   > ONE isolated front-facing cartoon HEAD, centered, generous margin. No body,
   > no neck below the jaw, no shoulders, no text. VERY MINIMAL flat 2D
   > educational-cartoon style: broad softly rounded head, simple small ears,
   > hair as ONE solid silhouette (no strands, no highlights), eyes ONLY TWO
   > SMALL SOLID BLACK DOTS (no sclera, iris, highlights, eyelids), two tiny
   > eyebrow strokes, nose omitted, mouth a tiny curved smile line. Flat fills,
   > ~3 colors, no gradients, no outlines, no shading. A clean silhouette for a
   > cutout animation puppet.
   Tambahkan ciri identitas (warna kulit, model rambut, kacamata, hijab polos
   satu warna) sebagai kalimat terpisah.
2. **Ekspresi & kedip dibuat lokal** — `scripts/kepala-ekspresi.py`: deteksi dua
   pupil (komponen gelap hampir persegi di tengah wajah) dan mulut (komponen
   lebar-tipis di bawahnya), lalu gambar ulang: kedip = elips kulit + garis
   lengkung; cemas = mulut cekung; kaget = lingkaran. Menghasilkan
   `<nama>-{senang,cemas,kaget}[-kedip].png` + `kepala-meta.json` (bbox, pupil,
   warna kulit). Tidak ada generate ulang untuk ekspresi.
3. **Tubuh digambar vektor** dengan hierarki Hukum 4; kepala ditempel di sendi
   leher dengan `<image>` yang dagunya (bawah bbox) di y -4 relatif sendi kepala
   -142 (= torso -146, menumpuk ke leher -178..-138). Lebar kepala ≈ 150 px pada badan selebar 130 px.
4. Semua variasi kostum (baju, celana, gaun) lewat warna & path tubuh; kepala
   yang sama dipakai ulang. Master yang disetujui dibekukan.

Tanpa akses generate: `character()` di starter punya kepala vektor sederhana
(lingkaran kulit, siluet rambut, dua titik mata, garis mulut) — cukup untuk
gaya ini.

## Varian: tokoh raster bersendi (semua part dari generator gambar)

Dipakai bila user minta tokoh lebih bervariasi daripada tubuh vektor (satu keluarga
lengkap dengan hewan peliharaan cukup ±3 lembar part). Hierarki sendi Hukum 4 tetap; yang berubah hanya isinya.

**Tidak butuh daftar shot, depth of field, atau cahaya per tubuh? Pakai "Tokoh gambar" di
[kartun-lentur.md](kartun-lentur.md):** lengan dan kakinya dilengkungkan, jadi tidak ada sambungan sendi yang
harus ditutup. Selain itu, **mulai dari `assets/starter-explainer-panggung-raster.html`** (bukan starter panggung
vektor). Mesin yang sudah teruji tertanam di sana: `puppet()` raster, wajah kode,
CAHAYA PER TUBUH (`bodyLight`/`lightBodies`), tutup siku (`RIG.cap`), batas siku (`waveO`,
`bend`), IK dua tulang, `cekProporsi()` + `?proporsi=1`, ambient sebagai fungsi murni `AMB(t)`
(tanpa tween `repeat:-1`). Contoh part lengkap di `assets/contoh-tokoh/you/` (salin ke proyek
bersama starter). Yang diganti: `KV`, `PI_`, `RIG` (titik sendi diukur di gambar), `LIGHTS`,
panggung dan timeline demo. Jangan menambahkan gradasi per potongan kembali.

- **Lembar part** di latar magenta, satu potong per sel: kepala POLOS (tanpa mata/alis/
  mulut, tanpa leher di bawah dagu), badan tanpa lengan/kepala, lengan atas (berlengan
  baju), lengan bawah, 4–5 bentuk tangan, paha, betis, sepatu tampak samping. Tokoh
  latar yang tidak menggerakkan kaki boleh satu potong badan+kaki utuh. Lembar ke-2 dst.
  memakai lembar pertama sebagai referensi gaya. Potong dengan alat ekstraksi part, cek
  0 piksel magenta di tepi.
- **Wajah tetap kode** di atas kepala polos: ekspresi = campuran parameter kontinu
  (buka mata, kelopak, squint, tinggi alis, alis dalam, lebar/lengkung/buka/bulat mulut)
  yang di-ease, alis mendahului 0,1 dtk, kedip tak beraturan tapi deterministik + kedip
  sebelum perubahan besar, mata melirik ke yang ditanggapi. Alis cemas = ujung DALAM naik.
- **Siku/lutut punya batas.** Dalam satu gestur sudut relatif siku tetap di SATU sisi
  posisi lurus (tidak pernah berayun melewati lurus — itu terbaca "patah"), maks. ±150°.
  Melambai: lengan atas ±125°, siku menekuk ke arah kepala dan lengan bawah hanya berayun
  di rentang tekuk 25–65°, tekukan di-ease masuk setelah lengan naik dan keluar sebelum turun.
  IK dua tulang memilih solusi siku keluar dari badan.
- **Tidak ada potongan yang lewat dari sendinya.** Titik sendi = pusat ujung bulat potongan;
  bagian potongan di bawah sendi maks. ½ lebarnya. Lengan atas yang menonjol 80 px
  di bawah siku terbaca sebagai tangan berlebih.
- **Tutup sendi:** cakram berwarna pangkal lengan bawah (sampel warnanya dari gambar) di
  titik siku, di belakang lengan bawah dan di atas lengan atas, jari-jari ≈ 0,46 × lebar
  pangkal lengan bawah — siku yang ditekuk tidak pernah bolong.
- **Cahaya per TUBUH, bukan per potongan.** Gradasi terang→bayangan yang dipasang di tiap
  potongan membuat sambungan belang, seperti tangan palsu. Satu gradasi + satu rim per
  tokoh, digambar di atas siluet seluruh tokoh: mask alpha berisi `<use href="#tokoh">`,
  rect bergradasi (userSpaceOnUse, arah ke lampu/matahari dari pusat tokoh) di-mask
  olehnya; rim = mask `<use>` putih dikurangi `<use>` hitam yang digeser menjauhi cahaya.
  Cahaya layar/lampu kedua = gradasi kedua di mask yang sama. Bayangan kontak tetap di tanah.
- **Latar diterangi cahaya yang SAMA dengan tokoh.** Tanpa ini tokoh terlihat
  "ditempel" di atas latar yang datar. Dua lapis:
  1. `stageLight(p, L, before)`: satu lapisan cahaya panggung di atas dinding/langit/bukit/tanah,
     di bawah benda. Lampu (malam) = kolam radial hangat di sekitar lampu yang meredup menjadi
     bayangan menjauhinya; matahari (siang) = gradasi arah, terang di sisi matahari.
  2. `lightObj(<g benda>, L)`: satu gradasi + rim per BENDA (rumah, pohon, papan, kulkas, rak,
     tirai, meja, tumpukan uang, mobil…), teknik yang sama dengan tokoh. Pusatnya dihitung tiap
     frame dari bbox + transform, jadi benda yang bergerak/bernapas ikut. **Bentuk-bentuk satu
     benda dikelompokkan dulu dalam satu `<g>`** (lampu/rak/kulkas yang digambar sebagai rect lepas
     tidak bisa diterangi sebagai satu benda). Sumber cahaya sendiri (lampu, matahari, layar
     menyala) TIDAK diberi `lightObj`.
  - **Arah cahaya = sumber yang terlihat di panggung.** Matahari di kanan atas sementara tokoh
    terang di kiri = salah; pindahkan mataharinya atau balik `LIGHTS[...].vx`. Uji: potret dan
    lihat sisi terang tokoh, pohon, rumah, dan tanah menghadap ke sumber yang sama.
  Biaya: 25 benda + 7 tokoh ≈ 16 ms/frame termasuk paint, tetap 60 fps.
- **Cahaya LEMBUT di dalam siluet, tepi tetap tegas.** Rim dan bayangan
  dalam dibuat dari siluet putih TAJAM dikurangi salinan hitam yang DIBLUR (`feGaussianBlur` pada
  `SourceAlpha`) dan digeser: menjauhi cahaya → kilau tepi di sisi terang; mendekati cahaya → bayangan dalam
  di sisi seberang. Angka yang dipakai (`SOFT`, × tinggi tokoh): rimOff .016, rimBlur .01, shOff .03,
  shBlur .018, shK .6, gradK .85. **Blur besar (rimBlur .028 / shBlur .05) terasa seperti efek mimpi.**
  - **Benda latar TANPA bayangan dalam** (`lightObj(..., {inner:false})`, default): di rumah, bayangan dalam
    jatuh sebagai pita gelap kabur di kaki dinding dan rumahnya terlihat aneh. Benda cukup gradasi + kilau tepi
    lembut; bayangan dalam hanya untuk tokoh.
  - Performa: blur mahal sebanding luasnya. Benda > `SOFT.maxObj` (900 px, mis. meja selebar panggung) tanpa
    blur; lapisan cahaya benda/tokoh di luar bidang kamera disembunyikan (`inView`); atribut hanya ditulis
    bila berubah. Hasil: dapur dan jalan selebar 5.400 px tetap ±16,7 ms/frame (60 fps); tanpa culling 33–62 ms.

## Hukum 8 — Proporsi tubuh dicek dengan angka, bukan dipaksa pas

Kegagalan yang umum: satu tokoh berkaki kepanjangan diperbaiki dengan memampatkan semua
tokoh; akibatnya kaki tokoh lain jadi pendek, lengan kepanjangan (jari sampai lutut), pinggul
kotak, sepatu kebesaran. Ukuran dipaksa pas, proporsi diabaikan. Aturannya:

1. **Ubah hanya tokoh yang bermasalah**; tokoh lain dibandingkan dengan angka di bawah, bukan
   ikut disesuaikan.
2. **Memendekkan = memampatkan pita tengah** potongan raster (ujung: manset, keliman, tangan,
   sepatu tetap utuh), lalu skala SERAGAM — `scripts/pampat-pita.py`: `profil` (lebar per baris →
   pergelangan/keliman/sendi), `pampat --pita A B --k K --titik …` (posisi baru anchor/*End/
   pergelangan untuk RIG), `potong --y Y --bulat` (buang tonjolan di bawah sendi), `tutup x y`
   (warna + lebar untuk `RIG.cap`). Jangan skala-y saja seluruh potongan: tangan dan
   keliman ikut gepeng, kaki jadi pendek-gemuk. Lebar paha atas = lebar pinggul (tepi luar
   rata) supaya sudut celana tidak menonjol kotak; potong garis tepi bawah potongan badan
   bila celana harus menyambung ke paha.
3. **Rentang yang dipakai (gaya flat kartun ini, tokoh berdiri istirahat):**

| Ukuran | Dewasa | Anak |
|---|---|---|
| kaki (selangkangan→telapak) ÷ tinggi | 0,33–0,42 | 0,28–0,40 |
| (pergelangan − selangkangan) ÷ tinggi, lengan menggantung | −0,04…+0,06 (ujung jari ± pertengahan paha) | — |
| lengan atas ÷ lengan bawah (sampai pergelangan) | 0,85–1,25 | 0,85–1,25 |
| panjang sepatu ÷ lebar kepala | 0,38–0,52 | 0,38–0,52 |

4. **Cek wajib sebelum menyerahkan**: halaman memuat `cekProporsi()` yang menghitung rasio di
   atas dari angka rig (posisi istirahat: tinggi kepala, badan, sendi bahu/siku/pergelangan,
   selangkangan, sepatu) untuk setiap tokoh dan menandai yang di luar rentang; `?proporsi=1`
   menampilkan tabelnya di layar, `console.table` di konsol. Semua tokoh harus "ok". Selain
   angka, potret tiap tokoh berdiri + tiap gestur pada resolusi penuh (krop dari
   `getBoundingClientRect()` grup tokoh) dan lihat: siku/lutut, ujung potongan, sambungan
   cahaya, tangan sampai mana, kaki menapak.

## Varian: grammar shot + depth of field + ritme

Pakai varian ini untuk explainer bertokoh yang *menjelaskan* (bukan sekadar cerita), atau saat user minta tidak semua
shot menampilkan tokoh, minta close-up, atau minta blur kamera. Mesinnya sudah ada di
`starter-explainer-panggung-raster.html` (`shot()`, `layerize()`, `kartu()`). Varian ini **melonggarkan** tiga hukum:
cut boleh terjadi di dalam satu panggung (Hukum 1–2), satu kartu angka boleh muncul (Hukum 6), dan vignette boleh dipakai
di shot dekat (Hukum 7). Zoom tetap ≥1,08 dan panggung tetap hidup.

**Grammar shot.** Ukuran shot berganti-ganti: wide, medium, MCU, CU, ECU, insert. **Minimal ⅓ shot tanpa wajah tokoh**:
- insert benda (cangkir beruap, layar laptop, kotak surat, tumpukan uang);
- tangan saja yang masuk dari tepi frame (menunjuk, menaruh, memegang);
- kartu angka (`kartu()`).

Kartu angka = **satu** label pendek + **satu** angka besar yang menghitung naik + baris sumber opsional. Kartu tidak pernah
berisi kalimat VO, dan ditaruh di atas panggung yang diblur + digelapkan. **Wujud kartu harus milik channel sendiri.**
Dari video acuan mana pun, ambil metodenya (satu label + satu angka di atas latar blur), bukan bentuk, warna, atau
hurufnya. Bawaan starter = **label harga** (cocok untuk topik uang): kertas krem tergantung
di tali dari tepi atas, jatuh lalu berayun dan diam; label kapital berjarak di atas garis perforasi titik-titik; angka
berwarna aksen channel. Channel lain sebaiknya memakai benda lain yang punya cerita (tiket, catatan tempel, struk) dengan
aturan yang sama.

**Depth of field.** Tiap panggung punya 4 lapis: `far` (langit, dinding, tanah, pohon jauh), `yard` (benda tengah),
`front` (tokoh), dan `near` (benda di antara kamera dan subjek). Tiap lapis adalah `<svg>` sendiri, dan `layerize()`
dipanggil setelah panggung dibangun (lapisan cahaya ikut bendanya). Blur memakai filter CSS per lapis per shot, formatnya
`[blur px, brightness, saturate]`. Angka yang teruji:

| Shot | far | yard | front | near | vignette |
|---|---|---|---|---|---|
| wide | 0–2 | – | – (atau 6 bila tokoh di latar depan) | – | .06–.1 |
| medium | 2,5 / .95 / .95 | – | – | 5 / .95 | .1 |
| MCU | 7 / .82 / .86 | 4 / .9 | – | 8 / .9 | .2–.25 |
| CU / insert | 10–12 / .7–.75 / .8–.85 | 7–9 / .75–.85 | 0–7 | 6–9 | .25–.35 |
| ECU | 14 / .6 / .72–.75 | 10 / .72 | – | 10 / .8 | .4–.55 |
| kartu | semua lapis 14 / .5 / .7 | | | | .3 |

Lapis yang diblur ≥6 px melewatkan pass cahaya lembutnya (`dofBlur`), dan pratinjau tetap 60 fps.

**Overscan lapis yang diblur.** Blur CSS pada `<svg>` seukuran frame membuat tepinya memudar ke transparan, sehingga
keempat sisi video tampak berkabut. Keempat
lapis depth dibuat 64 px lebih besar di tiap sisi (`width="2048" height="1208" viewBox="-64 -64 2048 1208"`, posisi
`left/top:-64px`); `#stage` memotongnya. Koordinat dunia tidak berubah.

**Ritme: jangan memotong tiap 1,5 dtk.** Belasan cut dalam 22 dtk, dengan blur yang ikut berganti di tiap
potongan, membuat penonton pusing. Aturannya:
- **Satu framing ditahan untuk satu kalimat utuh.** Di hook ±2–4 dtk per framing; di isi 4–10 dtk, bahkan 13–16 dtk.
  Selama ditahan, *isi frame* yang berubah: tokoh baru masuk, balon pikiran muncul, tumpukan bertambah, meteran naik.
- **Di dalam satu tempat, framing berganti lewat GERAK kamera, bukan cut.** Contohnya push dari meja ke cangkir lalu
  "masuk" ke molekul, push dari wide ke wajah, pan mengikuti gestur, tarik mundur untuk *reveal*, atau mengikuti benda
  yang terbang. Gerak berlangsung 0,5–0,9 dtk dengan ease sine, dan fokus ikut bergeser bersamanya (*rack focus*:
  DoF di-ramp, tidak melompat).
- **Cut hanya di batas kalimat, dan hanya bila subjek atau tempatnya juga berganti.**
- **Latar yang tetap** menenangkan mata. Info baru masuk sebagai panel atau gambar-dalam-gambar yang meluncur di atas
  latar yang sama, atau layar terbelah. Transisi antar bagian memakai ayunan kamera dengan blur gerak atau kilatan putih
  ±0,5 dtk.
- **Kartu muncul tanpa cut.** Framing-nya sama dengan shot sebelumnya, blur di-ramp masuk dalam ±0,35 dtk, kartu keluar
  dengan memudar ±0,3 dtk sambil fokus kembali (lalu push ke insert berikutnya).
- **Efek transisi hanya di sebagian perpindahan**, kira-kira sepertiganya (mis. 3 dari 8).
  - `tr:'whip'`: ayunan kamera 0,35–0,45 dtk antara dua framing di panggung yang sama, dengan blur gerak horizontal
    sebanding kecepatan kamera (maksimal 42 px). Dipakai saat pindah tempat di sepanjang satu panggung, misalnya dari
    tumpukan uang ke kotak surat berikutnya di jalan yang sama.
  - `wipe(at)`: panel miring dengan pita emas menutup layar ±0,3 dtk, cut terjadi di bawahnya, lalu panel keluar ke arah
    yang sama ±0,28 dtk. Dipakai untuk masuk/keluar ident dan pergantian bagian.
  - Sisanya tetap cut biasa, terutama reaksi (wajah panik) dan punchline: cut keras justru lucu di situ.
  - Tiap transisi diberi whoosh pelan (gain ±0,13–0,17) di mix.

API (`shot(nama, panggung, t0, t1, a, b, dof, vig, face, {mv, dofT, tr})`): `a`/`b` = `[x,y,z]`. Kamera ditahan di `a`,
bergerak ke `b` selama `mv = [mulai, selesai]` (bawaan: push pelan sepanjang shot), lalu ditahan di `b`. `dof`/`vig`
boleh berupa pasangan `[A,B]` yang di-ramp selama `dofT` (bawaan = `mv`). Target: **≤1 cut per 2,5 dtk di hook dan ≤1 per
4 dtk di isi**. Hitung cut di daftar shot sebelum render (acuan: 8 cut dalam 22 dtk).

**Detail yang mudah terlewat:**
- Uap = 3 garis putih bergelombang dengan ujung membulat (opacity ≤.9), naik dari bibir cangkir. Bulatan-bulatan
  terbaca sebagai gelembung sabun.
- Elemen yang naik (uap, asap) butuh ruang di atas subjek dalam framing insert: arahkan kamera sedikit ke atas.
- Fade-in elemen harus selesai sebelum shot yang memamerkannya dimulai.
- Tokoh utama yang ikut jadi subjek di frame penutup jangan diblur (blur hanya `far`).
- Tidak ada potongan tubuh tokoh lain di tepi frame. Geser framing sampai tokoh itu keluar penuh atau masuk penuh.

## Panggung yang terbukti untuk cerita "proses & dampak"

Halaman rumah (tokoh + ponsel, balon respons, sinyal terbang) · eksterior mesin
besar (push-in → dinding terangkat → isi menyala → tilt ke atap) · pabrik tepi
sungai (dua arah aliran + panah lingkaran) · menara & langit (panggung tinggi:
tilt mengikuti uap ke awan, hujan, angin) · sumur & penampang tanah (permukaan
di y≈520, lapisan menumpuk, akuifer, pipa penyedot berlabel) · tanah kering &
kemarau (matahari naik, retakan, tanaman layu, tokoh mengipas) · peta petak sawah
(grid terisi air berurutan, pita hujan bergeser) · kembali ke panggung
sebelumnya dengan kamera lebih dekat sebagai penutup.

Skala tinggi karakter ≈ 520 px pada skala 1 (kepala 186 + badan). Panggung
dengan bawah tanah: tinggi tokoh 0,85 dan lapisan ≤ 440 px supaya kepala dan
akuifer muat satu frame pada zoom 1,08.

## Verifikasi

Potret 20–24 detik kunci (`scripts/snap.mjs`) → lembar kontak 4 kolom, lalu
nilai dengan mata: **ada frame yang wide?** kepala/menara terpotong? tokoh
"lepas" di sendi? benda yang seharusnya muncul tidak ada (tanda tween menimpa
translate)? Untuk sekuens kontinu, render GIF 8 fps satu panggung penuh —
bukan montase — untuk membuktikan tidak ada patahan. Selain itu cek mekanis:
`grep` tidak ada `transformOrigin:'0px 0px'` / `rotation:` pada sendi, dan tidak
ada `tl.to(<grup ber-translate>,{x|y})`.

<!-- FILE: bang/opener-konsep.md -->
# Konsep opener — pilih kerangka, jangan warisi kerangka

Dibaca untuk opener, promo produk, intro, dan teaser SEBELUM menulis rundown.

Tanpa pilihan kerangka, opener untuk produk berbeda cenderung keluar dengan susunan
yang sama — teks membesar dari zoom lalu keluar ke kiri, tiga tile ikon fitur, kotak
input yang diketik, lalu hook → fitur → fitur → janji → logo → CTA — walau palet dan
fontnya sudah berganti. Penyebabnya: pola yang pernah berhasil mudah ditiru, dan larangan yang
hanya punya satu perbaikan membuat semua jalan keluar mendarat di jawaban yang sama.
Hukum #3 mengunci kebaruan KULIT; dokumen ini mengunci kebaruan KERANGKA.

## Hukum kerangka

1. **Tiga kandidat, satu pilihan.** Sebelum rundown, tulis tiga kandidat konsep dari
   menu di bawah (atau konsep baru), masing-masing satu kalimat premis yang menyebut
   produknya. Pilih satu; alasannya dari sifat produk — *apa yang paling meyakinkan
   bila DILIHAT*, bukan apa yang paling mudah dibangun. Tunjukkan ketiganya ke user
   bersama style brief.
2. **Sidik jari struktur.** Tulis satu baris:
   `konsep · jumlah adegan · objek utama tiap adegan · pembuka · penutup`.
   Masukkan ke style brief dan ke pesan penutup, supaya proyek berikutnya bisa
   membandingkan.
3. **Berbeda dari opener sebelumnya.** Opener sebelumnya = yang ada di percakapan,
   memori, atau disebut user. Konsepnya harus berbeda, ATAU minimal tiga dari lima
   elemen sidik jari berbeda. Warna baru di atas urutan adegan lama tetap template.
4. **Komponen kanonik bukan default.** Daftar ini tidak dilarang, tetapi masing-masing
   hanya boleh muncul bila konsep menuntutnya, dan paling banyak DUA dalam satu opener:
   - teks yang diperbesar dari zoom lalu keluar ke kiri;
   - tiga tile/kartu fitur sejajar;
   - kotak input / searchbar yang diketik;
   - push-through kamera antar adegan;
   - light leak di titik cut;
   - logo + CTA bertumpuk di tengah sebagai adegan terakhir.
5. **Urutan baku bukan struktur standar.** Hook → fitur → fitur → janji → logo → CTA
   hanya satu kemungkinan, dan tidak boleh dipakai dua opener berturut-turut.
6. **Satu adegan tidak harus "kalimat + objek".** Adegan boleh tanpa teks (aksi
   produk), boleh teks saja (tipografi), boleh beberapa objek yang saling bereaksi.
   Yang dijaga tetap anti-PPT: bukan tiga tingkat teks, bukan section yang di-fade.
7. **Contoh bukan naskah.** Urutan babak di bagian konsep 13–19 adalah contoh cara merangkai
   bahasa geraknya, bukan naskah. Saat user meminta "style/konsep X":
   - ambil PRINSIP dan BAHASA GERAK-nya (bahan visual, cara transisi, ritme, warna), lalu
     susun babak baru dari produk dan audiens user;
   - pembuka dan penutup TIDAK sama dengan contoh konsep itu — pilih dari menu atau
     turunkan dari brand;
   - momen bertanda ✦ (momen khas) paling banyak satu, dan wajib ditransformasi:
     kata, bentuk, dan maknanya dari brand — bukan momen yang sama dengan objek diganti;
   - sidik jari hasil berbeda ≥ 3 dari 5 elemen dengan contoh sidik jari konsep itu;
   - palet, bentuk flat, dan properti selalu diturunkan dari logo, palet, dan dunia brand
     user; bila brand hanya punya satu warna, aksen dipilih dengan alasan tertulis;
   - bila user sendiri meminta satu momen contoh secara eksplisit, boleh dipakai — sebutkan
     bahwa momen itu diambil dari contoh.

## Menu konsep

| # | Konsep | Premis | Struktur khas | Kamera & transisi | Cocok untuk |
|---|---|---|---|---|---|
| 1 | Satu shot kontinu | seluruh video satu ruang/benda tanpa cut | 1 adegan panjang, 4–6 momen; teks menempel di permukaan dunia | kamera terus bergerak (dolly, orbit), perpindahan momen = kamera tiba di tempat baru | alat kreatif, hardware, brand ruang |
| 2 | Tipografi murni | kata adalah subjek; tanpa mockup | kalimat membangun, pecah, dan menyusun ulang; di akhir huruf membentuk logo | ritme dari audio, kata masuk dari 5+ arah berbeda | tagline kuat, event, rilis versi |
| 3 | Masalah → lenyap | kekacauan dunia dirapikan satu aksi produk | 1 adegan kacau yang memuncak → satu gerak produk → dunia bersih → logo | kekacauan bergetar/menumpuk; aksi produk = satu gerak besar yang menyapu | produktivitas, utilitas, pembersih |
| 4 | Sebelum / sesudah | perbedaan dilihat berdampingan | layar terbelah atau garis pembelah yang bergerak; tiap geseran = satu fitur | garis pembelah adalah transisinya | editor, filter, optimasi, before/after |
| 5 | Perjalanan di dalam UI | kamera terbang di dalam antarmuka raksasa | tombol jadi platform, kursor/jari jadi pemandu; fitur = tempat yang dilewati | fly-through, parallax lapisan UI | app dengan UI khas |
| 6 | Makro produk | close-up ekstrem, detail satu per satu | 4–6 detail, teks minim; produk utuh baru terlihat di akhir | rack focus, putar lambat, cahaya menyapu permukaan | hardware, kemasan, F&B, fashion |
| 7 | Metafora benda | produk sebagai benda nyata yang berubah bentuk | satu benda (kunci, benih, jembatan…) bertransformasi sepanjang video, berakhir jadi logo | morph adalah transisinya | layanan abstrak: keamanan, cloud, finansial |
| 8 | Angka hidup | satu angka besar menjadi cerita | angka berubah dan tiap perubahan menyingkap konteks (waktu dihemat, kecepatan, pengguna) | angka tetap di frame, dunia di belakangnya berganti | pencapaian, performa, milestone |
| 9 | Satu fitur, didemo penuh | satu aksi terbaik dari awal sampai hasil | input → proses → hasil memuaskan; fitur lain hanya kilasan di akhir | mengikuti tangan/kursor, cut-in ke detail | app dengan satu keunggulan jelas |
| 10 | Tanya → jawab diegetik | pertanyaan ditulis DI dunia, jawabannya aksi produk | pertanyaan di papan/pesan/layar benda → produk menjawab dengan tindakan | kamera pindah dari pertanyaan ke tempat jawaban | AI, pencarian, layanan bantuan |
| 11 | Kolase ritmis | fragmen cepat mengikuti ketukan, kembali ke satu motif | 12–20 potongan 0,3–0,8 dtk + motif berulang tiap 4 ketukan | cut-on-beat, match-cut bentuk | musik, lifestyle, event, komunitas |
| 12 | Logo sebagai panggung | bentuk logo membesar menjadi ruang | semua adegan terjadi di dalam geometri logo; akhir: kamera mundur, logo utuh | kamera masuk ke lubang/lengkung logo | brand dengan logo berbentuk kuat |
| 13 | Estafet benda | satu benda berpindah melewati babak-babak layanan sampai tiba di penerima | 4–6 babak (butuh → pilih → kumpulkan → kemas/proses → tiba); tiap babak satu aksi; tanpa teks selain brand yang menempel di benda | tiap transisi DIBAWA benda itu (menu transisi di bawah); latar boleh berganti per babak | e-commerce, pengiriman, pesan-antar, marketplace, jasa |
| 14 | Pamer sistem brand | brand itu sendiri produknya: logo, simbol, maskot, stiker, tipografi, palet diperkenalkan sebagai satu keluarga | 8–12 babak pendek tanpa cut: benda motif → logo → medan warna → manifesto → parade aset → maskot → manifesto 2 → halaman panduan brand → logo kembali (loop) | tiap babak lahir dari babak sebelumnya (menu transisi di bawah); dua medan warna penuh sebagai penanda bab | peluncuran/rebranding, komunitas, platform, agensi, startup |
| 15 | Klaim → cara → hasil | pengumuman fitur yang tenang: kalimat pendek, UI dipakai kursor, hasilnya mekar dari UI | siklus klaim (1–2,5 dtk) → cara di UI (2–6 dtk) → hasil (4–6 dtk), diulang per fitur; ditutup klaim kualitas, alamat, nama produk | tanpa cut; wadah UI mekar jadi kartu hasil lalu menyusut jadi titik tempat kalimat berikut muncul | fitur baru, AI generatif, alat kreatif, SaaS, kamera/editor |
| 16 | Ekosistem UI hidup | app/SaaS sebagai sistem kerja: alat yang berserakan dirapikan satu ikon produk, alurnya dipakai persona, hasilnya hidup, tim dan integrasinya terlihat | 12–16 babak 2–6 dtk: alat berserakan → ikon lahir → UI dirakit + dipakai → hasil + data → integrasi/peran → isi berganti → pernyataan + perangkat → ajakan | transisi dibawa UI (panel mekar, lencana menyusut, karusel jendela, ikon flip); cut keras maks dua sebagai penanda bab | SaaS B2B, asisten AI, workflow, dashboard, kolaborasi tim |
| 17 | Pop flat berfoto | brand gaya hidup yang ceria: orang nyata (foto potongan), bentuk flat, dan medan warna brand bergantian cepat | 15–18 babak 0,3–3 dtk: sapaan → orang + stiker → wadah bentuk → aksi UI mengganti latar → peran pengguna → fitur meletup dari wadah → logo dirakit → brand di dunia nyata → huruf brand jadi panggung → ajakan | hampir tiap babak mengganti latar dengan pemicu (benda ke lensa, push ke bidang, ikon memenuhi frame, aksi UI); montase foto di ketukan | app konsumen, fintech, e-commerce, telko, kampanye anak muda |
| 18 | Menembus bentuk bergradien | satu bentuk milik brand diulang berlapis dan bercahaya; kamera atau bola cahaya menembus lapis demi lapis, tiap lapis membuka babak | 5–8 babak 2–4 dtk: gelap + titik cahaya → lapisan bentuk mekar/berputar → bola pemandu → terowongan lapisan → portal → simbol bercahaya → logo | tanpa cut; tiap babak dimasuki lewat lubang bentuk babak sebelumnya | tech, AI, musik, keamanan, fintech, peluncuran premium |
| 19 | Tur produk berselang klaim | UI asli dipakai seperti tur, berhenti tiap beberapa detik di klaim pendek di medan warna brand | 9–11 babak 2–5 dtk: judul + objek di celah kata → tur UI → kartu diangkat → klaim → tur → belahan UI/klaim → diagram kartu → analitik → wordmark | dibawa UI (meredup, kartu terangkat, belahan layar); 1–2 cut | SaaS, HR/tim, CRM, dasbor, keuangan bisnis |

Konsep boleh dipadukan dua (mis. 9 + 3: satu fitur yang merapikan kekacauan), tetapi
kerangkanya dari satu konsep induk.

## Estafet benda — menurunkannya dari brand


Konsep 13 paling mudah disesuaikan dengan brand karena isinya diambil dari perjalanan
layanan brand itu sendiri, bukan dari template:

1. **Peta perjalanan layanan jadi babak**: kebutuhan muncul → memilih → mengumpulkan →
   diproses/dikemas → tiba. Buang babak yang tidak khas brand; gabung yang terlalu tipis.
2. **Satu benda pahlawan** yang berganti wujud tetapi tetap dikenali: item di layar →
   kartu produk yang dipegang → benda nyata → isi kemasan → paket di tujuan.
3. **Aktor dari dunia brand, boleh tak terduga.** Tidak harus "orang memegang HP":
   penerima manfaat sebenarnya bisa menjadi aktornya (mis. hewan yang berbelanja untuk
   dirinya sendiri pada layanan hewan). Humornya lahir dari brand, bukan tempelan.
   Tangan/kaki/cakar yang masuk frame sudah cukup — tidak wajib tokoh utuh.
4. **Properti dari kategori produk brand.** Benda-benda kecil (camilan, alat, bahan,
   kemasan) diambil dari apa yang benar-benar dijual/dilayani brand; itu yang membuat
   opener terasa milik brand walau tanpa teks.
5. **Warna brand sebagai benang merah.** Warna utama brand ada di objek terpenting setiap
   babak (seragam, perangkat, kartu, kemasan), sedangkan latar boleh berganti terang ↔
   gelap ↔ putih per babak. Teknik fokus pembuka: dunia digambar garis abu-abu, hanya
   aktor/brand yang berwarna.
6. **Brand diegetik, end card tidak wajib.** Nama brand menempel di dunia (tulisan di
   dinding/meja, layar, label kemasan); penutup cukup aksi penerimaan.
7. **Ritme babak.** Pembuka dan penutup pendek (±2 dtk); babak memilih/mengumpulkan paling
   panjang (3–4,5 dtk). Tiap babak satu aksi utama yang terbaca tanpa suara dan tanpa teks.

## Pamer sistem brand — layout, warna, ritme


Konsep 14 cocok saat yang dijual adalah identitasnya (peluncuran, rebranding, komunitas).
Isinya diambil dari aset brand user sendiri — logo, simbol, maskot, bahasa komunitas,
halaman panduan brand — sehingga dua brand tidak mungkin menghasilkan video yang sama.

**Contoh urutan** (bukan naskah — Hukum kerangka #7):
1. Frame kosong → benda motif (bentuk logo dibuat tebal berlapis) naik dari tepi bawah,
   lapisannya menyusul satu per satu; stiker kepribadian menempel di sudutnya.
2. Benda memadat jadi satu ikon; isi ikon berganti cepat beberapa kali lalu berhenti di
   simbol brand; wordmark tersingkap dari balik simbol.
3. Logo diam di tengah; medan warna palet naik/menyapu bertingkat (sekunder sesaat, lalu
   utama penuh) dan logo berbalik warna di tempat mengikuti medan yang menutupnya.
4. Simbol sendirian di medan warna utama, bernapas dengan cahaya/aksen dari makna brand.
5. Kamera menembus simbol → latar netral; manifesto muncul kata per kata, 1–2 baris.
6. Parade aset (baris tile/ikon/maskot) masuk dari samping mendorong teks keluar; satu
   aset berhenti di tengah dan dikerubungi stiker.
7. Aset berputar sampai tipis; kartu medan warna kedua berputar membuka memenuhi frame;
   manifesto kedua.
8. Halaman panduan brand (logo, warna, tipografi, grafis, penerapan) naik bertumpuk dari
   bawah menutupi teks; halaman kosong terakhir menutup frame.
9. Simbol tumbuh dari satu titik; stiker meletup dari baliknya lalu ditarik kembali.
10. Simbol mendapat lapisan tebal yang sama dengan babak 1, lalu keluar lewat tepi bawah
    → frame kosong = frame pertama (loop).

**Layout**
- Satu sumbu tengah hampir di semua babak; objek utama ±25–35 % tinggi frame, sisanya
  ruang kosong.
- Teks kecil-sedang (±6 % tinggi frame per baris), maksimal dua baris, rata tengah,
  huruf kecil/sentence case, tracking rapat.
- Stiker (gelembung obrolan, label, emoji) menempel di sudut objek, miring ±8–15°,
  menumpang tepi objek, ukurannya ±25–40 % objek.
- Halaman panduan brand dipakai BESAR (70–90 % lebar frame) dan miring perspektif —
  dibaca sebagai gambar, bukan teks.

**Warna**
- Latar netral terang (putih bernuansa tipis, sedikit gradien) menguasai ±55 % luas
  layar sepanjang video; warna brand terasa keras karena jarang.
- Warna brand tampil PENUH hanya di dua babak (±3 dtk masing-masing) sebagai penanda
  bab: warna utama di babak logo, warna sekunder di babak manifesto kedua.
- Di luar dua medan itu, warna brand hanya menempel di objek (ikon, stiker, lapisan
  tebal). Objek 3D boleh bergradien mengilap supaya kontras dengan medan yang flat.
- Teks hampir hitam, baik di latar netral maupun medan warna; logo berbalik putih bila
  medan cukup jenuh.

**Ritme**
- Tanpa cut keras; 25–30 dtk, loop. Babak 2,5–4 dtk; dua puncak energi: medan warna
  utama masuk, dan kamera menembus simbol.
- Musik kontinu; tiap gerak besar jatuh di ketukan; manifesto muncul per kata mengikuti
  ketukan.

## Klaim → cara → hasil — layout, warna, ritme


Konsep 15 cocok saat yang dijual adalah kemampuan baru dan hasilnya bisa diperlihatkan.
Produknya sendiri tampil apa adanya: UI asli, kursor, hasil karya asli. Kemewahannya
datang dari menahan diri — hampir tanpa warna, tanpa hiasan, gerak pelan.

**Contoh urutan** (bukan naskah — Hukum kerangka #7)
1. Hasil karya produk dibuka sangat dekat dan buram, lalu menjauh mengecil dan memudar
   ke latar sementara kalimat klaim pertama muncul di bawahnya.
2. Klaim 1–2 baris; baris pendek "dengan [nama/logo produk]" menyusul.
3. Komponen UI (bar input, panel) muncul kecil tanpa bingkai perangkat, bergeser ke
   tengah, lalu kamera zoom ke bagian yang sedang dipakai.
4. Kursor besar menjadi aktor: menyeret aset ke slot, membuka menu, memilih opsi.
5. Slot hasil terlepas menjadi kartu abu kosong, mekar ke tengah, lalu kartu itu mulai
   memutar hasil dan membesar hampir memenuhi frame; kamera pelan menembus isinya.
6. Kartu menyusut sambil isinya terus di-crop masuk → pil → titik; kalimat klaim
   berikutnya muncul tepat di titik itu.
7. Babak 3–6 diulang untuk fitur kedua (dan ketiga bila ada), dengan komponen UI berbeda.
8. Klaim kualitas → alamat situs diketik → alamat terhapus → nama produk diketik,
   diam 2–3 dtk → pudar ke latar.

**Layout**
- Satu sumbu tengah. Teks satu gaya: grotesk netral bobot regular, sentence case, abu
  gelap; tinggi baris ±8 % tinggi frame, maksimal dua baris, lebar blok 30–65 %.
- Font teks = font UI produk sendiri, supaya video terasa sebagai perpanjangan produk
  (pengecualian dari "font display berkarakter" di Hukum #3).
- UI melayang tanpa bingkai perangkat, sudut membulat, bayangan lembut lebar; saat
  demo UI di-zoom sampai ±80 % lebar frame dan hanya bagian yang dipakai terlihat.
- Kartu hasil saat puncak 75–90 % lebar dan tinggi frame, sudut membulat, bayangan
  lembut; isinya selalu bergerak.

**Warna**
- ±80 % luas layar putih hangat yang tidak murni, ±15 % abu netral (UI, bayangan),
  ±5 % warna. Warna HANYA datang dari hasil karya produk; logo dan UI monokrom.
- Latar tetap berlapis walau nyaris putih: putih hangat + cahaya radial lebih terang di
  tengah + satu garis rambut lengkung yang sesekali melintas di belakang teks.
- Cocok untuk produk yang hasilnya berwarna. Bila hasil produk tidak visual, pakai
  konsep lain.

**Ritme**
- Tanpa cut, gerak tenang (ease in-out 0,8–1,2 dtk), perubahan frame per detik kecil.
  Klaim 1–2,5 dtk, cara 2–6 dtk, hasil 4–6 dtk; siklus 2–3 kali; penutup 4–5 dtk.
- Kata klaim muncul berurutan dari buram-abu ke tajam-gelap; kalimat keluar dengan
  meredup ke abu dulu, baru hilang.

## Menembus bentuk bergradien — layout, warna, ritme


Konsep 18 cocok untuk brand yang ingin terasa dalam dan misterius dengan sedikit kalimat.
Kerangkanya dari satu bentuk milik brand — siluet logo, huruf, simbol, atau bentuk dari
makna produk (lubang kunci untuk keamanan, lengkung untuk pintu/akses) — yang diulang
berlapis. Pilih bagian yang cocok dengan produk.

**Contoh urutan** (bukan naskah — Hukum kerangka #7)
1. Gelap; satu titik cahaya kecil muncul.
2. Titik mekar menjadi lapisan bentuk bergradien yang berputar pelan (kelopak berulang,
   cincin, lengkung berlapis).
3. Bola cahaya/kaca kecil memantul masuk dan menjadi pemandu mata.
4. Kamera mengikuti bola menembus lapisan garis tipis (lengkung atau bingkai berulang)
   seperti terowongan.
5. Bentuk kecil (segitiga, kubus, sapuan) mengorbit sebentar — isi produk dalam bahasa
   abstrak.
6. Portal/lubang bentuk terbuka; di dalamnya simbol atau objek brand bercahaya.
7. Kamera menembus lubang ke gelap → logo, atau objek jatuh ke podium.

**Layout**
- Satu sumbu tengah; lapisan bentuk 80–120 % tinggi frame (terpotong tepi), pusatnya
  sedikit di atas atau di bawah tengah.
- Bola pemandu kecil (±3–6 % tinggi frame) adalah satu-satunya objek tajam yang bergerak
  cepat.
- Teks sangat sedikit: kecil di sisi objek, atau tidak ada sampai logo.

**Warna**
- Dasar gelap atau warna dalam dari palet brand ±60–70 % luas; gradien bercahaya dari satu
  warna terang palet ke warna dasar, atau dua warna berjauhan yang bergantian per lapisan.
- Butiran halus di seluruh frame (grainy gradient, `techniques.md` §7d).
- Satu aksen cahaya hanya di bola pemandu dan inti portal.

**Ritme**
- Tenang: ease in-out 1–2 dtk, lapisan berputar 10–20° per detik, kamera masuk 0,8–1,2 dtk
  per lapisan. Tanpa cut; puncak saat menembus portal.

## Pop flat berfoto — layout, warna, ritme


Konsep 17 cocok untuk brand konsumen yang menjual rasa: ceria, dekat, sehari-hari.
Kerangkanya dari tiga bahan milik brand user: foto orang (pengguna/duta), bentuk flat
yang diturunkan dari logo, dan palet brand yang dipakai sebagai medan warna penuh.
Pilih bagian yang cocok — jangan disalin utuh.

**Bahasa gerak gaya ini** (yang diambil saat user meminta "flat pop berfoto")
- foto orang potongan yang pop elastis dan sering terpotong tepi bawah;
- bentuk flat turunan logo sebagai wadah foto, stiker, dan sinar;
- medan warna brand yang berganti cepat dengan pemicu terlihat;
- teks dua skala: label kecil yang menempel di objek dan kata besar di belakang objek;
- montase di ketukan dengan posisi subjek tetap.
Babak di bawah hanya contoh cara SATU video merangkai bahasa itu.

**Contoh urutan** (bukan naskah — Hukum kerangka #7; ✦ = momen khas, maksimal satu dan wajib ditransformasi)
1. ✦ Frame terang kosong; sapaan pendek diketik, satu hurufnya direnggangkan berulang
   sampai memenuhi lebar frame, ditutup emotikon.
2. Orang (foto potongan) pop dari bawah; properti berwarna brand menempel (aksesori,
   stiker); pil label kata di sekitar kepala; bentuk flat kecil (hati, bintang) meletup naik.
3. Pil label tunggal di tengah mekar menjadi wadah bentuk (blob/lingkaran) berisi orang
   berikutnya; sinar atau petir flat meledak di belakangnya.
4. Orang berikutnya dalam bingkai persegi membulat berwarna brand; bingkai lama terdorong
   keluar; kamera push ke bidang warna sampai warna itu menjadi latar penuh.
5. ✦ Satu elemen UI (toggle/tombol) di medan warna; saat diaktifkan, warna latar ikut
   berubah — latar berganti karena aksi, bukan karena cut.
6. Elemen UI mengecil masuk ke layar ponsel di tangan.
7. ✦ Kata raksasa (peran/profesi pengguna) terpotong tepi di belakang orang; kata, orang,
   dan isi layar ponsel berganti bersama 2–4 kali.
8. Masalah kecil: satu kata + benda (laptop/tas penuh stiker) di latar terang; benda
   terbang ke lensa dengan motion blur → medan warna kedua.
9. Map/kotak jatuh dari atas, lalu ilustrasi fitur (grafik, kantong uang, kartu foto)
   meletup dari dalamnya.
10. Satu kartu foto membesar memenuhi frame → orang di latar putih.
11. Ikon app muncul di atas orang dan membesar menjadi medan warna; potongan bentuk logo
    berputar; medan warna palet bergantian cepat (0,2–0,3 dtk per warna).
12. ✦ Wordmark dirakit di medan warna: grid konstruksi tipis, huruf outline hantu tersebar,
    huruf terbang ke tempatnya satu per satu; kamera zoom sampai huruf terpotong tepi.
13. Brand di dunia nyata: foto lokasi/tempat pakai berganti cepat, stiker/penanda brand
    tetap di posisi yang sama.
14. Merchandise brand dipakai orang, huruf/simbol brand pucat raksasa di belakang.
15. Brand di ruang publik (papan iklan malam) — satu-satunya latar gelap.
16. ✦ Huruf/simbol brand raksasa sebagai panggung: orang berpose menembus bentuknya
    (sebagian di depan, sebagian di belakang), warna huruf bergantian per ketukan.
17. Penutup: ponsel masuk dari samping, wordmark di sudut, tagline kata per kata,
    kelompok orang bersorak, satu stiker kecil.

**Layout**
- Orang besar: 60–100 % tinggi frame, sering terpotong tepi bawah, posisi asimetris
  (kiri/kanan tengah); satu frame = satu orang + 1–3 elemen flat.
- Teks dua skala saja: pil label kecil (±5 % tinggi frame) yang menempel di objek, dan
  kata raksasa (±30–35 % tinggi frame) di belakang orang, terpotong tepi.
- Bentuk flat — termasuk wadah yang memotong foto — diturunkan dari geometri logo user
  (sudut, lengkung, huruf, ketebalan garis). Logo bersudut tajam menghasilkan wadah bersudut,
  bukan otomatis blob, pil, atau bingkai membulat.
- Wordmark dan huruf panggung selalu milik brand user.

**Warna**
- Warna brand user tampil sebagai medan penuh, bergantian dengan netral terang/gelap yang
  juga dari brand. 1–2 aksen diambil dari palet brand; bila brand hanya punya satu warna,
  pilih aksen dengan alasan tertulis di style brief — bukan meniru pasangan warna contoh.
  Aksen hanya di stiker, label, kata besar, dan sinar.
- Bentuk flat tanpa gradien; foto asli jenuh; ilustrasi 3D lembut boleh berbayang halus.
- Latar berganti sering (dalam contoh ±12 kali per 30 dtk) dan SELALU dengan pemicu:
  benda menutup lensa, push ke bidang warna, aksi UI, ikon membesar, medan menyapu,
  cut di ketukan. Paling banyak satu adegan gelap.
- Medan flat sah di sini tanpa tekstur karena berganti cepat dan selalu terisi objek
  bergerak (pengecualian `techniques.md` §7d).

**Ritme**
- 30 dtk, ±25 shot, rata-rata ±1,2 dtk. Babak perkenalan orang 1,5–3 dtk; montase foto
  (lokasi, merchandise, huruf panggung) 0,3–0,8 dtk di ketukan.
- Stiker, pil, dan bentuk kecil pop elastis (back.out); medan warna snap cepat
  (0,15–0,3 dtk); kamera push/zoom hanya untuk masuk ke bidang warna.

**Jaga-jaga**
- Foto orang dari user, generate lewat MCP, atau stok berlisensi — ditanyakan dulu ke user;
  alur lengkapnya di bagian "Foto dalam opener". Potongan bersih tanpa sisa latar.
- Jangan menyalin bentuk, huruf, properti, atau kalimat referensi — huruf panggung,
  stiker, dan kata raksasa diturunkan dari brand dan audiens user.

## Foto dalam opener — sumber aset, persiapan, animasi

Opener tidak harus ikon atau ilustrasi: foto orang, tempat, dan produk nyata membuat brand
terasa dekat (konsep 17; juga cocok untuk 3, 4, 6, 9, 13). Skill tidak boleh mengarang
foto yang sah, jadi sumbernya diputuskan BERSAMA user sebelum membangun.

**1. Tanyakan sumber foto dulu** (satu pertanyaan, sebelum style brief final)
- **Foto dari user** (prioritas): foto brand, duta, pengguna, tempat usaha, atau produk.
  Pastikan user berhak memakainya dan orang di foto setuju tampil.
- **Generate lewat MCP Higgsfield** bila user tidak punya foto dan menyetujuinya.
- **Stok berlisensi** yang disediakan atau disetujui user.
- Tanpa foto: pilih konsep lain atau gaya render ilustrasi (`techniques.md` §7e) — jangan
  diam-diam mengganti foto dengan ilustrasi yang tidak disepakati.

**2. Daftar shot** — tulis di style brief sebelum meminta atau men-generate foto: tiap
babak butuh foto apa (orang pop dari bawah, bersorak, menunjuk ke samping, memegang
ponsel, tangan memegang produk, lokasi pakai, merchandise), orientasi, dan ruang kosong
untuk teks. User yang memberi foto sendiri juga dibantu daftar ini.

**3. Generate via MCP (bila disetujui)**
- `generate_image` dengan satu blok gaya untuk semua shot: foto studio, pencahayaan yang
  sama, latar polos yang kontras dengan baju dan rambut, framing (full body / setengah
  badan), pose, ekspresi. Latar polos memudahkan potongan.
- Konsistensi orang: satu persona per peran; pakai gambar referensi/karakter yang sama
  untuk semua pose supaya wajah dan pakaian tidak berubah antar babak.
- Wajah fiktif — jangan meniru orang nyata, selebriti, atau karyawan brand tanpa izin.
  Busana boleh berwarna brand; logo dan teks brand ditambahkan di kode (stiker/lapisan),
  bukan di-generate, karena teks buatan generator sering rusak.
- Generate satu batch per gaya, lalu tunjukkan hasilnya ke user sebelum dianimasikan.
- `remove_background` → PNG transparan. Bila subjek ikut terhapus atau tepi rambut rusak,
  generate ulang dengan latar lebih kontras — jangan dipaksa.
- Foto lokasi/tempat pakai: foto dokumenter sudut mata, tanpa teks dan merek; penanda
  brand ditempel di kode.

**4. Persiapan foto** (dari user maupun hasil generate)
- Resolusi ≥ 1,5–2× ukuran tampil terbesar — zoom dan push kamera butuh cadangan piksel.
- Pangkas margin transparan (bbox alpha) supaya ukuran CSS = isi; periksa halo putih di
  tepi potongan pada perbesaran 200 %.
- Samakan rasa warna antar foto dengan satu grade tipis yang sama (mis. `filter:
  saturate() contrast()` atau tint palet `soft-light` beropasitas rendah) supaya foto dari
  sumber berbeda terasa satu kampanye.
- Bayangan kontak lembut untuk orang yang "berdiri" di latar; tanpa bayangan untuk orang
  yang terpotong tepi bawah.

**5. Menganimasikan foto supaya tidak diam**
- Orang pop dari bawah dengan overshoot (`back.out`) dan rotasi kecil −4° → 0°, lalu drift
  halus (scale 1 → 1,02) selama ditahan.
- Parallax 2–3 lapis: bentuk flat di belakang, orang di tengah, stiker/pil di depan; kamera
  bergeser dan tiap lapis bergerak dengan kecepatan berbeda.
- Wadah memotong foto: foto dimask blob/bingkai membulat yang mekar. Orang boleh keluar
  bingkai (kepala/tangan melewati tepi) dengan dua salinan: satu dimask wadah, satu
  potongan bagian atas tanpa mask.
- Menembus huruf/bentuk brand: bentuk utuh di belakang orang dan salinan bentuk di depan
  yang dimask sebagian, sehingga orang tampak berpose menembus bentuk.
- Montase di ketukan: posisi dan skala orang tetap, fotonya berganti tiap 0,3–0,8 dtk.
- Ken Burns saja tetap ditolak (SKILL.md larangan struktural); foto latar penuh memakai
  parallax atau kamera yang benar-benar bergerak.

**6. Video sebagai pelengkap** — sumber ditanyakan dengan cara yang sama (file user, generate
lewat MCP dengan cek biaya, atau stok). Contoh di opener: rekaman layar produk di dalam mockup
perangkat pada promo SaaS, B-roll orang memakai produk di dalam wadah bentuk, satu klip
penekanan di antara adegan animasi. Klip dipasang sebagai layer footage yang terikat timeline
(`techniques.md` §9b), bukan video yang diputar sendiri.

## Tur produk berselang klaim — layout, warna, ritme


Konsep 19 cocok untuk app/SaaS yang kekuatannya ada di alur pakai sehari-hari (dasbor,
direktori, profil, laporan). UI asli dipakai seperti tur, dan setiap beberapa detik tur
berhenti di satu klaim pendek di medan warna brand. Pilih bagian yang cocok.

**Contoh urutan** (bukan naskah — Hukum kerangka #7)
1. Judul dengan objek di celah kata: dua kata judul mengapit tumpukan kecil kartu UI,
   kalimat kecil di bawahnya. Kamera zoom hentak ke kartu (blur radial kuat, ±0,5 dtk)
   lalu kembali ke komposisi yang sama.
2. Judul larut ke dasbor penuh yang tampil dari dekat; kamera mundur pelan lalu mendorong
   ke satu widget.
3. Kartu diangkat keluar: UI meredup ke abu, widget terangkat melayang, dan latar di
   belakangnya berubah menjadi gradien warna brand; kartu kedua terbang masuk dengan
   rotasi 3D dan mendarat di bawahnya; isinya terisi stagger.
4. Kartu memudar naik; klaim dua ketukan muncul per kata di medan warna — dua kalimat
   sangat pendek, baris kedua menyusul.
5. Klaim meredup → UI kembali: kursor membuka menu, daftar muncul, satu baris dipilih.
6. Panel detail muncul di atas daftar; daftar meredup dan latar kembali menjadi medan warna.
7. Layar terbelah: kiri panel terang berisi potongan kartu, kanan medan warna berisi klaim
   kedua per kata; lalu belahan menutup menjadi zoom dekat ke tombol yang diklik kursor.
8. Halaman detail penuh; kamera geser ke satu bagian.
9. UI meledak menjadi diagram: kolom bagian itu terlepas menjadi kartu yang terhubung garis
   (induk → anak) di latar pucat; satu kartu membesar, yang lain buram.
10. Klaim ketiga di atas dua kartu analitik yang bar dan angkanya menghitung naik.
11. Gelap ke medan warna tua; wordmark mengecil dari buram ke tajam, tagline per kata,
    cincin konsentris samar di latar.

**Layout**
- Judul/klaim satu sumbu tengah, grotesk netral semibold, 1–2 baris pendek (2–4 kata per
  baris), tinggi baris ±6–8 % tinggi frame; kalimat pengantar ±3 %.
- UI tampil dua skala: penuh layar (tur) dan kartu lepas 25–40 % lebar frame (sorotan),
  sudut membulat, bayangan lembut.
- Belahan layar 50/50 atau 55/45; teks selalu di belahan warna, UI di belahan terang.
- Diagram kartu: induk di atas tengah, 3 anak sejajar di bawah, garis penghubung tipis.

**Warna**
- Tiga keadaan latar yang berganti per babak, selalu dipicu UI (meredup, kartu terangkat,
  belahan): putih/krem hangat untuk judul dan tur (±40 % durasi), gradien warna brand
  gelap → terang di bawah untuk klaim dan kartu lepas (±45 %), versi sangat pucat warna
  brand untuk diagram dan analitik (±15 %).
- Warna brand juga warna tombol/aksi di UI, sehingga medan warna terasa lahir dari produk.
- Aksen lain hanya dari data UI (bar, label kecil).
- Penutup: medan warna brand paling tua, flat dengan cincin samar.

**Ritme**
- 25–30 dtk, 10–11 babak 2–5 dtk; hanya 1–2 cut, sisanya dibawa UI.
- Satu hentakan energi di pembuka (zoom hentak); sisanya tenang, ease in-out 0,8–1,2 dtk.
- Klaim per kata naik dari buram (±0,12–0,15 dtk per kata), tahan 1,5–2 dtk, keluar
  meredup ±50 % dulu lalu hilang.
- Berselang: UI → klaim → UI → klaim → UI → klaim → logo; tidak ada dua klaim berturut.

## Animasi UI untuk app & SaaS — layout, warna, ritme


Untuk produk aplikasi atau SaaS, bukti paling meyakinkan adalah produknya BEKERJA. Apa
pun konsep induknya (5, 9, 10, 15, 16…), opener app/SaaS punya minimal satu babak UI
hidup: UI dirakit, dipakai, dan menghasilkan sesuatu — bukan screenshot diam yang
di-zoom. Konsep 16 menjadikan animasi UI tulang punggung seluruh video.

**Yang wajib hanya itu.** Semua isi bagian ini — kursor, avatar, lencana, karusel,
perangkat, angka layout dan proporsi warna — adalah perbendaharaan, bukan resep. Pilih
yang cocok dengan produk; palet, latar, dan gaya tetap diturunkan dari brand (Hukum #3).

**Membangun UI untuk animasi**
- Susun ulang UI produk user sebagai komponen DOM/vektor yang disederhanakan, bukan
  tangkapan layar: judul, tombol, dan label yang diceritakan tetap terbaca; teks kecil
  lain menjadi garis abu membulat.
- Komponen, warna, istilah, dan font diambil dari produk user sendiri (font UI = font
  produk). Bila user belum punya UI, rancang UI minimal yang masuk akal untuk
  kategorinya dan tunjukkan dulu bersama style brief.
- Satu layar = satu tugas: satu panel, satu aksi, satu hasil. Bagian yang tidak dipakai
  di-crop keluar frame atau diburamkan.
- Panel mengambang tanpa bingkai perangkat: kartu putih, sudut membulat, bayangan lembut
  lebar yang jatuh jauh di bawah (bukan garis tepi). Perangkat (laptop/ponsel) disimpan
  untuk babak pernyataan dan penutup.
- Pemicu aksi bebas dipilih: kursor biasa, jari/tap untuk app ponsel, atau tanpa kursor
  sama sekali (UI bereaksi sendiri). Salah satu variasi OPSIONAL: kursor persona — panah
  kursor dengan avatar bulat pengguna di sampingnya, dipakai bila penting menunjukkan
  SIAPA yang bekerja (avatar dari user atau dibuat baru).
- Data selalu hidup: bar mengisi berurutan, progres bertingkat, angka berjalan, baris
  daftar muncul stagger (deterministik, `techniques.md` §9).
- Kamera ikut interaksi bila perlu: sebelum klik penting kamera mendekat ke area target,
  klik terbaca besar, lalu mundur/geser ke hasilnya (`techniques.md` §8). Tidak di setiap
  klik — babak UI yang tenang boleh lebar saja, asal video tidak terasa statis.

**Contoh urutan — konsep 16** (bukan naskah — Hukum kerangka #7; alur diambil dari produk user)
1. Alat lama berserakan: jendela dan berkas melayang di bidang miring 3D, kamera drift.
2. Ikon produk lahir dari balik tumpukan: simbol berputar sendirian, lalu wadah ikon
   aplikasi tumbuh di belakangnya.
3. Ikon naik mengecil; judul muncul; UI dirakit (input, chip saran); pemicu aksi (kursor,
   jari, atau UI sendiri) menjalankannya.
4. Panel mekar ke langkah berikut: unggah/pilih → proses dengan progres.
5. Hasil: dokumen/dashboard dengan data yang mengisi; kamera geser pelan.
6. Hasil dikunci ke lencana yang menyusut sampai tinggal ikon; lencana integrasi menempel.
7. Siapa yang memakai: avatar peran + pil label pop tersebar.
8. Ekosistem: jendela dan ikon berkas pop, lalu melengkung menjadi karusel di sekitar ikon.
9. Isi berganti, wadah tetap: satu dokumen, judul kasus pakai berganti 3–5 kali.
10. Kalimat manfaat + baris chip kemampuan yang berjalan.
11. Sisi ikon 3D raksasa lewat sebagai medan warna → ikon mundur → letupan & orbit
    integrasi.
12. Pernyataan posisi di samping ikon; perangkat masuk mendorong kalimat, ikon terbang ke
    layarnya, jendela UI keluar dari layar.
13. Babak masalah (opsional): satu benda simbol gelap besar + kalimat masalah.
14. Penutup: perangkat di atas alas berputar pelan dengan UI asli, ikon + kalimat ajakan
    kata per kata di sisinya; ikon membesar ke lensa sebagai bumper.

**Menu gerak UI** (pilih yang dituntut alur produk; jangan semua)
- **Perakitan komponen**: judul → bar input mekar dari tengah → placeholder diketik →
  baris chip saran menyusul stagger dari bawah.
- **Klik yang terasa**: kursor tiba dengan ease-out, berhenti ±0,2 dtk, tombol tertekan
  (scale .92 → 1), baru layar bereaksi; bila klik itu penting, kamera mendekat sebelum
  klik dan mundur/geser sesudahnya.
- **Panel mekar ke langkah berikut**: panel yang diklik membesar dan isinya berganti
  menjadi layar langkah berikutnya — satu wadah, bukan ganti slide.
- **Berkas terbang ke dropzone**: thumbnail berkas dibawa kursor ke area unggah; begitu
  jatuh, baris progres analisis mengisi satu per satu.
- **Grafik mengisi berurutan**: bar horizontal tumbuh dari kiri dengan stagger ±0,08 dtk;
  warna data bergradasi dari warna brand ke warna kedua.
- **Jendela melayang miring 3D**: jendela UI dan kartu tabel pada bidang miring
  (rotateX 20–35°, rotateZ −10…−20°); ikon jenis berkas/integrasi menempel di sudutnya.
- **Karusel jendela**: jendela melengkung membentuk silinder yang berputar mengelilingi
  ikon produk; ikon flip di tengah.
- **Isi berganti, wadah tetap**: satu panel diam; judul di atasnya berganti dengan roll
  vertikal (lama naik memudar, baru naik dari bawah) dan glyph ikonnya flip — tiap
  ±1,5 dtk. Banyak kasus pakai tanpa menjejer kartu.
- **Chip berjalan**: 2–3 baris chip kemampuan/template bergeser horizontal pelan, arah
  bergantian per baris; tiap chip punya garis aksen warna di tepi kiri.
- **Peran pop + pil label**: avatar bulat pop satu per satu di posisi tersebar asimetris;
  dari tiap avatar garis tipis terbentang lalu menjadi pil label peran.
- **Lencana integrasi**: produk dan layanan terhubung masing-masing di lencana bulat
  putih; lencana kedua mekar dari titik lalu menempel di samping yang pertama.
- **Letupan & orbit integrasi**: ikon layanan meletup keluar dari ikon produk, melayang
  tersebar, lalu tersedot kembali.
- **Ikon app 3D tebal**: ikon produk punya ketebalan sisi yang terlihat saat berputar;
  dipakai sebagai pemisah bab dan bumper penutup.
- **Perangkat membawa UI**: perangkat masuk dari tepi mendorong kalimat keluar; ikon flip
  dan terbang ke layarnya; jendela UI keluar dari layar dan melayang di sekitarnya.
- **Kartu diangkat keluar**: UI meredup ke abu, satu widget terangkat melayang di depan,
  latar di belakangnya berubah menjadi medan warna brand.
- **UI meledak menjadi diagram**: kolom satu bagian terlepas menjadi kartu yang terhubung
  garis induk → anak.
- **Fokus kedalaman**: satu kartu membesar tajam, kartu lain mengecil dan buram.
- **Layar terbelah UI / klaim**: belahan terang berisi potongan UI, belahan warna berisi
  klaim; belahan menutup menjadi zoom ke detail berikutnya.

**Layout** (angka titik tolak, bukan target)
- Contoh: latar satu bidang abu sangat terang hampir di semua babak dan kartu UI putih
  murni yang terangkat hanya oleh bayangan. Latar gelap, berwarna brand, atau bergradien
  sama sahnya bila brand memintanya; latar tetap bergerak (§7c) dan boleh berganti warna
  per bab.
- Satu objek fokus per momen: ikon produk ±15–27 % tinggi frame, panel UI demo 60–90 %
  lebar frame, perangkat ±45–55 % lebar.
- Teks satu gaya: grotesk geometris bobot regular, sentence case, hampir hitam; tinggi
  baris ±6 % tinggi frame, 1–2 baris. Teks tidak ditumpuk di atas UI — ia berdiri di SISI
  objek (kiri ikon/perangkat, atau di atas panel sebagai judul); ikon produk boleh menjadi
  "kata terakhir" kalimat.
- Chip dan tombol yang merupakan bagian UI boleh banyak; itu antarmuka, bukan badge
  dekoratif.

**Warna** (proporsi titik tolak; warnanya dari brand)
- Contoh: ±86 % luas layar putih/abu sangat terang, ±7 % abu sedang (garis teks UI, bayangan),
  ±2 % gelap (teks), ±4 % warna brand (ikon, tombol, pil, bar). Warna lain hanya dari
  data (gradien grafik) dan ikon integrasi.
- Warna brand memenuhi layar hanya sekali atau dua kali, sebagai permukaan ikon 3D
  raksasa yang lewat di depan kamera — itulah penanda bab.
- Satu benda gelap besar boleh muncul sekali di babak masalah supaya kontras emosinya
  terasa.

**Ritme**
- 50–60 dtk, 12–16 babak 2–6 dtk; musik kontinu tanpa VO — semua terbaca tanpa suara.
- Hampir semua perpindahan dibawa UI (menu transisi di bawah); cut keras paling banyak
  dua, masing-masing menandai bab.
- Kalimat muncul kata per kata dari abu muda/buram ke gelap tajam (±0,12–0,2 dtk per
  kata); saat kalimat berganti, kata baru masuk sementara kata lama memudar dan baris
  ikut bergeser.
- Tanpa kata sorotan: penekanan datang dari ikon di samping kalimat, urutan kata, dan jeda.

**Jaga-jaga**
- Logo layanan pihak ketiga hanya bila produk user memang terintegrasi dan user setuju
  menampilkannya; selain itu pakai ikon jenis berkas generik (dokumen, tabel, surat,
  grafik).
- Istilah, kalimat, nama template, dan data diambil dari produk user — jangan menyalin isi
  UI referensi.
- Screenshot asli boleh sebagai isi layar perangkat di babak penutup; demo di babak inti
  tetap komponen yang bisa dianimasikan.

## Menu transisi yang dibawa benda

Transisi tanpa cut yang dibawa objek; melengkapi menu `techniques.md` §4c.

- **Benda adegan berikutnya menjadi wipe**: perangkat/pintu/kemasan adegan baru naik dari
  tepi frame menutup adegan lama, dan kamera sudah berada di adegan barunya.
- **Keluar dari layar**: item yang dipilih terangkat ke arah kamera, layar melengkung atau
  terlipat menjauh, dan item itu kini benda nyata di dunia baru.
- **Match cut bentuk + ganti gaya render**: benda berwarna di latar gelap → cut ke bentuk
  yang sama sebagai garis outline di latar putih → mendapat warna lagi saat babak berjalan.
- **Tarik mundur menyingkap tujuan**: subjek mengecil ke tengah sementara lingkungan
  tersusun di sekelilingnya (teras, pintu, ruang) — benda ternyata sudah tiba.
- **Tangan penjemput**: tangan/kaki masuk frame mengambil benda; gerakan itu menutup satu
  babak dan membuka babak berikutnya.
- **Medan warna bertingkat + logo berbalik warna**: bidang warna palet naik/menyapu dua
  langkah (sekunder sesaat, lalu utama) dan MENJADI latar babak baru; logo tetap di tempat,
  warnanya berbalik tepat di garis medan. Bukan balok dekoratif yang lewat — medan itu tinggal.
- **Menembus simbol**: simbol membesar cepat ke lensa dengan blur; cahayanya menjadi latar
  babak berikutnya.
- **Parade mendorong**: baris objek masuk dari samping dan menabrak teks keluar frame.
- **Putar tipis → kartu warna membuka**: objek berputar sampai edge-on lalu hilang; kartu
  medan warna muncul edge-on dan berputar membuka memenuhi frame.
- **Halaman naik bertumpuk**: halaman/kartu besar naik dari bawah bergantian menutup babak;
  halaman kosong terakhir menjadi latar bersih.
- **Titik tumbuh**: babak baru dimulai dari satu titik warna yang membesar menjadi simbol.
- **Wadah mekar / menyusut**: slot UI terlepas jadi kartu kosong, mekar ke tengah, lalu
  mulai memutar hasil; di akhir kartu menyusut (isi terus di-crop masuk) → pil → titik,
  dan kalimat berikut muncul di titik itu.
- **Hasil menjauh jadi kalimat**: hasil karya mengecil, buram, memudar ke latar sambil
  kalimat muncul di bawahnya — irisan waktunya ±0,4 dtk.
- **Zoom ke potongan UI**: kamera mendekat ke bagian UI yang sedang dipakai kursor dan
  ikut bergeser bersama kursor; bagian lain keluar frame dengan sendirinya.
- **Meredup lalu berganti**: kalimat berubah abu terang dulu, baru hilang; kalimat baru
  muncul di posisi yang sama.
- **Hapus-ketik**: teks lama terhapus huruf demi huruf dari kiri, teks baru (mis. alamat
  → nama produk) diketik di posisi yang sama.
- **Lencana menyusut**: layar UI terkunci di dalam lencana bulat/bergerigi yang menyusut;
  isinya terus di-crop sampai tinggal ikon produk di tengah lencana.
- **Panel mekar ke langkah berikut**: tombol diklik → panel yang sama membesar memenuhi
  frame dan isinya berganti menjadi layar berikutnya.
- **Jendela melengkung jadi karusel**: jendela datar melengkung ke silinder yang berputar;
  saat berhenti, satu jendela lurus menjadi panel babak berikut.
- **Sisi ikon 3D sebagai wipe**: bidang warna brand menyapu frame dan ternyata permukaan
  ikon 3D raksasa yang berputar lalu mundur; babak baru sudah di belakangnya.
- **Perangkat mendorong kalimat**: perangkat masuk dari tepi, kalimat terdorong keluar
  sambil memudar, ikon terbang ke layar perangkat.
- **Ikon flip ganti isi**: ikon berputar sampai edge-on; di sisi baliknya glyph dan judul
  sudah berganti.
- **Benda keluar ke sudut**: benda besar babak lama terbang ke sudut atas dan kalimatnya
  buram keluar, sementara objek babak baru sudah naik dari bawah.
- **Pil mekar jadi wadah foto**: pil label di tengah membesar menjadi blob/bingkai yang
  berisi orang berikutnya.
- **Push ke bidang warna**: kamera mendorong masuk ke bingkai berwarna sampai warnanya
  menjadi latar babak berikut.
- **Aksi UI mengganti latar**: toggle/tombol diaktifkan dan warna latar berubah mengikuti
  state-nya.
- **UI masuk ke ponsel**: elemen UI besar mengecil ke layar ponsel yang naik di tangan.
- **Benda ke lensa**: benda terbang ke kamera dengan motion blur dan membuka medan warna.
- **Wadah meletupkan isi**: map/kotak jatuh dan mendarat, lalu isinya meletup keluar.
- **Kartu foto memenuhi frame**: satu kartu di kolase membesar menjadi adegan berikut.
- **Ikon menjadi medan**: ikon app membesar melewati tepi frame; warnanya menjadi latar.
- **Medan warna bergantian**: 3–4 medan palet snap/menyapu 0,2–0,3 dtk dengan logo tetap
  di tengah, warnanya berbalik mengikuti medan.
- **Penanda tetap, dunia berganti**: stiker/logo di posisi yang sama sementara foto di
  belakangnya berganti per ketukan.
- **Menembus lubang bentuk**: kamera mendorong ke lubang (kunci, portal, huruf) sampai gelap
  di dalamnya menjadi latar babak baru.
- **Gema bentuk logo**: siluet logo diulang berlapis konsentris dengan warna bergantian,
  lalu lapisan runtuh ke dalam menjadi satu logo.
- **Bola pemandu**: bola/cahaya kecil memantul ke lokasi berikutnya; kamera mengikutinya,
  tempat bola mendarat adalah adegan baru.
- **Flat menjadi 3D**: lingkaran/bentuk flat berputar dan ternyata benda bervolume (koin,
  tombol) — ganti gaya render di tengah gerak.
- **Titik tetap, latar berganti**: komposisi titik/bentuk flat diam di posisinya sementara
  warna latar berganti di bawahnya.
- **Mask bentuk logo membuka**: bentuk logo (huruf, lingkaran, silang) menjadi jendela yang
  membesar memperlihatkan adegan berikut.
- **Ubin berbalik**: frame terbagi grid ubin yang berbalik satu per satu menjadi adegan baru.
- **Panel vertikal bergeser**: 3–4 panel ilustrasi bersebelahan bergeser horizontal; satu
  panel melebar menjadi adegan penuh.
- **Kuas menulis logo**: sapuan bergradien menggambar garis yang ternyata tulisan logo;
  stiker menempel sesudahnya.
- **Objek jatuh ke podium**: objek jatuh ke balok yang naik dari bawah; balok menyatu
  menjadi satu alas.
- **Zoom hentak lalu kembali**: kamera menghentak ke objek dengan blur radial kuat lalu
  kembali ke komposisi semula yang sudah sedikit berubah — sekali saja, biasanya di pembuka.
- **UI meredup → kartu terangkat**: bukan cut; latar babak berikut muncul di belakang kartu
  yang diangkat keluar dari UI.
- **Belahan menutup menjadi zoom**: layar terbelah menyempit ke satu sisi sementara kamera
  mendekat ke tombol berikutnya.
- **Klaim meredup → UI larut masuk**: kalimat turun ke ±50 % opacity, lalu UI terang larut
  masuk dari tengah.

## Menu menyajikan fitur (pengganti otomatis "tiga tile")

- **Satu fitur didemokan**, sisanya kilasan 0,4 dtk di akhir.
- **Kata berganti** di kalimat yang sama: "Edit ___" → foto / video / suara.
- **Objek bertransformasi**: ikon/benda fitur A morph menjadi fitur B.
- **Kartu dikocok atau dilempar** satu per satu dari tangan/tumpukan.
- **Orbit**: ikon fitur mengelilingi produk lalu masuk ke dalamnya.
- **Mockup yang dipakai**: discroll/diklik, fitur menyala di tempatnya.
- **Checklist diegetik** yang dicentang oleh aksi di dunia.
- **Garis pembelah sebelum/sesudah** yang bergeser per fitur.
- **Layar yang terbangun lalu dipakai**: kerangka UI muncul, kartu produk mengisi grid
  satu per satu, kursor memilih — item terpilih lalu keluar dari layar sebagai benda.
- **Dikumpulkan tangan**: kartu fitur/produk melayang masuk dari tepi frame, tangan
  (atau cakar) menjemputnya satu per satu sehingga tumpukan bertambah.
- **Stiker kepribadian**: gelembung obrolan/label berbahasa komunitas audiens brand
  meletup di sudut objek lalu ditarik kembali — kepribadian brand tanpa kalimat.
- **Isi berganti cepat**: satu wadah (ikon/kartu) berganti isi beberapa kali dalam
  < 1 dtk lalu berhenti di milik brand.
- **Halaman panduan brand**: logo, palet, tipografi, grafis, dan penerapan tampil sebagai
  halaman besar yang naik bertumpuk.
- **Siklus klaim → cara → hasil per fitur**: tiap fitur mendapat satu kalimat, satu
  momen UI dipakai, satu hasil yang mekar — diulang, bukan dijejer.
- **Kursor sebagai aktor**: aset diseret ke slot, menu dibuka, opsi dicentang; UI asli
  produk tanpa bingkai perangkat.
- **Alur UI dipakai persona**: rakit → klik → panel mekar → proses → hasil (menu gerak UI
  di bagian animasi UI).
- **Isi berganti, wadah tetap**: satu panel diam, judul kasus pakai + glyph ikon berganti
  tiap ±1,5 dtk.
- **Chip berjalan**: baris-baris chip kemampuan bergeser horizontal, arah bergantian.
- **Peran pop + pil label**: siapa yang memakai produk, sebagai avatar tersebar berlabel.
- **Letupan integrasi**: layanan terhubung meletup dari ikon produk lalu tersedot kembali.
- **Kata raksasa berganti bersama orang**: peran/kebutuhan pengguna sebagai kata besar di
  belakang foto; kata, orang, dan isi layar berganti bersama.
- **Wadah meletupkan fitur**: map/kotak mendarat, ilustrasi fitur meletup keluar.
- **Brand di dunia nyata**: penanda brand tetap, lokasi pakai berganti cepat.
- **Objek 3D diapit teks kecil**: satu objek besar di tengah, potongan kalimat kecil di kiri
  dan kanannya.
- **Meja yang dirakit**: benda kategori produk jatuh dan tersusun menjadi satu meja/kolase.
- **Parade benda gaya hidup**: deretan benda 3D kategori pengguna bergeser horizontal di latar
  gelap, titik warna melayang di sela-selanya.
- **Pola kata sebagai latar**: kata brand diulang menjadi pola outline yang bergeser; satu
  kata terisi penuh saat objek lewat.
- **Tur berselang klaim**: tiap fitur = satu potongan tur UI + satu klaim dua ketukan di
  medan warna brand.
- **Grid tile ikon** (resep `techniques.md` §8) — jumlah mengikuti fitur, tidak selalu tiga.

Dua opener berturut-turut tidak memakai cara yang sama.

## Menu pembuka (3 detik pertama)

- **In media res**: objek sudah bergerak saat frame pertama.
- **Suara dulu**: ketukan/efek, visual menyusul satu ketukan kemudian.
- **Kata raksasa terpotong tepi**, kamera mundur menyingkap kalimat utuh.
- **Garis menggambar** lalu ternyata bentuk produk/logo.
- **Tekstur close-up** yang ternyata bagian produk.
- **Pertanyaan diketik diegetik** di benda dunia (bukan kotak input melayang).
- **Gelap → satu cahaya → dunia**.
- **Masalah langsung**: frame dibuka di tengah kekacauan.
- **Dunia abu-abu, satu subjek berwarna**: lingkungan garis monokrom, hanya aktor berwarna
  brand yang berwarna; nama brand tertulis besar sebagai bagian ruangan.
- **Aktor tak terduga**: frame pertama langsung memperlihatkan siapa pengguna sebenarnya
  (tangan/cakar di perangkat) — lucunya terbaca dalam satu detik.
- **Frame kosong, benda motif naik dari tepi**: bentuk logo dibuat tebal berlapis,
  lapisannya menyusul satu per satu — sekaligus disiapkan untuk penutup loop.
- **Hasil dulu**: frame pertama adalah hasil karya produk, sangat dekat dan buram, yang
  menjauh memberi tempat bagi kalimat klaim.
- **Alat lama berserakan**: jendela dan berkas melayang miring 3D di latar terang; ikon
  produk lahir dari balik tumpukan.
- **Simbol dulu, wadah menyusul**: simbol logo berputar sendirian, lalu wadah ikon
  aplikasi tumbuh di belakangnya.
- ✦ **Kata yang meregang**: satu kata pendek meregang (huruf diulang atau memanjang) sampai
  memenuhi lebar frame. Momen khas — pakai hanya bila kata itu memang
  bermakna panjang/terus-menerus bagi produk, dengan kata dan cara meregang yang baru.
- **Titik cahaya di gelap**: satu titik mekar menjadi lapisan bentuk bergradien yang berputar.
- **Judul kinetik tersusun**: huruf judul masuk terpisah dari arah berbeda lalu terkunci
  membentuk judul, dengan benda 3D kecil melayang di sekitarnya.
- **Objek di celah kata**: judul dua kata mengapit tumpukan kecil kartu/produk; zoom hentak
  ke objek lalu kembali.

Pintu masuk teks ada delapan — naik, turun, kiri, kanan, dari kedalaman, mask reveal,
per kata, diketik. Pilih dari arti kalimat; dua adegan berturut-turut tidak memakai
pintu yang sama.

## Menu penutup

- **Logo lahir dari objek terakhir** (morph atau bentuk yang menutup).
- **Kamera mundur**: dunia ternyata bentuk logo.
- **Kata kunci kalimat terakhir digantikan logo**.
- **CTA diegetik**: tombol di UI/benda dunia ditekan, bukan teks CTA melayang.
- **Loop mulus**: frame akhir menyambung ke frame pertama.
- **Diam tegas**: semua gerak berhenti bersamaan, satu kalimat, potong.
- **Penerimaan**: benda pahlawan sudah tiba, tangan/kaki penerima masuk frame; brand cukup
  di label benda, tanpa end card.
- **Callback ke pembuka**: logo mendapat bentuk/lapisan benda pembuka lalu keluar lewat
  tepi tempat benda itu masuk; frame terakhir kosong sama dengan frame pertama.
- **Alamat → nama**: alamat situs diketik, terhapus dari kiri, nama produk diketik di
  tempat yang sama, diam 2–3 dtk, pudar ke latar.
- **Perangkat di alas + ikon ke lensa**: perangkat dengan UI asli berputar pelan di atas
  alas, kalimat ajakan kata per kata di sisinya; ikon membesar ke lensa menjadi medan
  warna, lalu mundur sebagai bumper.
- ✦ **Huruf brand sebagai panggung**: orang berpose menembus huruf/simbol brand raksasa,
  warna dan orang berganti per ketukan. Momen khas — hanya bila bentuk
  brand user memang kuat sebagai panggung, dan tidak digabung dengan penutup contohnya.
- **Menembus portal ke logo**: kamera masuk ke lubang bentuk; di balik gelap, logo muncul.
- **Objek di podium**: objek utama jatuh dan mendarat di podium yang tersusun dari balok.
- **Wordmark mengecil dari buram**: medan warna brand tua, wordmark besar buram mengecil ke
  tajam, tagline per kata, cincin konsentris samar.

Logo + CTA bertumpuk di tengah hanya bila brief meminta CTA eksplisit.

## Contoh sidik jari (untuk membandingkan, bukan untuk disalin)

Opener baru yang memakai konsep 13–19 harus berbeda ≥ 3 dari 5 elemen dengan contoh sidik
jari konsep yang sama di bawah, dan pembuka serta penutupnya tidak boleh sama dengan contoh.

Ditolak sebagai template:
`hook-fitur-CTA · 6 adegan · teks / 3 tile / input / mockup / janji / logo · teks zoom lalu keluar kiri · logo + CTA di tengah`

Kerangka yang lahir dari produk:
`masalah → lenyap · 4 adegan · tumpukan notifikasi / jari / layar bersih / jam · notifikasi sudah berjatuhan di frame 1 · logo lahir dari layar bersih`

`estafet benda · 5 babak · aktor berseragam brand di dunia abu-abu / pengguna tak terduga memilih di layar / kartu produk dikumpulkan tangan / benda jatuh ke kemasan / kemasan tiba di depan pintu · satu subjek berwarna · penerimaan tanpa end card`

`pamer sistem brand · 10 babak · tumpukan motif / ikon berganti → logo / medan warna utama / manifesto / parade aset + maskot berstiker / medan warna sekunder / halaman panduan / simbol + stiker · benda motif naik dari frame kosong · callback loop`

`klaim → cara → hasil · 11 babak · hasil buram / klaim / nama produk / bar input / menu dipilih kursor / kartu hasil / klaim / chip opsi / kartu hasil / klaim kualitas / alamat → nama · hasil menjauh jadi kalimat · alamat berganti nama produk`

`ekosistem UI hidup · 14 babak · jendela berserakan / ikon lahir / UI dirakit + kursor persona / unggah + proses / dokumen hasil + grafik / lencana integrasi / peran + pil label / karusel jendela / judul kasus pakai berganti / chip berjalan / sisi ikon 3D + letupan integrasi / kalimat + perangkat / benda masalah gelap / perangkat di alas · alat lama berserakan · ikon ke lensa`

`pop flat berfoto · 17 babak · sapaan direnggangkan / orang + stiker / pil jadi blob / bingkai warna / toggle mengganti latar / ponsel / kata raksasa berganti / benda ke lensa / map meletup / kartu foto / ikon jadi medan / wordmark dirakit / penanda di lokasi / merchandise / papan malam / huruf panggung / ponsel + kerumunan · sapaan diketik · huruf panggung → kerumunan`

`menembus bentuk bergradien · 7 babak · titik cahaya / kipas gradien berputar / bola pemandu / terowongan lengkung / bentuk mengorbit / portal + simbol bercahaya / menembus ke logo · titik cahaya di gelap · menembus portal ke logo`

`tur produk berselang klaim · 11 babak · judul + kartu di celah kata / dasbor / kartu diangkat di medan warna / klaim / direktori + kursor / panel detail / belahan UI + klaim / halaman detail / diagram kartu / klaim + analitik / wordmark · objek di celah kata + zoom hentak · wordmark mengecil dari buram`

## Cek sebelum menyerahkan

- [ ] Tiga kandidat konsep ditulis; satu dipilih dengan alasan dari sifat produk
- [ ] Sidik jari struktur tertulis di style brief dan pesan penutup
- [ ] Berbeda dari opener sebelumnya: konsep berbeda, atau ≥ 3 dari 5 elemen sidik jari berbeda
- [ ] Tidak menyalin contoh konsep: pembuka dan penutup berbeda dari contohnya, ≤ 1 momen ✦ yang ditransformasi, sidik jari beda ≥ 3 dari 5 elemen dengan contoh sidik jari konsep itu
- [ ] Tiap warna di palet punya sumber brand atau alasan tertulis; bentuk flat dan properti diturunkan dari brand user
- [ ] Paling banyak dua komponen kanonik, masing-masing dituntut konsep
- [ ] Cara menyajikan fitur, pembuka, dan penutup dipilih dari menu, bukan warisan proyek lain
- [ ] Isi opener diturunkan dari brand: aktor, properti, dan urutan babak berasal dari layanan brand; warna brand ada di objek terpenting tiap adegan
- [ ] App/SaaS: minimal satu babak UI hidup (dirakit, dipakai, menghasilkan) dari komponen produk user, bukan screenshot diam
- [ ] Sorotan kata hanya bila style brief memilihnya — tidak otomatis di setiap kalimat
- [ ] Latar bergerak di setiap adegan; pergantian warna latar punya pemicu terlihat
- [ ] Gaya render objek satu keluarga (`techniques.md` §7e), atau pergantiannya dijadikan momen
- [ ] Bila memakai foto: sumbernya disepakati dengan user (foto user / generate MCP / stok), daftar shot tertulis, foto dianimasikan (pop, parallax, wadah) — bukan Ken Burns saja

<!-- FILE: bang/peta-satelit.md -->
# Peta satelit — explainer yang bergerak di atas peta dunia

Gaya ketujuh explainer. Dunianya **satu peta satelit** yang disusuri kamera dari awal sampai akhir: untuk
skala dunia peta melengkung menjadi **bola dunia**, untuk skala negara/provinsi bola membuka lagi menjadi
**peta datar**. Wilayah yang disebut menyala, jalur tergambar, muatan berlayar, pin berkartu muncul tepat
saat namanya diucapkan.

Cocok untuk: geografi, rute dan perjalanan, perdagangan/komoditas (ekspor-impor, sentra produksi), sejarah
penjelajahan, perbandingan antarnegara, isu wilayah. Kurang cocok untuk detail tingkat kota (citra tidak
cukup tajam — pakai gaya jurnalisme foto) dan untuk topik yang tidak punya "tempat".

Starter: `assets/starter-explainer-peta.html`. Data: `scripts/peta-siapkan.py`.

## Yang membuatnya terbaca sebagai video peta

1. **Satu peta, tanpa potongan.** Babak berganti karena kamera terbang (mundur → bergeser → mendekat),
   bola dunia berputar, atau peta melengkung/membuka — bukan cut atau fade antar-section.
2. **Wilayah yang disebut menyala** — isi warna tembus + pendar di luar tepi + garis tepi terang — tepat
   saat namanya diucapkan. Wilayah konteks boleh menyala redup.
3. **Jalur yang tergambar maju** dengan kepala bercahaya. Dua jenis: jalur laut (putus-putus, menempel di
   permukaan, lewat titik bantu di laut) untuk perjalanan nyata; busur dagang (lingkaran besar yang
   melengkung naik) untuk arus barang/data/orang.
4. **Muatan berjalan di ujung jalur**: potongan gambar benda (kapal, karung, bibit, kontainer) yang
   menghadap arah geraknya. Ini tanda tangan gerak yang paling kuat di gaya ini.
5. **Pin berkartu**: titik + cincin berdenyut + tangkai + kartu (nama + sub-label, ikon opsional). Untuk
   wilayah luas pakai label area tanpa titik.
6. **Benda nyata di atas peta** (potongan gambar realistis, latar dihapus) dan instrumen data yang
   menempel pada dunia: angka besar, blok tahun yang berputar seperti odometer, diagram bagian, grid
   sepuluh benda untuk proporsi, bar.
7. **Nada peta mengikuti babak**: satelit untuk masa kini, sepia arsip untuk sejarah (dipicu peristiwa
   yang terlihat — stempel tahun jatuh + sapuan cahaya), redup saat teks/angka sedang dibaca.

Warna sorotan, kartu, dan huruf **lahir dari topik** lewat style brief (satu warna utama untuk subjek, satu
warna kedua untuk pembanding) — bukan dari video referensi. Token di starter sengaja netral.

## Data peta: dari mana dan seberapa tajam

`scripts/peta-siapkan.py` mengunduh dan menyiapkan semuanya. **Minta izin user sebelum menjalankannya** —
sebutkan sumber dan perkiraan ukurannya (`--rencana` mencetak rencana unduhan tanpa mengunduh).

```
python scripts/peta-siapkan.py aset --negara IDN,JPN --provinsi IDN --detail "90,-16,146,10@100" --rencana
python scripts/peta-siapkan.py aset --negara IDN,JPN --provinsi IDN --detail "90,-16,146,10@100"
python scripts/peta-siapkan.py aset --negara IDN --provinsi IDN --detail "90,-16,146,10@100" --detail "99.5,-7,107.5,0@240"
```

| Sumber | Isi | Lisensi |
|---|---|---|
| NASA GIBS (WMS) `BlueMarble_ShadedRelief_Bathymetry` | darat satelit + kedalaman laut berbayang (laut dangkal terang, palung gelap) — bawaan | domain publik |
| NASA GIBS `BlueMarble_NextGeneration` | darat satelit, laut gelap polos | domain publik |
| Natural Earth negara 1:50 jt / 1:10 jt | batas negara untuk topeng dunia / wilayah detail | domain publik |
| Natural Earth provinsi 1:10 jt (±41 MB) | provinsi/negara bagian, hanya bila `--provinsi` | domain publik |

Tulis kreditnya di layar (mis. di kartu penutup): "Peta: NASA Blue Marble, Natural Earth".

**Ketajaman menentukan zoom yang boleh dipakai:**

| Lapisan | Ketajaman | Untuk |
|---|---|---|
| dunia 8192 × 4096 | ±23 px/derajat | bola dunia, benua, kawasan |
| detail 100 px/derajat | ±1,1 km/px | negara, pulau besar, kepulauan |
| detail 240 px/derajat | ±460 m/px (batas citra ±500 m) | provinsi, selat, teluk |
| kota | — | tidak cukup tajam; pakai foto/gaya jurnalisme |

Batasan: maks. 2 lapisan detail; kotak detail tidak boleh melewati garis 180°; tiap sisi ≤ 8192 px; maks.
63 wilayah terindeks (nilai piksel topeng = indeks × 4). Nama provinsi mengikuti Natural Earth (mis.
"Jakarta Raya", "Yogyakarta") — salin dari daftar yang dicetak skrip. Kode negara = ADM0_A3 (ISO-3).

**Kenapa `tekstur.js`:** WebGL menolak gambar lokal yang dibuka lewat `file://` (dianggap lintas-asal).
`<script src>` lokal dan data URI diizinkan, jadi citra + topeng dibungkus base64 di `aset/tekstur.js`
(±5–8 MB) dan `index.html` tetap bisa diklik dua kali.

## Mesin (sudah ada di starter)

- **Jaring lintang-bujur 1° × 1° di WebGL2.** Vertex shader menghitung dua proyeksi dan mencampurnya
  dengan `uG`: datar `x = cx + R·Δλ`, `y = cy − R·(φ − φ0)`; bola ortografis `X = cosφ·sinΔλ`,
  `Y = cosφ0·sinφ − sinφ0·cosφ·cosΔλ`, sisi belakang (`Z < 0`) dibuang, kedalaman mencegah tumpang tindih
  saat morf. Di tengah morf peta tampak "melengkung" — momen yang paling disukai di gaya ini.
- **Tekstur berlapis**: dunia + detail dengan tepi dilembutkan, mipmap + anisotropi, `REPEAT` di bujur
  (bola bisa berputar melewati garis 180°).
- **Sorotan di shader**: topeng indeks dibaca `NEAREST` tanpa konversi warna; 4 sampel untuk isi, 2 cincin
  × 12 sampel (7 px dan 17 px di layar, lewat turunan `dFdx/dFdy`) untuk pendar luar dan garis tepi dalam.
  Warna per indeks, kuat per indeks dari jadwal. Topeng terhalus yang menutupi titik itu yang dipakai.
- **Nada**: pengangkat kontras + saturasi, sepia, redup, sapuan cahaya diagonal, gelap tepi bola + kabut
  atmosfer, halo CSS di belakang bola.
- **HUD diproyeksikan dengan rumus yang sama** (`proj()` di JS = vertex shader), jadi pin, jalur, dan
  muatan menempel tepat di peta dan memudar sendiri saat masuk ke balik bola (`visZ`).
- Kinerja: ≤ 10 ms/frame di GPU pada 1080 × 1920; `snap.mjs` memakai GPU, jadi verifikasi tetap cepat.

## Kamera

Keyframe `[t, bujur, lintang, R, bola, y_pusat, ease, lengkung]` — fungsi murni dari waktu.

- **R**: untuk bola = jari-jari di layar (px); untuk peta datar = `Z(px per derajat)`.
- **Bujur tidak dibungkus**: 114 → −68 berputar ke barat, 262 → 475 berputar ke timur. Dengan ini bola bisa
  dipilih berputar ke arah mana pun.
- Zoom diinterpolasi di skala log; **lengkung** (angka ke-8) membuat kamera mundur di tengah penerbangan
  jauh. Napas kecil (±0,6 %) sudah tertanam, dan tiap babak diberi key "tahan" yang sedikit bergeser
  supaya kamera tidak pernah diam total.

Patokan 9:16 (1080 × 1920):

| Skala | Mode | R |
|---|---|---|
| dunia, rute antarbenua | bola | 420–560 px (y pusat 960; turunkan ke 1000–1350 bila ada judul di atas) |
| kawasan (Asia Tenggara, Eropa) | bola zoom (R 1100–1300) atau datar | datar 18–30 px/° |
| negara, kepulauan | datar | 20–80 px/° |
| provinsi, kota pelabuhan | datar | 140–180 px/° |

- **Skala dunia → bola, skala regional → datar.** Morf terjadi *selama* zoom (bola membuka sambil kamera
  menukik), bukan berdiri sendiri. Di peta datar jangan pernah terlihat tepi peta atau kutub.
- **Negara yang berjauhan di bola**: putar bola berurutan dan nyalakan tiap negara saat lewat di depan.
  Detik lewatnya dihitung dari fungsi kamera (`camAt(t).lon`), bukan ditebak.
- **Rute panjang**: kamera mengikuti muatan sambil bola berputar, lalu mendekat saat tiba.

## Sorotan wilayah

```js
sorot('IDN', [[3.6,0],[4.1,.85],[7.0,.85],[7.6,0]]);         // negara + semua provinsinya
sorot('Bali', [[5.2,0],[5.6,.95],[7.0,.35]], KEDUA);           // satu provinsi, warna kedua
```

- Menyala tepat di kata yang menyebutnya (±0,1 dtk sebelum). Subjek 0,85–1; konteks 0,15–0,3; padam saat
  babaknya selesai.
- Satu warna utama untuk subjek, satu warna kedua untuk "yang lain/pembanding". Paling banyak ±5 wilayah
  menyala bersamaan.
- Saat menyorot satu provinsi di dalam negara yang sedang menyala, turunkan provinsi lain ke 0,15–0,2 —
  pendar akan muncul di batasnya dan terbaca sebagai sorotan.

## Jalur dan muatan

- `jalurLaut([[lon,lat], …])` — spline di permukaan bola lewat titik bantu. **Pilih titik bantu di laut**
  (cek di peta: jalur yang memotong daratan langsung terlihat salah); untuk pelayaran sejarah ikuti rute
  yang masuk akal (mis. memutari tanjung, lewat selat). Gambar putus-putus.
- `busur(a, b)` — lingkaran besar dengan lengkung naik sebanding jaraknya; garis utuh.
- Kemunculan lewat `maju` (progres 0→1) dan `tampak` (opasitas), keduanya keyframe.
- Muatan: `muatan(html, ikutJalur(J, maju), {hadap})` — `hadap: 1` untuk gambar yang menghadap kiri,
  `-1` untuk yang menghadap kanan, `0` untuk benda yang tidak perlu berbalik.
- Garis terang diberi lapis bawah gelap supaya tetap terbaca di peta terang (sepia) maupun gelap.

## Pin, label, kartu

- Ukuran minimum ponsel: nama 42 px, sub-label 31 px, label area 40 px.
- **Sisi kartu (`sisi`) dan panjang tangkai (`stem`) dipilih per pin** supaya kartu tidak menutup pin lain,
  benda (muatan, potongan gambar), atau keluar dari frame. Pin dekat tepi kanan → kartu ke kiri. Dua
  negara bertetangga → satu kartu ke kiri, satu ke kanan dengan tangkai yang berbeda tinggi.
- Pin yang akan terbawa ke tepi bola saat bola berputar dikeluarkan **sebelum** putaran (kartu yang
  terpotong tepi frame terlihat ceroboh).
- Banyak titik di kawasan kecil (kota-kota satu benua) → sebar pilihan kotanya atau zoom lebih dekat.
- Elemen yang harus tetap terlihat di atas efek layar (air, asap) diletakkan di lapisan atas:
  `jangkar(..., {lapis: layar})`.

## Elemen pendukung yang terbukti

- **Blok tahun (stempel)**: kolom digit yang bergulir seperti odometer (`carry` pada pergantian puluhan);
  jatuhnya memicu nada sepia; menepi ke pojok (skala ±0,55) saat ruang tengah dibutuhkan; keluar saat
  eranya berakhir.
- **Bencana/peristiwa di lokasi** (banjir, kebakaran): lapisan SVG yang bentuknya fungsi dari waktu
  (gelombang = jumlah sinus), dua lapis + buih + riak, tepi miring bila datangnya dari satu arah.
- **Proporsi**: grid sepuluh benda yang sama, lalu sebagian berbalik menjadi benda lain (lebih terasa
  daripada persen). Pecahan dibangun dari elemen sendiri — glyph pecahan di font terlalu kecil.
- **Kota/negara konsumen**: benda kecil (cangkir, kotak, ikon produk) muncul di lokasi-lokasi itu.

## Komposisi 9:16

- Judul di sepertiga atas, sebaiknya di atas area laut (gelap) atau dengan bayangan; kartu gelap tembus.
- Bila ada judul di atas, turunkan bola (y pusat 1000–1350). Semua teks berakhir di atas 75 % tinggi.
- Kartu tidak melewati x ≈ 1000 (tepi kanan dipakai ikon aplikasi).

## Suara

VO + SFX (`scripts/sfx.py`): whoosh untuk penerbangan dan putaran bola, pop untuk pin/label/benda, hantam
untuk judul dan stempel, tik untuk penghitung dan deretan, ding untuk sorotan penting, swell untuk zoom.
Ukur dengan `python scripts/sfx.py ukur sfx.json sfx.wav vo.wav` — target rata-rata 8–12 dB di bawah VO.

## Verifikasi

Potret dengan `snap.mjs` di: tiap titik tengah penerbangan, tiap morf, tiap pin muncul, tiap jalur selesai,
dan babak sepia. Periksa: kartu saling tutup, kartu terpotong tepi, teks terbaca di peta terang, wilayah
yang menyala benar (indeks), jalur tidak memotong daratan. Chrome tidak bisa membuka `file://` dengan path
yang sangat panjang — kerjakan di folder dengan path pendek.

## Jebakan

| Gejala | Sebab | Obat |
|---|---|---|
| Peta kosong saat dibuka lewat klik dua kali | WebGL menolak gambar lokal di `file://` | citra + topeng lewat `aset/tekstur.js` (data URI) |
| Wilayah yang menyala salah/acak | nilai topeng berubah karena konversi warna/filter | `UNPACK_COLORSPACE_CONVERSION_WEBGL = NONE`, `NEAREST`, indeks × 4 |
| Tepi sorotan berkedip/bocor | turunan dihitung setelah `discard` | hitung `dFdx/dFdy` dan sampel tekstur sebelum `discard` |
| Sepia terlihat cokelat berlumpur | ujung gelap sepia terlalu gelap | laut cokelat sedang, darat krem (ujung gelap diangkat) |
| Jalur hilang di peta terang | garis terang di atas latar terang | lapis bawah gelap di bawah garis |
| Kartu menutupi benda/pin lain | sisi/tangkai bawaan | atur `sisi` dan `stem` per pin |
| Benda tertutup efek layar | jangkar di lapisan HUD, efek di atasnya | `lapis: layar` |
| Kartu terpotong tepi saat bola berputar | pin masih tampil saat diputar ke tepi | keluarkan pin sebelum putaran |
| Ikon kota saling tumpuk | terlalu rapat untuk zoom itu | sebar kota atau zoom lebih dekat |
| Tepi peta/kutub terlihat | zoom datar terlalu jauh | skala dunia pakai bola |
| Citra kota buram | batas resolusi citra (±500 m) | gaya jurnalisme foto untuk tingkat kota |
| Lapisan detail tidak muncul | kotak melewati garis 180° | pecah atau geser kotaknya |

<!-- FILE: bang/techniques.md -->
# Teknik — resep efek yang sudah teruji

Semua resep dinyatakan generik; angka adalah titik awal yang terbukti enak,
bukan hukum. Font, warna, dan konten selalu milik brand user.

## Daftar isi

1. Tipografi hidup (split per huruf, penekanan & sorotan opsional, arah bergantian) + 1b. Kontras latar
2. Motion blur berarah (pembeda utama dari "web animation")
3. Kamera: push-through (opsional, termotivasi)
3b. Ukuran shot: kamera ke elemen (wide ↔ medium close-up ↔ close-up)
4. Kamera: pan 3D menyusur kalimat per kata
4b. Transisi antar adegan — hierarki yang benar
5. Light leak transisi
6. Glow yang benar (dan kapan tidak)
7. Latar Three.js: nebula, debu, grid, ornamen 3D, bloom
7b–7d. Latar terang & pergantian, gerak latar, permukaan latar (termasuk grainy gradient)
7e. Menu gaya render objek (flat, clay, glossy, kaca, isometrik, emas, garis neon)
8. Tile ikon & mockup UI
9. Ketikan / angka hidup yang deterministik
9b. Video sebagai layer footage (clip, sinkron timeline, ekspor)
10. Jebakan (bug yang pernah terjadi)

---

## 1. Tipografi hidup — resep yang berhasil vs yang gagal

Dua pola yang sering muncul. Opener A terasa kaku: setiap
judulnya KAPITAL SEMUA, satu font lebar bobot 800, selalu di tengah, masuk
dengan stagger huruf yang sama, tanpa penekanan apa pun, tanpa variasi ukuran.
Opener B terasa hidup: kalimat sentence case bobot 500, SATU kata kunci
per kalimat di dalam pill yang mengembang dari kiri + sparkle, tanda baca
muncul terpisah setelahnya, ukuran dan arah masuk bergantian tiap adegan,
sebagian kalimat diletakkan di dekat objeknya (bukan selalu di tengah), dan
adegan gelap bergantian dengan adegan terang. Resep B:

> **Peringatan bentuk.** Di opener B, sorotannya berupa pill biru yang
> mengembang dari kiri dengan bintang kecil (sparkle) di sudutnya. Itu
> TANDA TANGAN proyek itu, bukan aturan. Yang jadi aturan hanya: kalimat
> punya penekanan. Sorotan kata adalah SATU cara dan OPSIONAL — banyak opener
> yang baik tanpa sorotan sama sekali (kata per kata redup → penuh, ukuran,
> jeda, ikon/UI di samping kata). Bila dipakai, BENTUK dipilih di style brief
> dan konsisten dalam satu video, tidak wajib di setiap kalimat; ORNAMEN
> (bintang, titik, garis kilat) opsional dan diturunkan dari bentuk brand.
> Dua proyek berbeda dengan pill + bintang yang sama = menyalin kulit.

**Menu penekanan** (pilih satu per video; `tanpa` adalah pilihan sah):

| Varian | Rasa | Cocok untuk |
|---|---|---|
| `tanpa` — tidak ada bidang/garis; kata per kata redup → penuh, ukuran, jeda, atau ikon/UI di samping kata | tenang, produk yang bicara | SaaS, AI, brand minimal, pengumuman fitur |
| `pill` — blok warna mengembang dari kiri | tegas, produk digital | app, SaaS, tech |
| `under` — garis bawah tebal menggambar dari kiri | editorial, tenang | finansial, produktivitas, jurnalistik |
| `marker` — coretan stabilo miring, sedikit transparan | hangat, manusiawi | edukasi, komunitas, kuliner |
| `box` — kotak garis tipis menggambar keliling | teknis, presisi | developer tools, hardware |
| `color` — hanya warna kata berubah, tanpa bidang | mewah, minimal | fashion, properti, otomotif |
| `strike` — garis coret lalu kata pengganti muncul | ironis, sebelum/sesudah | promo "bukan X, tapi Y" |

**CSS**
```css
.line{font-size:112px;font-weight:500;letter-spacing:-.015em;color:#fff;white-space:nowrap;
  text-shadow:0 4px 28px rgba(0,0,0,.5);line-height:1.1;opacity:0}
.line.sm{font-size:74px}.line.md{font-size:92px}.line.lg{font-size:128px}
.line.xl{font-size:150px;font-weight:600;letter-spacing:-.02em}
.line.ink{color:var(--ink-dark);text-shadow:none}          /* versi untuk adegan terang */
.wd{display:inline-block;white-space:nowrap}
.ch{display:inline-block;will-change:transform,opacity,filter;opacity:0}
.txt2{display:inline-block;opacity:0}                        /* tanda baca OPSIONAL: hanya bila kalimat memang bertanda baca */
/* kata sorotan: .hl + satu varian bentuk; <i> adalah bidang/garis yang digambar */
.hl{position:relative;display:inline-block}
.hl i{position:absolute;transform:scaleX(0);transform-origin:0 50%}
.hl-t{position:relative;opacity:0}
.hl.pill{padding:.02em .24em .04em;border-radius:.26em}
.hl.pill i{inset:0;border-radius:inherit;background:linear-gradient(95deg,color-mix(in srgb,var(--accent) 70%,#000),var(--accent) 60%,var(--accent-lit))}
.hl.pill .hl-t{color:#fff}
.hl.under i{left:0;right:0;bottom:-.04em;height:.14em;border-radius:.07em;background:var(--accent)}
.hl.marker i{left:-.1em;right:-.1em;top:.5em;bottom:-.02em;background:var(--accent);opacity:.55;transform:scaleX(0) rotate(-1.5deg)}
.hl.box i{inset:-.06em -.14em;border:.04em solid var(--accent);border-radius:.12em;background:none}
.hl.color .hl-t{color:var(--accent)}      /* tanpa <i> */
/* ornamen OPSIONAL — hanya bila bentuk brand memintanya; ganti path dengan bentuk brand */
.hl-orn{position:absolute;width:.46em;height:.46em;right:-.22em;top:-.24em;fill:var(--accent-lit);opacity:0}
```

**Markup** — hanya `.txt` yang di-split per huruf; sorotan dan tanda baca
punya tween sendiri (contoh varian `under`, tanpa ornamen):
```html
<h1 class="line md"><span class="txt">Capek ngetik</span>&nbsp;<span class="hl under" id="hl-a"><i></i><span class="hl-t">caption</span></span>&nbsp;<span class="txt">satu-satu</span><span class="txt2">?</span></h1>
```

**JS** — empat pintu masuk/keluar + pill + tanda baca:
```js
const inUp  =(ch,el,at,{dur=.8,st=.024}={})=>{tl.fromTo(ch,{opacity:0,yPercent:60,scaleY:1.45},{opacity:1,yPercent:0,scaleY:1,duration:dur,ease:'power4.out',stagger:st,immediateRender:false},at);blurTween(tl,el,at,30,0,dur,VERT);};
const inLeft=(ch,el,at,{dur=.75,st=.02}={})=>{tl.fromTo(ch,{opacity:0,xPercent:-45},{opacity:1,xPercent:0,duration:dur,ease:'power4.out',stagger:st,immediateRender:false},at);blurTween(tl,el,at,50,0,dur,{ease:'power4.out'});};
const outUp =(ch,el,at,{dur=.4,st=.01}={})=>{tl.to(ch,{opacity:0,yPercent:-70,duration:dur,ease:'power2.in',stagger:st},at);blurTween(tl,el,at,0,45,dur+.1,{ease:'power2.in',...VERT});};
const outLeft=(ch,el,at,{dur=.4,st=.01}={})=>{tl.to(ch,{opacity:0,xPercent:-60,duration:dur,ease:'power2.in',stagger:st},at);blurTween(tl,el,at,0,55,dur+.1,{ease:'power2.in'});};
/* mark(): menggambar bidang/garis sorotan apa pun varian bentuknya, lalu memunculkan katanya; ornamen hanya bila ada */
const mark=(hl,at)=>{const i=$('i',hl);if(i)tl.fromTo(i,{scaleX:0},{scaleX:1,duration:.5,ease:'power3.out',immediateRender:false},at);
  tl.fromTo($('.hl-t',hl),{opacity:0,yPercent:60},{opacity:1,yPercent:0,duration:.7,ease:'power4.out',immediateRender:false},at);
  const orn=$('.hl-orn',hl);if(orn)tl.fromTo(orn,{opacity:0,scale:.2,rotate:-40},{opacity:1,scale:1,rotate:0,duration:.5,ease:'back.out(2)',immediateRender:false},at+.22);};
const popDot=(el,at)=>tl.fromTo(el,{opacity:0,yPercent:60},{opacity:1,yPercent:0,duration:.5,ease:'power4.out',immediateRender:false},at);
```
Urutan satu kalimat dengan sorotan: `inUp(ch)` → 0,4–0,6 dtk kemudian `mark(hl)` →
`popDot(txt2)` 0,25 dtk setelahnya — HANYA bila kalimatnya memang bertanda baca. Tanpa
sorotan: pintu teks saja (mis. per kata atau redup → penuh); hapus span `.hl`, dan hapus
`.txt2` bila kalimat tidak bertanda baca (default untuk judul dan klaim).

**Aturan keras tipografi (dari kegagalan A):**
1. Sentence case, bobot 500–600. KAPITAL SEMUA + bobot 800 + font lebar
   hanya untuk SATU adegan penekanan, bukan semua.
2. Sorotan kata OPSIONAL — diputuskan di style brief, bukan bawaan. Bila
   dipakai: bentuk dari menu di atas, satu bentuk per video, tidak wajib di
   setiap kalimat, berbeda dari proyek sebelumnya; ornamen tidak default.
   Bila tidak: penekanan dari urutan kata, ukuran/bobot, redup → penuh, jeda,
   atau objek di samping kata. Yang ditolak tetap kalimat datar tanpa
   penekanan apa pun.
3. Dua adegan berturut-turut tidak boleh sama dalam: ukuran (sm/md/lg/xl),
   arah masuk (inUp/inLeft), posisi (tengah / dekat objek / kiri-atas).
4. Kalimat panjang dipecah dua baris dengan bobot berbeda (500 lalu 600),
   atau baris kedua jadi `.txt2` yang pop menyusul.
5. Judul, klaim, dan frase pendek DEFAULT TANPA TITIK (terutama ≤ 4 kata atau satu
   baris). Tanda baca hanya bila mengubah arti atau irama: `?` untuk pertanyaan
   sungguhan, titik untuk gaya dua kalimat pendek berturut-turut yang disengaja, `!`
   sangat jarang. Gayanya diputuskan sekali di style brief dan konsisten. Bila dipakai,
   tanda baca adalah elemen terpisah yang muncul terakhir (`.txt2` + `popDot`) — tetapi
   jangan menambah titik hanya karena resepnya punya `popDot`.
6. Teks yang menempel pada objek (mockup, kartu) diposisikan di sisinya
   (`.pos` + left/top), bukan dipaksa ke tengah di atas objek.

## 1b. Kontras: latar tunduk pada teks

Contoh kegagalan: 96 batang cahaya putih dengan bloom aditif lebih
terang daripada judulnya → huruf putih kehilangan tepi dan latar terasa
ramai tanpa kontras. Aturan yang bisa diukur:
- **Kantong teks**: di area teks, luminance latar ≤ 25 % (gelap) untuk
  teks putih, atau ≥ 80 % (terang) untuk teks ink. Bila latar ramai,
  letakkan `.pocket` (radial-gradient gelap 55 % → transparan) di bawah
  teks dan nyalakan bersama teksnya.
- **Elemen latar apa pun (partikel, bentuk, tekstur, garis)**: warna diambil dari palet sisi GELAP (bukan
  putih), opacity ≤ .35 di dalam kantong teks, jumlah elemen terang yang
  terlihat ≤ 40, ukuran kecil. Bloom threshold tinggi (≥ .55) dan hanya
  untuk objek — bukan lapisan latar.
- **Uji cepat**: potret frame saat judul penuh, ubah ke grayscale; kalau
  ada bagian latar seterang huruf, latar terlalu ramai. Kalau semua teks
  disembunyikan latar harus terasa TENANG, bukan "menarik".
- **Irama gelap–terang**: selang-seling adegan gelap dan terang (mis. kartu
  "kertas" terang dengan teks ink) — kontras antar adegan lebih kuat
  daripada efek apa pun di dalam adegan.

## 2. Motion blur berarah — `feGaussianBlur` SVG

`filter: blur()` CSS mengabur ke segala arah → terlihat "tidak fokus".
Motion blur AE mengabur SEARAH gerak. `feGaussianBlur` menerima
`stdDeviation="x y"` terpisah:

```js
// buat <filter> sekali per tween, lebarkan kotaknya (default memotong ekor)
f.setAttribute('x','-70%'); f.setAttribute('y','-70%');
f.setAttribute('width','240%'); f.setAttribute('height','240%');
// tween nilai 30→0 saat masuk, 0→50 saat keluar; sumbu ikut arah gerak
blur.setAttribute('stdDeviation', `${v} ${v*0.08}`);   // gerak horizontal
```

Pasang filter saat tween mulai, LEPAS saat selesai (`filter:'none'`) —
elemen yang terus memakai filter SVG dirasterisasi ulang tiap frame, mahal.

## 3. Kamera: push-through (opsional, termotivasi)

Salah satu transisi dari menu §4c — jatah ±1 per video, hanya bila ada alasan
(§4b), bukan transisi antar semua segmen. Tiga langkah pada rig `#world` (dunia utuh):

```js
const camThrough = (atCut, {push=2.0, from=1.5, inDur=.5, outDur=.95,
                            oOut='50% 50%', oIn='50% 50%'} = {}) => {
  tl.set(rig, {transformOrigin:oOut}, atCut-inDur);
  tl.to (rig, {scale:push, duration:inDur, ease:'power2.in'}, atCut-inDur);
  tl.set(rig, {transformOrigin:oIn, scale:from}, atCut);
  tl.to (rig, {scale:1, duration:outDur, ease:'power3.out'}, atCut);
};
```

- Dorong MASUK ke teks yang pergi (`power2.in` = makin cepat), cut,
  tarik MUNDUR dari teks baru yang lahir oversized (`power3.out`).
- Lompatan scale di titik cut TIDAK terlihat karena terjadi saat frame
  kosong / tertutup light leak — sengaja, ini teknik filmnya.
- `transformOrigin` menunjuk POSISI TEKS (tengah untuk hero; ~'50% 22%'
  untuk adegan yang teksnya di atas) — zoom harus menuju subjek.
- Sinkron dengan kamera WebGL (`camZ`) menambah kedalaman, tapi rig DOM
  yang membawa perasaan "kamera".

## 3b. Ukuran shot — kamera ke elemen (supaya tidak statis)

"Zoom in-out" dalam motion graphic berarti **pergantian ukuran shot**: kamera mendekat ke
satu elemen yang sedang bercerita, lalu mundur lagi. Napas kamera beberapa persen (§4b)
hampir tidak terlihat — itu lapisan dasar, bukan jawaban bila video terasa statis.

**Kosakata shot** (skala dihitung dari ukuran elemen, bukan angka tetap)
- **Wide** — seluruh komposisi terlihat; dipakai saat banyak elemen atau teks lebar perlu
  dibaca bersama.
- **Medium close-up** — elemen utama beserta sedikit konteksnya; target mengisi kira-kira
  sepertiga sampai setengah frame.
- **Close-up** — satu elemen atau detailnya mengisi sebagian besar frame; dipakai untuk
  penekanan, momen aksi, atau detail kecil yang harus terbaca.

**Memilih target dan waktu**
- Titik fokus = pusat elemen yang *sedang* bercerita: teks yang baru muncul, benda yang
  tiba, tombol yang diklik, detail yang disebut kalimat. Kamera menyambut, bukan mengejar.
- Shot berganti mengikuti ketukan isi. Pola yang umum: dekat ke elemen A → mundur ke wide
  saat komposisi butuh seluruh frame → dekat ke elemen B. Variasikan ukuran; dua shot
  dengan ukuran sama berturut-turut terasa datar.
- Dua tempo gerak: **perpindahan shot** (ringkas, ease in-out) dan **push pelan saat
  menahan** (lambat, ease sine) supaya hold tidak mati.
- Di titik cut, kamera boleh langsung berada di close-up tanpa tween — adegan lahir dekat,
  lalu mundur. Video pun boleh dibuka sudah dalam close-up.
- Penutup yang ditahan (logo, CTA) tetap diberi push pelan; jangan membeku.
- Hindari bolak-balik dekat–jauh lebih cepat daripada pembaca sempat membaca atau
  melihat — terasa pusing. Teks muncul setelah kamera tiba, bukan di tengah perpindahan.
- **Zoom jangan terasa "geser dulu baru zoom".** Men-tween titik fokus dan skala secara
  linear terpisah (seperti `shot()` di bawah) membuat pergeseran terlihat lebih dulu
  daripada pembesaran. Untuk perpindahan
  yang sifatnya ZOOM ke elemen yang sudah terlihat, pakai zoom titik-tetap dengan skala
  logaritmik (`shotZoom()` di bawah). `shot()` linear hanya untuk PINDAH ke elemen lain,
  karena di sana geser memang disengaja. Rumus dan jebakannya ada di `kartun-panggung.md`
  Hukum 1.

**Rig**
```js
const CAM = {s:1, fx:W/2, fy:H/2};                       // skala + titik fokus (koordinat dunia)
const shot  = (at, dur, s, fx, fy, ease='power2.inOut') => { CAM0 = {s, fx, fy}; return tl.to(CAM, {s, fx, fy, duration:dur, ease}, at); };   // PINDAH elemen (geser disengaja)
const cutTo = (at, s, fx, fy) => { CAM0 = {s, fx, fy}; tl.set(CAM, {s, fx, fy}, at); };   // lompat di titik cut
// ZOOM ke elemen: skala murni di sekitar titik tetap F (layar), skala logaritmik → geser & zoom terkunci.
// F dijepit ke area aman supaya terbaca sebagai zoom; subjek bisa berakhir sedikit di luar tengah.
let CAM0 = {...CAM};                                         // target terakhir, dilacak di JS (deterministik)
function shotZoom(at, dur, s, fx, fy, ease='power2.inOut'){ const a = {...CAM0}, o = {p:0};
  if (Math.abs(Math.log(s / a.s)) < .08) return shot(at, dur, s, fx, fy, ease);   // hampir tanpa zoom → geser biasa
  let sx = W/2 + ((a.fx*a.s - fx*s)/(a.s - s) - a.fx)*a.s, sy = H/2 + ((a.fy*a.s - fy*s)/(a.s - s) - a.fy)*a.s;
  sx = Math.min(W*.89, Math.max(W*.11, sx)); sy = Math.min(H*.83, Math.max(H*.17, sy));
  const Fx = a.fx + (sx - W/2)/a.s, Fy = a.fy + (sy - H/2)/a.s, l0 = Math.log(a.s), l1 = Math.log(s);
  CAM0 = {s, fx: Fx - (Fx - a.fx)*a.s/s, fy: Fy - (Fy - a.fy)*a.s/s};
  tl.fromTo(o, {p:0}, {p:1, duration:dur, ease, immediateRender:false, onUpdate(){ const z = Math.exp(l0 + (l1 - l0)*o.p);
    CAM.s = z; CAM.fx = Fx - (Fx - a.fx)*a.s/z; CAM.fy = Fy - (Fy - a.fy)*a.s/z; }}, at); }
// ukuran dari elemen: fill ≈ bagian frame yang diisi target (close-up besar, medium close-up sedang)
const rectIn = (el, root) => { let x = 0, y = 0, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return {x, y, w: el.offsetWidth, h: el.offsetHeight}; };          // elemen SVG: pakai getBBox()
const frameOn = (el, fill) => { const r = rectIn(el, world);
  return [Math.max(1, Math.min(W * fill / r.w, H * fill / r.h)), r.x + r.w / 2, r.y + r.h / 2]; };
// di render(t):
function applyCam(t){
  const s = CAM.s * (1 + .01 * Math.sin(t * .7));                  // napas halus di atas shot (opsional)
  let tx = W/2 - CAM.fx * s, ty = H/2 - CAM.fy * s;
  tx = Math.min(0, Math.max(W - W * s, tx)); ty = Math.min(0, Math.max(H - H * s, ty));   // tepi dunia tak tersingkap
  world.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; }
// contoh: shot(T, .8, ...frameOn($('#judul'), .6)); shot(T + 2, .7, 1, W/2, H/2);
```
- Satu sistem skala per pembungkus: bila adegan memakai `shot()`, jangan sekaligus men-tween
  `scale` pada `#world` dari `breathe()`/push-through; tumpuk napas di dalam `applyCam`.
  Starter explainer sudah punya padanannya: `look()` = shot ke titik, `home()` = wide.
- Dunia/latar harus lebih luas dari frame (overscan) supaya klem tepi tidak mengunci shot.

**Lapisan**
- Elemen yang merupakan bagian dunia ikut zoom. Label, caption, dan antarmuka layar
  diletakkan di lapisan layar (HUD) di luar rig, supaya tidak membesar atau terpotong tepi.
- Kamera lokal boleh dipasang per babak (mis. mendekat ke area klik, atau reveal yang
  ditarik mundur dari skala besar) tanpa mengganggu kamera dunia. Getaran impact di
  pembungkus terpisah.

**Periksa**
- Potret di puncak tiap shot: teks tidak terpotong tepi, tepi dunia tidak tersingkap.
- Aset raster cukup tajam untuk skala close-up (resolusi ≥ skala × ukuran tampil).

## 4. Pan 3D menyusur kalimat

Untuk 1 (maks 2) segmen istimewa: satu kalimat LEBIH LEBAR dari frame,
kamera menyusurinya, tiap kata bangun saat dilewati.

```js
// x menaruh pivot di tengah frame; xPercent (relatif lebar kalimat)
// membawa kamera — bebas dari lebar font aktual
tl.set(line, {x:W/2, xPercent:-6, rotateY:10});          // parent: perspective
tl.to (line, {xPercent:-94, duration:2.9, ease:'power1.inOut'});
tl.to (line, {rotateY:-10,  duration:2.9, ease:'power1.inOut'});
// kata: dim → terang saat kamera lewat
tl.fromTo(words, {opacity:.2, yPercent:16, scale:.96},
  {opacity:1, yPercent:0, scale:1, duration:.55, ease:'power2.out',
   stagger: panDur/(nKata-1) * 0.95});
```

Kunci rasanya: kata di DEPAN kamera redup (~20%) menunggu, kata yang sudah
dilewati tetap terang; `rotateY` berayun (bukan statis) supaya terasa dolly
melengkung; kamera WebGL ikut geser `camX` searah untuk paralaks latar.

## 4b. Transisi antar adegan — hierarki yang benar

Dua jenis transisi yang terasa murahan: whip translasi (menyingkap gap
hitam, terbaca "pindah halaman"), dan spin/yaw/roll kejut (zoom tiba-tiba +
blur adalah bahasa preset editor video, bukan motion design). Urutan yang benar:

1. **Kamera bernapas** (fondasi, selalu aktif): rig dunia drift zoom pelan
   `sine.inOut` ±4-5% per adegan, arah bergantian, dirantai tanpa lompatan.
   Kamera tidak pernah diam dan tidak pernah menyentak. Napas ini hanya lapisan
   dasar — tidak terbaca sebagai "zoom in-out"; untuk itu pakai ukuran shot (§3b).
2. **Koreografi elemen beririsan**: elemen adegan lama keluar (cepat,
   `power2.in`, blur berarah) SAMBIL elemen adegan baru masuk — irisan
   waktunya yang membuat perpindahan terasa hidup, bukan efek kameranya.
3. **Object wipe**: ornamen (bintang/bentuk brand) menyapu DEKAT lensa dan
   menutup frame tepat di titik cut; adegan berganti di baliknya. Resep:
   posisi z ≈ (camZ - 3), scale dunia ~2× tinggi-frame-pada-jarak-itu,
   lintasan diagonal `power1.inOut` ~1 detik, puncak skala tepat di cut,
   arah bergantian antar pemakaian. Awas tween lama yang masih menulis
   properti ornamen yang sama — ia membunuh wipe (cek overlap waktu).
4. **Zoom termotivasi**: push-through sebagai TRANSISI (jatah ±1 per video) HANYA
   bila ada alasannya — menyelam ke layar mockup, masuk ke lubang logo. Zoom tanpa
   motivasi terasa efek kejut. Jatah ini khusus zoom transisi: kamera yang mendekat
   ke area UI yang sedang diklik lalu mundur lagi adalah bahasa demo, bukan efek
   kejut, dan tidak dihitung jatah (§8 "Kamera mengikuti interaksi UI").

Element-driven exit tetap resep bagus: elemen lama terbang MELEWATI lensa
(scale ~2.2 + blur + stagger), kamera cuma menyusul halus (tanpa lompatan).

### 4c. Menu transisi — bukan balok persegi yang menyapu

Kegagalan yang umum: "object wipe" berupa balok warna datar raksasa yang
melintas miring terasa aneh dan murah, dan mudah terulang bila contoh menyebut
wipe objek lebih dulu. Opener yang berhasil memakai kedalaman: push-through 3D, kartu kaca yang berputar masuk, tile
yang `rotateY` dari kedalaman, elemen yang melewati lensa dengan ketebalan.
Pilih dari menu ini; dalam satu video minimal DUA jenis, minimal SATU yang
berkedalaman (3D/perspektif), dan wipe paling banyak dua kali:

| # | Transisi | Cara | Rasa |
|---|---|---|---|
| 1 | Push-through 3D | `camThrough` + lapisan dengan `translateZ` berbeda (perspective 1400px) sehingga lapisan depan lewat lebih cepat | menyelam ke dunia |
| 2 | Kartu/objek berputar masuk (`rotateY` −35° → 0, `perspective`) | objek berikutnya datang dari kedalaman sambil berputar, yang lama pergi sebaliknya | premium, taktil |
| 3 | Objek melewati lensa dengan KETEBALAN | logo ekstrusi/kartu kaca/tile 3D (bukan persegi datar) membesar 1 → 2,5×, blur berarah, frame tertutup sesaat | sinematik |
| 4 | Sapuan cahaya (light leak / bloom through) | cahaya menutup 40–60 % frame di titik cut, bukan 100 % | lembut |
| 5 | Mask reveal lewat bentuk brand | adegan baru terlihat lewat lubang berbentuk logo/huruf yang membesar (`clip-path`/`mask`) | brand kuat |
| 6 | Whip dengan blur berarah | dunia bergeser 120–200 px + blur 18 px, 0,3 dtk, ke arah yang berganti | energik |
| 7 | Rack focus / kedalaman | adegan lama diblur & diperkecil ke belakang, adegan baru tajam dari depan | naratif |
| 8 | Koreografi beririsan tanpa cut | elemen lama keluar cepat sementara elemen baru sudah masuk; kamera bernapas terus | mengalir |
| 9 | Ganti latar di balik #1–#5 | pergantian gelap↔terang/blok warna terjadi saat frame tertutup | segmen baru |

Ditolak sebagai default: persegi/balok warna datar yang menyapu penuh
frame, garis tipis menyapu, dan satu jenis transisi yang diulang di semua
cut. Wipe boleh hanya bila objeknya bermakna dan punya kedalaman (kartu
kaca, logo ekstrusi, tile), bukan bidang datar.

Transisi tanpa cut yang dibawa objek (benda adegan baru menjadi wipe, keluar dari
layar, match cut bentuk + ganti gaya render, tarik mundur menyingkap tujuan, tangan
penjemput, menembus simbol, parade mendorong, putar tipis → kartu warna membuka,
halaman naik bertumpuk, titik tumbuh, wadah mekar/menyusut, hasil menjauh jadi
kalimat, zoom ke potongan UI, meredup lalu berganti, hapus-ketik) ada di `opener-konsep.md` → "Menu transisi yang
dibawa benda". Medan warna palet yang MENJADI latar babak berikutnya — logo tetap di
tempat dan berbalik warna di garis medan — bukan balok dekoratif yang lewat: boleh,
paling banyak dua kali per video.

## 5. Light leak transisi

Bukan garis cahaya menyapu (terlihat murahan), tapi bola cahaya lembut yang
merembes dari tepi, bergantian kiri/kanan:

- div bulat ±2400px, radial-gradient inti terang → transparan, `blur(64px)`,
  `mix-blend-mode:screen`, **di lapisan PALING ATAS** (di atas vignette;
  ia cahaya di depan lensa, bukan properti dunia)
- masuk `sine.in` 40% durasi → keluar `sine.out` 60%; drift diagonal pelan
- warnai sesuai aksen brand

## 6. Glow yang benar

Pelajaran yang mahal: **glow di semua judul = teks kusam dan norak**.

- Judul: putih penuh + `text-shadow: 0 4px 28px rgba(0,0,0,.5)` saja
  (drop shadow keterbacaan, bukan glow).
- Glow disimpan untuk OBJEK produk: tile/kartu (rim border terang + inner glow
  naik dari bawah), mockup, ornamen, bar spektrum — objek yang memang ada di konsep.
- Elemen realistis (baris app store, tombol) TANPA glow sama sekali —
  makin realistis elemennya, makin salah glow-nya.
- Bloom WebGL: `threshold ≥ 0.5`. Threshold rendah membuat latar ikut mekar
  dan seluruh frame putih (sudah pernah terjadi).

## 7. Latar Three.js

Lapisan dari belakang ke depan, semua diikat `state`:

- **Nebula**: plane fbm-noise shader, `NormalBlending` (JANGAN additive —
  menumpuk lewat bloom → putih), gradasi vertikal: `exp(-((y-0.02)*3.4)^2)`
  menyalakan horizon, atas diredupkan ~70%. Ini penangkal "latar flat".
- **Debu**: 1000–1500 `Points`, ukuran ∝ 1/z, kelip via sinus per-seed.
- **Grid lantai**: shader `fwidth`-antialiased, fade JAUH sebelum horizon
  (garis yang bertemu di horizon menumpuk jadi pita terang memotong teks);
  opasitas per adegan 0.2–0.6, jangan lebih.
- **Ornamen 3D** (bintang ✦, bentuk brand): `Shape` + kurva cekung →
  `ExtrudeGeometry` + bevel, `MeshStandardMaterial` + DirectionalLight —
  Basic material terlihat flat, dan flat = PPT. Goyangkan sumbu Y dengan
  sinus ±0.55 rad, JANGAN putar penuh (benda pipih dilihat dari samping =
  sebatang garis). Satu ornamen "hero" melintas cepat saat transisi.
- **Tunnel/rush**: partikel PENDEK (len 0.8–2.5), warna gelap-sedang,
  ≤300 buah, opasitas ≤0.6 — versi garis panjang putih terlalu ramai
  dan membuat teks tidak kontras.
- **Bloom**: `UnrealBloomPass(strength .75–.95, radius .7, threshold .52)`,
  + denyut kecil mengikuti beat.
- **Kamera WebGL**: dolly `camZ` per adegan + handheld sway sinus lambat +
  shake beat via sinus frekuensi tinggi.

Gradient tambahan yang murah: div `mix-blend-mode:screen` berisi
radial-gradient aksen di bawah-tengah, DI DALAM rig `#world`.

## 7b. Latar terang & pergantian latar antar adegan

Latar WebGL gelap di §7 hanya satu bahasa. Salah satu opener yang diterima
berganti latar mengikuti segmennya: dasar gelap untuk masalah → terang
untuk solusi → kembali gelap untuk penekanan → blok warna untuk CTA. Itu
CONTOH, bukan templat: terang bisa gradien lembut dua warna palet, warna
pastel flat dengan blob, blok warna solid, kertas bertekstur, atau foto
dengan gradasi. Resep versi terang (kertas dan gradien memakai CSS yang
sama, cukup ganti `background`):

```css
.paper{position:absolute;inset:0;opacity:0;visibility:hidden;
  background:linear-gradient(180deg,#F7FAFF 0%,#EEF4FF 55%,#E6EEFF 100%)}
.paper .b{position:absolute;border-radius:50%;pointer-events:none}          /* blob warna lembut, ikut palet */
.paper .b1{left:-260px;top:-380px;width:1100px;height:1100px;background:radial-gradient(circle,color-mix(in srgb,var(--accent-lit) 38%,#fff) 0%,transparent 68%)}
.paper .b2{left:1180px;top:520px;width:1000px;height:1000px;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 22%,#fff) 0%,transparent 66%)}
.line.ink{color:#0B1B33;text-shadow:none}                                    /* teks untuk latar terang */
```
```js
/* ganti latar DI BALIK cut/wipe: frame sedang tertutup, lompatan tak terlihat */
tl.set('#paper',{autoAlpha:1},atCut); tl.to('#gl',{opacity:0,duration:.25},atCut);
tl.to('.vignette',{opacity:.35,duration:.4},atCut); tl.to('.bgfx',{opacity:0,duration:.25},atCut);
tl.to('.paper .b',{x:60,y:-40,duration:3,ease:'sine.inOut',yoyo:true,repeat:1,stagger:.4},atCut); // blob hidup
/* di t=0 (loop): kembalikan semuanya */
tl.set('#paper',{autoAlpha:0},0); tl.set(['#gl','.vignette','.bgfx'],{opacity:1},0);
```
Kapan berganti: kapan pun dibutuhkan, direncanakan di style brief — mood
atau topik segmen berubah (masalah → solusi, klaim → produk, isi → CTA),
brand warna-warni menuntut ritme warna (medan warna palet bergantian), atau
aksi di layar mengubahnya (toggle dinyalakan, benda menutup lensa, ikon
membesar memenuhi frame). Bumper pendek atau opener satu mood boleh satu
warna latar, tetapi latar itu tetap BERGERAK (§7c) — latar diam ditolak.
Yang tidak sah: latar yang tidak pernah dipertimbangkan (gelap otomatis
karena starter-nya gelap) dan pergantian tanpa pemicu. Bila berganti: di
titik cut/ketukan, di balik wipe/benda (camThrough/wipe/leak), atau sebagai
akibat aksi di layar — tidak pernah cross-fade tanpa sebab; teks ganti
varian (`.ink`) dan kantong gelap (`.pocket`) dimatikan di adegan terang;
vignette diringankan (0,3–0,4), bloom WebGL dimatikan. Gradien terang
contoh: `background:linear-gradient(160deg,color-mix(in srgb,var(--accent-lit) 30%,#fff),#fff 55%,color-mix(in srgb,var(--accent) 14%,#fff))`.

## 7c. Menu gerak latar — "gerak tiap detik" bukan berarti benda melintas

Kegagalan yang umum: opener untuk produk berbeda sama-sama memakai
batang/potongan cahaya yang melesat ke samping, karena aturan "gerak harus
ada di dunia (objek melintas) tiap detik" dibaca sempit — model memilih cara
termurah lalu mencari alasannya dari produk. Gerak latar dipilih di style brief dari
menu ini, dan harus berbeda dari proyek sebelumnya:

| # | Bahasa gerak latar | Rasa | Catatan |
|---|---|---|---|
| 1 | Latar bertekstur + kamera bernapas + satu gerak halus (tint/cahaya/grain bergeser pelan) | tenang, mahal | pilihan paling tenang yang masih sah; latar yang benar-benar diam ditolak |
| 2 | Gradien besar yang berpindah/berputar pelan (2–3 warna palet) | lembut, modern | `background-position`/sudut di-tween 8–15 dtk |
| 3 | Blob warna mengambang (2–4 lingkaran blur) | ramah, ringan | ikut palet; drift ±60 px, 4–6 dtk |
| 4 | Grain/tekstur kertas yang hidup (offset mask per frame dari t) | organik, cetak | jangan noise acak — offset dari `t` |
| 5 | Sapuan cahaya SEKALI per segmen (light sweep) | premium | bukan sapuan terus-menerus |
| 6 | Bentuk geometris besar (lingkaran/garis/logo negatif) berputar 20–40 dtk per putaran, 2 lapis parallax | brand, kuat | bentuk dari logo/tema |
| 7 | Partikel NAIK pelan (debu, gelembung, percik) | hangat, hidup | bukan horizontal; opacity ≤ .35 di kantong teks |
| 8 | Grid/pola yang bernapas (skala/opacity 1.0↔1.04, 6–10 dtk) | teknis, presisi | tanpa scroll |
| 9 | Teks hantu raksasa bergeser lambat di belakang | editorial | kontras rendah ≥ .12, satu gaya |
| 10 | Foto/ilustrasi tema dengan Ken Burns + parallax 2 lapis | naratif | butuh gradasi gelap di sisi teks |
| 11 | Aliran horizontal (streak/lane/range/hujan partikel) | kecepatan, data | HANYA bila tema = kecepatan/aliran; sudah dipakai dua proyek berturut → hindari kecuali dengan cara yang jelas baru |
| 12 | Medan warna palet bergantian (sapuan/snap 0,15–0,3 dtk, dipicu benda, aksi UI, atau ketukan) | pop, energik | untuk brand warna-warni; tiap medan diisi bentuk flat/objek yang bergerak |

Aturan: satu bahasa per opener (boleh dua bila latar berganti antar
segmen), ditulis di style brief pada baris "gerak latar", terpisah dari
"tanda tangan gerak" (yang menggerakkan OBJEK/teks, bukan latar). Menu ini
juga berlaku untuk latar WebGL §7: nebula yang berdrift pelan + kamera bernapas
adalah #1, debu naik adalah #7; "tunnel/rush" adalah #11. Latar tidak pernah
diam di adegan mana pun; pergantian warna latar (§7b) boleh ditambahkan di atas
bahasa gerak mana pun.

## 7d. Menu permukaan latar — gradien, cahaya, tekstur (jangan flat)

"Gelap ≤ 25 % / terang ≥ 80 % di bawah teks" adalah aturan KANTONG TEKS,
bukan perintah membuat seluruh latar flat satu warna. Opener yang diterima
memakai latar yang kaya: gelap dengan glow radial di horizon, terang dengan
gradien lembut dan blob warna palet. Menu (semua dari token palet; nilai
bebas diubah):

```css
/* a. glow horizon (gelap) */ background:radial-gradient(70% 42% at 50% 108%,color-mix(in srgb,var(--accent) 34%,transparent),color-mix(in srgb,var(--accent) 12%,transparent) 48%,transparent 70%),linear-gradient(180deg,#05060a,var(--base) 60%,#0b1020);
/* b. duotone diagonal   */ background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 55%,#000) 0%,var(--base) 45%,color-mix(in srgb,var(--accent-lit) 30%,#000) 100%);
/* c. mesh terang (blob) */ background:#F7FAFF; + 3–4 <i> radial-gradient(circle,color-mix(in srgb,var(--accent-lit) 38%,#fff),transparent 66%) berukuran 800–1200 px, drift ±60 px
/* d. spotlight + tint   */ background:radial-gradient(55% 60% at 50% 40%,color-mix(in srgb,var(--accent) 18%,var(--base)),var(--base) 75%);
/* e. langit berlapis    */ background:linear-gradient(180deg,#cfe0f5 0%,#f5efe3 100%); + pita warna tipis 2–3 lapis dengan opacity .2–.4
/* f. tekstur + tint     */ kertas/grain (feTurbulence) di atas a/b/c dengan mix-blend-mode:multiply/overlay, opacity .1–.3
/* g. grainy gradient    */ gradien jenuh 2–3 warna di BENTUK dan latar + lapisan butiran halus di atas semuanya (resep di bawah)
```
Aturan: flat satu warna hanya untuk arah "poster color-block" (diberi
grain/tekstur halus) dan "flat pop berfoto" (medan flat sah karena berganti
cepat dan selalu diisi bentuk flat/objek yang bergerak). Setiap latar punya ≥ 2 lapis (dasar + cahaya/
tekstur/blob). Warna latar dari palet tema, bukan hitam/putih murni.

### Grainy gradient (gradien berbutir)

Istilah populernya *grainy gradient* atau *noisy gradient*: gradien warna jenuh yang
lembut ditambah butiran halus merata. Butiran membuat gradien terasa cetak/analog, dan
sekaligus menjadi dither yang mencegah banding (garis tangga) saat video dikompres.

**Ciri gaya**
- Gradien diletakkan DI BENTUK, bukan hanya di latar: lingkaran, lengkung, lubang,
  kelopak, lapisan konsentris. Tiap bentuk bercahaya dari dalam lalu memudar ke warna
  dalam/gelap; tepinya tetap tajam, isinya lembut.
- Palet 2–3 warna yang berjauhan (mis. biru ↔ oranye, teal ↔ krem, ungu ↔ merah muda) di
  atas dasar gelap atau warna dalam.
- Butiran monokrom halus di seluruh frame (latar DAN objek), intensitas sama di terang
  dan gelap — bukan bintik besar, bukan debu.
- Gerak tenang: lapisan membuka/berputar pelan, kamera menembus lubang bentuk, satu bola
  cahaya kecil memandu mata.

**Resep**
```html
<svg width="0" height="0" style="position:absolute"><filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/>
  <feColorMatrix type="saturate" values="0"/></filter></svg>
<div class="grain" id="grain"></div>   <!-- lapisan teratas, di atas latar dan objek -->
```
```css
.shape{background:radial-gradient(60% 60% at 50% 30%,var(--c-lit),var(--c-mid) 45%,var(--c-deep) 100%)}
.grain{position:absolute;inset:-60px;pointer-events:none;filter:url(#grain);opacity:.22;mix-blend-mode:overlay}
```
```js
/* butiran hidup yang deterministik: posisi melompat 12× per detik dari t, bukan Math.random */
const grainAt=t=>{const k=Math.floor(t*12);grainEl.style.transform=`translate(${k*37%60-30}px,${k*61%60-30}px)`;};
```
- Latar gelap: overlay/soft-light, opacity .15–.3. Latar terang: multiply, opacity .08–.15.
- `baseFrequency` .65–.9 pada 1920×1080 memberi butiran 1–2 px; lebih halus dari itu
  hilang saat encode.
- WebGL: tambahkan di akhir fragment shader
  `col += (hash(gl_FragCoord.xy + floor(uTime*12.)) - .5) * .06;` — lebih ringan daripada
  filter SVG layar penuh.
- Preview real-time berat dengan filter SVG layar penuh: buat sekali tile noise 256 px di
  canvas lalu pakai sebagai `background-image` berulang. Untuk render per frame keduanya aman.

**Jaga-jaga**
- Butiran dan gradien halus rusak oleh kompresi: encode dengan `-crf 10–12 -tune grain`
  (libx264) atau bitrate tinggi, lalu periksa MP4-nya — bukan hanya browser. Video yang
  diunggah ulang di resolusi rendah kehilangan butiran dan memperlihatkan banding; butiran
  yang sedikit lebih besar lebih tahan.
- Kantong teks tetap diuji kontras; teks kecil boleh diletakkan di atas lapisan grain supaya
  hurufnya tidak tampak kotor.
- Grainy gradient adalah kulit, bukan kerangka: konsep dan transisi tetap dari
  `opener-konsep.md`.

## 7e. Menu gaya render objek — satu keluarga per video

Objek (ikon, benda, maskot, perangkat) bisa dirender dengan banyak bahasa material.
Pilih satu keluarga per video, atau dua bila pergantiannya dijadikan momen (bentuk flat
berputar dan ternyata benda 3D). Mencampur tanpa alasan terasa seperti kumpulan aset stok.

| Gaya render | Ciri | Cara di web | Cocok untuk |
|---|---|---|---|
| Flat solid | isi warna rata, tanpa bayangan, bentuk geometris | SVG/CSS | app konsumen, edukasi, infografik |
| Flat + titik warna | lingkaran palet berbagai ukuran tersebar, bergerak elastis di sekitar objek | SVG + GSAP | brand ceria, logo reveal |
| Soft 3D / clay | matte pastel, sudut membulat tebal, bayangan lembut | Three.js `MeshStandardMaterial` roughness .7–.9, atau gambar hasil generator | fintech ramah, edukasi, produktivitas |
| Glossy 3D | plastik mengilap, rim light, pantulan lingkungan | `MeshPhysicalMaterial` clearcoat 1 + envMap | tech, keamanan, gaming |
| Kaca / bola bercahaya | transparan, pembiasan, inti bercahaya | `MeshPhysicalMaterial` transmission 1 + bloom kecil | AI, portal, pemandu mata |
| Isometrik | sudut 30°, tanpa perspektif, blok rapi | transform isometri CSS atau kamera ortografik | properti, SaaS, peta proses |
| Logam/marmer realistis | PBR, kedalaman bidang, gelap sinematik | Three.js PBR + HDRI + DOF, atau render/generator diimpor sebagai lapisan | penghargaan, mewah, event |
| Garis neon di gelap | outline tipis bercahaya, lengkung/bingkai berlapis | SVG stroke + glow tipis, atau garis Three.js | tech, musik, portal |
| Ilustrasi karakter flat | tokoh vektor, warna hangat, tekstur tipis | SVG/PNG berlapis | komunitas, layanan, explainer |

- Objek realistis (logam, marmer, perangkat) paling efisien dibuat sebagai gambar/video dari
  generator atau render 3D, lalu dianimasikan sebagai lapisan (parallax, masuk/keluar, DOF
  palsu) — jangan memaksa Three.js bila hasilnya jauh di bawah.
- Gaya render ditulis di style brief dan berbeda dari proyek sebelumnya.

## 8. Tile ikon & mockup UI

**Tile ikon** (SATU opsi menyajikan fitur, bukan default — menu lengkap di
`opener-konsep.md`; jumlah mengikuti fitur, tidak selalu tiga): rounded-square ±210px, rim border
aksen terang 2px, inner glow naik dari bawah (radial di 50% 115%), ikon
stroke putih 3.5–4.5 + `drop-shadow`, label 1–2 kata di bawah. Masuk
`back.out(1.9)` stagger 0.15.

**Mockup UI**: bezel `border-radius` besar + layar `overflow:hidden`;
isi mockup memakai FONT & WARNA PRODUK ASLI (bukan font display) — mockup
dinilai sebagai "aplikasinya", bukan dekorasi. Elemen hidup di dalamnya
(spektrum, angka, sparkline) digerakkan dari sumber data yang sama dengan
latar 3D supaya konsisten. Masuk sebagai OBJEK (naik dari bawah frame,
rotateY ±10–24° dengan parent `perspective`), bukan sebagai kolom layout.

**Animasi UI app/SaaS** — UI dirakit dari komponen, dipakai (kursor/jari/aksi UI), data
hidup, dan transisi yang dibawa UI (panel mekar, lencana menyusut, karusel jendela):
panduan layout-warna-ritme dan menu gerak di `opener-konsep.md` bagian "Animasi UI
untuk app & SaaS".

**Kamera mengikuti interaksi UI** — supaya demo tidak statis dan jelas apa yang diklik.
UI penuh di frame dengan hanya kursor yang bergerak terasa seperti rekaman layar diam, dan
klik yang kecil tidak terbaca. Bila sebuah klik penting untuk cerita, kamera ikut:

1. **Dekati sebelum klik**: 0,3–0,5 dtk sebelum kursor tiba, kamera zoom ke area target
   (scale 1,4–2,2, `power2.inOut` 0,6–0,9 dtk); target sedikit di atas tengah frame.
2. **Klik terbaca**: kursor berhenti ±0,2 dtk, tombol tertekan (scale .92 → 1), sorot
   tipis pada tombol; kamera nyaris diam saat klik.
3. **Ikuti hasilnya**: kamera mundur ke lebar atau bergeser ke panel yang berubah
   (0,7–1 dtk), tidak melompat.
4. **Pilih, jangan semua**: 1–3 klik penting per babak mendapat zoom; klik lain cukup di
   kamera lebar atau pan pelan. Adegan UI yang memang tenang (dasbor dipamerkan, data
   mengisi) boleh tanpa zoom. Hindari zoom masuk-keluar bolak-balik lebih cepat dari
   ±1,5 dtk — terasa pusing.
5. Halus, tanpa blur radial — berbeda dari zoom hentak.

```js
/* ui = pembungkus seluruh UI + kursor (position:relative; transform-origin:0 0), berada di dalam
   frame ber-overflow:hidden. target = elemen di dalam ui (ui sebagai offsetParent). */
const camTo=(ui,target,at,{s=1.8,dur=.8,fy=.45}={})=>{
  const W=ui.offsetWidth,H=ui.offsetHeight;
  const cx=target.offsetLeft+target.offsetWidth/2, cy=target.offsetTop+target.offsetHeight/2;
  tl.to(ui,{x:W/2-cx*s,y:H*fy-cy*s,scale:s,duration:dur,ease:'power2.inOut'},at);};
const camWide=(ui,at,dur=.9)=>tl.to(ui,{x:0,y:0,scale:1,duration:dur,ease:'power2.inOut'},at);
/* pola: camTo(ui,btn,T-.5) → klik di T → camWide(ui,T+.6) atau camTo(ui,panelBaru,T+.6,{s:1.3}) */
```
Kursor berada DI DALAM `ui` supaya ikut membesar bersama tombolnya. Target yang bersarang
dalam elemen ber-posisi lain: hitung posisinya dengan menjumlahkan `offsetLeft/Top` sampai `ui`.

## 9. Ketikan & angka hidup (deterministik)

Ketikan untuk teks yang memang diketik di dunia konsep (pesan, perintah, pencarian
yang jadi inti produk) — bukan kotak input yang ditaruh di setiap opener.

- Ketikan: `tl.fromTo(o,{i:0},{i:n, ease:'none', onUpdate: el.textContent =
  str.slice(0, Math.round(o.i))})` — BUKAN setInterval.
- Uptime/counter: `f(t) = base + (t - tStart)`, format di render loop.
- Sparkline/spektrum: jumlah sinus berbeda frekuensi atas `t` — murah,
  terlihat organik, dan reproducible.

## 9b. Video sebagai layer footage

Motion graphic tidak hanya gambar dan shape: klip video bisa menjadi layer seperti footage
di After Effects — dipotong, diposisikan, di-mask, di-grade, dan dianimasikan bersama elemen
lain. Semua starter sudah membawa helper `clip()`.

**Kapan video lebih kuat daripada gambar**
- Gerak nyata yang menjadi bukti: rekaman layar produk, orang memakai produk, proses yang
  berjalan, suasana tempat.
- Satu momen penekanan 3–8 dtk — bukan pengganti seluruh motion design. Teks, angka,
  anotasi, dan transisi tetap dianimasikan di atas/sekitar klip.
- Bila gambar diam cukup menjelaskan, pakai gambar (lebih ringan, ekspor lebih cepat).

**Sumber klip** (ditanyakan ke user, sama seperti foto — `opener-konsep.md` "Foto dalam opener")
- File dari user (prioritas): rekaman layar produk, B-roll brand, footage acara.
- Generate lewat MCP Higgsfield bila disetujui — cek biaya dulu (klip video jauh lebih mahal
  daripada gambar). Paling konsisten: generate gambar dengan gaya proyek, lalu image-to-video.
- Stok berlisensi. Konteks faktual (berita, sejarah, data): klip hasil generate diberi label
  "ilustrasi/rekonstruksi" — jangan disajikan sebagai rekaman asli; wajah orang nyata tidak
  di-generate.

**Format**
- MP4 H.264 (`yuv420p`, `+faststart`) atau WebM VP9; tanpa suara (musik/VO tetap trek
  terpisah); 720p–1080p; potong ke bagian yang dipakai supaya ringan.
```bash
ffmpeg -i sumber.mov -ss 2 -t 6 -vf "scale=1920:-2" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart -an assets/klip.mp4
```
- Deliverable menjadi `index.html` + folder `assets/` berisi klip; sebutkan itu ke user.

**Pola pemakaian** (animasikan PEMBUNGKUS, bukan `<video>`-nya)
- Di dalam perangkat: layar laptop/ponsel di opener SaaS; kamera menembus ke layar.
- Di dalam wadah: kartu foto, bingkai membulat, lingkaran, huruf raksasa (`clip-path`/mask).
- Belahan layar: video di satu sisi, klaim/angka di sisi lain.
- Layar penuh dengan lapisan di atasnya: grade/tint palet (`filter` atau lapisan
  `mix-blend-mode`), vignette, teks di kantong kontras (§1b).
- Waktu: potong `in/out`, `rate` untuk slow/fast motion, `hold` untuk freeze frame akhir.
- Transisi masuk/keluar sama seperti elemen lain (wipe benda, kartu membesar, match cut).

**API helper** (ada di semua starter, setelah baris `window.OPENER=`)
```html
<div class="clipbox" id="box1"><video id="v1" src="assets/klip.mp4" muted playsinline preload="auto"></video></div>
```
```js
clip($('#v1'), {at:4, in:1.5, out:6, rate:1, hold:false});  // at = detik timeline; in/out = potongan sumber
tl.set('#box1', {autoAlpha:1}, 4);                             // tampilkan pembungkus saat klip mulai
tl.fromTo('#box1', {scale:.8}, {scale:1, duration:1, ease:'power3.out', immediateRender:false}, 4);
```
- Isi video mengikuti jam timeline: saat diputar disinkronkan (koreksi bila selisih > 0,2 dtk),
  saat scrub/pause di-seek tepat. Jangan pakai atribut `autoplay`/`loop` dan jangan
  memanggil `play()` sendiri.
- `OPENER.seekFrame(t)` men-seek timeline DAN menunggu frame klip siap; `snap.mjs` dan
  `export-frames.mjs` memakainya otomatis, dan menunggu `OPENER.clipsReady()` sebelum mulai.
- Sembunyikan pembungkus di luar rentang klip (`autoAlpha`) — di luar rentang, video dijeda.

**Jaga-jaga**
- Paling banyak 2–3 klip tampil bersamaan; klip besar yang tak terlihat tetap di-decode.
- Ekspor MP4 lebih lambat karena tiap frame menunggu decoder video.
- Selisih ±1 frame saat diputar real-time itu wajar; hasil ekspor tetap presisi frame.
- Periksa hasil dengan `snap.mjs` di detik yang ada klipnya, bukan hanya di browser.

## 10. Jebakan

| Gejala | Sebab | Obat |
|---|---|---|
| Seluruh frame putih menyala | bloom threshold rendah + additive layers | threshold ≥.5; latar NormalBlending |
| Elemen muncul mendahului animasinya | selector CSS lebih spesifik dari state-awal `opacity:0` | jangan tulis opacity di selector spesifik; GSAP yang beri nilai akhir |
| Edit JS "tidak ngefek" | browser cache module (heuristic) | server `Cache-Control: no-store` |
| Ornamen 3D jadi garis putih | benda pipih diputar penuh sumbu Y | goyangan sinus, bukan rotasi penuh |
| Ekor blur terpotong kotak | filter region default 110% | x/y -70%, width/height 240% |
| Teks "gelap/kusam" | tumpukan glow menghisap kontras | hapus glow judul, putih penuh |
| Pita terang memotong teks di horizon | garis grid menumpuk di titik temu | fade grid sebelum horizon |
| Scrub menghasilkan gambar beda-beda | ada random/akumulasi di render | lihat daftar larangan determinisme |
| Teks patah/selebar salah saat split | split sebelum font termuat | tunggu `document.fonts.ready` |
| Huruf/pill "flash" sesaat sebelum animasi masuknya | `tl.set(el,{autoAlpha:1})` lalu `fromTo(...immediateRender:false)` mulai beberapa frame kemudian — di antaranya elemen tampil penuh | state awal `.ch`, `.hl-t`, tanda baca = `opacity:0` DI CSS, bukan hanya pembungkusnya |
| Kartu kontrol/teks bergetar lebarnya saat angka berjalan | digit proporsional (1 lebih sempit dari 8) | `font-variant-numeric:tabular-nums` + `min-width` pada elemen angka |
| Screenshot scrub tertinggal satu langkah / tidak sinkron | GSAP menulis gaya secara lazy di tick berikutnya dan kanvas menunggu rAF (yang dithrottle di tab tersembunyi) | sediakan `OPENER.seek(t)` = `tl.pause(); tl.time(t); gsap.ticker.tick(); render(t)` dan pakai itu dari puppeteer/konsol |

<!-- FILE: bang/kata-dari-transkrip.py -->
`````py
"""Transkrip berwaktu -> daftar WORDS untuk caption per kata + titik potong kalimat.

Masukan yang didukung:
  * JSON Whisper dengan word timestamps
        whisper sumber-potong.mp4 --model small --word_timestamps True --output_format json
  * SRT / VTT biasa (waktunya per baris, bukan per kata — caption tetap jalan, hanya kurang presisi)

Pakai:
    python kata-dari-transkrip.py audio.json > kata.js
    python kata-dari-transkrip.py audio.json --kunci "gratis,dua,hasil" --jeda 0.55

Keluaran:
    const WORDS=[{t:0.42,w:'kalimat'},{t:0.71,w:'naik',k:true},...];
    // frasa: 0.42 · 1.90 · 3.35   <- titik awal frasa = kandidat punch-in kamera

Penandaan kata kunci:
  * otomatis: angka, uang, persen, dan satuan
  * manual  : --kunci "kata1,kata2" (dipisah koma, tidak peka huruf besar/kecil)
  * sisanya dibiarkan biasa — pilih sendiri kata mana yang pantas dibesarkan; satu frasa
    sebaiknya punya paling banyak SATU kata kunci.
"""
import argparse, json, re, sys

# konsol Windows sering bukan UTF-8: paksa keluaran UTF-8 supaya tidak rusak saat dialihkan ke berkas
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

ANGKA = re.compile(r'[\d]|%|rp|usd|\$|juta|ribu|miliar|persen|jam|hari|bulan|tahun', re.I)

def dari_json(path):
    d = json.load(open(path, encoding='utf-8'))
    kata = []
    for seg in d.get('segments', []):
        for w in seg.get('words', []) or []:
            teks = (w.get('word') or w.get('text') or '').strip()
            if teks:
                kata.append((float(w['start']), teks))
    if not kata:                       # tanpa word timestamps: pakai segmen
        for seg in d.get('segments', []):
            teks = seg.get('text', '').strip()
            if not teks:
                continue
            kata_seg = teks.split()
            a, b = float(seg['start']), float(seg['end'])
            for i, t in enumerate(kata_seg):
                kata.append((a + (b - a) * i / max(1, len(kata_seg)), t))
    return kata

def dari_srt(path):
    isi = open(path, encoding='utf-8').read()
    blok = re.findall(r'(\d+:\d+:[\d,.]+)\s*-->\s*(\d+:\d+:[\d,.]+)\s*\n(.+?)(?:\n\n|\Z)', isi, re.S)
    def detik(s):
        h, m, d = s.replace(',', '.').split(':')
        return int(h) * 3600 + int(m) * 60 + float(d)
    kata = []
    for a, b, teks in blok:
        a, b = detik(a), detik(b)
        ks = ' '.join(teks.split()).split()
        for i, t in enumerate(ks):
            kata.append((a + (b - a) * i / max(1, len(ks)), t))
    return kata

def main():
    p = argparse.ArgumentParser()
    p.add_argument('transkrip'); p.add_argument('--kunci', default='')
    p.add_argument('--jeda', type=float, default=0.55, help='jeda yang dianggap batas frasa (detik)')
    p.add_argument('--geser', type=float, default=0.0, help='geser semua waktu (detik), bila perlu')
    a = p.parse_args()
    kata = dari_json(a.transkrip) if a.transkrip.lower().endswith('.json') else dari_srt(a.transkrip)
    if not kata:
        sys.exit('transkrip kosong / format tidak dikenali.')
    kunci = {k.strip().lower() for k in a.kunci.split(',') if k.strip()}
    baris, frasa, sebelum = [], [], None
    for t, w in kata:
        t = round(t + a.geser, 2)
        bersih = w.strip(' .,!?;:"’“”')
        is_kunci = bersih.lower() in kunci or bool(ANGKA.search(bersih))
        if sebelum is None or t - sebelum > a.jeda:
            frasa.append(t)
        sebelum = t
        baris.append("{t:%.2f,w:%s%s}" % (t, json.dumps(bersih, ensure_ascii=False), ',k:true' if is_kunci else ''))
    print('const WORDS=[' + ','.join(baris) + '];')
    print('// frasa (kandidat punch-in kamera): ' + ' | '.join(f'{t:.2f}' for t in frasa))
    print(f'// {len(baris)} kata | {len(frasa)} frasa | kata kunci: '
          f'{sum(1 for b in baris if "k:true" in b)}')

if __name__ == '__main__':
    main()
`````

