/**
 * Kulineriku — Admin / UMKM Dashboard Logic
 * ---------------------------------------------------------------
 * - Demo-only auth via localStorage (NOT production-secure).
 * - Sidebar panel switching.
 * - Full CRUD for: B2C products, B2B supplies, collaborations,
 *   group buys, catering inquiries, microblog articles, sellers.
 * - Metrics overview + recent activity feed.
 * - "Reset Demo Data" restores the original seed snapshot.
 * - Loading / empty / error states on all tables.
 */
(function () {
  'use strict';

  if (!window.KulinerikuData) {
    console.error('[Kulineriku Admin] data.js belum dimuat.');
    return;
  }
  const D = window.KulinerikuData;
  const AUTH_KEY = 'kulineriku.auth.v1';
  // Demo credentials — clearly NOT secure.
  const DEMO_USER = 'admin';
  const DEMO_PASS = 'kulineriku';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const fmt = (n) => D.formatIDR(n);
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // Active working DB (mutated, then persisted).
  let db = D.storage.ensureSeeded();

  // --------------------------------------------------------------
  // Auth
  // --------------------------------------------------------------
  function isAuthed() {
    try { return localStorage.getItem(AUTH_KEY) === 'demo'; } catch { return false; }
  }
  function setAuthed(v) {
    try { v ? localStorage.setItem(AUTH_KEY, 'demo') : localStorage.removeItem(AUTH_KEY); }
    catch (e) { console.warn(e); }
  }

  function showLogin() {
    $('#login-view').hidden = false;
    $('#admin-shell').hidden = true;
    const user = $('#login-user');
    if (user) user.focus();
  }
  function showApp() {
    $('#login-view').hidden = true;
    $('#admin-shell').hidden = false;
    switchPanel('overview');
    renderAll();
  }

  function initLogin() {
    const form = $('#login-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = $('#login-user').value.trim();
      const p = $('#login-pass').value;
      const errUser = form.querySelector('[data-error-for="user"]');
      const errPass = form.querySelector('[data-error-for="pass"]');
      errUser.textContent = ''; errPass.textContent = '';
      if (!u) { errUser.textContent = 'Username wajib diisi.'; return; }
      if (!p) { errPass.textContent = 'Password wajib diisi.'; return; }
      if (u === DEMO_USER && p === DEMO_PASS) {
        setAuthed(true);
        showApp();
      } else {
        errPass.textContent = 'Username atau password salah (demo: admin / kulineriku).';
      }
    });
  }

  function initLogout() {
    const btn = $('#logout-btn');
    if (btn) btn.addEventListener('click', () => {
      setAuthed(false);
      showLogin();
    });
    const reset = $('#reset-btn');
    if (reset) reset.addEventListener('click', () => {
      if (!confirm('Reset semua demo data ke kondisi awal? Perubahan Anda akan hilang.')) return;
      D.storage.reset();
      db = D.storage.ensureSeeded();
      renderAll();
      flash('Demo data direset ke kondisi awal.', 'ok');
    });
  }

  // --------------------------------------------------------------
  // Panel switching
  // --------------------------------------------------------------
  const PANEL_META = {
    overview:  { title: 'Ringkasan Dasbor', sub: 'Sekilas metrik utama ekosistem Kulineriku.' },
    b2c:       { title: 'Produk B2C', sub: 'Makanan siap santap, kue & camilan, makanan beku.' },
    b2b:       { title: 'Suplai B2B', sub: 'Bahan baku, kemasan, peralatan, jasa, dll.' },
    collab:    { title: 'Kolaborasi UMKM', sub: 'Listing kolaborasi aktif antar UMKM.' },
    gb:        { title: 'Beli Kolektif', sub: 'Target pembelian grosir kolektif UMKM.' },
    catering:  { title: 'Permintaan Katering', sub: 'Kelola inquiry katering acara masuk.' },
    blog:      { title: 'Microblog', sub: 'Tips kuliner & kisah UMKM.' },
    sellers:   { title: 'Penjual UMKM', sub: 'Profil & atribut kepercayaan penjual.' },
  };

  function switchPanel(name) {
    $$('.admin-panel').forEach((p) => {
      const active = p.id === 'panel-' + name;
      p.classList.toggle('is-active', active);
      p.hidden = !active;
    });
    $$('.admin-nav__link').forEach((a) => {
      a.classList.toggle('is-active', a.dataset.panel === name);
    });
    const meta = PANEL_META[name] || PANEL_META.overview;
    $('#page-title').textContent = meta.title;
    $('#page-sub').textContent = meta.sub;
    if (name === 'overview') renderOverview();
  }

  function initNav() {
    $$('.admin-nav__link').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchPanel(link.dataset.panel);
      });
    });
  }

  // --------------------------------------------------------------
  // State markup
  // --------------------------------------------------------------
  function emptyRow(cols, msg = 'Belum ada data.') {
    return `<tr><td colspan="${cols}" style="text-align:center;color:var(--muted);padding:24px">🪹 ${esc(msg)}</td></tr>`;
  }
  function loadingRow(cols, msg = 'Memuat…') {
    return `<tr><td colspan="${cols}" style="text-align:center;color:var(--muted);padding:24px"><div class="spinner" style="width:24px;height:24px"></div><div style="margin-top:8px">${esc(msg)}</div></td></tr>`;
  }
  function flash(msg, kind = 'ok') {
    const el = $('#crud-feedback');
    if (!el) return;
    el.className = 'form-feedback form-feedback--' + (kind === 'ok' ? 'ok' : 'err') + ' is-visible';
    el.textContent = msg;
    setTimeout(() => el.classList.remove('is-visible'), 4000);
  }

  // --------------------------------------------------------------
  // Persistence helper
  // --------------------------------------------------------------
  function persist() { D.storage.save(db); }

  // --------------------------------------------------------------
  // Render: Overview metrics + recent activity
  // --------------------------------------------------------------
  function renderOverview() {
    const grid = $('#metrics');
    if (!grid) return;
    grid.innerHTML = loadingRowInline();
    setTimeout(() => {
      try {
        const items = [
          { label: 'Total Produk B2C', val: db.b2cProducts.length, icon: '🍽️', delta: 'Konsumen' },
          { label: 'Item Suplai B2B', val: db.b2bProducts.length, icon: '📦', delta: 'Grosir UMKM' },
          { label: 'Kolaborasi Aktif', val: db.collaborations.length + db.groupBuys.length, icon: '🤝', delta: 'Kolaborasi & Beli Kolektif' },
          { label: 'Permintaan Katering', val: db.cateringInquiries.length, icon: '📅', delta: 'Inquiry masuk' },
        ];
        grid.innerHTML = items.map((m) => `<div class="metric-card">
          <div class="metric-card__icon" aria-hidden="true">${m.icon}</div>
          <div class="metric-card__label">${esc(m.label)}</div>
          <div class="metric-card__value">${m.val}</div>
          <div class="metric-card__delta">${esc(m.delta)}</div>
        </div>`).join('');

        // Recent activity feed
        const rows = $('#recent-rows');
        const acts = [];
        db.cateringInquiries.slice(0, 3).forEach((i) =>
          acts.push({ type: 'Katering', item: `${i.name} — ${i.eventType}`, status: i.status, time: i.createdAt }));
        db.collaborations.slice(0, 2).forEach((c) =>
          acts.push({ type: 'Kolaborasi', item: c.title, status: c.status, time: null }));
        db.articles.slice(0, 2).forEach((a) =>
          acts.push({ type: 'Microblog', item: a.title, status: a.tag, time: a.date }));
        if (!acts.length) { rows.innerHTML = emptyRow(4, 'Belum ada aktivitas.'); return; }
        rows.innerHTML = acts.map((a) => `<tr>
          <td><span class="tag">${esc(a.type)}</span></td>
          <td>${esc(a.item)}</td>
          <td>${esc(a.status || '—')}</td>
          <td style="color:var(--muted);font-size:0.82rem">${esc(a.time ? new Date(a.time).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '—')}</td>
        </tr>`).join('');
      } catch (e) {
        grid.innerHTML = `<div class="state-box" style="grid-column:1/-1"><h4>Gagal memuat metrik.</h4></div>`;
      }
    }, 200);
  }
  function loadingRowInline() {
    return `<div class="state-box" style="grid-column:1/-1"><div class="spinner"></div><h4>Memuat metrik…</h4></div>`;
  }

  // --------------------------------------------------------------
  // Render: tables
  // --------------------------------------------------------------
  function renderB2C() {
    const tb = $('#b2c-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(5);
    setTimeout(() => {
      if (!db.b2cProducts.length) { tb.innerHTML = emptyRow(5, 'Belum ada produk B2C.'); return; }
      tb.innerHTML = db.b2cProducts.map((p) => {
        const s = D.findSeller(p.sellerId);
        return `<tr>
          <td><b>${esc(p.name)}</b><div style="font-size:0.78rem;color:var(--muted)">${esc(p.img || '')} ${esc(p.unit)}</div></td>
          <td>${esc(p.category)}</td>
          <td>${s ? esc(s.name) : '—'}</td>
          <td>${fmt(p.price)}</td>
          <td class="row-actions">
            <button class="icon-btn" data-edit="b2c" data-id="${esc(p.id)}">Edit</button>
            <button class="icon-btn icon-btn--danger" data-del="b2c" data-id="${esc(p.id)}">Hapus</button>
          </td>
        </tr>`;
      }).join('');
    }, 150);
  }

  function renderB2B() {
    const tb = $('#b2b-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(5);
    setTimeout(() => {
      if (!db.b2bProducts.length) { tb.innerHTML = emptyRow(5, 'Belum ada suplai B2B.'); return; }
      tb.innerHTML = db.b2bProducts.map((p) => {
        const s = D.findSeller(p.sellerId);
        return `<tr>
          <td><b>${esc(p.name)}</b><div style="font-size:0.78rem;color:var(--muted)">${esc(p.img || '')} ${esc(p.unit)}</div></td>
          <td>${esc(p.category)}</td>
          <td>${s ? esc(s.name) : '—'}</td>
          <td>${fmt(p.price)}</td>
          <td class="row-actions">
            <button class="icon-btn" data-edit="b2b" data-id="${esc(p.id)}">Edit</button>
            <button class="icon-btn icon-btn--danger" data-del="b2b" data-id="${esc(p.id)}">Hapus</button>
          </td>
        </tr>`;
      }).join('');
    }, 150);
  }

  function renderCollab() {
    const tb = $('#collab-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(5);
    setTimeout(() => {
      if (!db.collaborations.length) { tb.innerHTML = emptyRow(5, 'Belum ada kolaborasi.'); return; }
      tb.innerHTML = db.collaborations.map((c) => `<tr>
        <td><b>${esc(c.title)}</b></td>
        <td style="font-size:0.85rem">${esc(c.partners.join(', '))}</td>
        <td>${fmt(c.price)}</td>
        <td><span class="tag ${c.status === 'Pre-order' ? 'tag--pre' : 'tag--status'}">${esc(c.status)}</span></td>
        <td class="row-actions">
          <button class="icon-btn" data-edit="collab" data-id="${esc(c.id)}">Edit</button>
          <button class="icon-btn icon-btn--danger" data-del="collab" data-id="${esc(c.id)}">Hapus</button>
        </td>
      </tr>`).join('');
    }, 150);
  }

  function renderGB() {
    const tb = $('#gb-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(5);
    setTimeout(() => {
      if (!db.groupBuys.length) { tb.innerHTML = emptyRow(5, 'Belum ada beli kolektif.'); return; }
      tb.innerHTML = db.groupBuys.map((g) => {
        const pct = Math.min(100, Math.round((g.joined / g.target) * 100));
        return `<tr>
          <td><b>${esc(g.title)}</b></td>
          <td><div class="progress" style="width:120px"><span style="width:${pct}%"></span></div>
            <div style="font-size:0.78rem;color:var(--muted);margin-top:4px">${g.joined}/${g.target} ${esc(g.unit)}</div></td>
          <td>${fmt(g.pricePerUnit)}</td>
          <td><span class="tag tag--status">${esc(g.status)}</span></td>
          <td class="row-actions">
            <button class="icon-btn" data-edit="gb" data-id="${esc(g.id)}">Edit</button>
            <button class="icon-btn icon-btn--danger" data-del="gb" data-id="${esc(g.id)}">Hapus</button>
          </td>
        </tr>`;
      }).join('');
    }, 150);
  }

  function renderCatering() {
    const tb = $('#catering-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(7);
    setTimeout(() => {
      if (!db.cateringInquiries.length) { tb.innerHTML = emptyRow(7, 'Belum ada permintaan katering.'); return; }
      tb.innerHTML = db.cateringInquiries.map((i) => `<tr>
        <td><b>${esc(i.name)}</b><div style="font-size:0.78rem;color:var(--muted)">${esc(i.contact)}</div></td>
        <td>${esc(i.eventType)}</td>
        <td>${i.guests} pax</td>
        <td>${fmt(i.budget)}</td>
        <td>${esc(i.date)}</td>
        <td><span class="tag ${i.status === 'Baru' ? 'tag--pre' : 'tag--status'}">${esc(i.status)}</span></td>
        <td class="row-actions">
          <button class="icon-btn" data-edit="catering" data-id="${esc(i.id)}">Edit</button>
          <button class="icon-btn icon-btn--danger" data-del="catering" data-id="${esc(i.id)}">Hapus</button>
        </td>
      </tr>`).join('');
    }, 150);
  }

  function renderBlog() {
    const tb = $('#blog-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(4);
    setTimeout(() => {
      if (!db.articles.length) { tb.innerHTML = emptyRow(4, 'Belum ada artikel.'); return; }
      tb.innerHTML = db.articles.map((a) => `<tr>
        <td><b>${esc(a.title)}</b><div style="font-size:0.78rem;color:var(--muted)">${esc(a.author)}</div></td>
        <td><span class="tag">${esc(a.tag)}</span></td>
        <td>${esc(a.date)}</td>
        <td class="row-actions">
          <button class="icon-btn" data-edit="blog" data-id="${esc(a.id)}">Edit</button>
          <button class="icon-btn icon-btn--danger" data-del="blog" data-id="${esc(a.id)}">Hapus</button>
        </td>
      </tr>`).join('');
    }, 150);
  }

  function renderSellers() {
    const tb = $('#seller-rows'); if (!tb) return;
    tb.innerHTML = loadingRow(5);
    setTimeout(() => {
      if (!db.sellers.length) { tb.innerHTML = emptyRow(5, 'Belum ada penjual.'); return; }
      tb.innerHTML = db.sellers.map((s) => `<tr>
        <td><b>${esc(s.name)}</b><div style="font-size:0.78rem;color:var(--muted)">${esc(s.bio || '')}</div></td>
        <td>${esc(s.type)}</td>
        <td>${esc(s.location)}</td>
        <td>
          ${s.halal ? '<span class="badge badge--ok">Halal</span>' : ''}
          ${s.pirt ? '<span class="badge badge--ok">PIRT</span>' : ''}
          <span class="badge badge--neutral">${esc(s.nib)}</span>
        </td>
        <td class="row-actions">
          <button class="icon-btn" data-edit="seller" data-id="${esc(s.id)}">Edit</button>
          <button class="icon-btn icon-btn--danger" data-del="seller" data-id="${esc(s.id)}">Hapus</button>
        </td>
      </tr>`).join('');
    }, 150);
  }

  function renderAll() {
    renderOverview(); renderB2C(); renderB2B(); renderCollab();
    renderGB(); renderCatering(); renderBlog(); renderSellers();
  }

  // --------------------------------------------------------------
  // CRUD form schemas (dynamic fields per entity)
  // --------------------------------------------------------------
  const B2C_CATS = ['Makanan Siap Santap', 'Kue & Camilan', 'Makanan Beku'];
  const B2B_CATS = ['Bahan Baku', 'Kemasan & Label', 'Peralatan & Bumbu', 'Produk Setengah Jadi', 'Jasa'];
  const EVENT_TYPES = ['Rapat', 'Ulang Tahun', 'Pernikahan', 'Pengajian', 'Acara Kantor', 'Seminar'];
  const BLOG_TAGS = ['Tips Usaha', 'Kisah Sukses', 'Update Komunitas'];

  function sellerOptions() {
    return db.sellers.map((s) => `<option value="${esc(s.id)}">${esc(s.name)} (${esc(s.type)})</option>`).join('');
  }

  const SCHEMAS = {
    b2c: {
      title: 'Produk B2C',
      fields: () => [
        { name: 'name', label: 'Nama Produk', type: 'text', required: true, full: true },
        { name: 'category', label: 'Kategori', type: 'select', options: B2C_CATS, required: true },
        { name: 'sellerId', label: 'Penjual', type: 'select', optionsHtml: sellerOptions(), required: true },
        { name: 'price', label: 'Harga (Rp)', type: 'number', required: true, min: 0 },
        { name: 'unit', label: 'Satuan', type: 'text', required: true, placeholder: 'porsi / pack / toples' },
        { name: 'img', label: 'Emoji/Icon', type: 'text', placeholder: '🍛' },
        { name: 'desc', label: 'Deskripsi', type: 'textarea', full: true },
      ],
      collection: 'b2cProducts',
      idPrefix: 'p-',
      afterSave: renderB2C,
    },
    b2b: {
      title: 'Suplai B2B',
      fields: () => [
        { name: 'name', label: 'Nama Suplai', type: 'text', required: true, full: true },
        { name: 'category', label: 'Kategori', type: 'select', options: B2B_CATS, required: true },
        { name: 'sellerId', label: 'Penjual', type: 'select', optionsHtml: sellerOptions(), required: true },
        { name: 'price', label: 'Harga (Rp)', type: 'number', required: true, min: 0 },
        { name: 'unit', label: 'Satuan', type: 'text', required: true, placeholder: 'karung / pak / unit' },
        { name: 'img', label: 'Emoji/Icon', type: 'text', placeholder: '📦' },
        { name: 'desc', label: 'Deskripsi', type: 'textarea', full: true },
      ],
      collection: 'b2bProducts',
      idPrefix: 's-',
      afterSave: renderB2B,
    },
    collab: {
      title: 'Kolaborasi UMKM',
      fields: () => [
        { name: 'title', label: 'Judul Kolaborasi', type: 'text', required: true, full: true },
        { name: 'partners', label: 'Mitra (pisahkan koma)', type: 'text', required: true, full: true, placeholder: 'Kopi Senja, Kue Mang Oleh' },
        { name: 'price', label: 'Harga Paket (Rp)', type: 'number', required: true, min: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Pre-order'], required: true },
        { name: 'img', label: 'Emoji/Icon', type: 'text', placeholder: '🤝' },
        { name: 'desc', label: 'Deskripsi', type: 'textarea', full: true },
      ],
      collection: 'collaborations',
      idPrefix: 'col-',
      afterSave: renderCollab,
      transform: (vals) => { vals.partners = String(vals.partners).split(',').map((s) => s.trim()).filter(Boolean); return vals; },
    },
    gb: {
      title: 'Beli Kolektif',
      fields: () => [
        { name: 'title', label: 'Judul Beli Kolektif', type: 'text', required: true, full: true },
        { name: 'desc', label: 'Deskripsi', type: 'textarea', full: true },
        { name: 'target', label: 'Target UMKM', type: 'number', required: true, min: 1 },
        { name: 'joined', label: 'Sudah Bergabung', type: 'number', required: true, min: 0 },
        { name: 'unit', label: 'Satuan Kuota', type: 'text', required: true, placeholder: 'UMKM' },
        { name: 'pricePerUnit', label: 'Harga per UMKM (Rp)', type: 'number', required: true, min: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Tutup'], required: true },
        { name: 'img', label: 'Emoji/Icon', type: 'text', placeholder: '📦' },
      ],
      collection: 'groupBuys',
      idPrefix: 'gb-',
      afterSave: renderGB,
      transform: (vals) => { vals.target = +vals.target; vals.joined = +vals.joined; vals.pricePerUnit = +vals.pricePerUnit; return vals; },
    },
    catering: {
      title: 'Permintaan Katering',
      fields: () => [
        { name: 'name', label: 'Nama Pemesan', type: 'text', required: true },
        { name: 'contact', label: 'Kontak', type: 'text', required: true },
        { name: 'eventType', label: 'Jenis Acara', type: 'select', options: EVENT_TYPES, required: true },
        { name: 'guests', label: 'Jumlah Tamu', type: 'number', required: true, min: 1 },
        { name: 'budget', label: 'Anggaran (Rp)', type: 'number', required: true, min: 0 },
        { name: 'date', label: 'Tanggal Acara', type: 'date', required: true },
        { name: 'fulfillment', label: 'Skema', type: 'select', options: ['single', 'multi'], required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Baru', 'Diproses', 'Selesai', 'Dibatalkan'], required: true },
        { name: 'notes', label: 'Catatan', type: 'textarea', full: true },
      ],
      collection: 'cateringInquiries',
      idPrefix: 'inq-',
      afterSave: renderCatering,
      transform: (vals) => { vals.guests = +vals.guests; vals.budget = +vals.budget; return vals; },
    },
    blog: {
      title: 'Artikel Microblog',
      fields: () => [
        { name: 'title', label: 'Judul Artikel', type: 'text', required: true, full: true },
        { name: 'tag', label: 'Tag', type: 'select', options: BLOG_TAGS, required: true },
        { name: 'author', label: 'Penulis', type: 'text', required: true },
        { name: 'date', label: 'Tanggal', type: 'date', required: true },
        { name: 'excerpt', label: 'Ringkasan', type: 'textarea', full: true },
        { name: 'body', label: 'Isi Artikel', type: 'textarea', full: true },
      ],
      collection: 'articles',
      idPrefix: 'art-',
      afterSave: renderBlog,
    },
    seller: {
      title: 'Penjual UMKM',
      fields: () => [
        { name: 'name', label: 'Nama Usaha', type: 'text', required: true, full: true },
        { name: 'type', label: 'Tipe', type: 'select', options: ['B2C', 'B2B'], required: true },
        { name: 'location', label: 'Lokasi', type: 'text', required: true },
        { name: 'hours', label: 'Jam Operasional', type: 'text', required: true },
        { name: 'phone', label: 'Kontak', type: 'text', required: true },
        { name: 'nib', label: 'NIB', type: 'text', required: true },
        { name: 'avatar', label: 'Inisial Avatar', type: 'text', placeholder: 'AB' },
        { name: 'transactions', label: 'Total Transaksi', type: 'number', min: 0 },
        { name: 'rating', label: 'Rating (0-5)', type: 'number', min: 0, max: 5, step: '0.1' },
        { name: 'halal', label: 'Bersertifikat Halal', type: 'checkbox' },
        { name: 'pirt', label: 'Bersertifikat PIRT', type: 'checkbox' },
        { name: 'bio', label: 'Bio', type: 'textarea', full: true },
      ],
      collection: 'sellers',
      idPrefix: 'slr-',
      afterSave: renderSellers,
      transform: (vals) => {
        vals.transactions = +vals.transactions || 0;
        vals.rating = +vals.rating || 0;
        vals.halal = !!vals.halal;
        vals.pirt = !!vals.pirt;
        if (!vals.avatar) vals.avatar = (vals.name || '?').slice(0, 2).toUpperCase();
        return vals;
      },
    },
  };

  // --------------------------------------------------------------
  // Modal CRUD
  // --------------------------------------------------------------
  const modal = $('#crud-modal');
  const form = $('#crud-form');
  const fieldsEl = $('#crud-fields');
  const modalTitle = $('#crud-title');
  let currentKind = null;
  let editingId = null;
  let lastFocused = null;

  function fieldHtml(f) {
    const label = `<label for="f-${esc(f.name)}">${esc(f.label)}${f.required ? ' <span style="color:var(--err)">*</span>' : ''}</label>`;
    let input = '';
    if (f.type === 'select') {
      const opts = (f.optionsHtml || (f.options || []).map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join(''));
      input = `<select class="form-control" id="f-${esc(f.name)}" name="${esc(f.name)}" ${f.required ? 'required' : ''}><option value="">— pilih —</option>${opts}</select>`;
    } else if (f.type === 'textarea') {
      input = `<textarea class="form-control" id="f-${esc(f.name)}" name="${esc(f.name)}" rows="3"></textarea>`;
    } else if (f.type === 'checkbox') {
      input = `<label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="f-${esc(f.name)}" name="${esc(f.name)}"> ${esc(f.label)}</label>`;
      return `<div class="form-group">${input}</div>`;
    } else {
      const attrs = [];
      if (f.required) attrs.push('required');
      if (f.min !== undefined) attrs.push(`min="${f.min}"`);
      if (f.max !== undefined) attrs.push(`max="${f.max}"`);
      if (f.step) attrs.push(`step="${f.step}"`);
      if (f.placeholder) attrs.push(`placeholder="${esc(f.placeholder)}"`);
      input = `<input class="form-control" id="f-${esc(f.name)}" name="${esc(f.name)}" type="${f.type}" ${attrs.join(' ')} />`;
    }
    return `<div class="form-group${f.full ? ' full' : ''}">${label}${input}</div>`;
  }

  function openModal(kind, id) {
    const schema = SCHEMAS[kind];
    if (!schema) return;
    currentKind = kind;
    editingId = id || null;
    modalTitle.textContent = (id ? 'Edit: ' : 'Tambah: ') + schema.title;
    fieldsEl.innerHTML = `<div class="form-grid">${schema.fields().map(fieldHtml).join('')}</div>`;
    if (id) {
      const coll = db[schema.collection];
      const item = coll.find((x) => x.id === id);
      if (item) {
        Object.entries(item).forEach(([k, v]) => {
          const el = fieldsEl.querySelector(`[name="${k}"]`);
          if (!el) return;
          if (el.type === 'checkbox') el.checked = !!v;
          else if (Array.isArray(v)) el.value = v.join(', ');
          else el.value = v ?? '';
        });
      }
    }
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const first = fieldsEl.querySelector('input, select, textarea');
    if (first) first.focus();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  function initModal() {
    $('#crud-close').addEventListener('click', closeModal);
    $('#crud-cancel').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const schema = SCHEMAS[currentKind];
      if (!schema) return;
      const fd = new FormData(form);
      const vals = {};
      for (const [k, v] of fd.entries()) {
        const el = form.querySelector(`[name="${k}"]`);
        if (el && el.type === 'checkbox') vals[k] = el.checked;
        else vals[k] = v;
      }
      // basic required check
      for (const f of schema.fields()) {
        if (f.required && f.type !== 'checkbox') {
          const v = vals[f.name];
          if (v === '' || v == null) {
            flash(`Field "${f.label}" wajib diisi.`, 'err');
            const el = form.querySelector(`[name="${f.name}"]`);
            if (el) el.focus();
            return;
          }
        }
      }
      if (schema.transform) {
        try { Object.assign(vals, schema.transform(vals)); } catch (e) { console.warn(e); }
      }

      const coll = db[schema.collection];
      if (editingId) {
        const idx = coll.findIndex((x) => x.id === editingId);
        if (idx > -1) coll[idx] = Object.assign({}, coll[idx], vals, { id: editingId });
        flash('Perubahan disimpan.', 'ok');
      } else {
        const newId = schema.idPrefix + Date.now().toString(36);
        const item = Object.assign({ id: newId }, vals);
        if (schema.collection === 'cateringInquiries') item.createdAt = new Date().toISOString();
        coll.unshift(item);
        flash('Item baru ditambahkan.', 'ok');
      }
      persist();
      schema.afterSave();
      renderOverview();
      closeModal();
    });
  }

  // --------------------------------------------------------------
  // Bind Add / Edit / Delete buttons (delegated)
  // --------------------------------------------------------------
  function initActions() {
    document.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add]');
      const edit = e.target.closest('[data-edit]');
      const del = e.target.closest('[data-del]');
      if (add) { openModal(add.dataset.add); return; }
      if (edit) { openModal(edit.dataset.edit, edit.dataset.id); return; }
      if (del) {
        const kind = del.dataset.del;
        const id = del.dataset.id;
        const schema = SCHEMAS[kind];
        if (!schema) return;
        if (!confirm('Hapus item ini? Tindakan tidak dapat dibatalkan.')) return;
        const coll = db[schema.collection];
        const idx = coll.findIndex((x) => x.id === id);
        if (idx > -1) {
          coll.splice(idx, 1);
          persist();
          schema.afterSave();
          renderOverview();
          flash('Item dihapus.', 'ok');
        }
      }
    });
  }

  // --------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------
  function init() {
    initLogin();
    initNav();
    initModal();
    initActions();
    initLogout();
    if (isAuthed()) showApp(); else showLogin();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
