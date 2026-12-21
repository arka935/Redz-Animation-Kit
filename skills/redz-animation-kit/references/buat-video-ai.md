---
name: buat-video-ai
description: Merencanakan dan memproduksi video apa pun dengan bantuan AI, untuk Reels, TikTok, Shorts, YouTube, iklan, edukasi, tutorial, promo produk, atau cerita. Menghasilkan paket produksi lengkap (brief, skrip, storyboard, prompt gambar dan gerak, panduan suara dan musik, subtitle, export per platform, checklist QC), dan jika lingkungan mendukung, merender video motion graphic menjadi file MP4. Gunakan setiap kali pengguna ingin membuat, merencanakan, menulis skrip, atau menyusun video, konten video pendek, storyboard, video animasi, motion graphic, atau prompt untuk AI video generator, walaupun tidak menyebut kata skill. Also use for any video planning, scripting, storyboarding, or motion-graphic rendering task.
---

# Buat Video dengan AI

Skill ini membantu siapa pun membuat video, dari ide mentah sampai siap upload. Ada dua jenis hasil:

1. **Paket produksi** (selalu bisa): semua teks, prompt, dan pengaturan yang tinggal disalin ke tool pilihan pengguna.
2. **File MP4 motion graphic** (jika lingkungan mendukung): video berbasis teks, bentuk, kartu, dan animasi yang dirender dari kode. Lihat bagian "Merender video".

Agent AI ini bisa membuat paket produksi lengkap, merender motion graphic langsung ke MP4, dan mensintesis voiceover + SFX sendiri lewat `ai-audio-studio` (`scripts/gen_voice.py` + `scripts/sfx.py` + `scripts/mix_audio.py`) tanpa perlu keluar ke ElevenLabs. Untuk rekaman footage nyata / video generatif pihak ketiga, paket produksi tetap menyediakan prompt gambar dan gerak siap salin.

## 1. Tangkap brief

Periksa apa yang sudah dikatakan pengguna, lalu tanyakan hanya yang belum jelas, maksimal dua pertanyaan sekaligus:

- Topik dan tujuan video (menjual, mengedukasi, menghibur, mengajak)?
- Untuk siapa, di platform apa, dan berapa lama?

Nilai bawaan jika tidak disebut: 9:16, 20 sampai 30 detik, Bahasa Indonesia santai, satu pesan utama. Kalau pengguna sudah memberi ide yang jelas, langsung kerjakan tanpa interogasi. Tool yang dipakai bersifat opsional: kalau belum disebut, tulis paketnya tanpa nama tool.

Dua mode: **cepat** (bawaan, seluruh paket sekaligus) dan **bertahap** (satu langkah per balasan, kalau pengguna ingin belajar sambil jalan).

## 2. Pilih tipe dan struktur

Tentukan tipe video, lalu pakai struktur yang cocok. Daftar tipe, struktur, rumus hook, dan durasi per platform ada di `references/tipe-video.md`. Baca file itu saat memilih struktur, terutama kalau tipenya bukan video penjelasan biasa.

Prinsip umum: 3 detik pertama adalah hook, setiap adegan punya satu gagasan, dan video diakhiri satu ajakan yang jelas.

## 3. Tulis skrip

- Kalimat pendek (sekitar 10 kata atau kurang), bahasa seperti ngobrol, tanpa kalimat pengisi.
- Patokan kecepatan: sekitar 2,5 kata per detik.
- Tandai kata kunci yang akan di-highlight di subtitle dengan [kurung siku].
- Satu kalimat atau satu gagasan sama dengan satu adegan.

## 4. Susun storyboard

Buat tabel: No, Kalimat VO, Visual, Gerakan, Durasi, Teks layar. Tiap adegan 2,5 sampai 5 detik dan totalnya sesuai durasi. Visual tiap adegan sederhana: satu subjek, satu aksi.

## 5. Visual dan gerak

Ada dua jalur, pilih sesuai kebutuhan atau tawarkan keduanya:

- **Jalur generator:** tulis prompt gambar dan prompt gerak per adegan untuk tool pihak ketiga. Rumus dan perpustakaan gaya ada di `references/prompt-library.md`. Kunci konsistensi: satu **blok gaya** yang ditempel identik di semua prompt.
- **Jalur motion graphic:** rancang adegan dari teks, bentuk, dan kartu UI yang bisa dirender sendiri. Gaya siap pakai ada di `references/gaya-preset.md`.

## 6. Suara

- **Voice over:** naskah final dengan catatan intonasi dan tempo. Sarankan suara sendiri atau suara yang jelas berizin, dan jangan membantu menirukan suara orang lain atau tokoh publik tanpa izin.
- **Musik:** brief singkat (mood, tempo, instrumental), bebas royalti atau berlisensi jelas. Turunkan musik sekitar 10 dB saat VO bicara.
- **SFX:** daftar bunyi dan waktu penempatannya.

## 7. Edit dan export

1. Susun klip sesuai storyboard, potong rapat mengikuti VO, tanpa jeda yang tidak perlu.
2. Subtitle: letakkan di atas atau sesuai gaya, kata muncul bertahap, kata kunci di-highlight.
3. Jaga area aman pada kanvas 1080 x 1920: kosongkan sekitar 250 px di atas dan 400 px di bawah dari elemen penting.
4. Export bawaan: MP4, H.264, 30 fps, audio AAC. Resolusi 1080 x 1920 (9:16), 1080 x 1080 (1:1), atau 1920 x 1080 (16:9).
5. Putar di HP sebelum upload.

## Format keluaran paket produksi

Gunakan struktur ini dan taruh semua prompt dalam code block agar mudah disalin:

```
# Paket Produksi: [Judul]
## Ringkasan (tujuan, audiens, platform, durasi, tone)
## 1. Skrip
## 2. Storyboard
## 3. Prompt visual (blok gaya + satu prompt per adegan)
## 4. Prompt gerak (satu per adegan)
## 5. Suara (naskah VO, brief musik, daftar SFX)
## 6. Teks, subtitle, dan edit
## 7. Export dan checklist QC
## 8. Caption dan hashtag
```

Checklist QC yang selalu disertakan: durasi sesuai, hook 3 detik jelas, suara terdengar di atas musik, subtitle tanpa typo dan tidak terpotong, tidak ada gambar yang berubah bentuk, lisensi musik dan font aman, sudah dites di HP.

Akhiri dengan satu pertanyaan penutup yang berguna, misalnya apakah ingin skripnya dipersingkat, dibuat versi platform lain, atau disesuaikan dengan nama tool tertentu. Contoh paket lengkap ada di `references/contoh-promo-kopi.md`.

## Merender video (MP4 motion graphic)

Hanya tawarkan ini jika pengguna meminta file video atau pratinjau, dan **periksa dulu** apakah lingkungan mendukung: `ffmpeg`, Python dengan `playwright`, dan Chromium yang bisa dijalankan. Kalau salah satu tidak ada, jelaskan dengan jujur lalu berikan paket produksi saja.

Jika tersedia, baca `references/render-motion-graphic.md` untuk caranya. Skrip siap pakai ada di `scripts/` dan templat HTML di `assets/`. Hasil render tidak berisi voice over, jadi teks narasi ditampilkan sebagai subtitle dan pengguna bisa menambahkan VO sendiri.

## Etika dan kualitas

- Jangan membuat klaim berlebihan atau menyesatkan, terutama soal kesehatan dan keuangan.
- Jangan memakai atau menirukan orang nyata, brand, atau karya berhak cipta tanpa izin.
- Ingatkan pengguna memeriksa ketentuan lisensi dan penggunaan komersial pada tool AI yang mereka pakai.


## Integrasi Redz Animation Kit (Audio AI + Unified MP4 Gate)

- **Audio AI Mandiri (Tanpa ElevenLabs)**: Generate VO bahasa Indonesia/Inggris langsung lewat `python3 scripts/gen_voice.py --file vo.txt -o audio/vo.wav --srt audio/vo.srt` (atau tool TTS bawaan agent jika tersedia), tambah SFX lewat `python3 scripts/sfx.py`, lalu campur dengan auto-ducking via `python3 scripts/mix_audio.py`.
- **Render HTML Motion Graphic -> MP4 Terstandarisasi**:
  1. Render `template-motion.html` memakai `python3 scripts/render_html_to_mp4.py page.html out/raw_mg.mp4 --duration <durasi> --audio audio/mix.wav`.
  2. Wajib loloskan ke gerbang MP4 tunggal:
     `python3 scripts/to_mp4.py out/raw_mg.mp4 -o out/final.mp4 --preset 9:16 --fps 30`
     `python3 scripts/verify_mp4.py out/final.mp4 --size 1080x1920`
