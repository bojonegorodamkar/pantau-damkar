// Konfigurasi publik Pantau Damkar. Kunci "publishable" memang dirancang untuk ada di halaman web;
// keamanannya dijaga aturan RLS di database (publik hanya boleh MEMBACA data dashboard).
// JANGAN pernah menaruh kunci "secret" / "service_role" di sini.
window.PANTAU_CFG = {
  url: "https://exnysfxcmnwxqllywlpa.supabase.co",
  key: "sb_publishable_rDpwYBMTO_ML0DUIkcC7vQ_-uM80A0k"
};

// ===== Isi footer. Kosongkan ("") atau hapus baris yang belum ada; bagian kosong tidak ditampilkan. =====
window.PANTAU_CFG.footer = {
  alamat: "",          // contoh: "Jl. ... No. ..., Bojonegoro"
  jam: "",             // contoh: "Layanan darurat 24 jam"
  darurat: [           // nomor yang tampil sebagai tombol telepon
    { label: "Panggilan darurat", nomor: "112" },
    { label: "Pemadam kebakaran", nomor: "113" }
  ],
  medsos: [            // contoh: { nama: "Instagram", url: "https://instagram.com/..." }
  ],
  tautan: [            // contoh: { nama: "Situs Pemkab Bojonegoro", url: "https://bojonegorokab.go.id" }
  ],
  diperbarui: ""       // kosong = tanggal halaman terakhir diterbitkan
};
