/* LG Smart Home Ecosystem Advisor & Official Spec Comparison Tool */
(function () {
  const DATA = window.LINEUP || [];
  const SPECS = window.LG_SPECS || {};
  const STICKER_SRC = {
    hot: 'assets/stickers/hot.png',
    new: 'assets/stickers/new.png',
    new2026: 'assets/stickers/new2026.png',
    soon: 'assets/stickers/soon.png',
  };
  const STICKER_LABEL = { hot: 'HOT', new: 'NEW!', new2026: 'NEW 2026', soon: 'COMING SOON' };

  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtPrice = n => n ? new Intl.NumberFormat('vi-VN').format(n) + ' ₫' : 'Chưa công bố';

  function getSpec(p) {
    return SPECS[p.name[0].trim()] || SPECS[p.name.join(' ').trim()] || null;
  }

  function allProductsOf(catId) {
    const cat = DATA.find(c => c.id === catId);
    if (!cat) return [];
    const list = [];
    for (const s of cat.sections) {
      for (const p of s.products) list.push({ ...p, catId, catName: cat.name, subcat: s.title });
    }
    return list;
  }

  function renderThumb(p) {
    const maxW = 136, maxH = 112;
    let w = maxW, h = w / (p.ar || 1);
    if (h > maxH) { h = maxH; w = h * (p.ar || 1); }
    const elsHtml = (p.els || []).map(el => {
      let st = '';
      if (el.c) {
        const [l, t, r, b] = el.c;
        const vw = Math.max(0.01, 1 - l - r), vh = Math.max(0.01, 1 - t - b);
        st = ` style="position:absolute;max-width:none;max-height:none;width:${(100 / vw).toFixed(2)}%;height:${(100 / vh).toFixed(2)}%;left:${(-l / vw * 100).toFixed(2)}%;top:${(-t / vh * 100).toFixed(2)}%;"`;
      }
      return `<div class="stage-el" style="left:${el.x}%;top:${el.y}%;width:${el.w}%;height:${el.h}%;"><img src="assets/products/${esc(el.f)}" alt="${esc(p.name[0])}" loading="lazy"${st}></div>`;
    }).join('');
    return `<div class="addon-thumb-wrap"><div class="product-stage" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;">${elsHtml}</div></div>`;
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    if (document.getElementById('ecoModal').hidden && document.getElementById('compareModal').hidden) {
      document.body.style.overflow = '';
    }
  }

  /* =========================================================================
     1. LG SMART HOME ECOSYSTEM ADVISOR (Prioritizes HOT & NEW models)
     ========================================================================= */
  const ROOM_SLOTS = [
    { id: 'tv', label: 'Phòng khách · TV', catId: 'tv', filter: () => true },
    { id: 'loa', label: 'Phòng khách · Âm thanh', catId: 'loa', filter: () => true },
    { id: 'tu-lanh', label: 'Phòng bếp · Tủ lạnh', catId: 'tu-lanh', filter: p => !/tủ đông/i.test(p.subcat) },
    { id: 'may-giat', label: 'Giặt sấy · Chăm sóc quần áo', catId: 'may-giat', filter: () => true },
    { id: 'bep', label: 'Bếp & Dọn dẹp · Rửa bát / Lò vi sóng / Hút bụi', catId: 'may-rua-bat', filter: p => !/máy lọc nước/i.test(p.subcat) },
  ];

  let ecoState = {
    homeType: 'house',     // 'apt' | 'house' | 'villa'
    tier: 'balanced',      // 'flagship' | 'balanced' | 'value'
    rooms: new Set(['tv', 'loa', 'tu-lanh', 'may-giat', 'bep']),
    altIndex: {},          // slotId -> index in ranked list
  };

  function scoreProduct(p, homeType, tier) {
    let score = 0;
    const st = p.stickers || [];
    const sp = getSpec(p);
    const price = sp && sp.price ? sp.price : 0;
    const text = (p.name.join(' ') + ' ' + p.subcat + ' ' + (sp ? sp.title : '')).toLowerCase();

    // Strong priority for HOT & NEW models per user requirement
    if (st.includes('hot')) score += 48;
    if (st.includes('new2026')) score += 44;
    if (st.includes('new')) score += 40;
    if (st.includes('soon')) score -= 18; // Coming soon deprioritized vs ready-to-buy HOT/NEW
    if (p.link) score += 12;
    if (sp && Object.keys(sp.specs || {}).length > 0) score += 8;

    // Tier matching
    const isFlagship = /oled evo|w6|g6|c6|micro rgb|s95ar|sg10ty|instaview|washtower|f53egr|f56bg|f2520|f2515|truesteam|a9t-ultra/i.test(text) || price >= 35000000;
    const isValue = /nano|qned70|s20a|s30a|s60t|ngăn đá trên|lồng đứng|fb1209|ms2032|vk8320|grab|mini|budslite/i.test(text) || (price > 0 && price <= 14000000);
    const isMid = !isFlagship && !isValue;

    if (tier === 'flagship') score += isFlagship ? 32 : (isMid ? 10 : -8);
    else if (tier === 'balanced') score += isMid ? 26 : (isFlagship ? 16 : 8);
    else if (tier === 'value') score += isValue ? 32 : (isMid ? 12 : -10);

    // Home size / household capacity matching
    if (homeType === 'apt') {
      if (/ngăn đá dưới|f40bg|f50bg|s20a|sc9s|s70ty|s60t|qned80|qned81|oled b6|fx1412|fx1411|fx1410|fb1209|ms2032|a9-ace/i.test(text)) score += 18;
    } else if (homeType === 'house') {
      if (/french door|f53|f56|f51|oled evo c6|qned86|sc9s|s70ty|s60tr|wt1410|fx1414|fx1413|ldt14|ms2535/i.test(text)) score += 18;
    } else if (homeType === 'villa') {
      if (/w6|g6|c6|qned90|micro rgb|s95ar|stage501|lfd61|lfb61|f58|gr-x257|lsi63|wt2517|f2520|f2515|ldt14|a9t-ultra|ms3032/i.test(text)) score += 22;
    }

    // Explicit flagship / house / villa hero priority: F53EGR for Refrigerator
    if (p.catId === 'tu-lanh' && p.name[0].trim().toUpperCase() === 'F53EGR') {
      if (tier === 'flagship' || homeType === 'house' || homeType === 'villa') score += 45;
    }

    return score;
  }

  function getRankedForSlot(slot) {
    const candidates = allProductsOf(slot.catId).filter(slot.filter);
    return candidates
      .map(p => ({ p, score: scoreProduct(p, ecoState.homeType, ecoState.tier) }))
      .sort((a, b) => b.score - a.score)
      .map(x => x.p);
  }

  function reasonText(p) {
    const tags = [];
    if ((p.stickers || []).includes('hot')) tags.push('Sản phẩm bán chạy HOT');
    if ((p.stickers || []).includes('new2026')) tags.push('Model mới 2026');
    if ((p.stickers || []).includes('new')) tags.push('Sản phẩm mới ra mắt');
    const sp = getSpec(p);
    if (sp && sp.specs) {
      const firstKey = Object.keys(sp.specs)[0];
      if (firstKey) tags.push(sp.specs[firstKey]);
    }
    return tags.slice(0, 2).join(' · ') || p.subcat;
  }

  function renderEcosystem() {
    const $body = document.getElementById('ecoBody');
    const homeOpts = [
      { id: 'apt', icon: '🏢', title: 'Căn hộ / Chung cư', sub: '1–3 người · Gọn gàng, tinh tế' },
      { id: 'house', icon: '🏠', title: 'Nhà phố / Gia đình', sub: '3–5 người · Cân bằng công năng' },
      { id: 'villa', icon: '🏡', title: 'Biệt thự / Đại gia đình', sub: '5+ người · Dung tích & màn hình lớn' },
    ];
    const tierOpts = [
      { id: 'flagship', icon: '💎', title: 'Cao cấp / Flagship', sub: 'Công nghệ AI & thiết kế đỉnh cao' },
      { id: 'balanced', icon: '⭐', title: 'Cân bằng / Bán chạy', sub: 'Ưu tiên model HOT được chọn nhiều nhất' },
      { id: 'value', icon: '💡', title: 'Tối ưu ngân sách', sub: 'Hiệu năng bền bỉ, giá hợp lý' },
    ];

    const selectedSlots = ROOM_SLOTS.filter(s => ecoState.rooms.has(s.id));
    let totalPrice = 0, pricedCount = 0;

    const recCards = selectedSlots.map(slot => {
      const ranked = getRankedForSlot(slot);
      if (!ranked.length) return '';
      const idx = (ecoState.altIndex[slot.id] || 0) % Math.min(5, ranked.length);
      const p = ranked[idx];
      const sp = getSpec(p);
      if (sp && sp.price) { totalPrice += sp.price; pricedCount++; }

      const badges = (p.stickers || []).map(st => `<span class="eco-tag eco-tag--${st}">${STICKER_LABEL[st] || st}</span>`).join('');
      const topSpecs = sp && sp.specs
        ? Object.entries(sp.specs).slice(0, 3).map(([k, v]) => `<li><strong>${esc(k.replace(/^[^-]+-\s*/, ''))}:</strong> ${esc(v)}</li>`).join('')
        : `<li><strong>Phân khúc:</strong> ${esc(p.subcat)}</li>`;

      const top3Codes = ranked.slice(0, 3).map(x => x.name[0].trim()).join('|');

      return `
        <div class="eco-card">
          <div class="eco-card-top">
            <span class="eco-room-badge">${esc(slot.label)}</span>
            <div class="eco-tags">${badges}</div>
          </div>
          ${renderThumb(p)}
          <div class="eco-model">${esc(p.name[0])}</div>
          <div class="eco-full-title">${esc(sp && sp.title ? sp.title : p.name.join(' · '))}</div>
          <div class="eco-price">${sp && sp.price ? fmtPrice(sp.price) : 'Giá tham khảo: Xem trên LG.com'}</div>
          <div class="eco-reason">${esc(reasonText(p))}</div>
          <ul class="eco-spec-list">${topSpecs}</ul>
          <div class="eco-card-actions">
            ${p.link ? `<a class="eco-btn-primary" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name[0])}">Xem trên LG.com</a>` : '<span class="eco-btn-disabled">Chưa có link</span>'}
            <button type="button" class="eco-btn-ghost" data-eco-swap="${slot.id}" title="Xem gợi ý khác phù hợp">↻ Đổi mẫu</button>
            <button type="button" class="eco-btn-ghost" data-eco-compare="${slot.catId}" data-eco-models="${esc(top3Codes)}" title="So sánh Top 3 mẫu gợi ý">⚖️ So sánh</button>
          </div>
        </div>
      `;
    }).join('');

    $body.innerHTML = `
      <div class="eco-controls">
        <div class="eco-group">
          <div class="eco-step-lbl">1. Loại không gian &amp; Quy mô gia đình</div>
          <div class="eco-choice-row">
            ${homeOpts.map(o => `
              <button type="button" class="eco-choice${ecoState.homeType === o.id ? ' active' : ''}" data-eco-home="${o.id}">
                <span class="eco-choice-ico">${o.icon}</span>
                <span><strong>${o.title}</strong><small>${o.sub}</small></span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="eco-group">
          <div class="eco-step-lbl">2. Phân khúc đầu tư</div>
          <div class="eco-choice-row">
            ${tierOpts.map(o => `
              <button type="button" class="eco-choice${ecoState.tier === o.id ? ' active' : ''}" data-eco-tier="${o.id}">
                <span class="eco-choice-ico">${o.icon}</span>
                <span><strong>${o.title}</strong><small>${o.sub}</small></span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="eco-group">
          <div class="eco-step-lbl">3. Khu vực muốn trang bị trong nhà</div>
          <div class="eco-room-pills">
            ${ROOM_SLOTS.map(s => `
              <button type="button" class="eco-room-pill${ecoState.rooms.has(s.id) ? ' active' : ''}" data-eco-room="${s.id}">
                ${ecoState.rooms.has(s.id) ? '✓ ' : '+ '}${esc(s.label)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="eco-summary-bar">
        <div>
          <strong>Combo Hệ sinh thái LG đề xuất (${selectedSlots.length} thiết bị)</strong>
          <span class="eco-summary-note">Ưu tiên các mẫu HOT &amp; NEW 2026 phù hợp nhất với nhu cầu của bạn</span>
        </div>
        <div class="eco-total-box">
          <span class="eco-total-lbl">Tổng giá tham khảo (${pricedCount}/${selectedSlots.length} mẫu có giá web)</span>
          <span class="eco-total-val">${totalPrice > 0 ? fmtPrice(totalPrice) : 'Liên hệ / Xem LG.com'}</span>
        </div>
      </div>

      <div class="eco-grid">${recCards || '<div class="empty-state">Hãy chọn ít nhất 1 khu vực muốn trang bị ở trên.</div>'}</div>
    `;
  }

  /* =========================================================================
     2. SIDE-BY-SIDE MODEL COMPARISON (Official LG.com/vn Specs)
     ========================================================================= */
  let cmpState = {
    catId: 'tv',
    selected: [], // up to 4 model keys (p.name[0])
    diffOnly: false,
  };

  function defaultCompareFor(catId) {
    const list = allProductsOf(catId);
    // Pick top 3 HOT/NEW models that have official specs
    const ranked = [...list].sort((a, b) => {
      const sa = (a.stickers.includes('hot') ? 3 : 0) + (a.stickers.includes('new2026') || a.stickers.includes('new') ? 2 : 0) + (getSpec(a) && Object.keys(getSpec(a).specs || {}).length ? 4 : 0);
      const sb = (b.stickers.includes('hot') ? 3 : 0) + (b.stickers.includes('new2026') || b.stickers.includes('new') ? 2 : 0) + (getSpec(b) && Object.keys(getSpec(b).specs || {}).length ? 4 : 0);
      return sb - sa;
    });
    return ranked.slice(0, 3).map(p => p.name[0].trim());
  }

  function cleanSpecKey(k) {
    return k.replace(/^[A-ZÀ-Ỹ\s()&]+\s*-\s*/u, '').trim();
  }

  function renderCompare() {
    const $body = document.getElementById('compareBody');
    const cats = DATA.filter(c => c.sections.length > 0);
    const list = allProductsOf(cmpState.catId);
    if (!cmpState.selected.length) cmpState.selected = defaultCompareFor(cmpState.catId);

    const chosen = cmpState.selected
      .map(code => list.find(p => p.name[0].trim() === code))
      .filter(Boolean);

    // Build unified normalized spec rows across chosen models
    const keyOrder = [];
    const normalizedPerModel = chosen.map(p => {
      const sp = getSpec(p);
      const map = {};
      if (sp && sp.specs) {
        for (const [rawK, v] of Object.entries(sp.specs)) {
          const ck = cleanSpecKey(rawK);
          if (!map[ck]) {
            map[ck] = v;
            if (!keyOrder.includes(ck)) keyOrder.push(ck);
          }
        }
      }
      return map;
    });

    const specRows = keyOrder.map(k => {
      const vals = normalizedPerModel.map(m => m[k] || 'Chưa xác định');
      const unique = new Set(vals);
      const isDiff = unique.size > 1;
      if (cmpState.diffOnly && !isDiff) return '';
      return `
        <tr class="${isDiff ? 'cmp-row-diff' : ''}">
          <th>${esc(k)}</th>
          ${vals.map(v => `<td class="${v === 'Chưa xác định' ? 'cmp-na' : ''}">${esc(v)}</td>`).join('')}
        </tr>
      `;
    }).join('');

    const slotSelectors = [0, 1, 2, 3].map(slotIdx => {
      const cur = cmpState.selected[slotIdx] || '';
      const opts = list.map(p => {
        const code = p.name[0].trim();
        const tag = (p.stickers || []).length ? ` [${p.stickers.map(s => STICKER_LABEL[s] || s).join('/')}]` : '';
        return `<option value="${esc(code)}"${code === cur ? ' selected' : ''}>${esc(code)}${esc(tag)} — ${esc(p.subcat)}</option>`;
      }).join('');
      return `
        <div class="cmp-select-box">
          <label>Model ${slotIdx + 1}${slotIdx >= 2 ? ' (tùy chọn)' : ''}</label>
          <select data-cmp-slot="${slotIdx}">
            <option value="">-- Không chọn --</option>
            ${opts}
          </select>
        </div>
      `;
    }).join('');

    $body.innerHTML = `
      <div class="cmp-toolbar">
        <div class="cmp-cat-tabs">
          ${cats.map(c => `<button type="button" class="cmp-cat-tab${cmpState.catId === c.id ? ' active' : ''}" data-cmp-cat="${c.id}">${esc(c.name)}</button>`).join('')}
        </div>
        <label class="cmp-diff-toggle">
          <input type="checkbox" id="cmpDiffCheck"${cmpState.diffOnly ? ' checked' : ''}>
          <span>Chỉ hiện thông số khác biệt</span>
        </label>
      </div>

      <div class="cmp-selectors">${slotSelectors}</div>

      ${chosen.length >= 2 ? `
        <div class="cmp-table-wrap">
          <table class="cmp-table">
            <thead>
              <tr>
                <th class="cmp-corner">Thông số kỹ thuật<br><small>Nguồn: LG.com/vn</small></th>
                ${chosen.map(p => {
                  const sp = getSpec(p);
                  const badges = (p.stickers || []).map(st => `<span class="eco-tag eco-tag--${st}">${STICKER_LABEL[st] || st}</span>`).join('');
                  return `
                    <th class="cmp-prod-th">
                      <div class="cmp-th-badges">${badges}</div>
                      ${renderThumb(p)}
                      <div class="cmp-th-code">${esc(p.name[0])}</div>
                      <div class="cmp-th-sub">${esc(p.subcat)}</div>
                      <div class="cmp-th-price">${sp && sp.price ? fmtPrice(sp.price) : 'Chưa công bố giá'}</div>
                      ${p.link ? `<a class="eco-btn-primary cmp-th-btn" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name[0])}">Xem trên LG.com</a>` : ''}
                    </th>
                  `;
                }).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Tên đầy đủ (LG.com)</th>
                ${chosen.map(p => { const sp = getSpec(p); return `<td>${esc(sp && sp.title ? sp.title : p.name.join(' '))}</td>`; }).join('')}
              </tr>
              ${specRows || '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--lg-mid-2);">Không có thông số khác biệt hoặc các model chưa có bảng thông số trên LG.com/vn.</td></tr>'}
            </tbody>
          </table>
        </div>
      ` : '<div class="empty-state">Hãy chọn ít nhất 2 model ở trên để bắt đầu so sánh.</div>'}
    `;
  }

  /* =========================================================================
     EVENT WIRING
     ========================================================================= */
  document.getElementById('btnOpenEco').addEventListener('click', () => {
    renderEcosystem();
    openModal('ecoModal');
  });

  document.getElementById('btnOpenCompare').addEventListener('click', () => {
    // Sync compare category with active slide category if available
    const hash = window.location.hash;
    if (hash.startsWith('#cat=')) {
      const cid = hash.slice(5);
      if (DATA.some(c => c.id === cid && c.sections.length > 0)) {
        cmpState.catId = cid;
        cmpState.selected = defaultCompareFor(cid);
      }
    }
    renderCompare();
    openModal('compareModal');
  });

  document.addEventListener('click', e => {
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) { closeModal(closeBtn.getAttribute('data-close-modal')); return; }

    // Click backdrop of addon modal to close
    if (e.target.classList.contains('addon-modal')) { closeModal(e.target.id); return; }

    // Ecosystem controls
    const homeBtn = e.target.closest('[data-eco-home]');
    if (homeBtn) { ecoState.homeType = homeBtn.getAttribute('data-eco-home'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const tierBtn = e.target.closest('[data-eco-tier]');
    if (tierBtn) { ecoState.tier = tierBtn.getAttribute('data-eco-tier'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const roomBtn = e.target.closest('[data-eco-room]');
    if (roomBtn) {
      const r = roomBtn.getAttribute('data-eco-room');
      if (ecoState.rooms.has(r)) ecoState.rooms.delete(r); else ecoState.rooms.add(r);
      renderEcosystem();
      return;
    }

    const swapBtn = e.target.closest('[data-eco-swap]');
    if (swapBtn) {
      const s = swapBtn.getAttribute('data-eco-swap');
      ecoState.altIndex[s] = (ecoState.altIndex[s] || 0) + 1;
      renderEcosystem();
      return;
    }

    const ecoCmpBtn = e.target.closest('[data-eco-compare]');
    if (ecoCmpBtn) {
      cmpState.catId = ecoCmpBtn.getAttribute('data-eco-compare');
      cmpState.selected = ecoCmpBtn.getAttribute('data-eco-models').split('|').filter(Boolean);
      cmpState.diffOnly = false;
      closeModal('ecoModal');
      renderCompare();
      openModal('compareModal');
      return;
    }

    // Compare controls
    const cmpCatBtn = e.target.closest('[data-cmp-cat]');
    if (cmpCatBtn) {
      cmpState.catId = cmpCatBtn.getAttribute('data-cmp-cat');
      cmpState.selected = defaultCompareFor(cmpState.catId);
      renderCompare();
      return;
    }
  });

  document.addEventListener('change', e => {
    if (e.target.matches('[data-cmp-slot]')) {
      const idx = +e.target.getAttribute('data-cmp-slot');
      const val = e.target.value;
      const next = [...cmpState.selected];
      next[idx] = val;
      cmpState.selected = next.filter(Boolean);
      renderCompare();
      return;
    }
    if (e.target.id === 'cmpDiffCheck') {
      cmpState.diffOnly = e.target.checked;
      renderCompare();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!document.getElementById('compareModal').hidden) closeModal('compareModal');
      else if (!document.getElementById('ecoModal').hidden) closeModal('ecoModal');
    }
  });
})();
