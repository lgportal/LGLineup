/* LG Product Lineup 2026 — Exact 16:9 Slide + In-Tab Viewer + Sticker Filter */
(function () {
  const DATA = window.LINEUP || [];
  const STICKER_SRC = {
    hot: 'assets/stickers/hot.png',
    new: 'assets/stickers/new.png',
    new2026: 'assets/stickers/new2026.png',
    new2027: 'assets/stickers/new2027.png',
    soon: 'assets/stickers/soon.png',
    dmx: 'assets/stickers/dmx.png',
  };
  const STICKER_ALT = { hot: 'HOT', new: 'NEW!', new2026: 'NEW 2026', new2027: 'NEW 2027', soon: 'COMING SOON', dmx: 'Chỉ có ở ĐMX' };

  const CAT_ICON = {
    'tv': '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 20h8M12 17v3"/></svg>',
    'loa': '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><circle cx="12" cy="7" r="1.5"/></svg>',
    'tu-lanh': '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M9 6v2M9 13v3"/></svg>',
    'may-giat': '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="4.5"/></svg>',
    'may-rua-bat': '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M8 13v4M12 12v5M16 13v4"/></svg>',
    'may-lanh': '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="5" width="20" height="8" rx="2"/><path d="M6 17c0 1.5-1 2.5-1 3.5M12 17c0 1.5-1 2.5-1 3.5M18 17c0 1.5-1 2.5-1 3.5"/></svg>',
  };

  const isMobileViewport = () => window.matchMedia('(max-width: 860px)').matches;

  let state = {
    catId: 'tv',
    mode: 'slide',
    filter: 'all',
    search: '',
  };

  const $folders = document.getElementById('folderList');
  const $mobileCatStrip = document.getElementById('mobileCatStrip');
  const $content = document.getElementById('mainContent');
  const $topbarTitle = document.getElementById('topbarTitle');
  const $backBtn = document.getElementById('backHomeBtn');
  const $btnSlide = document.getElementById('btnSlideView');
  const $btnGrid = document.getElementById('btnGridView');
  const $searchInput = document.getElementById('searchInput');
  const $sidebar = document.getElementById('sidebar');
  const $backdrop = document.getElementById('backdrop');

  const $viewerModal = document.getElementById('viewerModal');
  const $viewerFrame = document.getElementById('viewerFrame');
  const $viewerModel = document.getElementById('viewerModel');
  const $viewerUrl = document.getElementById('viewerUrl');
  const $viewerExtLink = document.getElementById('viewerExtLink');
  const $viewerLoading = document.getElementById('viewerLoading');
  const $viewerBackBtn = document.getElementById('viewerBackBtn');

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const countProducts = cat => cat.sections.reduce((a, s) => a + s.products.length, 0);
  const countLinked = cat => cat.sections.reduce((a, s) => a + s.products.filter(p => p.link).length, 0);

  function toggleMobileMenu(open) {
    $sidebar.classList.toggle('open', open);
    $backdrop.classList.toggle('open', open);
  }

  function openProductViewer(url, name) {
    $viewerModel.textContent = name || 'Sản phẩm LG';
    $viewerUrl.textContent = url;
    $viewerExtLink.href = url;
    $viewerLoading.style.display = 'flex';
    $viewerFrame.src = url;
    $viewerModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeProductViewer() {
    $viewerModal.hidden = true;
    $viewerFrame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  $viewerFrame.addEventListener('load', () => {
    if ($viewerFrame.src && $viewerFrame.src !== 'about:blank') {
      $viewerLoading.style.display = 'none';
    }
  });
  $viewerBackBtn.addEventListener('click', closeProductViewer);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$viewerModal.hidden) closeProductViewer();
      else if ($sidebar.classList.contains('open')) toggleMobileMenu(false);
    }
  });

  function renderSidebar() {
    $folders.innerHTML = DATA.map(cat => {
      const total = countProducts(cat);
      const active = state.catId === cat.id ? ' active' : '';
      const subText = total > 0 ? `${total} model` : 'Đang cập nhật';
      return `
        <button type="button" class="folder-card${active}" data-cat="${esc(cat.id)}">
          <span class="folder-icon">${CAT_ICON[cat.id] || ''}</span>
          <span class="folder-meta">
            <span class="folder-name">${esc(cat.name)}</span>
            <span class="folder-count">${esc(subText)}</span>
          </span>
        </button>
      `;
    }).join('');

    if ($mobileCatStrip) {
      $mobileCatStrip.innerHTML = DATA.map(cat => {
        const active = state.catId === cat.id ? ' active' : '';
        return `<button type="button" class="mcat-pill${active}" data-cat="${esc(cat.id)}">${CAT_ICON[cat.id] || ''}<span>${esc(cat.name)}</span></button>`;
      }).join('');
    }
  }

  function imgCropStyle(c) {
    if (!c) return '';
    const [l, t, r, b] = c;
    const vw = Math.max(0.01, 1 - l - r);
    const vh = Math.max(0.01, 1 - t - b);
    return `position:absolute;max-width:none;max-height:none;width:${(100 / vw).toFixed(2)}%;height:${(100 / vh).toFixed(2)}%;left:${(-l / vw * 100).toFixed(2)}%;top:${(-t / vh * 100).toFixed(2)}%;`;
  }

  function renderFilterPills(cat) {
    const allProds = cat.sections.flatMap(s => s.products);
    const cnt = st => allProds.filter(p => (p.stickers || []).includes(st)).length;
    const pills = [
      { id: 'all', label: `Tất cả (${allProds.length})` },
      { id: 'hot', label: `HOT (${cnt('hot')})`, n: cnt('hot') },
      { id: 'new', label: `NEW! (${cnt('new')})`, n: cnt('new') },
      { id: 'new2026', label: `NEW 2026 (${cnt('new2026')})`, n: cnt('new2026') },
      { id: 'new2027', label: `NEW 2027 (${cnt('new2027')})`, n: cnt('new2027') },
      { id: 'soon', label: `COMING SOON (${cnt('soon')})`, n: cnt('soon') },
    ].filter(f => f.id === 'all' || f.n > 0);

    return `<div class="filter-pills">${pills.map(f => `<button type="button" class="filter-pill${state.filter === f.id ? ' active' : ''}" data-filter="${f.id}">${esc(f.label)}</button>`).join('')}</div>`;
  }

  function matchesFilter(p) {
    if (['hot', 'new', 'new2026', 'new2027', 'soon'].includes(state.filter) && !(p.stickers || []).includes(state.filter)) return false;
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      const hay = (p.name.join(' ') + ' ' + (p.specs || []).join(' ')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // Compute balanced 12-column Bento spans so small sub-categories sit side-by-side without empty right space
  function renderBentoSections(rawSections) {
    const nonEmpty = rawSections.filter(s => s.items.length > 0);
    if (!nonEmpty.length) return '';

    const spans = new Array(nonEmpty.length).fill(12);
    let i = 0;
    while (i < nonEmpty.length) {
      const a = nonEmpty[i].items.length;
      const b = (i + 1 < nonEmpty.length) ? nonEmpty[i + 1].items.length : 99;
      if (a + b <= 5) {
        // Pair two small sections across 12 columns proportionally (min 4 cols each)
        let sa = Math.round((a / (a + b)) * 12);
        sa = Math.max(4, Math.min(8, sa));
        spans[i] = sa;
        spans[i + 1] = 12 - sa;
        i += 2;
      } else {
        spans[i] = 12;
        i += 1;
      }
    }

    return `<div class="bento-sections">${nonEmpty.map((sec, idx) => {
      const sp = spans[idx];
      const n = sec.items.length;
      const colsStyle = (sp < 12 || (n >= 3 && n <= 6))
        ? ` style="grid-template-columns:repeat(${n}, minmax(0, 1fr));"`
        : '';
      return `
        <section class="subcat-block" style="grid-column: span ${sp};">
          <div class="subcat-head">
            <span class="red-bar"></span>
            <h3 class="subcat-title">${esc(sec.title)}</h3>
            <span class="subcat-count">${sec.items.length}</span>
          </div>
          <div class="product-grid"${colsStyle}>${sec.items.map(renderProductCard).join('')}</div>
        </section>
      `;
    }).join('')}</div>`;
  }

  function renderSlide169(cat) {
    const sl = cat.slide169;
    const total = countProducts(cat);
    const linked = countLinked(cat);

    if (isMobileViewport()) {
      const mobileSegs = cat.sections.map(sec => {
        const items = sec.products.filter(matchesFilter);
        if (!items.length) return '';
        const itemsHtml = items.map(p => {
          const stickersHtml = p.stickers && p.stickers.length
            ? `<div class="mslide-stickers">${p.stickers.map(st => `<img class="sticker-badge" src="${STICKER_SRC[st]}" alt="${STICKER_ALT[st]}">`).join('')}</div>`
            : '';
          const dmxHtml = p.dmx ? `<img class="mslide-dmx" src="assets/stickers/dmx.png" alt="ĐMX">` : '';
          const specsHtml = p.specs && p.specs.length
            ? `<div class="mslide-specs">${p.specs.map(sp => `<span>${esc(sp)}</span>`).join(' · ')}</div>`
            : '';
          const nameMain = esc(p.name[0] || '');
          const nameSub = p.name.length > 1 ? `<span class="mslide-sub">${esc(p.name.slice(1).join(' · '))}</span>` : '';
          const inner = `${dmxHtml}${stickersHtml}${renderStageGrid(p)}${specsHtml}<div class="mslide-name">${nameMain}${nameSub}</div>`;
          return p.link
            ? `<a class="mslide-item has-link" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name.join(' '))}">${inner}</a>`
            : `<div class="mslide-item no-link">${inner}</div>`;
        }).join('');
        return `
          <section class="mslide-seg">
            <div class="mslide-seg-head">
              <span class="mslide-bar"></span>
              <h3 class="mslide-seg-title">${esc(sec.title)}</h3>
            </div>
            <div class="mslide-seg-grid">${itemsHtml}</div>
          </section>
        `;
      }).join('');

      $content.innerHTML = `
        <div class="slide-frame-outer">
          <div class="slide-filter-bar">
            ${renderFilterPills(cat)}
            <span style="font-size:11.5px;color:var(--lg-mid-2);"><strong>${total}</strong> model · <strong>${linked}</strong> link</span>
          </div>
          <div class="mslide-sheet">
            <div class="mslide-header">
              <h2 class="mslide-title">${esc(cat.title)}</h2>
              ${sl.hasDmx ? '<div class="mslide-dmx-legend"><img src="assets/stickers/dmx.png" alt="DMX"><span>* Chỉ có ở DMX</span></div>' : ''}
            </div>
            ${mobileSegs || '<div class="empty-state"><h3>Chưa có dữ liệu sản phẩm</h3></div>'}
          </div>
        </div>
      `;
      return;
    }

    if (state.filter !== 'all') {
      const filteredSecs = cat.sections.map(sec => ({ title: sec.title, items: sec.products.filter(matchesFilter) }));
      const bentoHtml = renderBentoSections(filteredSecs);

      $content.innerHTML = `
        <div class="catalog-container">
          <div class="cat-header-card">
            ${renderFilterPills(cat)}
            <span class="cat-header-meta-line"><strong>${total}</strong> model · <strong>${linked}</strong> model có link LG.com</span>
          </div>
          ${bentoHtml || '<div class="empty-state"><h3>Không có sản phẩm phù hợp</h3></div>'}
        </div>
      `;
      return;
    }

    const dmxLegendHtml = sl.hasDmx
      ? `<div class="slide-dmx-legend"><img src="assets/stickers/dmx.png" alt="DMX"><span>* Chỉ có ở DMX</span></div>`
      : '';

    const headersHtml = sl.headers.map(h => `
      <div class="slide-red-bar" style="left:${h.bar[0]}%;top:${h.bar[1]}%;width:calc(${Math.max(0.28, h.bar[2])} * var(--u));height:${h.bar[3]}%;"></div>
      <div class="slide-hdr-text" style="left:calc(${h.bar[0]}% + ${(h.tb[0] - h.bar[0]).toFixed(2)} * var(--u));top:${h.tb[1]}%;">${esc(h.title)}</div>
    `).join('');

    const linesHtml = sl.lines.map(ln => `
      <div class="slide-line" style="left:${ln[0]}%;top:${ln[1]}%;width:${ln[2]}%;"></div>
    `).join('');

    // Compute tight, non-overlapping hotspot boxes around each product (exclude wide invisible text boxes & wide transparent bg image28.png)
    const hsBoxes = sl.products.map(p => {
      const s = p.s;
      const coreEls = s.els.length > 1 ? s.els.filter(e => e.f !== 'image28.png') : s.els;
      const x0 = Math.max(0.2, Math.min(...coreEls.map(e => e.b[0])));
      const x1 = Math.min(99.8, Math.max(...coreEls.map(e => e.b[0] + e.b[2])));
      const y0 = Math.min(...coreEls.map(e => e.b[1]));
      const y1 = Math.max(...coreEls.map(e => e.b[1] + e.b[3]), ...(s.lbl ? [s.lbl.b[1] + Math.min(s.lbl.b[3], 4.0)] : []));
      const pcx = (x0 + x1) / 2;
      return { x0, y0, x1, y1, pcx };
    });

    // Split any transparent-PNG margin overlap between side-by-side neighbors on the same row
    for (let i = 0; i < hsBoxes.length; i++) {
      for (let j = i + 1; j < hsBoxes.length; j++) {
        const a = hsBoxes[i], b = hsBoxes[j];
        const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
        if (oy > 4 && ox > 0) {
          const left = (a.x0 + a.x1) <= (b.x0 + b.x1) ? a : b;
          const right = left === a ? b : a;
          const mid = (left.x1 + right.x0) / 2;
          left.x1 = Math.max(left.x0 + 1, mid - 0.15);
          right.x0 = Math.min(right.x1 - 1, mid + 0.15);
        }
      }
    }

    // Position sub-elements locked at 100% normal size (--u) around each product's horizontal center pcx%
    const boxStyle = (b, pcx) =>
      `left:calc(${pcx.toFixed(2)}% + ${(b[0] - pcx).toFixed(2)} * var(--u));top:${b[1]}%;width:calc(${b[2]} * var(--u));height:${b[3]}%;`;

    const productsHtml = sl.products.map((p, idx) => {
      const s = p.s;
      const hb = hsBoxes[idx];
      const pcx = hb.pcx;
      const elsHtml = s.els.map(el => {
        const st = imgCropStyle(el.c);
        return `<div class="slide-el-abs" style="${boxStyle(el.b, pcx)}"><img src="assets/products/${esc(el.f)}" alt="${esc(p.name.join(' '))}"${st ? ` style="${st}"` : ''}></div>`;
      }).join('');

      const lblHtml = s.lbl
        ? `<div class="slide-lbl-abs" style="${boxStyle(s.lbl.b, pcx)}">${s.lbl.t.map(t => `<span>${esc(t)}</span>`).join('')}</div>`
        : '';

      const specsHtml = s.specs.map(sp => `
        <div class="slide-spec-abs" style="left:calc(${pcx.toFixed(2)}% + ${(sp.b[0] - pcx).toFixed(2)} * var(--u));top:${sp.b[1]}%;width:calc(${sp.b[2]} * var(--u));">${esc(sp.t)}</div>
      `).join('');

      const marksHtml = s.marks.map(m => `
        <div class="slide-mark-abs${m.k !== 'dmx' ? ' is-sticker' : ''}" style="${boxStyle(m.b, pcx)}"><img src="${STICKER_SRC[m.k]}" alt="${STICKER_ALT[m.k]}"></div>
      `).join('');

      const hsStyle = boxStyle([hb.x0, hb.y0, hb.x1 - hb.x0, hb.y1 - hb.y0], pcx);

      const hotspot = p.link
        ? `<a class="slide-hotspot" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name.join(' '))}" style="${hsStyle}" title="${esc(p.name.join(' '))} — Xem trên LG.com"></a>`
        : `<div class="slide-hotspot no-link" style="${hsStyle}" title="${esc(p.name.join(' '))} (Chưa có link LG.com)"></div>`;

      return `<div class="slide-prod-group">${elsHtml}${specsHtml}${lblHtml}${marksHtml}${hotspot}</div>`;
    }).join('');

    const emptyHtml = !sl.products.length
      ? `<div class="slide-empty-note"><h3>Chưa có dữ liệu sản phẩm trong slide gốc</h3><p>Slide "${esc(cat.title)}" trong file PowerPoint hiện chưa có hình ảnh hay model sản phẩm nào.</p></div>`
      : '';

    $content.innerHTML = `
      <div class="slide-frame-outer">
        <div class="slide-filter-bar">
          ${renderFilterPills(cat)}
          <span style="font-size:12px;color:var(--lg-mid-2);"><strong>${total}</strong> model · <strong>${linked}</strong> model có link LG.com</span>
        </div>
        <div class="mobile-slide-hint">↔ Vuốt ngang để xem toàn bộ slide 16:9 hoặc chuyển sang <strong>Dạng Lưới</strong></div>
        <div class="slide-scroll-wrap">
          <div class="slide-canvas" data-cat="${esc(cat.id)}">
            <div class="slide-top-title">${esc(cat.title)}</div>
            ${dmxLegendHtml}
            ${linesHtml}
            ${headersHtml}
            ${productsHtml}
            ${emptyHtml}
          </div>
        </div>
        <div class="slide-caption-bar">
          <span>Hiển thị đúng bố cục <strong>16:9</strong> từ PowerPoint gốc · Chọn sticker ở trên để lọc nổi bật sản phẩm</span>
          <span>Click vào sản phẩm để mở trang LG.com ngay trong tab hiện tại</span>
        </div>
      </div>
    `;
  }

  function renderStageGrid(p) {
    const mobile = isMobileViewport();
    const maxW = mobile ? 128 : 165, maxH = mobile ? 108 : 140;
    let w = maxW, h = w / p.ar;
    if (h > maxH) { h = maxH; w = h * p.ar; }
    const elsHtml = p.els.map(el => {
      const st = imgCropStyle(el.c);
      return `<div class="stage-el" style="left:${el.x}%;top:${el.y}%;width:${el.w}%;height:${el.h}%;"><img src="assets/products/${esc(el.f)}" alt="${esc(p.name.join(' '))}" loading="lazy"${st ? ` style="${st}"` : ''}></div>`;
    }).join('');
    return `<div class="product-stage-wrap"><div class="product-stage" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;">${elsHtml}</div></div>`;
  }

  function renderProductCard(p) {
    const stickersHtml = p.stickers && p.stickers.length
      ? `<div class="sticker-rack">${p.stickers.map(st => `<img class="sticker-badge" src="${STICKER_SRC[st]}" alt="${STICKER_ALT[st]}">`).join('')}</div>`
      : '';
    const dmxHtml = p.dmx ? `<img class="dmx-badge" src="assets/stickers/dmx.png" alt="Chỉ có ở ĐMX">` : '';
    const specsHtml = p.specs && p.specs.length
      ? `<div class="product-specs">${p.specs.map(sp => `<span class="spec-chip">${esc(sp)}</span>`).join('')}</div>`
      : '';
    const nameMain = esc(p.name[0] || '');
    const nameSub = p.name.length > 1 ? `<span class="product-name-sub">${esc(p.name.slice(1).join(' · '))}</span>` : '';
    const linkRow = p.link
      ? `<div class="product-link-row has-link"><span>Xem trên LG.com</span></div>`
      : `<div class="product-link-row no-link-row"><span>Chưa gắn link LG.com</span></div>`;
    const inner = `${dmxHtml}${stickersHtml}${renderStageGrid(p)}${specsHtml}<div class="product-name">${nameMain}${nameSub}</div>${linkRow}`;
    return p.link
      ? `<a class="product-card" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name.join(' '))}">${inner}</a>`
      : `<div class="product-card no-link">${inner}</div>`;
  }

  function renderGrid(cat) {
    const total = countProducts(cat);
    const linked = countLinked(cat);
    const filteredSecs = cat.sections.map(sec => ({ title: sec.title, items: sec.products.filter(matchesFilter) }));
    const bentoHtml = renderBentoSections(filteredSecs);

    $content.innerHTML = `
      <div class="catalog-container">
        <div class="cat-header-card">
          ${renderFilterPills(cat)}
          <span class="cat-header-meta-line"><strong>${total}</strong> model · <strong>${linked}</strong> model có link LG.com</span>
        </div>
        ${bentoHtml || '<div class="empty-state"><h3>Không có sản phẩm phù hợp</h3></div>'}
      </div>
    `;
  }

  function renderSearchAll() {
    const q = state.search.trim();
    $topbarTitle.textContent = `Tìm kiếm: "${q}"`;
    $backBtn.style.display = 'inline-flex';
    const matchedSecs = DATA.map(cat => ({
      title: cat.name,
      items: cat.sections.flatMap(s => s.products.filter(matchesFilter)),
    }));
    const bentoHtml = renderBentoSections(matchedSecs);
    $content.innerHTML = `<div class="catalog-container">${bentoHtml || `<div class="empty-state"><h3>Không tìm thấy "${esc(q)}"</h3></div>`}</div>`;
  }

  function render() {
    renderSidebar();
    $btnSlide.classList.toggle('active', state.mode === 'slide');
    $btnGrid.classList.toggle('active', state.mode === 'grid');

    if (state.search.trim()) {
      renderSearchAll();
      return;
    }

    const cat = DATA.find(c => c.id === state.catId) || DATA[0];
    $topbarTitle.textContent = cat.title;
    $backBtn.style.display = cat.id === 'tv' ? 'none' : 'inline-flex';

    if (state.mode === 'slide') renderSlide169(cat);
    else renderGrid(cat);
  }

  function selectCategory(catId) {
    state.catId = catId;
    state.filter = 'all';
    state.search = '';
    $searchInput.value = '';
    window.location.hash = `#cat=${catId}`;
    toggleMobileMenu(false);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncFromHash() {
    const h = window.location.hash;
    if (h.startsWith('#cat=')) {
      const id = h.slice(5);
      if (DATA.some(c => c.id === id)) {
        state.catId = id;
        render();
        return;
      }
    }
    state.catId = 'tv';
    render();
  }

  document.addEventListener('click', e => {
    const viewerLink = e.target.closest('[data-viewer-url]');
    if (viewerLink) {
      e.preventDefault();
      openProductViewer(viewerLink.getAttribute('data-viewer-url'), viewerLink.getAttribute('data-viewer-name'));
      return;
    }
    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) { selectCategory(catBtn.getAttribute('data-cat')); return; }
    const filterBtn = e.target.closest('[data-filter]');
    if (filterBtn) { state.filter = filterBtn.getAttribute('data-filter'); render(); }
  });

  $btnSlide.addEventListener('click', () => { state.mode = 'slide'; state.search = ''; $searchInput.value = ''; render(); });
  $btnGrid.addEventListener('click', () => { state.mode = 'grid'; render(); });
  let lastMobile = isMobileViewport();
  window.addEventListener('resize', () => {
    const nowMobile = isMobileViewport();
    if (nowMobile !== lastMobile) {
      lastMobile = nowMobile;
      render();
    }
  });
  $backBtn.addEventListener('click', () => selectCategory('tv'));
  document.getElementById('brandHomeBtn').addEventListener('click', () => selectCategory('tv'));
  document.getElementById('topbarBrandBtn').addEventListener('click', () => selectCategory('tv'));
  document.getElementById('mobileMenuBtn').addEventListener('click', () => toggleMobileMenu(true));
  document.getElementById('sidebarClose').addEventListener('click', () => toggleMobileMenu(false));
  $backdrop.addEventListener('click', () => toggleMobileMenu(false));
  $searchInput.addEventListener('input', e => { state.search = e.target.value; render(); });

  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
})();
