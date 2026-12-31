const fs = require('node:fs');
const path = require('node:path');

const SEED_FILE = path.join(__dirname, '..', 'data', 'seed.json');

function createStore(file) {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.copyFileSync(SEED_FILE, file);
  }
  let daftarPerkara = JSON.parse(fs.readFileSync(file, 'utf8'));

  return {
    list: () => daftarPerkara,
    find: (id) => daftarPerkara.find((c) => c.id === id),
    pindahTahap(id, ke, catatan) {
      const daftarBaru = daftarPerkara.map((c) => {
        if (c.id !== id) return c;
        const catatanBaru = { dari: c.tahap, ke, catatan, pic: c.pic, waktu: new Date().toISOString() };
        return { ...c, tahap: ke, riwayat: [...c.riwayat, catatanBaru] };
      });
      fs.writeFileSync(`${file}.tmp`, JSON.stringify(daftarBaru, null, 2));
      fs.renameSync(`${file}.tmp`, file);
      daftarPerkara = daftarBaru;
      return this.find(id);
    },
  };
}

module.exports = { createStore };
