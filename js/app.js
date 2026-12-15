/**
 * Kulineriku — Public Platform App Logic
 * Vanilla JS. Handles: tabs, filters, search, product rendering,
 * trust profile modal, catering form, testimonials, microblog,
 * mobile nav, and loading/empty/error states.
 */
(function () {
  'use strict';

  if (!window.KulinerikuData) {
    console.error('[Kulineriku] data.js belum dimuat.');
    return;
  }
  const D = window.KulinerikuData;
  const db = D.storage.ensureSeeded();

  // --------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const fmt = (n) => D.formatIDR(n);
  const escapeHtml = (str) =>
    String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  // Simulated async to show loading states realistically.
  const fakeAsync = (fn, ms = 350) =>
    new Promise((resolve) => setTimeout(() => resolve(fn()), ms));

  // --------------------------------------------------------------
  // Mobile navigation
  // --------------------------------------------------------------
  function initNav() {
    const toggle = $('#nav-toggle');
    const nav = $('#main-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.main-nav__link', nav).forEach((link) =>
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // --------------------------------------------------------------
  // Marketplace tabs (ARIA tablist pattern)
  // --------------------------------------------------------------
  function initTabs() {
    const tabs = $$('.tab-btn');
    const panels = $$('.tab-panel');
    if (!tabs.length) return;

    function activate(tabBtn) {
      tabs.forEach((t) => {
        const active = t === tabBtn;
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.tabIndex = active ? 0 : -1;
      });
      panels.forEach((p) => {
        const active = p.id === tabBtn.getAttribute('aria-controls');
        p.classList.toggle('is-active', active);
        p.hidden = !active;
      });
      // Render lazily on first activation so loading states show.
      const key = tabBtn.dataset.tab;
      if (key === 'b2c') renderB2C();
      if (key === 'b2b') renderB2B();
      if (key === 'collab') renderCollab();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        let idx = null;
        if (e.key === 'ArrowRight') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        if (idx !== null) {
          e.preventDefault();
          tabs[idx].focus();
          activate(tabs[idx]);
        }
      });
    });
  }

  // --------------------------------------------------------------
  // Filter chip groups
  // --------------------------------------------------------------
  function initChipGroup(groupId, onChange) {
    const group = $('#' + groupId);
    if (!group) return;
    const chips = $$('.chip', group);
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
        chip.setAttribute('aria-pressed', 'true');
        onChange(chip.dataset.filter);
      });
    });
  }

  // --------------------------------------------------------------
  // Loading / empty / error state markup
  // --------------------------------------------------------------
  function stateLoading(msg = 'Memuat…') {
    return `<div class="state-box" style="grid-column:1/-1"><div class="spinner"></div><h4>${escapeHtml(msg)}</h4></div>`;
  }
  function stateEmpty(msg = 'Tidak ada data.') {
    return `<div class="state-box" style="grid-column:1/-1">
      <div class="state-box__icon">🪹</div>
      <h4>Belum ada yang cocok</h4><p>${escapeHtml(msg)}</p>
    </div>`;
  }
  function stateError(msg = 'Gagal memuat data.') {
    return `<div class="state-box" style="grid-column:1/-1;border-color:var(--err-soft)">
      <div class="state-box__icon">⚠️</div>
      <h4>Terjadi kesalahan</h4><p>${escapeHtml(msg)}</p>
    </div>`;
  }

  // --------------------------------------------------------------
  // Product card
  // --------------------------------------------------------------
  function productCard(p, kind) {
    const seller = D.findSeller(p.sellerId);
    const sellerName = seller ? seller.name : 'Penjual';
    const avatar = seller ? seller.avatar : '?';
    const clickData = JSON.stringify({ kind, id: p.id, sellerId: p.sellerId }).replace(/"/g, '&quot;');
    return `<article class="product-card" role="button" tabindex="0"
        data-open='${clickData}' aria-label="${escapeHtml(p.name)} — lihat profil penjual">
      <div class="product-card__img" aria-hidden="true">${p.img || '🍽️'}</div>
      <span class="product-card__cat">${escapeHtml(p.category)}</span>
      <div class="product-card__name">${escapeHtml(p.name)}</div>
      ${p.desc ? `<p class="muted" style="font-size:0.82rem;margin:0">${escapeHtml(p.desc)}</p>` : ''}
      <div class="product-card__seller"><span class="avatar" aria-hidden="true">${escapeHtml(avatar)}</span>${escapeHtml(sellerName)}</div>
      <div class="product-card__meta">
        <span class="product-card__price">${fmt(p.price)}</span>
        <span class="product-card__unit">/ ${escapeHtml(p.unit)}</span>
      </div>
    </article>`;
  }

  function bindCardOpens(container) {
    $$('.product-card, .collab-card[data-open]', container).forEach((card) => {
      const handler = () => {
        const raw = card.getAttribute('data-open');
        if (!raw) return;
        try {
          const data = JSON.parse(raw.replace(/&quot;/g, '"'));
          if (data.kind === 'collab') openCollabModal(data.id);
          else if (data.kind === 'gb') openGroupBuyModal(data.id);
          else openSellerModal(data.sellerId);
        } catch (e) { console.warn(e); }
      };
      card.addEventListener('click', handler);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); }
      });
    });
  }

  // --------------------------------------------------------------
  // B2C rendering
  // --------------------------------------------------------------
  const b2cState = { filter: 'all', search: '' };
  function renderB2C() {
    const grid = $('#b2c-grid');
    if (!grid) return;
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = stateLoading('Memuat produk kuliner…');
    fakeAsync(() => {
      try {
        let items = db.b2cProducts.slice();
        if (b2cState.filter !== 'all') items = items.filter((p) => p.category === b2cState.filter);
        if (b2cState.search) {
          const q = b2cState.search.toLowerCase();
          items = items.filter((p) => p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q));
        }
        grid.setAttribute('aria-busy', 'false');
        if (!items.length) {
          grid.innerHTML = stateEmpty('Coba kata kunci atau kategori lain.');
          return;
        }
        grid.innerHTML = items.map((p) => productCard(p, 'b2c')).join('');
        bindCardOpens(grid);
      } catch (e) {
        grid.setAttribute('aria-busy', 'false');
        grid.innerHTML = stateError('Tidak dapat memuat produk B2C.');
      }
    });
  }

  // --------------------------------------------------------------
  // B2B rendering
  // --------------------------------------------------------------
  const b2bState = { filter: 'all', search: '' };
  function renderB2B() {
    const grid = $('#b2b-grid');
    if (!grid) return;
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = stateLoading('Memuat suplai usaha…');
    fakeAsync(() => {
      try {
        let items = db.b2bProducts.slice();
        if (b2bState.filter !== 'all') items = items.filter((p) => p.category === b2bState.filter);
        if (b2bState.search) {
          const q = b2bState.search.toLowerCase();
          items = items.filter((p) => p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q));
        }
        grid.setAttribute('aria-busy', 'false');
        if (!items.length) { grid.innerHTML = stateEmpty('Coba kategori atau kata kunci lain.'); return; }
        grid.innerHTML = items.map((p) => productCard(p, 'b2b')).join('');
        bindCardOpens(grid);
      } catch (e) {
        grid.setAttribute('aria-busy', 'false');
        grid.innerHTML = stateError('Tidak dapat memuat suplai B2B.');
      }
    });
  }

  // --------------------------------------------------------------
  // Collaborations + Group Buy rendering
  // --------------------------------------------------------------
  const collabState = { filter: 'all' };
  function renderCollab() {
    const grid = $('#collab-grid');
    if (!grid) return;
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = stateLoading('Memuat kolaborasi & beli kolektif…');
    fakeAsync(() => {
      try {
        const cards = [];
        if (collabState.filter === 'all' || collabState.filter === 'Kolaborasi') {
          db.collaborations.forEach((c) => cards.push(collabCard(c)));
        }
        if (collabState.filter === 'all' || collabState.filter === 'Beli Kolektif') {
          db.groupBuys.forEach((g) => cards.push(groupBuyCard(g)));
        }
        grid.setAttribute('aria-busy', 'false');
        if (!cards.length) { grid.innerHTML = stateEmpty('Belum ada listing di kategori ini.'); return; }
        grid.innerHTML = cards.join('');
        bindCardOpens(grid);
      } catch (e) {
        grid.setAttribute('aria-busy', 'false');
        grid.innerHTML = stateError('Tidak dapat memuat kolaborasi.');
      }
    });
  }

  function collabCard(c) {
    const data = JSON.stringify({ kind: 'collab', id: c.id }).replace(/"/g, '&quot;');
    const partners = c.partners.map((p) => `<span class="tag">${escapeHtml(p)}</span>`).join('');
    const statusTag = c.status === 'Pre-order'
      ? `<span class="tag tag--pre">Pre-order</span>`
      : `<span class="tag tag--status">${escapeHtml(c.status)}</span>`;
    return `<article class="collab-card" role="button" tabindex="0" data-open='${data}' aria-label="${escapeHtml(c.title)} — detail kolaborasi">
      <div class="collab-card__head">
        <span class="collab-card__emoji" aria-hidden="true">${c.img || '🤝'}</span>
        <div><h3 style="font-size:1.15rem">${escapeHtml(c.title)}</h3>${statusTag}</div>
      </div>
      <p class="muted" style="font-size:0.88rem">${escapeHtml(c.desc)}</p>
      <div class="collab-card__partners">${partners}</div>
      <div class="product-card__meta" style="margin-top:auto">
        <span class="product-card__price">${fmt(c.price)}</span>
        <span class="product-card__unit">/ paket kolaborasi</span>
      </div>
    </article>`;
  }

  function groupBuyCard(g) {
    const pct = Math.min(100, Math.round((g.joined / g.target) * 100));
    const data = JSON.stringify({ kind: 'gb', id: g.id }).replace(/"/g, '&quot;');
    return `<article class="collab-card collab-card--gb" role="button" tabindex="0" data-open='${data}' aria-label="${escapeHtml(g.title)} — detail beli kolektif">
      <div class="collab-card__head">
        <span class="collab-card__emoji" aria-hidden="true">${g.img || '📦'}</span>
        <h3 style="font-size:1.1rem">${escapeHtml(g.title)}</h3>
      </div>
      <p class="muted" style="font-size:0.86rem">${escapeHtml(g.desc)}</p>
      <div class="progress" aria-label="Progres beli kolektif"><span style="width:${pct}%"></span></div>
      <div class="progress-meta"><span><b>${g.joined}/${g.target}</b> ${escapeHtml(g.unit)} bergabung</span><span>${pct}%</span></div>
      <div class="product-card__meta" style="margin-top:var(--sp-2)">
        <span class="product-card__price">${fmt(g.pricePerUnit)}</span>
        <span class="product-card__unit">/ ${escapeHtml(g.unit)}</span>
      </div>
    </article>`;
  }

  // --------------------------------------------------------------
  // Modal infrastructure (trust profile + collaboration details)
  // --------------------------------------------------------------
  const modal = $('#trust-modal');
  const modalContent = $('#trust-content');
  const modalClose = $('#trust-close');
  let lastFocused = null;

  function openModal(html) {
    if (!modal || !modalContent) return;
    modalContent.innerHTML = html;
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const firstBtn = modalContent.querySelector('button, a, input, [tabindex]');
    if (firstBtn) firstBtn.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }
  function bindModalClose() {
    if (!modalClose) return;
    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
  }

  // Sample reviews (clearly demo)
  function sampleReviews(sellerName) {
    const pool = [
      { stars: 5, text: 'Pelayanan cepat, rasa sesuai ekspektasi. Recommended!', author: 'Pelanggan setia' },
      { stars: 5, text: 'Kemasan rapi dan produk fresh. Pasti repeat order.', author: 'Pembeli event' },
      { stars: 4, text: 'Kualitas baik, pengiriman bisa lebih cepat untuk area saya.', author: 'UMKM mitra' },
    ];
    return pool.slice(0, 2).map((r) => `<div class="review">
      <div class="review__stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
      <div class="review__text">${escapeHtml(r.text)}</div>
      <div class="review__author">— ${escapeHtml(r.author)} · ulasan demo</div>
    </div>`).join('');
  }

  function trustBadges(seller) {
    const out = [];
    out.push(seller.halal ? `<span class="badge badge--ok">✔ Halal</span>` : `<span class="badge badge--neutral">Halal: belum</span>`);
    out.push(seller.pirt ? `<span class="badge badge--ok">✔ PIRT</span>` : `<span class="badge badge--neutral">PIRT: belum</span>`);
    out.push(`<span class="badge badge--ok">📄 ${escapeHtml(seller.nib)}</span>`);
    return out.join('');
  }

  function openSellerModal(sellerId) {
    const seller = D.findSeller(sellerId);
    if (!seller) return;
    const products = [...db.b2cProducts, ...db.b2bProducts].filter((p) => p.sellerId === sellerId);
    const catalog = products.slice(0, 4).map((p) => `<li style="font-size:0.88rem;display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line)">
      <span>${escapeHtml(p.name)}</span><b style="color:var(--terracotta-dark)">${fmt(p.price)}</b></li>`).join('');
    const html = `<div class="trust-head">
        <div class="trust-head__avatar">${escapeHtml(seller.avatar)}</div>
        <div><h3 id="trust-title">${escapeHtml(seller.name)}</h3>
        <div class="muted">${escapeHtml(seller.type)} · ${escapeHtml(seller.location)}</div></div>
      </div>
      <p style="font-size:0.92rem">${escapeHtml(seller.bio)}</p>
      <div class="badge-row">${trustBadges(seller)}</div>
      <div class="trust-grid">
        <div class="trust-grid__item"><div class="label">Jam Operasional</div><div class="value">${escapeHtml(seller.hours)}</div></div>
        <div class="trust-grid__item"><div class="label">Kontak</div><div class="value">${escapeHtml(seller.phone)}</div></div>
        <div class="trust-grid__item"><div class="label">Total Transaksi</div><div class="value">${seller.transactions.toLocaleString('id-ID')}</div></div>
        <div class="trust-grid__item"><div class="label">Rating</div><div class="value">★ ${seller.rating.toFixed(1)} / 5.0</div></div>
      </div>
      <h4 style="margin:var(--sp-4) 0 var(--sp-2)">Katalog Produk</h4>
      ${catalog ? `<ul style="list-style:none;padding:0;margin:0">${catalog}</ul>` : '<p class="muted">Belum ada katalog.</p>'}
      <h4 style="margin:var(--sp-4) 0 var(--sp-2)">Ulasan Pelanggan</h4>
      ${sampleReviews(seller.name)}
      <p class="demo-label">Profil & ulasan ini adalah konten demonstrasi.</p>
      <div style="display:flex;gap:10px;margin-top:var(--sp-4)">
        <a class="btn btn--primary btn--sm" href="#catering">Pesan Katering</a>
        <a class="btn btn--ghost btn--sm" href="admin.html">Lihat Dasbor</a>
      </div>`;
    openModal(html);
  }

  function openCollabModal(id) {
    const c = db.collaborations.find((x) => x.id === id);
    if (!c) return;
    const html = `<div class="trust-head">
        <div class="trust-head__avatar" style="background:linear-gradient(135deg,var(--terracotta),var(--terracotta-dark))">${escapeHtml(c.img || '🤝')}</div>
        <div><h3 id="trust-title">${escapeHtml(c.title)}</h3>
        <div class="muted">Kolaborasi UMKM · ${escapeHtml(c.status)}</div></div>
      </div>
      <p>${escapeHtml(c.desc)}</p>
      <h4 style="margin:var(--sp-4) 0 var(--sp-2)">Mitara Kolaborasi</h4>
      <div class="collab-card__partners">${c.partners.map((p) => `<span class="tag">${escapeHtml(p)}</span>`).join('')}</div>
      <div class="trust-grid" style="margin-top:var(--sp-4)">
        <div class="trust-grid__item"><div class="label">Harga Paket</div><div class="value">${fmt(c.price)}</div></div>
        <div class="trust-grid__item"><div class="label">Status</div><div class="value">${escapeHtml(c.status)}</div></div>
      </div>
      <p class="demo-label">Listing kolaborasi demonstrasi.</p>
      <div style="display:flex;gap:10px;margin-top:var(--sp-4)">
        <a class="btn btn--primary btn--sm" href="#gabung-umkm">Ajukan Kolaborasi</a>
      </div>`;
    openModal(html);
  }

  function openGroupBuyModal(id) {
    const g = db.groupBuys.find((x) => x.id === id);
    if (!g) return;
    const pct = Math.min(100, Math.round((g.joined / g.target) * 100));
    const remaining = Math.max(0, g.target - g.joined);
    const html = `<div class="trust-head">
        <div class="trust-head__avatar" style="background:linear-gradient(135deg,var(--olive),var(--olive-dark))">${escapeHtml(g.img || '📦')}</div>
        <div><h3 id="trust-title">${escapeHtml(g.title)}</h3>
        <div class="muted">Beli Kolektif · ${escapeHtml(g.status)}</div></div>
      </div>
      <p>${escapeHtml(g.desc)}</p>
      <div class="progress" aria-label="Progres"><span style="width:${pct}%"></span></div>
      <div class="progress-meta" style="margin-top:6px"><span><b>${g.joined}/${g.target}</b> ${escapeHtml(g.unit)} bergabung</span><span>${pct}%</span></div>
      <div class="trust-grid" style="margin-top:var(--sp-4)">
        <div class="trust-grid__item"><div class="label">Harga per UMKM</div><div class="value">${fmt(g.pricePerUnit)}</div></div>
        <div class="trust-grid__item"><div class="label">Sisa Kuota</div><div class="value">${remaining} ${escapeHtml(g.unit)}</div></div>
      </div>
      <p class="demo-label">Listing beli kolektif demonstrasi.</p>
      <button class="btn btn--primary btn--sm" style="margin-top:var(--sp-4)" onclick="alert('Demo: permintaan bergabung tercatat.')">Bergabung Beli Kolektif</button>`;
    openModal(html);
  }

  // --------------------------------------------------------------
  // Catering form
  // --------------------------------------------------------------
  function initCatering() {
    const form = $('#catering-form');
    if (!form) return;
    const feedback = $('#catering-feedback');
    const sum = {
      event: $('#sum-event'),
      guests: $('#sum-guests'),
      budget: $('#sum-budget'),
      ppx: $('#sum-ppx'),
      scheme: $('#sum-scheme'),
      status: $('#sum-status'),
    };

    function setError(name, msg) {
      const el = form.querySelector(`[data-error-for="${name}"]`);
      if (el) el.textContent = msg || '';
    }
    function clearErrors() {
      $$('[data-error-for]', form).forEach((el) => (el.textContent = ''));
    }

    function updateSummary() {
      const fd = new FormData(form);
      const guests = parseInt(fd.get('guests'), 10);
      const budget = parseInt(fd.get('budget'), 10);
      const ev = fd.get('eventType');
      const scheme = fd.get('fulfillment');
      sum.event.textContent = ev || '—';
      sum.guests.textContent = guests ? `${guests} pax` : '—';
      sum.budget.textContent = budget ? fmt(budget) : '—';
      sum.ppx.textContent = guests && budget ? fmt(Math.round(budget / guests)) : '—';
      sum.scheme.textContent = scheme === 'single' ? 'Satu UMKM' : scheme === 'multi' ? 'Multi-UMKM' : '—';
      const complete = ev && guests && budget && scheme;
      if (!complete) {
        sum.status.textContent = 'Belum lengkap';
        sum.status.style.color = 'var(--warn-soft)';
      } else {
        const perPax = budget / guests;
        let note = 'Dalam anggaran';
        if (perPax < 25000) note = 'Anggaran ketat — multi-UMKM disarankan';
        else if (perPax > 120000) note = 'Premium — fleksibel';
        sum.status.textContent = note;
        sum.status.style.color = '#fff';
      }
    }

    // event-type visual state
    $$('input[name="eventType"]', form).forEach((input) => {
      input.addEventListener('change', () => {
        $$('.event-type', form).forEach((label) => label.classList.remove('is-checked'));
        input.closest('.event-type').classList.add('is-checked');
        updateSummary();
      });
    });
    ['guests', 'budget', 'fulfillment', 'date'].forEach((n) => {
      const el = form.querySelector(`[name="${n}"]`);
      if (el) el.addEventListener('input', updateSummary);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();
      const fd = new FormData(form);
      let ok = true;
      if (!fd.get('name') || String(fd.get('name')).trim().length < 2) { setError('name', 'Nama wajib diisi.'); ok = false; }
      const contact = String(fd.get('contact') || '').trim();
      if (!/^[\d+\-\s]{8,}$/.test(contact)) { setError('contact', 'Kontak minimal 8 digit.'); ok = false; }
      if (!fd.get('eventType')) { setError('eventType', 'Pilih jenis acara.'); ok = false; }
      const guests = parseInt(fd.get('guests'), 10);
      if (!guests || guests < 1) { setError('guests', 'Jumlah tamu tidak valid.'); ok = false; }
      const budget = parseInt(fd.get('budget'), 10);
      if (!budget || budget < 50000) { setError('budget', 'Anggaran minimal Rp50.000.'); ok = false; }
      if (!fd.get('date')) { setError('date', 'Tanggal wajib diisi.'); ok = false; }
      if (!fd.get('fulfillment')) { setError('fulfillment', 'Pilih skema pemenuhan.'); ok = false; }
      if (!ok) {
        feedback.className = 'form-feedback form-feedback--err is-visible';
        feedback.textContent = 'Mohon lengkapi semua field yang ditandai.';
        return;
      }

      const inquiry = {
        id: 'inq-' + Date.now().toString(36),
        name: fd.get('name').trim(),
        contact,
        eventType: fd.get('eventType'),
        guests,
        budget,
        fulfillment: fd.get('fulfillment'),
        date: fd.get('date'),
        notes: (fd.get('notes') || '').trim(),
        status: 'Baru',
        createdAt: new Date().toISOString(),
      };
      db.cateringInquiries.unshift(inquiry);
      D.storage.save(db);

      feedback.className = 'form-feedback form-feedback--ok is-visible';
      feedback.textContent = `Permintaan tercatat! ID: ${inquiry.id}. Tim kami akan menghubungi ${contact} dalam 1×24 jam.`;
      form.reset();
      $$('.event-type', form).forEach((label) => label.classList.remove('is-checked'));
      updateSummary();
      setTimeout(() => feedback.classList.remove('is-visible'), 8000);
    });
  }

  // --------------------------------------------------------------
  // Testimonials & Blog
  // --------------------------------------------------------------
  function renderTestimonials() {
    const el = $('#testimonials');
    if (!el) return;
    el.innerHTML = stateLoading('Memuat testimoni…');
    fakeAsync(() => {
      try {
        el.innerHTML = db.testimonials.map((t) => `<article class="testimonial">
          <div class="testimonial__stars">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
          <p class="testimonial__quote">"${escapeHtml(t.quote)}"</p>
          <div class="testimonial__author">
            <span class="avatar" aria-hidden="true">${escapeHtml(t.avatar)}</span>
            <div><b>${escapeHtml(t.name)}</b><span>${escapeHtml(t.role)}</span></div>
          </div>
          <p class="demo-label">Konten demonstrasi</p>
        </article>`).join('');
      } catch (e) {
        el.innerHTML = stateError('Tidak dapat memuat testimoni.');
      }
    });
  }

  function renderBlog() {
    const el = $('#blog-grid');
    if (!el) return;
    el.innerHTML = stateLoading('Memuat artikel…');
    fakeAsync(() => {
      try {
        if (!db.articles.length) { el.innerHTML = stateEmpty('Belum ada artikel.'); return; }
        el.innerHTML = db.articles.map((a) => `<article class="blog-card">
          <div class="blog-card__media" aria-hidden="true">${a.tag === 'Kisah Sukses' ? '📈' : (a.tag === 'Tips Usaha' ? '💡' : '📰')}</div>
          <div class="blog-card__body">
            <span class="tag blog-card__tag">${escapeHtml(a.tag)}</span>
            <h4>${escapeHtml(a.title)}</h4>
            <p class="blog-card__excerpt">${escapeHtml(a.excerpt)}</p>
            <div class="blog-card__meta"><span>${escapeHtml(a.author)}</span><span>${escapeHtml(a.date)}</span></div>
          </div>
        </article>`).join('');
      } catch (e) {
        el.innerHTML = stateError('Tidak dapat memuat artikel.');
      }
    });
  }

  // --------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------
  function init() {
    initNav();
    initTabs();
    initChipGroup('b2c-filters', (f) => { b2cState.filter = f; renderB2C(); });
    initChipGroup('b2b-filters', (f) => { b2bState.filter = f; renderB2B(); });
    initChipGroup('collab-filters', (f) => { collabState.filter = f; renderCollab(); });

    const b2cSearch = $('#b2c-search');
    if (b2cSearch) b2cSearch.addEventListener('input', (e) => { b2cState.search = e.target.value.trim(); renderB2C(); });
    const b2bSearch = $('#b2b-search');
    if (b2bSearch) b2bSearch.addEventListener('input', (e) => { b2bState.search = e.target.value.trim(); renderB2B(); });

    bindModalClose();
    initCatering();
    renderB2C();          // initial tab
    renderTestimonials();
    renderBlog();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
