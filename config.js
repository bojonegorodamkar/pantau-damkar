// Konfigurasi publik Pantau Damkar. Kunci "publishable" memang dirancang untuk ada di halaman web;
// keamanannya dijaga aturan RLS di database (publik hanya boleh MEMBACA data dashboard).
// JANGAN pernah menaruh kunci "secret" / "service_role" di sini.
window.PANTAU_CFG = {
  url: "https://exnysfxcmnwxqllywlpa.supabase.co",
  key: "sb_publishable_rDpwYBMTO_ML0DUIkcC7vQ_-uM80A0k",
  // URL Web App Apps Script untuk form "Minta data". Kosong = form menampilkan "belum aktif".
  exportUrl: "",
  // Indeks Kepuasan Masyarakat dari eSukma (Laporan SKM). Kosongkan nilai = kartu tidak tampil.
  ikm: { nilai: null, ket: "" }
};

// ===== Isi footer. Bagian yang kosong tidak ditampilkan. =====
window.PANTAU_CFG.footer = {
  alamat: "",
  jam: "Layanan gratis 24 jam. Hubungi pos terdekat.",
  darurat: [           // hanya lewat WhatsApp; nomor ditulis seperti biasa (08...)
    { label: "Pos Kota",        nomor: "0823 3066 8443" },
    { label: "Pos Baureno",     nomor: "0811 3471 446" },
    { label: "Pos Temayang",    nomor: "0811 3471 447" },
    { label: "Pos Padangan",    nomor: "0811 3471 448" },
    { label: "Pos Kedungadem",  nomor: "0811 3487 037" },
    { label: "Pos Sekar",       nomor: "0811 3487 038" },
    { label: "Pos Ngambon",     nomor: "0811 3487 039" },
    { label: "Pos Ngraho",      nomor: "0821 3121 9971" },
    { label: "Pos Ngasem",      nomor: "0823 4943 0055" },
    { label: "Pos Sumberrejo",  nomor: "0823 4943 0066" }
  ],
  medsos: [
    { nama: "Instagram @damkarbojonegoro", url: "https://instagram.com/damkarbojonegoro" },
    { nama: "Facebook damkar.bojonegoro", url: "https://facebook.com/damkar.bojonegoro" },
    { nama: "lynk.id/damkarbojonegoro",  url: "https://lynk.id/damkarbojonegoro" }
  ],
  tautan: [],
  diperbarui: ""
};
