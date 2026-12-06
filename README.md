# Selamat Ulang Tahun, Adinda 🎂

Web app ucapan ulang tahun statis (HTML/CSS/JS) untuk **Adinda Nadira Larasati** — kombinasi konsep:
- **Achievement Board** (validasi pencapaian/milestone)
- **Sapio Puzzle** (3 pertanyaan reflektif untuk membuka pesan)

Gaya bahasa: hangat, jujur, sedikit humor gelap ala stand-up (Wira Nagara vibe), dengan pesan bijak/puitis yang memotivasi. Tanpa foto.

## Isi folder
- `index.html` — halaman utama
- `style.css` — styling
- `script.js` — interaksi puzzle, progress, starfield, confetti
- `README.md` — dokumen ini

## Jalankan lokal
Cukup buka `index.html` di browser.

Atau pakai server lokal sederhana:
```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Deploy ke GitHub Pages
1. Buat repo baru di GitHub (mis. `adinda-birthday`).
2. Upload/commit semua file di folder ini ke root repo (branch `main`).
3. Buka **Settings → Pages**.
4. Source: **Deploy from a branch**.
5. Branch: `main` / folder: `/ (root)` → Save.
6. Tunggu deploy, lalu buka URL GitHub Pages yang muncul.

## Personalisasi cepat
Edit di `index.html`:
- Nama/pesan ucapan di bagian hero dan surat.
- Teks puzzle/opsi jawaban.
- Badge achievement.

Edit warna/font di `style.css` (bagian `:root`).

## Catatan
Halaman ini menyertakan catatan dukungan di footer (Halo Kemenkes 1500-567) untuk situasi ketika seseorang merasa sangat berat.
