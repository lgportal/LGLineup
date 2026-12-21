/* LG Smart Home Ecosystem Advisor — 3 Regions (North/Central/South) + Color Tone + Full 11-Slot Lineup */
(function () {
  const DATA = window.LINEUP || [];
  const SPECS = window.LG_SPECS || {};
  const STICKER_LABEL = {
    hot: 'HOT',
    new: 'NEW!',
    new2026: 'NEW 2026',
    new2027: 'NEW 2027',
    soon: 'COMING SOON',
  };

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
    const maxW = 132, maxH = 108;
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
     ALL 11 SEPARATED PRODUCT SLOTS (NO 5-ITEM LIMIT — TICK ALL = ALL 11!)
     ========================================================================= */
  const ROOM_SLOTS = [
    { id: 'tv', label: '📺 TV', catId: 'tv', filter: () => true },
    { id: 'loa', label: '🔊 Loa thanh / xboom', catId: 'loa', filter: () => true },
    { id: 'tu-lanh', label: '❄️ Tủ lạnh', catId: 'tu-lanh', filter: p => !/tủ đông/i.test(p.subcat) },
    { id: 'may-giat', label: '🫧 Máy giặt / WashTower', catId: 'may-giat', filter: p => !/^máy sấy$/i.test(p.subcat) && !/^rx best/i.test(p.name[0]) },
    { id: 'may-say', label: '💨 Máy sấy / Styler', catId: 'may-giat', filter: p => /^máy sấy$/i.test(p.subcat) || /^rx best/i.test(p.name[0]) },
    { id: 'may-rua-bat', label: '🍽️ Máy rửa chén', catId: 'may-rua-bat', filter: p => /máy rửa bát/i.test(p.subcat) },
    { id: 'lo-vi-song', label: '🔥 Lò vi sóng', catId: 'may-rua-bat', filter: p => /lò vi sóng/i.test(p.subcat) },
    { id: 'may-hut-bui', label: '🧹 Máy hút bụi', catId: 'may-rua-bat', filter: p => /máy hút bụi/i.test(p.subcat) },
    { id: 'may-loc-nuoc', label: '💧 Máy lọc nước', catId: 'may-rua-bat', filter: p => /máy lọc nước/i.test(p.subcat) },
    { id: 'may-lanh', label: '❄️ Máy lạnh', catId: 'may-lanh', advisory: 'ac' },
    { id: 'may-loc-kk', label: '🌬️ Máy lọc không khí', catId: 'may-lanh', advisory: 'air' },
  ];

  const REGION_INFO = {
    north: {
      title: 'Miền Bắc',
      sub: '4 mùa rõ rệt · Nồm ẩm & Bụi mịn',
      summary: 'Khách hàng Miền Bắc ưu tiên độ bền, dung tích trữ thực phẩm lớn và thiết bị chống nồm ẩm – bảo vệ sức khỏe hô hấp: nổi bật là Máy sấy bơm nhiệt / WashTower / Styler, Máy rửa chén hơi nước nóng TrueSteam cho mùa đông, Tủ lạnh French Door lớn và Máy lọc không khí – Hút ẩm.',
      acAdvice: {
        headline: 'Máy lạnh LG 2 chiều Dual Inverter',
        bullets: ['Làm mát mùa hè & sưởi ấm mùa đông rét buốt', 'Tiết kiệm điện Inverter, vận hành êm ái phòng ngủ', 'Chế độ khử ẩm hỗ trợ những ngày nồm ẩm'],
      },
      airAdvice: {
        headline: 'Máy lọc không khí LG PuriCare 360° & Hút ẩm',
        bullets: ['Ưu tiên hàng đầu tại Hà Nội & đô thị Miền Bắc', 'Lọc bụi mịn PM2.5 / PM1.0 mùa Đông – Xuân', 'Kết hợp hút ẩm chống nấm mốc tường & quần áo mùa nồm'],
      },
    },
    central: {
      title: 'Miền Trung',
      sub: 'Nắng gắt gió Lào · Mưa bão & Bền bỉ',
      summary: 'Khách hàng Miền Trung ưu tiên giải pháp chống chọi mùa mưa bão và nắng gắt: phân khúc Cao cấp nổi bật với Tháp giặt sấy WashTower, phân khúc phổ thông/cân bằng ưu tiên Máy giặt & sấy 2-in-1 gọn bền; kết hợp Tủ lạnh 4 cánh giữ lạnh lâu & làm đá nhanh, TV OLED + Loa thanh thực dụng và Máy lạnh Dual Inverter chống ăn mòn hơi muối biển.',
      acAdvice: {
        headline: 'Máy lạnh LG Dual Inverter chống ăn mòn',
        bullets: ['Làm lạnh nhanh tức thì mùa nắng nóng gió Lào', 'Dàn tản nhiệt mạ vàng chống ăn mòn hơi muối biển', 'Vận hành bền bỉ, tiết kiệm điện năng tối đa'],
      },
      airAdvice: {
        headline: 'Máy lọc không khí LG PuriCare lọc bụi & khử mùi',
        bullets: ['Lọc bụi khô gió Lào mùa hè & mùi ẩm mùa mưa bão', 'Thiết kế gọn, dễ bảo trì, thay lõi lọc tiết kiệm', 'Phù hợp gia đình đô thị ven biển (Đà Nẵng, Huế, Nha Trang...)'],
      },
    },
    south: {
      title: 'Miền Nam',
      sub: 'Nắng nóng quanh năm · Hiện đại & Tiện nghi',
      summary: 'Khách hàng Miền Nam chuộng sự tiện nghi, công nghệ AI mới và thẩm mỹ sang trọng: nổi bật là Tủ lạnh InstaView / lấy nước – làm đá tự động giải nhiệt quanh năm, TV OLED evo / QNED màn hình lớn + Loa thanh Dolby Atmos, Máy giặt cửa ngang AI DD & Máy hút bụi không dây giải phóng thời gian.',
      acAdvice: {
        headline: 'Máy lạnh LG Dual Inverter làm lạnh siêu nhanh',
        bullets: ['Làm mát tức thì cho khí hậu nắng nóng quanh năm', 'Tiết kiệm điện khi bật liên tục nhiều giờ mỗi ngày', 'Điều khiển thông minh LG ThinQ từ xa trước khi về nhà'],
      },
      airAdvice: {
        headline: 'Máy lọc không khí LG PuriCare 360° cho đô thị',
        bullets: ['Lọc bụi mịn PM2.5 từ giao thông đô thị (TP.HCM, Bình Dương...)', 'Giữ không khí trong lành trong phòng bật máy lạnh cả ngày', 'Khử mùi thức ăn & lông thú cưng trong căn hộ kín'],
      },
    },
  };

  let ecoState = {
    region: 'south',       // 'north' | 'central' | 'south'
    homeType: 'house',     // 'apt' | 'house' | 'villa'
    tier: 'balanced',      // 'flagship' | 'balanced' | 'value'
    colorTone: 'all',      // 'all' | 'beige' | 'dark' | 'silver'
    rooms: new Set(['tv', 'loa', 'tu-lanh', 'may-giat', 'may-say', 'may-rua-bat', 'lo-vi-song', 'may-hut-bui', 'may-loc-nuoc', 'may-lanh', 'may-loc-kk']),
    altIndex: {},
  };

  function detectProductColor(p) {
    const sp = getSpec(p);
    const code = p.name[0].trim().toUpperCase();
    const specColor = sp && sp.specs ? Object.entries(sp.specs).filter(([k]) => /màu/i.test(k)).map(([, v]) => v).join(' ') : '';
    const hay = (p.name.join(' ') + ' ' + (sp ? sp.title : '') + ' ' + specColor).toLowerCase();

    if (/màu be|be tự nhiên|kem|beige|xanh\/be|xanh lá.*be|trắng|white|f53egr|f53ega|f51eg|gr-x257bg|lbb33bgmai|wt2517nheg|wt1410nheg|rx12vhp5wb|rb09nhp5w|fx1411n5wb|fx1410n5wb|fb1209s5w|ldt14bga3|ms2535gik|ms2032gik|lof16bgm|c30wh|stanbyme|wpdaw/i.test(hay + ' ' + code)) {
      if (/xanh\/be|nheg|green/i.test(hay + ' ' + code)) return { tone: 'beige', label: 'Xanh / Be tự nhiên', hex: '#D8CDBB' };
      if (/trắng|white|nhp5w|s5w|c30wh|lof16|wpdaw/i.test(hay + ' ' + code)) return { tone: 'beige', label: 'Trắng / Kem sáng', hex: '#F3EFE8' };
      return { tone: 'beige', label: 'Be / Kem sang trọng', hex: '#E3D7C5' };
    }
    if (/bạc|silver|inox|xám nhạt|svma|svm|t39sv|t33sv|t30sv|ldt14sva4|vhp5s|n5s|a9-ace|mirror|drone/i.test(hay + ' ' + code)) {
      return { tone: 'silver', label: 'Bạc / Xám Inox', hex: '#AEB3B8' };
    }
    if (/xám|xanh đen|graphite|titanium|n5g|s5g|d5g|rntg|sntg|hp5g/i.test(hay + ' ' + code)) {
      return { tone: 'silver', label: 'Xám Titan / Than chì', hex: '#6E7378' };
    }
    return { tone: 'dark', label: 'Đen nhám / Đen bóng', hex: '#232325' };
  }

  function scoreProduct(p, region, homeType, tier, colorTone) {
    let score = 0;
    const st = p.stickers || [];
    const sp = getSpec(p);
    const price = sp && sp.price ? sp.price : 0;
    const text = (p.name.join(' ') + ' ' + p.subcat + ' ' + (sp ? sp.title : '')).toLowerCase();
    const pColor = detectProductColor(p);

    // 1. Strong priority for HOT & NEW models
    if (st.includes('hot')) score += 48;
    if (st.includes('new2027')) score += 46;
    if (st.includes('new2026')) score += 44;
    if (st.includes('new')) score += 40;
    if (st.includes('soon')) score -= 14;
    if (p.link) score += 12;
    if (sp && Object.keys(sp.specs || {}).length > 0) score += 8;

    // 2. Regional buying habits & climate adjustments (North / Central / South)
    if (region === 'north') {
      // Nồm ẩm, mùa đông rét, trữ đồ lớn: WashTower / HeatPump Dryer / Styler / TrueSteam DW / Large French Door
      if (/washtower|wt2517|wt1410|rx12vhp|rx best|styler|truesteam|ldt14|f53egr|lfd61|f58/i.test(text)) score += 22;
      if (/máy sấy|giặt & sấy/i.test(p.subcat)) score += 12;
    } else if (region === 'central') {
      // Nắng nóng + mưa bão: Premium ưu tiên Tháp giặt sấy WashTower, thấp hơn ưu tiên Giặt & sấy 2-in-1; Tủ lạnh 4 cánh; TV OLED; Loa thanh thực dụng
      if (p.catId === 'may-giat') {
        if (tier === 'flagship') {
          if (/washtower|wt2517|wt1410/i.test(text)) score += 35;
        } else {
          if (/giặt & sấy|fx1414r3ka|fx1413r3ka|fx1412r3ka|f2515rntg|fx1412d5g|fx1411d5g/i.test(text)) score += 32;
        }
      }
      if (p.catId === 'tu-lanh' && /french door|4 cánh/i.test(p.subcat)) score += 26;
      if (p.catId === 'tv' && /oled/i.test(text)) score += 24;
      if (p.catId === 'loa' && /s70ty|sc9s|s60tr|s60t|loa thanh/i.test(text)) score += 20;
      if (/bơm nhiệt|inverter/i.test(text)) score += 10;
    } else if (region === 'south') {
      // Nắng nóng quanh năm, tiện nghi hiện đại: InstaView lấy nước đá ngoài, OLED evo, S95AR/SC9S/Stage501, CordZero A9T-ULTRA, AI DD cửa ngang
      if (/instaview|f53egr|gr-x257|lfd61blgai|lfd58blmai|lbb33bgmai|oled evo|s95ar|sc9s|stage501|a9t-ultra|f2520sntka|f2515sntg|wpdab|wpdaw/i.test(text)) score += 22;
      if (/lồng ngang|washtower/i.test(p.subcat)) score += 10;
    }

    // 3. Interior color tone matching
    if (colorTone !== 'all') {
      const isDisplayOrAudio = p.catId === 'tv' || p.catId === 'loa';
      if (pColor.tone === colorTone) score += isDisplayOrAudio ? 18 : 55;
      else if (!isDisplayOrAudio) score -= 15;
    }

    // 4. Tier matching
    const isFlagship = /oled evo|w6|g6|c6|micro rgb|s95ar|sg10ty|instaview|washtower|rx best|f53egr|f56bg|f2520|f2515|truesteam|a9t-ultra|wpdab/i.test(text) || price >= 35000000;
    const isValue = /nano|qned70|s20a|s30a|s60t|lồng đứng|fb1209|rb09|ms2032|vk8320|grab|mini|budslite|ldn14/i.test(text) || (p.catId !== 'tu-lanh' && price > 0 && price <= 14000000);
    const isMid = !isFlagship && !isValue;

    if (tier === 'flagship') score += isFlagship ? 32 : (isMid ? 10 : -8);
    else if (tier === 'balanced') score += isMid ? 26 : (isFlagship ? 16 : 8);
    else if (tier === 'value') score += isValue ? 32 : (isMid ? 12 : -10);

    // Refrigerator value-tier rule: still prefer French Door (F40/F50/F51/F56BG/F56BGA) or Bottom Freezer
    if (p.catId === 'tu-lanh') {
      if (/ngăn đá trên/i.test(p.subcat)) score -= 35;
      if (tier === 'value') {
        if (/f40bg|f50bg|f51eg|f56bg|f56bga/i.test(text)) score += 42;
        else if (/ngăn đá dưới/i.test(p.subcat)) score += 38;
      }
    }

    // 5. Home size / household capacity matching
    if (homeType === 'apt') {
      if (/ngăn đá dưới|f40bg|f50bg|s20a|sc9s|s70ty|s60t|qned80|qned81|oled b6|fx1412|fx1411|fx1410|fb1209|rb09|ms2032|a9-ace|wpdaw|wpuab/i.test(text)) score += 18;
    } else if (homeType === 'house') {
      if (/french door|f53|f56|f51|oled evo c6|qned86|sc9s|s70ty|s60tr|wt1410|fx1414|fx1413|rx12vhp|ldt14|ms2535|wpdab/i.test(text)) score += 18;
    } else if (homeType === 'villa') {
      if (/w6|g6|c6|qned90|micro rgb|s95ar|stage501|lfd61|lfb61|f58|gr-x257|lsi63|wt2517|rx best|f2520|f2515|ldt14|a9t-ultra|ms3032|wpshb/i.test(text)) score += 22;
    }

    // Explicit TV tier rules: Value -> OLED B6, Balanced -> OLED evo C6, Flagship -> OLED evo G6 / W6
    if (p.catId === 'tv') {
      const code = p.name[0].trim().toUpperCase();
      if (tier === 'value') {
        if (code === 'LG OLED B6') score += 70;
        else if (code === 'LG OLED B6E') score += 45;
      } else if (tier === 'balanced') {
        if (code === 'LG OLED EVO C6') score += 75;
        else if (code === 'LG OLED B6') score += 30;
      } else if (tier === 'flagship') {
        if (homeType === 'villa') {
          if (code === 'LG OLED EVO W6') score += 80;
          else if (code === 'LG OLED EVO G6') score += 72;
        } else {
          if (code === 'LG OLED EVO G6') score += 80;
          else if (code === 'LG OLED EVO W6') score += 72;
        }
      }
    }

    // Explicit flagship / house / villa hero priority: F53EGR for Refrigerator
    if (p.catId === 'tu-lanh' && p.name[0].trim().toUpperCase() === 'F53EGR') {
      if ((tier === 'flagship' || homeType === 'house' || homeType === 'villa') && (colorTone === 'all' || colorTone === 'beige')) {
        score += 45;
      }
    }

    return score;
  }

  function getRankedForSlot(slot) {
    if (slot.advisory) return [];
    const candidates = allProductsOf(slot.catId).filter(slot.filter);
    return candidates
      .map(p => ({ p, score: scoreProduct(p, ecoState.region, ecoState.homeType, ecoState.tier, ecoState.colorTone) }))
      .sort((a, b) => b.score - a.score)
      .map(x => x.p);
  }

  function reasonText(p) {
    const tags = [];
    if ((p.stickers || []).includes('hot')) tags.push('Model HOT bán chạy');
    if ((p.stickers || []).includes('new2027')) tags.push('NEW 2027 mới nhất');
    if ((p.stickers || []).includes('new2026')) tags.push('NEW 2026 mới nhất');
    if ((p.stickers || []).includes('new')) tags.push('Sản phẩm mới');
    const regName = REGION_INFO[ecoState.region].title;
    tags.push(`Hợp ${regName}`);
    return tags.slice(0, 2).join(' · ');
  }

  function renderAdvisoryCard(slot) {
    const reg = REGION_INFO[ecoState.region];
    const adv = slot.advisory === 'ac' ? reg.acAdvice : reg.airAdvice;
    const icon = slot.advisory === 'ac'
      ? '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#EA1917" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="8" rx="2"/><path d="M6 17c0 1.5-1 2.5-1 3.5M12 17c0 1.5-1 2.5-1 3.5M18 17c0 1.5-1 2.5-1 3.5"/></svg>'
      : '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#EA1917" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="4"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/></svg>';

    return `
      <div class="eco-card eco-card--advisory">
        <div class="eco-card-top">
          <span class="eco-room-badge">${esc(slot.label)}</span>
          <div class="eco-tags"><span class="eco-tag eco-tag--region">${esc(reg.title)}</span></div>
        </div>
        <div class="addon-thumb-wrap">${icon}</div>
        <div class="eco-model">${esc(adv.headline)}</div>
        <div class="eco-full-title">Đề xuất cấu hình phù hợp khí hậu ${esc(reg.title)}</div>
        <div class="eco-reason">Chưa có mã model trong slide gốc (đang cập nhật)</div>
        <ul class="eco-spec-list">${adv.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
        <div class="eco-card-actions">
          <span class="eco-btn-disabled">Đang chờ cập nhật model từ PowerPoint</span>
        </div>
      </div>
    `;
  }

  function renderEcosystem() {
    const $body = document.getElementById('ecoBody');
    const regionOpts = [
      { id: 'north', icon: '🏔️', title: 'Miền Bắc', sub: 'Chống nồm ẩm · Rét · Bụi PM2.5' },
      { id: 'central', icon: '🌊', title: 'Miền Trung', sub: 'Nắng gắt · Mưa bão · Bền tiết kiệm' },
      { id: 'south', icon: '☀️', title: 'Miền Nam', sub: 'Nóng quanh năm · Tiện nghi AI' },
    ];
    const homeOpts = [
      { id: 'apt', icon: '🏢', title: 'Căn hộ / Chung cư', sub: '1–3 người · Gọn gàng, tinh tế' },
      { id: 'house', icon: '🏠', title: 'Nhà phố / Gia đình', sub: '3–5 người · Cân bằng công năng' },
      { id: 'villa', icon: '🏡', title: 'Biệt thự / Đại gia đình', sub: '5+ người · Dung tích & màn hình lớn' },
    ];
    const tierOpts = [
      { id: 'flagship', icon: '💎', title: 'Cao cấp / Flagship', sub: 'Công nghệ AI & thiết kế đỉnh cao' },
      { id: 'balanced', icon: '⭐', title: 'Cân bằng / Bán chạy', sub: 'Ưu tiên model HOT được chọn nhiều nhất' },
      { id: 'value', icon: '💡', title: 'Tối ưu ngân sách', sub: 'Vẫn hiện đại (FD / Ngăn đá dưới)' },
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
      if (slot.advisory) return renderAdvisoryCard(slot);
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
          <div class="eco-model">${esc(p.name.join(' '))}</div>
          <div class="eco-color-pill"><span class="eco-swatch-dot" style="background:${pColor.hex};"></span><span>${esc(pColor.label)}</span></div>
          <div class="eco-full-title">${esc(sp && sp.title ? sp.title : p.subcat)}</div>
          <div class="eco-price">${sp && sp.price ? fmtPrice(sp.price) : 'Giá tham khảo: Xem trên LG.com'}</div>
          <div class="eco-reason">${esc(reasonText(p))}</div>
          <ul class="eco-spec-list">${topSpecs}</ul>
          <div class="eco-card-actions">
            ${p.link ? `<a class="eco-btn-primary" href="${esc(p.link)}" data-viewer-url="${esc(p.link)}" data-viewer-name="${esc(p.name.join(' '))}">Xem trên LG.com</a>` : '<span class="eco-btn-disabled">Chưa có link LG.com</span>'}
            <button type="button" class="eco-btn-ghost" data-eco-swap="${slot.id}" title="Xem gợi ý khác phù hợp">↻ Đổi mẫu khác</button>
          </div>
        </div>
      `;
    }).join('');

    const reg = REGION_INFO[ecoState.region];
    const colorAdviceMap = {
      all: 'Chế độ phối màu linh hoạt: ưu tiên tối đa các model chủ lực HOT & NEW có thiết kế trung tính, dễ ăn nhập với nhiều phong cách nhà.',
      beige: 'Tone Sáng / Be – Kem (Japandi / Minimalist): đồng bộ mặt kính Be, Trắng & Xanh tự nhiên trên nhóm bếp – giặt sấy tạo cảm giác ấm áp, liền mạch; TV & Loa viền đen siêu mỏng làm điểm nhấn sang trọng.',
      dark: 'Tone Tối / Đen – Than chì (Modern Luxury): đồng bộ bề mặt Đen nhám / Đen bóng toàn bộ khu bếp, giặt sấy và phòng khách, tạo chiều sâu đẳng cấp và ít lộ vết bám.',
      silver: 'Tone Trung tính / Bạc – Xám Inox (Contemporary): chất liệu kim loại Bạc & Xám Titan đồng nhất giúp không gian hiện đại, thoáng sáng và sạch sẽ.',
    };
    const appliances = pickedItems.filter(x => x.slot.catId !== 'tv' && x.slot.catId !== 'loa');
    const matchedToneCount = ecoState.colorTone === 'all'
      ? pickedItems.length
      : appliances.filter(x => x.pColor.tone === ecoState.colorTone).length + pickedItems.filter(x => x.slot.catId === 'tv' || x.slot.catId === 'loa').length;
    const paletteSwatches = pickedItems.map(x => `<span class="eco-analysis-chip"><span class="eco-swatch-dot" style="background:${x.pColor.hex};"></span><strong>${esc(x.p.name[0])}</strong> · ${esc(x.pColor.label)}</span>`).join('');

    $body.innerHTML = `
      <div class="eco-controls">
        <div class="eco-group">
          <div class="eco-step-lbl">1. Khu vực sinh sống (Phân tích theo khí hậu &amp; thói quen mua sắm 3 miền)</div>
          <div class="eco-choice-row">
            ${regionOpts.map(o => `
              <button type="button" class="eco-choice${ecoState.region === o.id ? ' active' : ''}" data-eco-region="${o.id}">
                <span class="eco-choice-ico">${o.icon}</span>
                <span><strong>${o.title}</strong><small>${o.sub}</small></span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="eco-group">
          <div class="eco-step-lbl">2. Loại không gian &amp; Quy mô gia đình</div>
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
          <div class="eco-step-lbl">3. Phân khúc đầu tư</div>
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
          <div class="eco-step-lbl">4. Tone màu nội thất ngôi nhà</div>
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
          <div class="eco-step-head-row">
            <div class="eco-step-lbl" style="margin:0;">5. Chọn thiết bị muốn trang bị (${selectedSlots.length}/${ROOM_SLOTS.length} nhóm — tick hết ra đủ toàn bộ)</div>
            <div class="eco-bulk-btns">
              <button type="button" class="eco-mini-btn" data-eco-select-all="1">✓ Chọn tất cả (${ROOM_SLOTS.length})</button>
              <button type="button" class="eco-mini-btn" data-eco-select-all="0">Bỏ chọn</button>
            </div>
          </div>
          <div class="eco-room-pills">
            ${ROOM_SLOTS.map(s => `
              <button type="button" class="eco-room-pill${ecoState.rooms.has(s.id) ? ' active' : ''}" data-eco-room="${s.id}">
                ${ecoState.rooms.has(s.id) ? '✓ ' : '+ '}${esc(s.label)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="eco-insight-grid">
        <div class="eco-color-analysis">
          <div class="eco-analysis-head">
            <span>📍 <strong>Phân tích thói quen &amp; khí hậu ${esc(reg.title)}</strong></span>
            <span class="eco-harmony-badge">${esc(reg.sub)}</span>
          </div>
          <p class="eco-analysis-desc" style="margin-bottom:0;">${esc(reg.summary)}</p>
        </div>

        ${pickedItems.length ? `
        <div class="eco-color-analysis">
          <div class="eco-analysis-head">
            <span>🎨 <strong>Phân tích phối màu nội thất</strong></span>
            <span class="eco-harmony-badge">Hài hòa tone: ${matchedToneCount}/${pickedItems.length} model</span>
          </div>
          <p class="eco-analysis-desc">${colorAdviceMap[ecoState.colorTone]}</p>
          <div class="eco-analysis-chips">${paletteSwatches}</div>
        </div>
        ` : ''}
      </div>

      <div class="eco-summary-bar">
        <div>
          <strong>Hệ sinh thái LG đề xuất cho ${esc(reg.title)} (${selectedSlots.length} nhóm thiết bị)</strong>
          <span class="eco-summary-note">Ưu tiên các mẫu HOT, NEW 2026/2027 phù hợp vùng miền &amp; tone màu nội thất</span>
        </div>
        <div class="eco-total-box">
          <span class="eco-total-lbl">Tổng giá tham khảo (${pricedCount}/${pickedItems.length} model có giá web)</span>
          <span class="eco-total-val">${totalPrice > 0 ? fmtPrice(totalPrice) : 'Liên hệ / Xem LG.com'}</span>
        </div>
      </div>

      <div class="eco-grid">${recCards || '<div class="empty-state">Hãy chọn ít nhất 1 thiết bị muốn trang bị ở bước 5.</div>'}</div>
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

    const regBtn = e.target.closest('[data-eco-region]');
    if (regBtn) { ecoState.region = regBtn.getAttribute('data-eco-region'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const homeBtn = e.target.closest('[data-eco-home]');
    if (homeBtn) { ecoState.homeType = homeBtn.getAttribute('data-eco-home'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const tierBtn = e.target.closest('[data-eco-tier]');
    if (tierBtn) { ecoState.tier = tierBtn.getAttribute('data-eco-tier'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const colorBtn = e.target.closest('[data-eco-color]');
    if (colorBtn) { ecoState.colorTone = colorBtn.getAttribute('data-eco-color'); ecoState.altIndex = {}; renderEcosystem(); return; }

    const selAllBtn = e.target.closest('[data-eco-select-all]');
    if (selAllBtn) {
      if (selAllBtn.getAttribute('data-eco-select-all') === '1') ecoState.rooms = new Set(ROOM_SLOTS.map(s => s.id));
      else ecoState.rooms = new Set();
      renderEcosystem();
      return;
    }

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
