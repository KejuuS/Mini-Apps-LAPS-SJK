const path = require('node:path');
const express = require('express');
const { TAHAPAN, ALUR, CATATAN_MIN, CATATAN_MAX, cekPindah } = require('./aturan');

function createApp(store) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/aturan', (req, res) => {
    res.json({ tahapan: TAHAPAN, alur: ALUR, catatanMin: CATATAN_MIN, catatanMax: CATATAN_MAX });
  });

  app.get('/api/perkara', (req, res) => res.json(store.list()));

  app.patch('/api/perkara/:id/tahap', (req, res) => {
    const perkara = store.find(req.params.id);
    if (!perkara) return res.status(404).json({ error: 'Perkara tidak ditemukan.' });

    const { dari, ke, catatan } = req.body || {};
    if (dari !== perkara.tahap) {
      return res.status(409).json({
        error: `Tahapan perkara ini sekarang ${perkara.tahap}. Periksa kembali sebelum menyimpan.`,
        perkara,
      });
    }

    const error = cekPindah(perkara.tahap, ke, catatan);
    if (error) return res.status(422).json({ error });

    res.json(store.pindahTahap(perkara.id, ke, catatan.trim()));
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Terjadi kesalahan pada server.' : 'Permintaan tidak valid.' });
  });

  return app;
}

module.exports = { createApp };
