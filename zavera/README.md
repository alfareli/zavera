# ZAVÉRA — Fashion Brand Website

## Cara Menjalankan

### Windows
Dobel klik file: **`jalankan.bat`**

### Mac / Linux
```bash
chmod +x jalankan.sh
./jalankan.sh
```

### Manual
```bash
cd backend
npm install
node server.js
```

---

## Akses

| Halaman | URL |
|---------|-----|
| Website | http://localhost:3000 |
| Admin   | http://localhost:3000/admin |

**Password admin:** `zavera123`
*(Bisa diganti di `backend/.env` → `ADMIN_PASSWORD=password_baru`)*

---

## Struktur Folder

```
zavera/
├── jalankan.bat        ← Dobel klik di Windows
├── jalankan.sh         ← Jalankan di Mac/Linux
├── frontend/           ← Semua file tampilan
│   ├── index.html
│   ├── admin.html
│   ├── css/
│   ├── js/
│   └── assets/img/     ← Letakkan foto hero.png, journal.png, dll di sini
└── backend/
    ├── server.js
    ├── .env            ← Konfigurasi password & port
    ├── database/
    │   └── zavera.db   ← Database SQLite (otomatis dibuat)
    └── public/uploads/ ← Foto produk (otomatis tersimpan)
```

---

## Gambar yang Perlu Disiapkan

Letakkan di folder `frontend/assets/img/`:
- `hero.png` — foto hero section
- `journal.png` — foto editorial
- `product-1.png`, `product-2.png`, `product-3.png` — foto produk fallback
