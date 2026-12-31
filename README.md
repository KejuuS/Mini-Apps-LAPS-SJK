# Mini App Daftar Perkara

Aplikasi untuk memantau perkara, memindahkan tahapannya sampai selesai, dan melihat riwayat perubahannya.

## Fiturnya

- Tabel perkara: nomor, judul, para pihak, tahapan, dan PIC
- Ganti tahapan langsung dari tabel, catatannya wajib diisi
- Riwayat langsung muncul di halaman yang sama: status lama -> baru, catatan, waktu, dan PIC
- Tidak bisa loncat tahap, dicek di tampilan dan di server
- Bisa cari perkara dan filter per tahapan

## Techstacks

- **Backend:** Node.js + Express
- **Frontend:** HTML, CSS, dan JavaScript
- **Data:** file JSON

## Cara menjalankan

```bash
git clone https://github.com/KejuuS/Mini-Apps-LAPS-SJK.git
cd Mini-Apps-LAPS-SJK
npm install
npm start
```

Buka http://localhost:3000. Port-nya (3000; kalau sudah terpakai) bisa diganti lewat environment variable `PORT`.

P.S : Butuh Node.js 18.11 ke atas.

## Alur tahapan

```
  Registrasi --> Mediasi
  Mediasi --> belum sepakat --> Ajudikasi
  Mediasi --> sepakat damai --> Selesai
  Ajudikasi --> Keputusan
  Keputusan --> Selesai
```

- Tahapan cuma bisa maju sesuai alur, tidak bisa mundur
- Perkara yang sudah selesai tidak bisa diubah lagi
- Kalau perkaranya sudah terlebih dahulu diubah orang lain, perubahan yang kita buat ditolak dan data terbarunya langsung ditampilkan

Aturannya ada di file `src/aturan.js`.

## Struktur folder

```
data/seed.json     # contoh data awal (fiktif)
public/            # tampilan: HTML, CSS, JS
src/
src/server.js      # buat nyalain aplikasi
src/app.js         # endpoint API
src/aturan.js      # aturan pindah tahapan
src/store.js       # baca dan simpan data
test/              # tes aturan dan API
```

## API

- GET `/api/aturan` untuk mengambil daftar dan alur tahapan
- GET `/api/perkara` untuk mengambil semua perkara dan riwayatnya
- PATCH `/api/perkara/:id/tahap` untuk pindah tahapan, isinya `{ dari, ke, catatan }`
