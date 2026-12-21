# Perpustakaan Prompt

Tulis prompt gambar dan gerak dalam bahasa Inggris, karena umumnya memberi hasil lebih konsisten di banyak generator.

## Rumus prompt gambar
```text
[subjek], [aksi atau posisi], [BLOK GAYA], vertical 9:16, no text, no watermark
```
Ganti "vertical 9:16" sesuai rasio. Teks ditambahkan di editor, bukan di gambar.

## Blok gaya (pilih satu, tempel identik di semua adegan)
- **Ilustrasi flat minimal:** `minimal flat illustration, limited warm palette, soft light, clean shapes`
- **Garis tipis:** `thin line art illustration, off-white background, one accent color, generous negative space`
- **3D lembut:** `soft 3D clay render, pastel palette, gentle studio lighting, rounded forms`
- **Sinematik:** `cinematic photo style, shallow depth of field, soft natural light, muted color grade`
- **Kolase:** `paper cut-out collage, textured paper, bold colors, playful composition`
- **Tech gelap:** `dark minimal interface style, near-black background, lime green accent, soft glow`

## Prompt gerak (image-to-video)
Satu gerakan utama saja, halus dan lambat. Kosakata:
- Kamera: slow push-in, slow pull-out, gentle pan left or right, slight parallax, slow tilt up.
- Elemen: steam rising, light slowly shifting, leaves swaying, soft glow pulsing, particles drifting.
- Penutup yang sering menolong: `smooth and calm motion, no sudden changes, consistent shape`.

Hindari: banyak orang bergerak bersamaan, close-up tangan, teks yang ikut bergerak, perubahan sudut kamera yang drastis.

## Konsistensi antar adegan
- Tempel blok gaya yang sama persis.
- Pakai gambar adegan pertama sebagai referensi bila tool mendukung.
- Generate 2 sampai 3 variasi lalu pilih yang paling seragam.
- Jaga deskripsi tokoh atau objek utama sama di tiap prompt.

## Brief musik
```text
Instrumental [mood], [tempo] BPM, [instrumen utama], no vocals, loop-friendly, [durasi] seconds
```

## Brief voice over (untuk tool suara)
Sebutkan: bahasa Indonesia, gaya (santai, ramah, tegas), tempo (cepat tapi jelas), dan catatan tekanan kata. Render per kalimat lalu rapatkan jeda di editor.
