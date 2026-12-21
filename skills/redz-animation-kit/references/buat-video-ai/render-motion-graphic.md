# Merender Motion Graphic ke MP4

Metode: satu file HTML berisi adegan dan animasi, dirender frame demi frame dengan Chromium, lalu digabung dengan ffmpeg. Hasilnya deterministik dan tidak bergantung kecepatan komputer.

## 1. Periksa lingkungan
```bash
ffmpeg -version | head -1
python3 -c "from playwright.sync_api import sync_playwright as p; x=p().start(); b=x.chromium.launch(); b.close(); x.stop(); print('chromium ok')"
python3 -c "import numpy, scipy; print('numpy/scipy ok')"   # hanya untuk SFX
fc-list | grep -i -E "inter|noto" | head -3                    # cek font
```
Jika ada yang gagal, jangan memaksa. Jelaskan batasannya dan berikan paket produksi. Jika jaringan dimatikan, jangan memuat font atau skrip dari internet; pakai font yang terpasang.

## 2. Bangun HTML
Mulai dari `assets/template-motion.html`. Aturannya:
- Kanvas tetap 540 x 960 piksel. Satuan ukuran pakai `cqw` (1cqw = 1% lebar kanvas) agar mudah diskalakan.
- Tiap adegan adalah `<section class="sc">` yang ditampilkan hanya saat aktif (`display:flex`).
- Animasi masuk memakai CSS keyframes dengan `animation-delay` relatif terhadap awal adegan.
- Halaman wajib menyediakan `window.R(T)` yang mengatur seluruh keadaan visual pada waktu T (detik). Template sudah berisi fungsi yang memajukan semua animasi CSS ke waktu yang tepat.
- Subtitle: tentukan waktu tiap kata dari panjang kata dan jendela bicara adegan, lalu tampilkan kata bertahap (sudah ada di template).

## 3. Render
```bash
python3 scripts/render_html_to_mp4.py page.html output.mp4 --duration 24 --fps 30 --scale 2 [--audio audio.wav]
```
Kanvas 540 x 960 dengan skala 2 menghasilkan 1080 x 1920. Render sekitar 10 sampai 15 frame per detik, jadi video 30 detik butuh sekitar 1 sampai 2 menit. Jalankan dalam satu perintah dan jangan taruh di latar belakang, karena proses bisa berhenti saat perintah selesai.

## 4. Audio (opsional)
`scripts/sfx.py` membuat SFX dan musik tipis secara sintetis:
```python
import sys; sys.path.insert(0, "scripts")
from sfx import Mix
m = Mix(24.0)
m.add("whoosh", 0.05).add("pop", 3.4).add("ding", 5.0)
m.music(3.0, 22.0, bpm=110)
m.save("audio.wav")
```
Bunyi yang tersedia: whoosh, rev, key, clack, glitch, pop, blip, ding, chime, kick, hat. Selaraskan waktunya dengan kemunculan elemen di HTML. Hasilnya sederhana, jadi sebut dengan jujur bahwa ini bukan audio produksi profesional.

## 5. Periksa hasil
- Ambil beberapa frame (`ffmpeg -ss 5 -i out.mp4 -frames:v 1 frame.png`) dan lihat apakah teks terpotong, tumpang tindih, atau keluar area aman.
- Pastikan durasi dan resolusi benar dengan `ffprobe`.
- Serahkan file lewat alat pengiriman file yang tersedia, dan sebutkan bahwa VO belum termasuk.
