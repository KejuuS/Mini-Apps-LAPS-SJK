const TAHAPAN = ['Registrasi', 'Mediasi', 'Ajudikasi', 'Keputusan', 'Selesai'];

const ALUR = {
  Registrasi: ['Mediasi'],
  Mediasi: ['Ajudikasi', 'Selesai'],
  Ajudikasi: ['Keputusan'],
  Keputusan: ['Selesai'],
  Selesai: [],
};

const CATATAN_MIN = 5;
const CATATAN_MAX = 300;

function cekPindah(dari, ke, catatan) {
  if (!TAHAPAN.includes(ke)) return 'Tahapan tujuan tidak dikenal.';
  if (ALUR[dari].length === 0) return `Perkara sudah ${dari} dan tidak dapat diubah lagi.`;
  if (ke === dari) return `Perkara sudah berada di tahap ${dari}.`;
  if (!ALUR[dari].includes(ke)) {
    return `Tidak dapat pindah dari ${dari} ke ${ke}. Tahap berikutnya: ${ALUR[dari].join(' atau ')}.`;
  }
  const text = typeof catatan === 'string' ? catatan.trim() : '';
  if (text.length < CATATAN_MIN) return `Catatan wajib diisi, minimal ${CATATAN_MIN} karakter.`;
  if (text.length > CATATAN_MAX) return `Catatan maksimal ${CATATAN_MAX} karakter.`;
  return null;
}

module.exports = { TAHAPAN, ALUR, CATATAN_MIN, CATATAN_MAX, cekPindah };
