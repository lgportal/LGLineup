/* LG Smart Home Ecosystem Advisor & Official Spec Comparison Tool */
(function () {
  const DATA = window.LINEUP || [];
  const SPECS = window.LG_SPECS || {};
  const STICKER_SRC = {
    hot: 'assets/stickers/hot.png',
    new: 'assets/stickers/new.png',
    new2026: 'assets/stickers/new2026.png',
    new2027: 'assets/stickers/new2027.png',
    soon: 'assets/stickers/soon.png',
  };
  const STICKER_LABEL = { hot: 'HOT', new: 'NEW!', new2026: 'NEW 2026', new2027: 'NEW 2027', soon: 'COMING SOON' };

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
    document.body.style.overflow = '';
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
    colorTone: 'all',      // 'all' | 'beige' | 'dark' | 'silver'
    rooms: new Set(['tv', 'loa', 'tu-lanh', 'may-giat', 'bep']),
    altIndex: {},          // slotId -> index in ranked list
  };

  function detectProductColor(p) {
    const sp = getSpec(p);
    const code = p.name[0].trim().toUpperCase();
    const specColor = sp && sp.specs ? Object.entries(sp.specs).filter(([k]) => /màu/i.test(k)).map(([, v]) => v).join(' ') : '';
    const hay = (p.name.join(' ') + ' ' + (sp ? sp.title : '') + ' ' + specColor).toLowerCase();

    if (/màu be|be tự nhiên|kem|beige|xanh\/be|xanh lá.*be|trắng|white|f53egr|f53ega|f51eg|gr-x257bg|lbb33bgmai|wt2517nheg|wt1410nheg|rx12vhp5wb|rb09nhp5w|fx1411n5wb|fx1410n5wb|fb1209s5w|ldt14bga3|ms2535gik|ms2032gik|lof16bgm|c30wh|stanbyme/i.test(hay + ' ' + code)) {
      if (/xanh\/be|nheg/i.test(hay + ' ' + code)) return { tone: 'beige', label: 'Xanh / Be tự nhiên', hex: '#D8CDBB' };
      if (/trắng|white|nhp5w|s5w|c30wh|lof16/i.test(hay + ' ' + code)) return { tone: 'beige', label: 'Trắng / Kem sáng', hex: '#F3EFE8' };
      return { tone: 'beige', label: 'Be / Kem sang trọng', hex: '#E3D7C5' };
    }
    if (/bạc|silver|inox|xám nhạt|svma|svm|t39sv|t33sv|t30sv|ldt14sva4|vhp5s|n5s|a9-ace/i.test(hay + ' ' + code)) {
      return { tone: 'silver', label: 'Bạc / Xám Inox', hex: '#AEB3B8' };
    }
    if (/xám|xanh đen|graphite|titanium|n5g|s5g|d5g|rntg|sntg|hp5g/i.test(hay + ' ' + code)) {
      return { tone: 'silver', label: 'Xám Titan / Than chì', hex: '#6E7378' };
    }
    return { tone: 'dark', label: 'Đen nhám / Đen bóng', hex: '#232325' };
  }

  function scoreProduct(p, homeType, tier, colorTone) {
    let score = 0;
    const st = p.stickers || [];
    const sp = getSpec(p);
    const price = sp && sp.price ? sp.price : 0;
    const text = (p.name.join(' ') + ' ' + p.subcat + ' ' + (sp ? sp.title : '')).toLowerCase();
    const pColor = detectProductColor(p);

    // Strong priority for HOT & NEW models per user requirement
    if (st.includes('hot')) score += 48;
    if (st.includes('new2027')) score += 46;
    if (st.includes('new2026')) score += 44;
    if (st.includes('new')) score += 40;
    if (st.includes('soon')) score -= 18;
    if (p.link) score += 12;
    if (sp && Object.keys(sp.specs || {}).length > 0) score += 8;

    // Interior color tone matching (strong priority for visible appliances: Fridge, Washer, Kitchen/DW/MWO)
    if (colorTone !== 'all') {
      const isDisplayOrAudio = p.catId === 'tv' || p.catId === 'loa';
      if (pColor.tone === colorTone) {
        score += isDisplayOrAudio ? 18 : 55;
      } else if (!isDisplayOrAudio) {
        score -= 15;
      }
    }

    // Tier matching
    const isFlagship = /oled evo|w6|g6|c6|micro rgb|s95ar|sg10ty|instaview|washtower|f53egr|f56bg|f2520|f2515|truesteam|a9t-ultra/i.test(text) || price >= 35000000;
    const isValue = /nano|qned70|s20a|s30a|s60t|lồng đứng|fb1209|ms2032|vk8320|grab|mini|budslite/i.test(text) || (p.catId !== 'tu-lanh' && price > 0 && price <= 14000000);
    const isMid = !isFlagship && !isValue;

    if (tier === 'flagship') score += isFlagship ? 32 : (isMid ? 10 : -8);
    else if (tier === 'balanced') score += isMid ? 26 : (isFlagship ? 16 : 8);
    else if (tier === 'value') score += isValue ? 32 : (isMid ? 12 : -10);

    // Refrigerator value-tier rule: still prefer modern French Door (F40/F50/F51/F56BG/F56BGA) or Bottom Freezer over basic Top Freezer
    if (p.catId === 'tu-lanh') {
      if (/ngăn đá trên/i.test(p.subcat)) score -= 35;
      if (tier === 'value') {
        if (/f40bg|f50bg|f51eg|f56bg|f56bga/i.test(text)) score += 42;
        else if (/ngăn đá dưới/i.test(p.subcat)) score += 38;
      }
    }

    // Home size / household capacity matching
    if (homeType === 'apt') {
      if (/ngăn đá dưới|f40bg|f50bg|s20a|sc9s|s70ty|s60t|qned80|qned81|oled b6|fx1412|fx1411|fx1410|fb1209|ms2032|a9-ace/i.test(text)) score += 18;
    } else if (homeType === 'house') {
      if (/french door|f53|f56|f51|oled evo c6|qned86|sc9s|s70ty|s60tr|wt1410|fx1414|fx1413|ldt14|ms2535/i.test(text)) score += 18;
    } else if (homeType === 'villa') {
      if (/w6|g6|c6|qned90|micro rgb|s95ar|stage501|lfd61|lfb61|f58|gr-x257|lsi63|wt2517|f2520|f2515|ldt14|a9t-ultra|ms3032/i.test(text)) score += 22;
    }

    // Explicit flagship / house / villa hero priority: F53EGR for Refrigerator (unless user explicitly wants Dark/Silver tone)
    if (p.catId === 'tu-lanh' && p.name[0].trim().toUpperCase() === 'F53EGR') {
      if ((tier === 'flagship' || homeType === 'house' || homeType === 'villa') && (colorTone === 'all' || colorTone === 'beige')) {
        score += 45;
      }
    }

    return score;
  }

  function getRankedForSlot(slot) {
    const candidates = allProductsOf(slot.catId).filter(slot.filter);
    return candidates
      .map(p => ({ p, score: scoreProduct(p, ecoState.homeType, ecoState.tier, ecoState.colorTone) }))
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

    const colorOpts = [
      { id: 'all', title: 'Linh hoạt', sub: 'Ưu tiên công năng & HOT', swatches: ['#E3D7C5', '#232325', '#AEB3B8'] },
      { id: 'beige', title: 'Sáng / Be – Kem', sub: 'Japandi · Minimalist ấm áp', swatches: ['#F3EFE8', '#E3D7C5', '#C7B8A1'] },
      { id: 'dark', title: 'Tối / Đen – Than chì', sub: 'Modern Luxury · Sang trọng', swatches: ['#1B1B1D', '#35363A', '#57595E'] },
      { id: 'silver', title: 'Trung tính / Bạc – Xám', sub: 'Contemporary · Tinh gọn', swatches: ['#D0D4D8', '#A5ABB0', '#6E7378'] },
    ];

    const selectedSlots = ROOM_SLOTS.filter(s => ecoState.rooms.has(s.id));
    let totalPrice = 0, pricedCount = 0;
    const pickedItems = [];

    const recCards = selectedSlots.map(slot => {
      const ranked = getRankedForSlot(slot);
      if (!ranked.length) return '';
      const idx = (ecoState.altIndex[slot.id] || 0) % Math.min(5, ranked.length);
      const p = ranked[idx];
      const sp = getSpec(p);
      const pColor = detectProductColor(p);
      pickedItems.push({ slot, p, pColor });
      if (sp && sp.price) { totalPrice += sp.price; pricedCount++; }

      const badges = (p.stickers || []).map(st => `<span class="eco-tag eco-tag--${st}">${STICKER_LABEL[st] || st}</span>`).join('');
      const topSpecs = sp && sp.specs
        ? Object.entries(sp.specs).slice(0, 3).map(([k, v]) => `<li><strong>${esc(k.replace(/^[^-]+-\s*/, ''))}:</strong> ${esc(v)}</li>`).join('')
        : `<li><strong>Phân khúc:</strong> ${esc(p.subcat)}</li>`;

      return `
        <div class="eco-card">
          <div class="eco-card-top">
            <span class="eco-room-badge">${esc(slot.label)}</span>
            <div class="eco-tags">${badges}</div>
          </div>
          ${renderThumb(p)}
          <div class="eco-model">${esc(p.name[0])}</div>
          <div class="eco-color-pill"><span class="eco-swatch-dot" style="background:${pColor.hex};"></span><span>${esc(pColor.label)}</span></div>
          <div class="eco-full-title">${esc(sp && sp.title ? sp.title : p.name.join(' · '))}</div>
          <div class="eco-price">${sp && sp.price ? fmtPrice(sp.price) : 'Giá tham khảo: Xem trên LG.com'}</div>
          <div class="eco-reason">${esc(reasonText(p))}</div>
          <ul class="eco-spec-list">${topSpecs}</ul>
          <div class="eco-card-actions">
            ${p.link ? `<a class="eco-btn-primary" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name[0])}">Xem trên LG.com</a>` : '<span class="eco-btn-disabled">Chưa có link</span>'}
            <button type="button" class="eco-btn-ghost" data-eco-swap="${slot.id}" title="Xem gợi ý khác phù hợp">↻ Đổi mẫu khác</button>
          </div>
        </div>
      `;
    }).join('');

    // Build Color Harmony Analysis based on selected tone & actual picked appliances
    const colorAdviceMap = {
      all: 'Đang phối theo chế độ linh hoạt: kết hợp các sản phẩm LG chủ lực (HOT & NEW 2026) có bề mặt hoàn thiện trung tính, dễ hòa hợp với nhiều phong cách nội thất.',
      beige: 'Phong cách Sáng / Be – Kem (Japandi / Minimalist): Ưu tiên các thiết bị LG Objet / mặt kính Be & Xanh tự nhiên giúp không gian bếp và giặt sấy ấm áp, liền mạch; TV & Loa viền đen siêu mỏng đóng vai trò điểm nhấn tương phản tinh tế cho phòng khách.',
      dark: 'Phong cách Tối / Đen – Than chì (Modern Luxury): Đồng bộ bề mặt đen nhám & đen bóng trên Tủ lạnh, Máy giặt, Bếp và Hệ thống giải trí phòng khách, tạo chiều sâu sang trọng, sạch sẽ và ít bám dấu vân tay.',
      silver: 'Phong cách Trung tính / Bạc – Xám Inox (Contemporary): Tôn lên vẻ hiện đại, thoáng sáng với chất liệu kim loại bạc & xám titan đồng nhất giữa các khu vực bếp – giặt sấy, dễ phối cùng đá trắng hoặc gỗ sáng.',
    };
    const appliances = pickedItems.filter(x => x.slot.catId !== 'tv' && x.slot.catId !== 'loa');
    const matchedToneCount = ecoState.colorTone === 'all'
      ? pickedItems.length
      : appliances.filter(x => x.pColor.tone === ecoState.colorTone).length + pickedItems.filter(x => x.slot.catId === 'tv' || x.slot.catId === 'loa').length;
    const paletteSwatches = pickedItems.map(x => `<span class="eco-analysis-chip"><span class="eco-swatch-dot" style="background:${x.pColor.hex};"></span><strong>${esc(x.p.name[0])}</strong> · ${esc(x.pColor.label)}</span>`).join('');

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
          <div class="eco-step-lbl">3. Tone màu nội thất ngôi nhà</div>
          <div class="eco-color-row">
            ${colorOpts.map(o => `
              <button type="button" class="eco-choice eco-color-choice${ecoState.colorTone === o.id ? ' active' : ''}" data-eco-color="${o.id}">
                <span class="eco-swatch-stack">${o.swatches.map(c => `<i style="background:${c};"></i>`).join('')}</span>
                <span><strong>${o.title}</strong><small>${o.sub}</small></span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="eco-group">
          <div class="eco-step-lbl">4. Khu vực muốn trang bị trong nhà</div>
          <div class="eco-room-pills">
            ${ROOM_SLOTS.map(s => `
              <button type="button" class="eco-room-pill${ecoState.rooms.has(s.id) ? ' active' : ''}" data-eco-room="${s.id}">
                ${ecoState.rooms.has(s.id) ? '✓ ' : '+ '}${esc(s.label)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      ${pickedItems.length ? `
      <div class="eco-color-analysis">
        <div class="eco-analysis-head">
          <span>🎨 <strong>Phân tích phối màu nội thất</strong></span>
          <span class="eco-harmony-badge">Độ hài hòa tone màu: ${matchedToneCount}/${pickedItems.length} thiết bị</span>
        </div>
        <p class="eco-analysis-desc">${colorAdviceMap[ecoState.colorTone]}</p>
        <div class="eco-analysis-chips">${paletteSwatches}</div>
      </div>
      ` : ''}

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
     EVENT WIRING
     ========================================================================= */
  document.getElementById('btnOpenEco').addEventListener('click', () => {
    renderEcosystem();
    openModal('ecoModal');
  });

  document.addEventListener('click', e => {
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) { closeModal(closeBtn.getAttribute('data-close-modal')); return; }

    if (e.target.classList.contains('addon-modal')) { closeModal(e.target.id); return; }

    const homeBtn = e.target.closest('[data-eco-home]');
    if (homeBtn) { ecoState.homeType = homeBtn.getAttribute('data-eco-home'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const tierBtn = e.target.closest('[data-eco-tier]');
    if (tierBtn) { ecoState.tier = tierBtn.getAttribute('data-eco-tier'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const colorBtn = e.target.closest('[data-eco-color]');
    if (colorBtn) { ecoState.colorTone = colorBtn.getAttribute('data-eco-color'); ecoState.altIndex = {}; renderEcosystem(); return; }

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
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.getElementById('ecoModal').hidden) {
      closeModal('ecoModal');
    }
  });
})();
