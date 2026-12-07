/**
 * Artisanal SVG Krathong Generator (Studio Edition)
 * 6 Handcrafted Designs × 4 Botanical Accents × 4 Candle Tones
 * Includes lightweight miniature thumbnail mode for the Studio picker
 */
(function (global) {
  let uidCounter = 0;

  const KRATHONG_STYLES = [
    { id: 'banana', name: 'ใบตองพับ', fullName: 'กระทงใบตองพับกลีบ' },
    { id: 'lotus', name: 'บัวหลวง', fullName: 'กระทงกลีบบัวหลวง' },
    { id: 'crystal', name: 'แก้วเจียระไน', fullName: 'กระทงแก้วแสงจันทร์' },
    { id: 'swan', name: 'หงส์ทอง', fullName: 'กระทงหงส์ทองคำ' },
    { id: 'coconut', name: 'กะลาขัดเงา', fullName: 'กระทงกะลาลายทอง' },
    { id: 'bread', name: 'ขนมปังดอกไม้', fullName: 'กระทงขนมปังรักษ์โลก' }
  ];

  const FLOWER_OPTIONS = [
    { id: 'marigold', name: 'ดาวเรือง', cleanName: 'ดอกดาวเรือง', primary: '#f59e0b', secondary: '#d97706', center: '#78350f' },
    { id: 'pinklotus', name: 'บัวชมพู', cleanName: 'ดอกบัวชมพู', primary: '#f472b6', secondary: '#db2777', center: '#fde047' },
    { id: 'jasmine', name: 'มะลิซ้อน', cleanName: 'ดอกมะลิซ้อน', primary: '#f8fafc', secondary: '#cbd5e1', center: '#fef08a' },
    { id: 'orchid', name: 'กล้วยไม้', cleanName: 'ดอกกล้วยไม้', primary: '#c084fc', secondary: '#9333ea', center: '#fde047' }
  ];

  const CANDLE_OPTIONS = [
    { id: 'gold', name: 'อำพัน', wax: '#fde68a', waxShade: '#d97706', halo: '#f5c97b', waterGlow: 'rgba(245, 201, 123, 0.52)' },
    { id: 'ivory', name: 'นวลจันทร์', wax: '#fefce8', waxShade: '#ca8a04', halo: '#fef08a', waterGlow: 'rgba(254, 240, 138, 0.46)' },
    { id: 'celadon', name: 'ฟ้าศิลาดล', wax: '#bae6fd', waxShade: '#0284c7', halo: '#7dd3fc', waterGlow: 'rgba(125, 211, 252, 0.48)' },
    { id: 'blush', name: 'กลีบบัว', wax: '#fbcfe8', waxShade: '#be185d', halo: '#f9a8d4', waterGlow: 'rgba(249, 168, 212, 0.48)' }
  ];

  function getStyleMeta(id) {
    return KRATHONG_STYLES.find((s) => s.id === id) || KRATHONG_STYLES[0];
  }

  function getFlowerMeta(id) {
    return FLOWER_OPTIONS.find((f) => f.id === id) || FLOWER_OPTIONS[0];
  }

  function getCandleMeta(id) {
    return CANDLE_OPTIONS.find((c) => c.id === id) || CANDLE_OPTIONS[0];
  }

  function renderFlowerCluster(flower, yOffset) {
    const spots = [
      { x: 63, y: yOffset + 1, s: 0.9 },
      { x: 82, y: yOffset + 6, s: 1.04 },
      { x: 118, y: yOffset + 6, s: 1.04 },
      { x: 137, y: yOffset + 1, s: 0.9 },
      { x: 100, y: yOffset + 9, s: 1.14 }
    ];

    return spots
      .map(
        (p) => `
          <g transform="translate(${p.x}, ${p.y}) scale(${p.s})">
            <circle cx="-5.2" cy="-2" r="4.8" fill="${flower.secondary}" />
            <circle cx="5.2" cy="-2" r="4.8" fill="${flower.secondary}" />
            <circle cx="0" cy="-6" r="5" fill="${flower.primary}" />
            <circle cx="-3.8" cy="3.2" r="4.6" fill="${flower.primary}" />
            <circle cx="3.8" cy="3.2" r="4.6" fill="${flower.primary}" />
            <circle cx="0" cy="0" r="2.8" fill="${flower.center}" />
            <circle cx="-0.8" cy="-0.8" r="1" fill="#ffffff" opacity="0.65" />
          </g>
        `
      )
      .join('');
  }

  function renderBase(styleId, uid) {
    switch (styleId) {
      case 'lotus':
        return `
          <defs>
            <linearGradient id="lotusOuter_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fbcfe8" />
              <stop offset="54%" stop-color="#ec4899" />
              <stop offset="100%" stop-color="#831843" />
            </linearGradient>
            <linearGradient id="lotusInner_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff" />
              <stop offset="48%" stop-color="#f472b6" />
              <stop offset="100%" stop-color="#be185d" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="150" rx="76" ry="17" fill="#052e16" opacity="0.88" />
          <ellipse cx="100" cy="147" rx="70" ry="14" fill="#15803d" stroke="#4ade80" stroke-width="0.8" stroke-opacity="0.45" />
          <path d="M38,138 Q54,80 82,126 Z" fill="url(#lotusOuter_${uid})" />
          <path d="M162,138 Q146,80 118,126 Z" fill="url(#lotusOuter_${uid})" />
          <path d="M58,136 Q80,72 100,122 Z" fill="url(#lotusOuter_${uid})" />
          <path d="M142,136 Q120,72 100,122 Z" fill="url(#lotusOuter_${uid})" />
          <path d="M30,140 Q52,100 82,144 Q54,155 30,140 Z" fill="url(#lotusInner_${uid})" />
          <path d="M170,140 Q148,100 118,144 Q146,155 170,140 Z" fill="url(#lotusInner_${uid})" />
          <path d="M53,146 Q74,96 100,148 Q74,159 53,146 Z" fill="url(#lotusInner_${uid})" />
          <path d="M147,146 Q126,96 100,148 Q126,159 147,146 Z" fill="url(#lotusInner_${uid})" />
          <path d="M77,150 Q100,94 123,150 Q100,162 77,150 Z" fill="url(#lotusInner_${uid})" stroke="#fdf2f8" stroke-width="0.9" />
        `;

      case 'swan':
        return `
          <defs>
            <linearGradient id="swanGold_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fffbeb" />
              <stop offset="46%" stop-color="#fcd34d" />
              <stop offset="85%" stop-color="#d97706" />
              <stop offset="100%" stop-color="#92400e" />
            </linearGradient>
            <linearGradient id="swanWing_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a" />
              <stop offset="60%" stop-color="#f59e0b" />
              <stop offset="100%" stop-color="#78350f" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="149" rx="68" ry="15" fill="#451a03" opacity="0.84" />
          <path d="M40,142 Q24,114 38,98 Q50,114 58,132 Z" fill="url(#swanWing_${uid})" stroke="#fef08a" stroke-width="0.8" />
          <path d="M48,146 Q34,122 48,106 Q60,120 66,138 Z" fill="url(#swanGold_${uid})" />
          <path d="M44,132 C48,158 76,162 104,162 C134,162 156,152 158,128 C134,136 68,136 44,132 Z" fill="url(#swanGold_${uid})" stroke="#fef08a" stroke-width="1.1" />
          <path d="M56,136 Q78,102 112,138 Q84,150 56,136 Z" fill="url(#swanWing_${uid})" stroke="#fef9c3" stroke-width="0.9" />
          <path d="M74,142 Q98,112 130,140 Q104,153 74,142 Z" fill="url(#swanGold_${uid})" stroke="#fef9c3" stroke-width="0.8" />
          <path d="M144,134 C158,116 164,88 152,76 C144,68 134,74 136,84 C138,92 146,86 147,82 C152,90 146,114 134,130 Z" fill="url(#swanGold_${uid})" stroke="#fef08a" stroke-width="0.9" />
          <polygon points="135,80 125,84 136,86" fill="#f59e0b" />
          <polygon points="147,72 151,63 154,73" fill="#fef08a" />
        `;

      case 'crystal':
        return `
          <defs>
            <linearGradient id="crysA_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f0f9ff" stop-opacity="0.96" />
              <stop offset="50%" stop-color="#7dd3fc" stop-opacity="0.78" />
              <stop offset="100%" stop-color="#6366f1" stop-opacity="0.88" />
            </linearGradient>
            <linearGradient id="crysB_${uid}" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stop-color="#a5b4fc" stop-opacity="0.78" />
              <stop offset="55%" stop-color="#a5f3fc" stop-opacity="0.88" />
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="149" rx="70" ry="15" fill="#38bdf8" opacity="0.28" />
          <polygon points="38,136 58,86 82,132" fill="url(#crysB_${uid})" opacity="0.74" />
          <polygon points="162,136 142,86 118,132" fill="url(#crysB_${uid})" opacity="0.74" />
          <polygon points="30,136 56,96 78,136 54,152" fill="url(#crysA_${uid})" stroke="#e0f2fe" stroke-width="1" />
          <polygon points="170,136 144,96 122,136 146,152" fill="url(#crysA_${uid})" stroke="#e0f2fe" stroke-width="1" />
          <polygon points="56,144 80,88 100,138 78,156" fill="url(#crysB_${uid})" stroke="#ffffff" stroke-width="1" />
          <polygon points="144,144 120,88 100,138 122,156" fill="url(#crysB_${uid})" stroke="#ffffff" stroke-width="1" />
          <polygon points="78,148 100,90 122,148 100,161" fill="url(#crysA_${uid})" stroke="#ffffff" stroke-width="1.2" />
        `;

      case 'coconut':
        return `
          <defs>
            <linearGradient id="cocoGrad_${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#92400e" />
              <stop offset="50%" stop-color="#78350f" />
              <stop offset="100%" stop-color="#3b1502" />
            </linearGradient>
            <linearGradient id="goldRim_${uid}" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#d97706" />
              <stop offset="50%" stop-color="#fef08a" />
              <stop offset="100%" stop-color="#d97706" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="154" rx="64" ry="12" fill="#14532d" opacity="0.85" />
          <path d="M40,122 C40,158 70,164 100,164 C130,164 160,158 160,122 Z" fill="url(#cocoGrad_${uid})" stroke="#b45309" stroke-width="1.5" />
          <ellipse cx="100" cy="122" rx="60" ry="15" fill="#291205" stroke="url(#goldRim_${uid})" stroke-width="3" />
          <path d="M48,134 Q74,149 100,136 Q126,149 152,134" fill="none" stroke="url(#goldRim_${uid})" stroke-width="2" stroke-linecap="round" opacity="0.9" />
          <circle cx="74" cy="145" r="2.6" fill="#fef08a" />
          <circle cx="100" cy="147" r="3" fill="#fef08a" />
          <circle cx="126" cy="145" r="2.6" fill="#fef08a" />
        `;

      case 'bread':
        return `
          <defs>
            <linearGradient id="breadGrad_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a" />
              <stop offset="58%" stop-color="#f59e0b" />
              <stop offset="100%" stop-color="#b45309" />
            </linearGradient>
          </defs>
          <g fill="url(#breadGrad_${uid})" stroke="#fef3c7" stroke-width="1.2">
            <ellipse cx="50" cy="134" rx="22" ry="14" transform="rotate(-18 50 134)" />
            <ellipse cx="150" cy="134" rx="22" ry="14" transform="rotate(18 150 134)" />
            <ellipse cx="73" cy="144" rx="24" ry="15" transform="rotate(-8 73 144)" />
            <ellipse cx="127" cy="144" rx="24" ry="15" transform="rotate(8 127 144)" />
            <ellipse cx="100" cy="148" rx="26" ry="15" />
          </g>
          <ellipse cx="100" cy="128" rx="46" ry="14" fill="#fcd34d" stroke="#d97706" stroke-width="1.5" />
          <!-- Artisanal braided bread scoring details -->
          <path d="M74,146 Q87,152 100,146 Q113,152 126,146" fill="none" stroke="#92400e" stroke-width="1.6" stroke-linecap="round" opacity="0.7" />
        `;

      case 'banana':
      default:
        return `
          <defs>
            <linearGradient id="leafLight_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#4ade80" />
              <stop offset="55%" stop-color="#16a34a" />
              <stop offset="100%" stop-color="#14532d" />
            </linearGradient>
            <linearGradient id="leafDark_${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#22c55e" />
              <stop offset="100%" stop-color="#052e16" />
            </linearGradient>
          </defs>
          <path d="M39,130 L45,153 C68,163 132,163 155,153 L161,130 Z" fill="url(#leafDark_${uid})" stroke="#15803d" stroke-width="1.2" />
          <polygon points="46,132 62,96 78,134" fill="#15803d" stroke="#4ade80" stroke-width="0.6" />
          <polygon points="122,134 138,96 154,132" fill="#15803d" stroke="#4ade80" stroke-width="0.6" />
          <polygon points="34,132 49,98 65,134" fill="url(#leafLight_${uid})" stroke="#86efac" stroke-width="0.75" />
          <polygon points="54,136 73,93 91,138" fill="url(#leafLight_${uid})" stroke="#86efac" stroke-width="0.75" />
          <polygon points="109,138 127,93 146,136" fill="url(#leafLight_${uid})" stroke="#86efac" stroke-width="0.75" />
          <polygon points="135,134 151,98 166,132" fill="url(#leafLight_${uid})" stroke="#86efac" stroke-width="0.75" />
          <polygon points="76,140 100,90 124,140" fill="url(#leafLight_${uid})" stroke="#bbf7d0" stroke-width="0.95" />
          <path d="M44,142 Q100,155 156,142" fill="none" stroke="#fbbf24" stroke-width="2.2" opacity="0.85" />
          <path d="M46,147 Q100,159 154,147" fill="none" stroke="#fde68a" stroke-width="1" opacity="0.55" />
        `;
    }
  }

  function createMiniThumbSVG(styleId) {
    uidCounter += 1;
    const uid = uidCounter;
    const safeStyleId = getStyleMeta(styleId).id;
    const baseMarkup = renderBase(safeStyleId, uid);
    return `
      <svg viewBox="20 62 160 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="96" y="82" width="8" height="36" rx="2" fill="#fde68a" />
        <path d="M100,66 C105,73 105,80 100,83 C95,80 95,73 100,66 Z" fill="#facc15" />
        ${baseMarkup}
      </svg>
    `;
  }

  function createKrathongSVG(config = {}) {
    uidCounter += 1;
    const uid = uidCounter;
    const styleId = getStyleMeta(config && config.style).id;
    const flower = getFlowerMeta(config && config.flower);
    const candle = getCandleMeta(config && config.candle);

    const baseMarkup = renderBase(styleId, uid);
    const flowerY = styleId === 'coconut' ? 118 : 124;
    const flowersMarkup = renderFlowerCluster(flower, flowerY);

    return `
      <svg viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="กระทงออนไลน์">
        <defs>
          <radialGradient id="candleHalo_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${candle.halo}" stop-opacity="0.82" />
            <stop offset="45%" stop-color="${candle.halo}" stop-opacity="0.24" />
            <stop offset="100%" stop-color="${candle.halo}" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="candleWax_${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${candle.wax}" />
            <stop offset="65%" stop-color="${candle.wax}" />
            <stop offset="100%" stop-color="${candle.waxShade}" />
          </linearGradient>
          <linearGradient id="flameGrad_${uid}" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#f97316" />
            <stop offset="52%" stop-color="#facc15" />
            <stop offset="100%" stop-color="#fffbeb" />
          </linearGradient>
        </defs>

        <!-- Candle Aura -->
        <g transform="translate(100, 54)">
          <circle class="svg-candle-halo" cx="0" cy="0" r="48" fill="url(#candleHalo_${uid})" />
        </g>

        <!-- Floating Warm Light Motes -->
        <circle class="svg-sparkle-1" cx="72" cy="64" r="1.7" fill="#fef08a" />
        <circle class="svg-sparkle-2" cx="128" cy="58" r="1.5" fill="${candle.halo}" />

        <!-- Incense Smoke -->
        <path class="svg-smoke" d="M84,48 Q80,36 86,26 Q91,18 85,10" fill="none" stroke="rgba(226,232,240,0.4)" stroke-width="1.5" stroke-linecap="round" />
        <path class="svg-smoke-2" d="M116,48 Q121,36 115,26 Q110,18 117,10" fill="none" stroke="rgba(226,232,240,0.34)" stroke-width="1.4" stroke-linecap="round" />

        <!-- Three Incense Sticks -->
        <g stroke-linecap="round">
          <line x1="92" y1="120" x2="84" y2="54" stroke="#a16207" stroke-width="2.1" />
          <line x1="100" y1="118" x2="100" y2="48" stroke="#a16207" stroke-width="2.1" />
          <line x1="108" y1="120" x2="116" y2="54" stroke="#a16207" stroke-width="2.1" />
          <circle cx="84" cy="54" r="2.1" fill="#fb923c" />
          <circle cx="100" cy="48" r="2.1" fill="#fb923c" />
          <circle cx="116" cy="54" r="2.1" fill="#fb923c" />
        </g>

        <!-- Central Candle -->
        <rect x="94" y="72" width="12" height="52" rx="3" fill="url(#candleWax_${uid})" />
        <line x1="100" y1="67" x2="100" y2="73" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" />

        <!-- Animated Flame -->
        <g transform="translate(100, 69)">
          <path
            class="svg-flame-outer"
            d="M0,-29 C8,-17 8,-4 0,0 C-8,-4 -8,-17 0,-29 Z"
            fill="url(#flameGrad_${uid})"
          />
          <path
            class="svg-flame-inner"
            d="M0,-19 C4,-12 4,-5 0,-2 C-4,-5 -4,-12 0,-19 Z"
            fill="#ffffff"
            opacity="0.94"
          />
        </g>

        ${baseMarkup}
        ${flowersMarkup}
      </svg>
    `;
  }

  global.KrathongSVG = {
    STYLES: KRATHONG_STYLES,
    FLOWERS: FLOWER_OPTIONS,
    CANDLES: CANDLE_OPTIONS,
    getStyleMeta,
    getFlowerMeta,
    getCandleMeta,
    createMiniThumbSVG,
    createKrathongSVG
  };
})(window);
