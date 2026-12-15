/**
 * Kulineriku — Seed Data Module
 * Pre-seeded Indonesian culinary & UMKM data.
 * Loaded by both index.html (app.js) and admin.html (admin.js).
 * Persisted to localStorage on first load; resettable from admin.
 *
 * NOTE: All data here is DEMONSTRATION content. Names, prices, and reviews
 * are fictional samples crafted to look realistic for the Indonesian market.
 */
(function (global) {
  'use strict';

  const KulinerikuData = {
    // ------------------------------------------------------------------
    // UMKM / Seller profiles (shared trust attributes)
    // ------------------------------------------------------------------
    sellers: [
      {
        id: 'slr-001',
        name: 'Dapur Bu Ratna',
        type: 'B2C',
        location: 'Bandung, Jawa Barat',
        hours: '08.00 – 21.00 WIB',
        phone: '+62 812-1400-2210',
        halal: true,
        pirt: true,
        nib: 'NIB-3209812045',
        transactions: 1240,
        rating: 4.9,
        avatar: 'RB',
        bio: 'Masakan rumahan khas Sunda, sudah melayani pelanggan sejak 2018.',
      },
      {
        id: 'slr-002',
        name: 'Kue Mang Oleh',
        type: 'B2C',
        location: 'Surabaya, Jawa Timur',
        hours: '07.00 – 20.00 WIB',
        phone: '+62 813-3300-7782',
        halal: true,
        pirt: true,
        nib: 'NIB-3512004431',
        transactions: 870,
        rating: 4.8,
        avatar: 'MO',
        bio: 'Roti, kue basah, dan kue kering untuk acara keluarga & lebaran.',
      },
      {
        id: 'slr-003',
        name: 'Frozenin Aja',
        type: 'B2C',
        location: 'Tangerang, Banten',
        hours: '24 jam (pre-order)',
        phone: '+62 811-9090-1145',
        halal: true,
        pirt: true,
        nib: 'NIB-3601120099',
        transactions: 1530,
        rating: 4.7,
        avatar: 'FA',
        bio: 'Frozen food ready-to-cook: dimsum, nugget, spring roll, lasagna.',
      },
      {
        id: 'slr-004',
        name: 'Grosir Bahan Pak Toha',
        type: 'B2B',
        location: 'Jakarta Pusat, DKI Jakarta',
        hours: '06.00 – 17.00 WIB',
        phone: '+62 815-1100-5523',
        halal: true,
        pirt: false,
        nib: 'NIB-0100045512',
        transactions: 642,
        rating: 4.8,
        avatar: 'PT',
        bio: 'Distributor bahan baku tepung, gula, minyak, dan bumbu grosir.',
      },
      {
        id: 'slr-005',
        name: 'Pack N Print Surabaya',
        type: 'B2B',
        location: 'Sidoarjo, Jawa Timur',
        hours: '08.00 – 17.00 WIB',
        phone: '+62 822-4400-9912',
        halal: false,
        pirt: false,
        nib: 'NIB-3578001290',
        transactions: 410,
        rating: 4.6,
        avatar: 'PP',
        bio: 'Cetak kemasan food-grade, label stiker, dan box custom untuk UMKM.',
      },
      {
        id: 'slr-006',
        name: 'Toko Peralatan Dapur Makmur',
        type: 'B2B',
        location: 'Semarang, Jawa Tengah',
        hours: '08.00 – 16.00 WIB',
        phone: '+62 819-5500-4413',
        halal: false,
        pirt: false,
        nib: 'NIB-3300110987',
        transactions: 286,
        rating: 4.5,
        avatar: 'DM',
        bio: 'Peralatan dapur komersial: kompor industrial, mixer, oven, freezer.',
      },
      {
        id: 'slr-007',
        name: 'Logistik Cepat Nusantara',
        type: 'B2B',
        location: 'Depok, Jawa Barat',
        hours: '24 jam',
        phone: '+62 878-2200-7781',
        halal: false,
        pirt: false,
        nib: 'NIB-3275129043',
        transactions: 980,
        rating: 4.7,
        avatar: 'LC',
        bio: 'Jasa pengiriman same-day untuk area Jabodetabek dan ekspedisi nasional.',
      },
      {
        id: 'slr-008',
        name: 'Studio Foto Kuliner Lensa',
        type: 'B2B',
        location: 'Yogyakarta, DI Yogyakarta',
        hours: '09.00 – 18.00 WIB',
        phone: '+62 856-4300-1190',
        halal: false,
        pirt: false,
        nib: 'NIB-3400221188',
        transactions: 168,
        rating: 4.9,
        avatar: 'SL',
        bio: 'Fotografi & desain branding kuliner: menu, packaging, sosmed kit.',
      },
    ],

    // ------------------------------------------------------------------
    // B2C Products
    // ------------------------------------------------------------------
    b2cProducts: [
      // Makanan Siap Santap
      { id: 'p-101', sellerId: 'slr-001', category: 'Makanan Siap Santap', name: 'Nasi Liwet Komplit Bandung', price: 35000, unit: 'porsi', img: '🍛', desc: 'Nasi liwet sunda dengan ayam, ikan asin, dan lalapan.' },
      { id: 'p-102', sellerId: 'slr-001', category: 'Makanan Siap Santap', name: 'Ayam Bakar Taliwang', price: 45000, unit: 'porsi', img: '🍗', desc: 'Ayam bakar bumbu pedas khas Lombok, disajikan dengan plecing.' },
      { id: 'p-103', sellerId: 'slr-001', category: 'Makanan Siap Santap', name: 'Sayur Asem & Lalapan', price: 25000, unit: 'porsi', img: '🥬', desc: 'Sayur asem segar khas sunda dengan sambal terasi dan lalapan.' },
      { id: 'p-104', sellerId: 'slr-001', category: 'Makanan Siap Santap', name: 'Paket Prasmanan 10 Pax', price: 385000, unit: 'paket', img: '🍱', desc: 'Prasmanan 5 menu untuk acara keluarga, sudah termasuk nasi.' },

      // Kue & Camilan
      { id: 'p-201', sellerId: 'slr-002', category: 'Kue & Camilan', name: 'Lapis legit klasik', price: 120000, unit: 'loaf', img: '🍰', desc: 'Lapis legit klasik, tekstur padat dan creamy, 1 loaf 500gr.' },
      { id: 'p-202', sellerId: 'slr-002', category: 'Kue & Camilan', name: 'Kastengel premium keju edam', price: 95000, unit: 'toples', img: '🍪', desc: 'Kastengel renyah dengan keju edam, toples 250gr.' },
      { id: 'p-203', sellerId: 'slr-002', category: 'Kue & Camilan', name: 'Bolu Kukus Mekar Pandan', price: 30000, unit: '6 pcs', img: '🧁', desc: 'Bolu kukus mekar pandan, lembut dan wangi.' },
      { id: 'p-204', sellerId: 'slr-002', category: 'Kue & Camilan', name: 'Nastar Nanas Premium', price: 110000, unit: 'toples', img: '🍍', desc: 'Nastar isi nanas asli, toples 300gr cocok untuk hampers.' },

      // Makanan Beku
      { id: 'p-301', sellerId: 'slr-003', category: 'Makanan Beku', name: 'Dimsum Ayam Udang (20 pcs)', price: 55000, unit: 'pack', img: '🥟', desc: 'Dimsum ayam udang siap kukus, 20 pcs per pack.' },
      { id: 'p-302', sellerId: 'slr-003', category: 'Makanan Beku', name: 'Nugget Ayam Sayur (500gr)', price: 38000, unit: 'pack', img: '🍟', desc: 'Nugget ayam dengan wortel & brokoli, tanpa pengawet.' },
      { id: 'p-303', sellerId: 'slr-003', category: 'Makanan Beku', name: 'Spring Roll Sayur (15 pcs)', price: 42000, unit: 'pack', img: '🌯', desc: 'Lumpia basah goreng isi sayur, 15 pcs siap goreng.' },
      { id: 'p-304', sellerId: 'slr-003', category: 'Makanan Beku', name: 'Lasagna Bolognese (2 porsi)', price: 65000, unit: 'pack', img: '🍝', desc: 'Lasagna daging cincang bolognese, tinggal panggang 25 menit.' },
    ],

    // ------------------------------------------------------------------
    // B2B Supplies
    // ------------------------------------------------------------------
    b2bProducts: [
      // Bahan Baku
      { id: 's-101', sellerId: 'slr-004', category: 'Bahan Baku', name: 'Tepung Terigu Cakra Kembar (25kg)', price: 290000, unit: 'karung', img: '🌾', desc: 'Tepung protein tinggi untuk roti & mi, grosir 25kg.' },
      { id: 's-102', sellerId: 'slr-004', category: 'Bahan Baku', name: 'Gula Pasir Kemasan (25kg)', price: 245000, unit: 'karung', img: '🍬', desc: 'Gula pasir putih premium, grosir 25kg.' },
      { id: 's-103', sellerId: 'slr-004', category: 'Bahan Baku', name: 'Minyak Goreng Bimoli (5L)', price: 89000, unit: 'botol', img: '🛢️', desc: 'Minyak goreng kemasan Bimoli 5L, min. 6 botol.' },
      { id: 's-104', sellerId: 'slr-004', category: 'Bahan Baku', name: 'Rempah Bumbu Instan Grosir', price: 35000, unit: 'set', img: '🌶️', desc: 'Set bumbu instan 12 varian untuk UMKM kuliner.' },

      // Kemasan & Label
      { id: 's-201', sellerId: 'slr-005', category: 'Kemasan & Label', name: 'Box Makanan Food-Grade (200 pcs)', price: 125000, unit: 'pak', img: '📦', desc: 'Box kraft food-grade 3 ukuran, 200 pcs per pak.' },
      { id: 's-202', sellerId: 'slr-005', category: 'Kemasan & Label', name: 'Stiker Label Produk (1000 pcs)', price: 75000, unit: 'roll', img: '🏷️', desc: 'Cetak stiker label custom 1000 pcs, design gratis.' },
      { id: 's-203', sellerId: 'slr-005', category: 'Kemasan & Label', name: 'Cup Plastik 8oz + Tutup (500 set)', price: 165000, unit: 'pak', img: '🥤', desc: 'Cup minuman 8oz PP food-grade + seal, 500 set.' },

      // Peralatan & Bumbu
      { id: 's-301', sellerId: 'slr-006', category: 'Peralatan & Bumbu', name: 'Kompor Gas Industrial 2 tungku', price: 1450000, unit: 'unit', img: '🔥', desc: 'Kompor gas industri 2 tungku heavy duty, garansi 1 tahun.' },
      { id: 's-302', sellerId: 'slr-006', category: 'Peralatan & Bumbu', name: 'Mixer Spiral 20L', price: 3200000, unit: 'unit', img: '🌀', desc: 'Mixer adonan spiral 20L untuk roti & kue skala UMKM.' },
      { id: 's-303', sellerId: 'slr-006', category: 'Peralatan & Bumbu', name: 'Freezer Chest 200L', price: 2100000, unit: 'unit', img: '🧊', desc: 'Freezer chest 200L low watt, cocok untuk frozen food UMKM.' },

      // Produk Setengah Jadi
      { id: 's-401', sellerId: 'slr-004', category: 'Produk Setengah Jadi', name: 'Adonan Croissant (50 pcs)', price: 180000, unit: 'pack', img: '🥐', desc: 'Adonan croissant siap proofing, 50 pcs frozen.' },
      { id: 's-402', sellerId: 'slr-004', category: 'Produk Setengah Jadi', name: 'Bumbu Rendang Paste (1kg)', price: 85000, unit: 'pack', img: '🍲', desc: 'Pasta bumbu rendang siap masak, hasil 10 porsi per kg.' },

      // Jasa
      { id: 's-501', sellerId: 'slr-007', category: 'Jasa', name: 'Pengiriman Same-Day Jabodetabek', price: 25000, unit: 'per-trip', img: '🛵', desc: 'Kurir same-day untuk area Jabodetabek, kapasitas 20kg.' },
      { id: 's-502', sellerId: 'slr-007', category: 'Jasa', name: 'Ekspedisi Nasional Frozen', price: 65000, unit: 'per-paket', img: '🚚', desc: 'Ekspedisi frozen food ke seluruh Indonesia dengan cold box.' },
      { id: 's-503', sellerId: 'slr-008', category: 'Jasa', name: 'Fotografi Menu Produk (10 item)', price: 450000, unit: 'paket', img: '📷', desc: 'Sesi foto 10 produk + edit profesional untuk menu & katalog.' },
      { id: 's-504', sellerId: 'slr-008', category: 'Jasa', name: 'Desain Branding UMKM', price: 750000, unit: 'paket', img: '🎨', desc: 'Logo, palette warna, dan template sosial media untuk UMKM kuliner.' },
    ],

    // ------------------------------------------------------------------
    // Collaborations & Collective Buying
    // ------------------------------------------------------------------
    collaborations: [
      {
        id: 'col-001',
        title: 'Kopi x Kue — Paket Sarapan Pagi',
        partners: ['Kopi Senja Roastery', 'Kue Mang Oleh'],
        category: 'Kolaborasi',
        desc: 'Paket sarapan: kopi americano + lapis legit slice, cocok untuk coffee shop & kantor.',
        price: 55000,
        status: 'Aktif',
        img: '☕',
      },
      {
        id: 'col-002',
        title: 'Sambal x Nasi — Combo Makan Siang',
        partners: ['Sambal Ibu Inem', 'Dapur Bu Ratna'],
        category: 'Kolaborasi',
        desc: 'Nasi ayam bakar + sambal matah premium, bundle hemat untuk pelanggan setia.',
        price: 48000,
        status: 'Aktif',
        img: '🌶️',
      },
      {
        id: 'col-003',
        title: 'Hampers Lebaran Bersama',
        partners: ['Kue Mang Oleh', 'Frozenin Aja', 'Pack N Print Surabaya'],
        category: 'Kolaborasi',
        desc: 'Hampers premium: nastar + frozen dimsum + box custom, siap untuk korporasi.',
        price: 285000,
        status: 'Pre-order',
        img: '🎁',
      },
    ],

    groupBuys: [
      {
        id: 'gb-001',
        title: 'Minyak Goreng Grosir — Bimoli 5L x 24',
        target: 10,
        joined: 8,
        unit: 'UMKM',
        pricePerUnit: 82000,
        desc: 'Beli kolektif minyak goreng 5L, harga turun dari Rp89.000 jadi Rp82.000 saat kuota tercapai.',
        status: 'Aktif',
        img: '🛢️',
      },
      {
        id: 'gb-002',
        title: 'Kemasan Box Food-Grade (2000 pcs)',
        target: 12,
        joined: 5,
        unit: 'UMKM',
        pricePerUnit: 98000,
        desc: 'Pesanan kolektif kemasan box, harga grosir turun 20% dari harga satuan.',
        status: 'Aktif',
        img: '📦',
      },
      {
        id: 'gb-003',
        title: 'Tepung Terigu Cakra (25kg) x 20 karung',
        target: 20,
        joined: 14,
        unit: 'UMKM',
        pricePerUnit: 268000,
        desc: 'Kolektif tepung terigu protein tinggi untuk komunitas bakery UMKM.',
        status: 'Aktif',
        img: '🌾',
      },
    ],

    // ------------------------------------------------------------------
    // Catering Inquiries (sample seed)
    // ------------------------------------------------------------------
    cateringInquiries: [
      {
        id: 'inq-001',
        name: 'Pak Andi Wijaya',
        contact: '+62 812-7788-1234',
        eventType: 'Rapat',
        guests: 25,
        budget: 1500000,
        fulfillment: 'single',
        date: '2026-12-20',
        notes: 'Rapat tahunan kantor, preferensi menu Indonesia, non-pedas.',
        status: 'Baru',
        createdAt: '2026-12-12T09:30:00',
      },
      {
        id: 'inq-002',
        name: 'Ibu Siti Aminah',
        contact: '+62 813-2200-5566',
        eventType: 'Pengajian',
        guests: 60,
        budget: 3000000,
        fulfillment: 'multi',
        date: '2026-12-25',
        notes: 'Pengajian majelis taklim, nasi kotak + snack, multi UMKM.',
        status: 'Diproses',
        createdAt: '2026-12-10T14:15:00',
      },
    ],

    // ------------------------------------------------------------------
    // Microblog articles
    // ------------------------------------------------------------------
    articles: [
      {
        id: 'art-001',
        title: '5 Strategi UMKM Kuliner Bertahan di Musim Sepi',
        excerpt: 'Pelajari bagaimana UMKM kuliner mengatur cash flow dan produk di periode rendah.',
        body: 'Musim sepit bukan akhir. Kelola inventory lebih ketat, diversifikasi produk, manfaatkan Beli Kolektif untuk menekan HPP, dan jalin kolaborasi dengan UMKM lain untuk memperluas jangkauan tanpa biaya pemasaran tambahan.',
        author: 'Tim Kulineriku',
        date: '2026-12-08',
        tag: 'Tips Usaha',
      },
      {
        id: 'art-002',
        title: 'Kisah Dapur Bu Ratna: Dari Dapur Rumah ke 1.200 Transaksi',
        excerpt: 'Cerita inspiratif UMKM Bandung yang naik kelas lewat digitalisasi menu.',
        body: 'Bu Ratna memulai dari pesanan tetangga pada 2018. Dengan konsistensi rasa, pelabelan halal, dan kemitraan di Kulineriku, kini Dapur Bu Ratna melayani acara hingga 100 pax dan tercatat 1.240 transaksi.',
        author: 'Tim Kulineriku',
        date: '2026-12-05',
        tag: 'Kisah Sukses',
      },
      {
        id: 'art-003',
        title: 'Cara Hitung HPP Katering Acara dengan Benar',
        excerpt: 'Panduan praktis untuk UMKM yang baru menerima pesanan katering.',
        body: 'HPP katering bukan sekadar bahan. Hitung bahan + kemasan + tenaga + transportasi + contingency 10%. Untuk multi-UMKM, alokasikan margin per partner jelas di kontrak untuk hindari konflik pembagian hasil.',
        author: 'Tim Kulineriku',
        date: '2026-12-01',
        tag: 'Tips Usaha',
      },
    ],

    // ------------------------------------------------------------------
    // Testimonials (clearly labeled as demonstration)
    // ------------------------------------------------------------------
    testimonials: [
      {
        id: 't-001',
        name: 'Rina Marlina',
        role: 'Ibu Rumah Tangga, Bandung',
        quote: 'Pesan nasi liwet komplit untuk acara keluarga — enak, tepat waktu, dan harganya masuk akal. Penjualnya juga jelas punya izin halal.',
        rating: 5,
        avatar: 'RM',
      },
      {
        id: 't-002',
        name: 'Budi Santoso',
        role: 'Event Organizer, Jakarta',
        quote: 'Untuk acara kantor 100 pax, sistem katering multi-UMKM Kulineriku sangat membantu. Tinggal pilih tema, anggaran, dan kuota — semua terhubung.',
        rating: 5,
        avatar: 'BS',
      },
      {
        id: 't-003',
        name: 'Ibu Marni',
        role: 'Pemilik UMKM Frozenin Aja',
        quote: 'Sejak ikut Beli Kolektif kemasan, HPP saya turun signifikan. Sekarang saya juga kolaborasi hamper dengan teman baker, omzet naik 30%.',
        rating: 5,
        avatar: 'IM',
      },
    ],
  };

  // Helper: format IDR
  KulinerikuData.formatIDR = function (n) {
    if (typeof n !== 'number' || isNaN(n)) return 'Rp0';
    return 'Rp' + n.toLocaleString('id-ID');
  };

  // Helper: find seller by id
  KulinerikuData.findSeller = function (id) {
    return this.sellers.find((s) => s.id === id) || null;
  };

  // localStorage persistence key
  const STORAGE_KEY = 'kulineriku.db.v1';

  // Public API for storage
  KulinerikuData.storage = {
    key: STORAGE_KEY,
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
      } catch (e) {
        console.warn('[Kulineriku] Gagal load storage:', e);
        return null;
      }
    },
    save(db) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        return true;
      } catch (e) {
        console.error('[Kulineriku] Gagal simpan storage:', e);
        return false;
      }
    },
    reset() {
      localStorage.removeItem(STORAGE_KEY);
    },
    ensureSeeded() {
      let db = this.load();
      if (!db) {
        db = JSON.parse(JSON.stringify(KulinerikuData.seed));
        this.save(db);
      }
      return db;
    },
  };

  // Seed snapshot (deep clone of original data) used by reset
  KulinerikuData.seed = JSON.parse(JSON.stringify({
    sellers: KulinerikuData.sellers,
    b2cProducts: KulinerikuData.b2cProducts,
    b2bProducts: KulinerikuData.b2bProducts,
    collaborations: KulinerikuData.collaborations,
    groupBuys: KulinerikuData.groupBuys,
    cateringInquiries: KulinerikuData.cateringInquiries,
    articles: KulinerikuData.articles,
    testimonials: KulinerikuData.testimonials,
  }));

  global.KulinerikuData = KulinerikuData;
})(window);
