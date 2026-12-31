const $ = (selector) => document.querySelector(selector);
const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'medium' });

let daftarPerkara = [];
let aturan;
const semuaBaris = new Map();

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

async function api(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Coba lagi.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(data.error || 'Permintaan gagal. Coba lagi.'), { terbaru: data.perkara });
  }
  return data;
}

function bikinTahap(perkara) {
  const urutan = aturan.tahapan.indexOf(perkara.tahap);
  const steps = el('div', { className: 'steps', ariaHidden: 'true' });
  const dilewati = new Set(perkara.riwayat.map((h) => h.ke));
  aturan.tahapan.forEach((s) => steps.append(el('i', { className: dilewati.has(s) ? 'done' : '' })));
  return el('td', { className: 'tahap' },
    el('strong', { textContent: perkara.tahap }),
    el('span', { className: 'muted', textContent: `Tahap ${urutan + 1} dari ${aturan.tahapan.length}` }),
    steps);
}

function bikinBaris(perkara) {
  const bolehKe = aturan.alur[perkara.tahap];
  const actions = el('div', { className: 'actions' });
  const change = el('td');

  if (bolehKe.length) {
    const select = el('select', { ariaLabel: `Tahapan baru untuk ${perkara.kode}` },
      el('option', { value: '', textContent: 'Pilih tahapan baru' }),
      ...aturan.tahapan.map((s) => el('option', { value: s, textContent: s, disabled: !bolehKe.includes(s) })));
    const catatan = el('input', {
      type: 'text', maxLength: aturan.catatanMax, placeholder: 'Catatan (wajib)', ariaLabel: `Catatan untuk ${perkara.kode}`,
    });
    const error = el('p', { className: 'error', id: `error-${perkara.id}` });
    error.setAttribute('role', 'alert');
    const simpan = el('button', { type: 'submit', className: 'simpan', textContent: 'Simpan', ariaLabel: `Simpan ${perkara.kode}` });
    const form = el('form', { className: 'change', id: `form-${perkara.id}`, noValidate: true }, select, catatan, error);
    simpan.setAttribute('form', form.id);
    [select, catatan].forEach((field) => field.setAttribute('aria-describedby', error.id));

    const tampilkanError = (message, field) => {
      error.textContent = message;
      [select, catatan].forEach((f) => f.setAttribute('aria-invalid', String(f === field)));
      field?.focus();
    };
    form.addEventListener('input', () => tampilkanError(''));
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (simpan.disabled) return;
      if (!select.value) return tampilkanError('Pilih tahapan baru.', select);
      if (catatan.value.trim().length < aturan.catatanMin) {
        return tampilkanError(`Catatan wajib diisi, minimal ${aturan.catatanMin} karakter.`, catatan);
      }
      simpan.disabled = true;
      simpan.textContent = 'Menyimpan…';
      try {
        const hasil = await api(`/api/perkara/${encodeURIComponent(perkara.id)}/tahap`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dari: perkara.tahap, ke: select.value, catatan: catatan.value }),
        });
        gantiBaris(hasil);
        tampilkanRiwayat(hasil.id);
        toast(`${hasil.kode} dipindahkan ke ${hasil.tahap}.`);
      } catch (err) {
        if (err.terbaru) {
          gantiBaris(err.terbaru);
          tampilkanRiwayat(err.terbaru.id);
          toast(err.message);
        } else {
          simpan.disabled = false;
          simpan.textContent = 'Simpan';
          tampilkanError(err.message);
        }
      }
    });
    change.append(form);
    actions.append(simpan);
  } else {
    change.append(el('span', { className: 'muted', textContent: 'Perkara telah selesai.' }));
  }

  const riwayat = el('button', { type: 'button', textContent: 'Riwayat', ariaLabel: `Riwayat ${perkara.kode}` });
  riwayat.addEventListener('click', () => {
    tampilkanRiwayat(perkara.id);
    $('#riwayat').focus({ preventScroll: true });
    $('#riwayat').scrollIntoView({ block: 'nearest' });
  });
  actions.append(riwayat);

  return el('tr', {},
    el('td', { className: 'info-perkara' },
      el('div', { className: 'kode', textContent: perkara.kode }),
      el('div', { textContent: perkara.judul }),
      el('div', { className: 'muted', textContent: perkara.pihak })),
    bikinTahap(perkara),
    el('td', { textContent: perkara.pic }),
    change,
    el('td', {}, actions));
}

function gantiBaris(hasil) {
  daftarPerkara = daftarPerkara.map((c) => (c.id === hasil.id ? hasil : c));
  const baris = bikinBaris(hasil);
  semuaBaris.get(hasil.id).replaceWith(baris);
  semuaBaris.set(hasil.id, baris);
  saring();
}

function tampilkanRiwayat(id) {
  semuaBaris.forEach((baris, idBaris) => baris.classList.toggle('selected', idBaris === id));
  const perkara = daftarPerkara.find((c) => c.id === id);
  $('#riwayat-perkara').textContent = `${perkara.kode}, ${perkara.judul}`;
  $('#riwayat-list').replaceChildren(...[...perkara.riwayat].reverse().map((h) => el('li', {},
    el('strong', { textContent: h.dari ? `${h.dari} -> ${h.ke}` : `Perkara dibuat -> ${h.ke}` }),
    el('p', { textContent: h.catatan }),
    el('small', {}, el('time', { dateTime: h.waktu, textContent: dateFormat.format(new Date(h.waktu)) }), ` · PIC ${h.pic}`))));
}

function saring() {
  const kata = $('#search').value.trim().toLowerCase();
  const tahap = $('#tahap-filter').value;
  let jumlah = 0;
  for (const c of daftarPerkara) {
    const text = `${c.kode} ${c.judul} ${c.pihak} ${c.pic}`.toLowerCase();
    const cocok = text.includes(kata) && (!tahap || c.tahap === tahap);
    semuaBaris.get(c.id).hidden = !cocok;
    if (cocok) jumlah += 1;
  }
  $('#empty').hidden = jumlah > 0;
  $('#empty').textContent = 'Tidak ada perkara yang cocok.';
}

let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 5000);
}

async function init() {
  try {
    [aturan, daftarPerkara] = await Promise.all([api('/api/aturan'), api('/api/perkara')]);
  } catch (err) {
    $('#empty').textContent = `${err.message} Muat ulang halaman untuk mencoba kembali.`;
    return;
  }
  aturan.tahapan.forEach((s) => $('#tahap-filter').append(el('option', { value: s, textContent: s })));
  daftarPerkara.forEach((c) => semuaBaris.set(c.id, bikinBaris(c)));
  $('#semuaBaris').append(...semuaBaris.values());
  $('#search').addEventListener('input', saring);
  $('#tahap-filter').addEventListener('change', saring);
  saring();
  if (daftarPerkara.length) tampilkanRiwayat(daftarPerkara[0].id);
}

init();
