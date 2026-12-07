/**
 * คืนวันเพ็ญริมน้ำ — Private Loy Krathong for Two Friends (Complete Experience)
 * - 3D Parallax Scene & Bioluminescent Water Trail
 * - Share Moment Studio (1080p IG Story 9:16, Postcard 4:5, Polaroid + Web Share + Clipboard Image)
 * - Let It Go Ritual (Mulberry Paper Burn -> Stardust Embers)
 * - Moonlit Fortune Slip (เซียมซีแสงจันทร์)
 * - Custom Inscribed Sky Lanterns, Wishing Shooting Stars, Drifting Petals, Sound Mixer & Zen Mode
 */
(function () {
  const STORAGE_KEY = 'loy_krathong_two_friends_v2';
  const CLIENT_ID_KEY = 'loy_client_id_v1';
  const MOOD_STORAGE_KEY = 'loy_scene_mood_v1';

  const SCENE_MOODS = {
    midnight: {
      id: 'midnight',
      label: 'คืนเพ็ญสีทอง',
      sky: ['#040812', '#0a1428', '#132444', '#1d345c'],
      nebulaA: 'rgba(125, 211, 252, 0.065)',
      nebulaB: 'rgba(243, 212, 151, 0.03)',
      river: ['#0d2140', '#091933', '#061124', '#030812'],
      horizonGlow: 'rgba(243, 212, 151, 0.36)',
      shimmerRgb: '246, 228, 180'
    },
    celadon: {
      id: 'celadon',
      label: 'น้ำเงินหยกแสงดาว',
      sky: ['#030d14', '#072030', '#0d3448', '#144960'],
      nebulaA: 'rgba(103, 232, 249, 0.085)',
      nebulaB: 'rgba(167, 243, 208, 0.035)',
      river: ['#0a2a3b', '#061f2e', '#041420', '#020911'],
      horizonGlow: 'rgba(125, 211, 252, 0.42)',
      shimmerRgb: '186, 238, 250'
    },
    twilight: {
      id: 'twilight',
      label: 'ม่วงสนธยา',
      sky: ['#090617', '#171132', '#291e52', '#3b2868'],
      nebulaA: 'rgba(216, 180, 254, 0.085)',
      nebulaB: 'rgba(249, 168, 212, 0.04)',
      river: ['#1b153c', '#120e2b', '#0b081c', '#050410'],
      horizonGlow: 'rgba(245, 214, 155, 0.38)',
      shimmerRgb: '245, 214, 185'
    }
  };
  const MOOD_ORDER = ['midnight', 'celadon', 'twilight'];

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Curated Uplifting Moonlit Fortunes (เซียมซีแสงจันทร์ — 100% Positive & Encouraging)
  const MOONLIT_FORTUNES = [
    {
      num: 'ใบที่ ๑',
      title: 'จันทร์เพ็ญส่องทางสว่าง',
      meaning: 'เรื่องที่เคยลังเลหรือติดขัดกำลังจะคลี่คลาย จะมีคนยื่นมือเข้ามาช่วยในจังหวะที่พอดี ขอให้มั่นใจในก้าวต่อไปของตัวเองได้เลย',
      tag: 'การงานก้าวหน้า • ผู้ใหญ่เมตตา'
    },
    {
      num: 'ใบที่ ๕',
      title: 'สายน้ำพัดพาข่าวดี',
      meaning: 'ความตั้งใจที่ทุ่มเททำมาเงียบๆ กำลังจะออกดอกออกผล เร็วๆ นี้มีเกณฑ์ได้รับข่าวดีเรื่องงานหรือโอกาสใหม่ที่ทำให้ยิ้มกว้าง',
      tag: 'ข่าวดีเรื่องงาน • โอกาสใหม่'
    },
    {
      num: 'ใบที่ ๙',
      title: 'ดอกไม้บานตามฤดูกาล',
      meaning: 'ไม่ต้องรีบกดดันตัวเองเปรียบเทียบกับใคร จังหวะเวลาที่สวยงามของคุณกำลังมาถึง สุขภาพใจแข็งแรงขึ้นและมีเรื่องให้ภูมิใจในตัวเอง',
      tag: 'สบายใจ • เติบโตอย่างมั่นคง'
    },
    {
      num: 'ใบที่ ๑๒',
      title: 'กัลยาณมิตรเคียงข้าง',
      meaning: 'ปีหน้าเป็นปีแห่งมิตรภาพที่อบอุ่น จะได้เจอสังคมและเพื่อนร่วมทางที่เข้าใจกัน พากันไปเจอเรื่องสนุกและประสบการณ์ใหม่ๆ',
      tag: 'มิตรภาพดี • เดินทางราบรื่น'
    },
    {
      num: 'ใบที่ ๑๖',
      title: 'ดาวเหนือท่ามกลางคืนมืด',
      meaning: 'ความเหนื่อยล้าสะสมจะค่อยๆ เบาบางลง ได้ค้นพบแรงบันดาลใจใหม่ๆ การเงินคล่องตัวขึ้น มีโชคลาภเล็กๆ ให้ชุ่มชื่นหัวใจ',
      tag: 'โชคลาภ • แรงบันดาลใจ'
    },
    {
      num: 'ใบที่ ๒๔',
      title: 'รุ่งอรุณริมสายน้ำ',
      meaning: 'สิ่งที่ตัดสินใจปล่อยวางไปในคืนนี้ จะเปิดพื้นที่ให้เรื่องดีๆ เข้ามาแทนที่ สุขภาพกายและใจสมดุล มีพลังทำสิ่งที่รักได้อย่างเต็มที่',
      tag: 'สุขภาพแข็งแรง • เริ่มต้นสดใส'
    }
  ];

  // Curated Wish Helper Categories (Warm, Natural Thai — Friendly & Uplifting)
  const WISH_HELPER_CATEGORIES = [
    {
      id: 'warm',
      label: 'อบอุ่น/สบายใจ',
      items: [
        { short: 'ทิ้งเรื่องเหนื่อยๆ ลงน้ำ', full: 'เหนื่อยมาทั้งปีแล้ว ทิ้งเรื่องเครียดๆ ลงน้ำไปด้วยกัน แล้วขอให้หลังจากนี้มีแต่เรื่องสบายใจนะ' },
        { short: 'ขอให้ปีนี้ใจดีกับเธอ', full: 'ขอให้ปีนี้ใจดีกับเธอนะ สุขภาพแข็งแรง งานราบรื่น และมีเรื่องให้ยิ้มได้ทุกวันเลย' },
        { short: 'นอนหลับสนิท ไม่ต้องคิดมาก', full: 'ขอให้คืนนี้และทุกคืนต่อไปนอนหลับสนิท ไม่ต้องเก็บเรื่องเหนื่อยใจมาคิดมากอีกแล้วนะ' },
        { short: 'เริ่มต้นใหม่แบบสดใส', full: 'ลอยความกังวลทั้งหมดไปกับสายน้ำ แล้วเปิดรับวันพรุ่งนี้ที่เบาใจและสดใสกว่าเดิม' }
      ]
    },
    {
      id: 'work',
      label: 'การงาน/การเรียน',
      items: [
        { short: 'งานราบรื่น เจอทีมดี', full: 'ขอให้การงานราบรื่น มีแต่คนใจดีคอยซัพพอร์ต โปรเจกต์ผ่านฉลุยและเติบโตอย่างมั่นคง' },
        { short: 'สมหวังในทุกเรื่องที่ตั้งใจ', full: 'ขอให้สมหวังในทุกเรื่องที่ตั้งใจไว้ เจอแต่โอกาสดีๆ และความสำเร็จที่ภูมิใจในตัวเอง' },
        { short: 'เลิกงานตรงเวลา มีเวลาพัก', full: 'ขอให้ปีนี้ทำงานอย่างมีความสุข ไม่ต้องแบกความเครียดกลับบ้าน และมีเวลาได้พักผ่อนเต็มที่' },
        { short: 'สอบผ่านฉลุย คว้าเป้าหมาย', full: 'ขอให้สิ่งที่ทุ่มเทอ่านและตั้งใจทำออกดอกออกผล สำเร็จตามเป้าที่วางไว้ทุกอย่างเลย' }
      ]
    },
    {
      id: 'health',
      label: 'สุขภาพ/พลังบวก',
      items: [
        { short: 'สุขภาพแข็งแรง ไม่ปวดหลัง', full: 'ขอให้สุขภาพกายและใจแข็งแรง ไม่เจ็บไม่ป่วย ไม่ปวดหลัง และมีพลังออกไปใช้ชีวิตที่ชอบได้เต็มที่' },
        { short: 'กินอิ่ม นอนหลับ ใจฟู', full: 'ขอให้ทุกวันเป็นวันที่กินของอร่อย นอนหลับสบาย และมีเรื่องเล็กๆ น้อยๆ ให้ใจฟูอยู่เสมอ' },
        { short: 'พลังงานดีๆ ล้อมรอบตัว', full: 'ขอให้เจอแต่พลังงานดีๆ ผู้คนน่ารัก และเรื่องราวที่ทำให้รู้สึกอบอุ่นใจในทุกฤดูกาล' }
      ]
    },
    {
      id: 'friend',
      label: 'มิตรภาพ/เพื่อน',
      items: [
        { short: 'ดีใจที่ได้มาลอยด้วยกัน', full: 'ดีใจที่ได้แวะมาลอยกระทงด้วยกันคืนนี้นะ ขอให้มีความสุขมากๆ และได้ไปเที่ยวสนุกด้วยกันอีกเรื่อยๆ' },
        { short: 'อยู่เป็นเพื่อนคุยกันไปนานๆ', full: 'ขอบคุณที่เป็นเพื่อนที่น่ารักและคอยรับฟังกันเสมอ ขอให้มิตรภาพดีๆ แบบนี้อยู่ไปนานๆ เลยนะ' },
        { short: 'ขอให้เพื่อนยิ้มกว้างทุกวัน', full: 'ฝากสายน้ำช่วยพัดพาข่าวดีและรอยยิ้มไปให้เธอเยอะๆ ในปีนี้และปีหน้าเลยนะ' }
      ]
    },
    {
      id: 'luck',
      label: 'การเงิน/โชคลาภ',
      items: [
        { short: 'เงินทองไหลมาเทมา', full: 'ขอให้การเงินคล่องตัว มีเงินเก็บเพิ่ม มีกินมีใช้ไม่ขาดมือ และมีโชคลาภเล็กๆ ให้ชุ่มชื่นใจ' },
        { short: 'รับทรัพย์รับข่าวดีตลอดปี', full: 'ขอให้มีแต่เรื่องเฮงๆ ปังๆ เงินเข้าไม่ขาดสาย ได้ไปเที่ยวในที่ที่อยากไปสมใจทุกทริป' },
        { short: 'โชคดีในทุกจังหวะชีวิต', full: 'ขอให้ดวงดีแบบพอดีๆ จับอะไรก็ราบรื่น เจอจังหวะชีวิตที่ลงตัวและมีความสุขในทุกวัน' }
      ]
    }
  ];

  const WISH_APPEND_CLOSINGS = [
    'ขอให้มีความสุขมากๆ นะ',
    'ขอให้สมหวังทุกเรื่องที่ตั้งใจเลย',
    'ขอให้ปีหน้าใจดีกับเราเยอะๆ นะ',
    'ขอให้สุขภาพแข็งแรงและยิ้มได้ทุกวัน',
    'ขอให้เจอแต่คนดีๆ และเรื่องสบายใจนะ'
  ];

  // =========================================================================
  // DOM References
  // =========================================================================
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const riverLayer = document.getElementById('riverLayer');
  const headerSubStatus = document.getElementById('headerSubStatus');
  const syncStatusPill = document.getElementById('syncStatusPill');
  const syncStatusLabel = document.getElementById('syncStatusLabel');
  const skyHintEl = document.getElementById('skyHint');
  const skyHintText = document.getElementById('skyHintText');
  const toastEl = document.getElementById('toast');

  // Header & Pair Status (dynamic 2 or 4 slots)
  const hudPair = document.getElementById('hudPair');

  // Top Controls & Sound Mixer & Zen Mode
  const btnBurnModal = document.getElementById('btnBurnModal');
  const btnFortuneModal = document.getElementById('btnFortuneModal');
  const btnLanternModal = document.getElementById('btnLanternModal');
  const btnMomentModal = document.getElementById('btnMomentModal');
  const btnMomentLabel = document.getElementById('btnMomentLabel');
  const btnMoodCycle = document.getElementById('btnMoodCycle');
  const btnSound = document.getElementById('btnSound');
  const iconSoundOff = document.getElementById('iconSoundOff');
  const iconSoundOn = document.getElementById('iconSoundOn');
  const soundMixerPopover = document.getElementById('soundMixerPopover');
  const btnToggleMasterSound = document.getElementById('btnToggleMasterSound');
  const volMusic = document.getElementById('volMusic');
  const volWater = document.getElementById('volWater');
  const volChime = document.getElementById('volChime');
  const btnZenMode = document.getElementById('btnZenMode');
  const btnExitZen = document.getElementById('btnExitZen');

  // Quick Magic Atmosphere Dock
  const btnQuickStar = document.getElementById('btnQuickStar');
  const btnQuickPetals = document.getElementById('btnQuickPetals');
  const btnFirework = document.getElementById('btnFirework');
  const btnQuickCountdown = document.getElementById('btnQuickCountdown');
  const btnQuickFloatWish = document.getElementById('btnQuickFloatWish');
  const floatWishTray = document.getElementById('floatWishTray');
  const floatWishForm = document.getElementById('floatWishForm');
  const inputFloatWish = document.getElementById('inputFloatWish');
  const btnCancelFloatEdit = document.getElementById('btnCancelFloatEdit');
  const btnFloatWishSend = document.getElementById('btnFloatWishSend');
  const floatWishMyList = document.getElementById('floatWishMyList');
  const countdownOverlay = document.getElementById('countdownOverlay');
  const countdownNum = document.getElementById('countdownNum');
  const countdownSub = document.getElementById('countdownSub');
  const floatingWishesLayer = document.getElementById('floatingWishesLayer');

  // Bottom CTA Bar
  const btnPrimaryAction = document.getElementById('btnPrimaryAction');
  const primaryActionLabel = document.getElementById('primaryActionLabel');
  const btnSecondaryAction = document.getElementById('btnSecondaryAction');
  const secondaryActionLabel = document.getElementById('secondaryActionLabel');

  // Mandatory Room Lobby Gate
  const roomLobbyOverlay = document.getElementById('roomLobbyOverlay');
  const tabLobbyCreate = document.getElementById('tabLobbyCreate');
  const tabLobbyJoin = document.getElementById('tabLobbyJoin');
  const lobbyCreateForm = document.getElementById('lobbyCreateForm');
  const lobbyRoomName = document.getElementById('lobbyRoomName');
  const lobbyCapacityGroup = document.getElementById('lobbyCapacityGroup');
  const lobbyCreateError = document.getElementById('lobbyCreateError');
  const btnLobbyCreate = document.getElementById('btnLobbyCreate');
  const lobbyCreateBtnText = document.getElementById('lobbyCreateBtnText');
  const lobbyJoinForm = document.getElementById('lobbyJoinForm');
  const lobbyJoinCode = document.getElementById('lobbyJoinCode');
  const lobbyJoinError = document.getElementById('lobbyJoinError');
  const btnLobbyJoin = document.getElementById('btnLobbyJoin');
  const lobbyJoinBtnText = document.getElementById('lobbyJoinBtnText');

  // Friend Invitation Intro Card
  const inviteIntroOverlay = document.getElementById('inviteIntroOverlay');
  const inviteIntroTitle = document.getElementById('inviteIntroTitle');
  const inviteIntroMessage = document.getElementById('inviteIntroMessage');
  const btnAcceptInvite = document.getElementById('btnAcceptInvite');

  // Krathong Studio Modal
  const creatorModal = document.getElementById('creatorModal');
  const btnCloseCreator = document.getElementById('btnCloseCreator');
  const slotTabsContainer = document.getElementById('slotTabsContainer');
  const previewStage = document.getElementById('previewStage');
  const krathongForm = document.getElementById('krathongForm');
  const krathongPreview = document.getElementById('krathongPreview');
  const previewStyleName = document.getElementById('previewStyleName');
  const previewFlowerName = document.getElementById('previewFlowerName');
  const btnRandomize = document.getElementById('btnRandomize');
  const styleOptionsEl = document.getElementById('styleOptions');
  const flowerOptionsEl = document.getElementById('flowerOptions');
  const candleOptionsEl = document.getElementById('candleOptions');
  const labelInputName = document.getElementById('labelInputName');
  const inputName = document.getElementById('inputName');
  const labelInputWish = document.getElementById('labelInputWish');
  const inputWish = document.getElementById('inputWish');
  const wishCharCount = document.getElementById('wishCharCount');
  const wishError = document.getElementById('wishError');
  const wishCategoryTabs = document.getElementById('wishCategoryTabs');
  const wishPresetList = document.getElementById('wishPresetList');
  const btnInspireWish = document.getElementById('btnInspireWish');
  const btnAppendBlessing = document.getElementById('btnAppendBlessing');
  const secretLockRow = document.getElementById('secretLockRow');
  const inputSecretLock = document.getElementById('inputSecretLock');
  const submitKrathongText = document.getElementById('submitKrathongText');

  // Share Moment Studio & Invite Modal
  const momentModal = document.getElementById('momentModal');
  const btnCloseMomentModal = document.getElementById('btnCloseMomentModal');
  const tabModeMoment = document.getElementById('tabModeMoment');
  const tabModeInvite = document.getElementById('tabModeInvite');
  const panelMomentStudio = document.getElementById('panelMomentStudio');
  const panelInviteLink = document.getElementById('panelInviteLink');
  const postcardTiltWrap = document.getElementById('postcardTiltWrap');
  const keepsakeCanvas = document.getElementById('keepsakeCanvas');
  const momentFormatGroup = document.getElementById('momentFormatGroup');
  const momentThemeGroup = document.getElementById('momentThemeGroup');
  const inputMomentCaption = document.getElementById('inputMomentCaption');
  const toggleShowWishesOnCard = document.getElementById('toggleShowWishesOnCard');
  const btnNativeShareMoment = document.getElementById('btnNativeShareMoment');
  const btnDownloadCard = document.getElementById('btnDownloadCard');
  const btnCopyCardImage = document.getElementById('btnCopyCardImage');
  const activeRoomBanner = document.getElementById('activeRoomBanner');
  const activeRoomLabel = document.getElementById('activeRoomLabel');
  const activeRoomMeta = document.getElementById('activeRoomMeta');
  const btnLeaveAdminRoom = document.getElementById('btnLeaveAdminRoom');
  const invitePaneTitle = document.getElementById('invitePaneTitle');
  const invitePaneDesc = document.getElementById('invitePaneDesc');
  const partnerNameFieldBlock = document.getElementById('partnerNameFieldBlock');
  const inputPartnerInviteName = document.getElementById('inputPartnerInviteName');
  const invitePersonalPreview = document.getElementById('invitePersonalPreview');
  const shareUrlOutput = document.getElementById('shareUrlOutput');
  const btnCopyInviteLink = document.getElementById('btnCopyInviteLink');
  const inviteQrBox = document.getElementById('inviteQrBox');
  const inviteQrCanvas = document.getElementById('inviteQrCanvas');
  const inviteQrCaption = document.getElementById('inviteQrCaption');
  const btnDownloadQr = document.getElementById('btnDownloadQr');
  const inputJoinCode = document.getElementById('inputJoinCode');
  const btnJoinByCode = document.getElementById('btnJoinByCode');
  const joinCodeError = document.getElementById('joinCodeError');
  const liveSyncBadge = document.getElementById('liveSyncBadge');
  const btnResetRiver = document.getElementById('btnResetRiver');

  // Let It Go (Burn Worries) Modal
  const burnModal = document.getElementById('burnModal');
  const btnCloseBurnModal = document.getElementById('btnCloseBurnModal');
  const burnCanvas = document.getElementById('burnCanvas');
  const burnPaperCard = document.getElementById('burnPaperCard');
  const inputBurnText = document.getElementById('inputBurnText');
  const burnSuccessMsg = document.getElementById('burnSuccessMsg');
  const btnTriggerBurn = document.getElementById('btnTriggerBurn');
  const burnBtnText = document.getElementById('burnBtnText');

  // Moonlit Fortune Slip Modal
  const fortuneModal = document.getElementById('fortuneModal');
  const btnCloseFortuneModal = document.getElementById('btnCloseFortuneModal');
  const fortuneModalTitle = document.getElementById('fortuneModalTitle');
  const fortuneModalSub = document.getElementById('fortuneModalSub');
  const fortuneTubeWrap = document.getElementById('fortuneTubeWrap');
  const fortuneCylinder = document.getElementById('fortuneCylinder');
  const fortuneResultCard = document.getElementById('fortuneResultCard');
  const fortuneNumber = document.getElementById('fortuneNumber');
  const fortuneOwnerChip = document.getElementById('fortuneOwnerChip');
  const fortuneTitle = document.getElementById('fortuneTitle');
  const fortuneMeaning = document.getElementById('fortuneMeaning');
  const fortuneKeyword = document.getElementById('fortuneKeyword');
  const btnShakeFortune = document.getElementById('btnShakeFortune');
  const shakeFortuneText = document.getElementById('shakeFortuneText');

  // Custom Sky Lantern Modal
  const lanternModal = document.getElementById('lanternModal');
  const btnCloseLanternModal = document.getElementById('btnCloseLanternModal');
  const lanternForm = document.getElementById('lanternForm');
  const inputLanternText = document.getElementById('inputLanternText');
  const lanternCharCount = document.getElementById('lanternCharCount');

  // Wish Card Popover
  const wishPopover = document.getElementById('wishPopover');
  const popoverArrow = document.getElementById('popoverArrow');
  const btnClosePopover = document.getElementById('btnClosePopover');
  const popoverSlotTag = document.getElementById('popoverSlotTag');
  const popoverBadge = document.getElementById('popoverBadge');
  const popoverWish = document.getElementById('popoverWish');
  const popoverFortuneBtn = document.getElementById('popoverFortuneBtn');
  const popoverFortuneBadge = document.getElementById('popoverFortuneBadge');
  const popoverFortuneAction = document.getElementById('popoverFortuneAction');
  const popoverFortuneSnippet = document.getElementById('popoverFortuneSnippet');
  const popoverAuthor = document.getElementById('popoverAuthor');
  const popoverCheers = document.getElementById('popoverCheers');
  const btnCheerReact = document.getElementById('btnCheerReact');
  const btnEditSlot = document.getElementById('btnEditSlot');
  const popoverRepliesWrap = document.getElementById('popoverRepliesWrap');
  const popoverRepliesList = document.getElementById('popoverRepliesList');
  const replyForm = document.getElementById('replyForm');
  const inputReplyText = document.getElementById('inputReplyText');
  const btnSendReply = document.getElementById('btnSendReply');

  // =========================================================================
  // Application State
  // =========================================================================
  let width = window.innerWidth;
  let height = window.innerHeight;
  let horizonY = Math.floor(height * 0.5);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function generateRoomId() {
    return 'pier-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function getOrCreateClientId() {
    try {
      let id = localStorage.getItem(CLIENT_ID_KEY);
      if (id && id.length >= 6) return id;
      id = 'c-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      localStorage.setItem(CLIENT_ID_KEY, id);
      return id;
    } catch (_) {
      return 'c-' + Math.random().toString(36).slice(2, 10);
    }
  }

  const clientId = getOrCreateClientId();

  function createFreshLocalState() {
    return {
      roomId: generateRoomId(),
      code: '',
      name: '',
      capacity: 2,
      status: 'open',
      epoch: 0,
      rev: 0,
      friendInviteName: '',
      updatedAt: Date.now(),
      slots: [null, null],
      fortunes: [null, null],
      lanternWishes: [],
      liveFeed: [],
      lastSignal: null
    };
  }

  function normalizePierState(raw) {
    const cap = raw && Number(raw.capacity) === 4 ? 4 : 2;
    const rawSlots = raw && Array.isArray(raw.slots) ? raw.slots : [];
    const rawFortunes = raw && Array.isArray(raw.fortunes) ? raw.fortunes : [];
    const slots = [];
    const fortunes = [];
    for (let i = 0; i < cap; i++) {
      slots.push(rawSlots[i] && rawSlots[i].wish ? rawSlots[i] : null);
      fortunes.push(rawFortunes[i] || null);
    }
    return {
      roomId: (raw && raw.roomId) || generateRoomId(),
      code: raw && typeof raw.code === 'string' ? raw.code.trim().toUpperCase() : '',
      name: raw && typeof raw.name === 'string' ? raw.name.trim() : '',
      capacity: cap,
      status: raw && raw.status === 'closed' ? 'closed' : 'open',
      epoch: raw && typeof raw.epoch === 'number' ? raw.epoch : 0,
      rev: raw && typeof raw.rev === 'number' ? raw.rev : 0,
      friendInviteName: raw && typeof raw.friendInviteName === 'string' ? raw.friendInviteName : '',
      updatedAt: (raw && Number(raw.updatedAt)) || Date.now(),
      slots,
      fortunes,
      lanternWishes: raw && Array.isArray(raw.lanternWishes) ? raw.lanternWishes.slice(-6) : [],
      liveFeed: raw && Array.isArray(raw.liveFeed) ? raw.liveFeed.slice(-12) : [],
      lastSignal: raw && raw.lastSignal ? raw.lastSignal : null
    };
  }

  let pierState = createFreshLocalState();
  let pendingRoomCodeToJoin = '';
  let lastServerRev = 0;
  let lobbySelectedCapacity = 2;
  let hasLegacyPierToken = false;
  let invitedRecipientName = '';
  let outgoingInviteName = '';

  let isInvitedGuestView = false;
  let myDefaultRoleIdx = 0; // 0 for host, 1 for invited friend
  let editingSlotIndex = 0;
  let activePopoverSlot = null;
  let liveServerAvailable = false;
  let isPollingInFlight = false;
  let consecutivePollFailures = 0;
  let syncHealthState = 'idle'; // 'idle' | 'live' | 'reconnecting' | 'offline'
  let hasNotifiedDisconnect = false;
  let burnRevealTimer = null;
  let lastHandledSignalId = '';
  const seenLiveFeedIds = new Set();
  let igNoteCursor = 0;
  let igNoteCycleTimer = null;
  let igNoteSwapTimer = null;
  let editingLiveWishId = '';

  const DEFAULT_MOMENT_CAPTION = 'คืนวันเพ็ญริมน้ำ • ลอยเคราะห์รับเรื่องดีๆ';

  // Moment Studio settings
  const momentConfig = {
    format: 'story',      // 'story' (1080x1920) | 'postcard' (1080x1350) | 'polaroid' (1080x1280)
    theme: 'midnight',    // 'midnight' | 'celadon' | 'twilight'
    showWishes: true,
    caption: DEFAULT_MOMENT_CAPTION
  };

  // Cached SVG -> Image objects for 1080p Moment rendering
  const svgImageCache = new Map();

  const draft = {
    style: 'banana',
    flower: 'marigold',
    candle: 'gold'
  };

  const riverEntities = [];
  let friendSpotEl = null;

  const parallax = { tx: 0, ty: 0, cx: 0, cy: 0 };
  let isDraggingWater = false;
  let lastTrailTime = 0;
  let launchSpotlight = { x: 0, y: 0, alpha: 0 };

  // Main Canvas Collections
  let stars = [];
  let shootingStars = [];
  let lanterns = [];
  let rockets = [];
  let rocketSparks = [];
  let fireworks = [];
  let petals = [];
  let ripples = [];
  let waterGlints = [];
  let fireflies = [];
  let shimmerLines = [];
  let mistBands = [];

  // Paper Burn Modal Particles
  let burnParticles = [];
  let isBurnAnimating = false;
  let isPaperBurnedState = false;
  let isShakingFortune = false;
  let activeFortuneSlotIdx = 0;
  let fortuneViewReadOnly = false;
  let activeWishCategoryId = WISH_HELPER_CATEGORIES[0].id;
  let lastInspiredWishText = '';
  let lastAppendIndex = -1;
  let currentSceneMood = 'midnight';
  let isCountdownRunning = false;
  try {
    const savedMood = localStorage.getItem(MOOD_STORAGE_KEY);
    if (savedMood && SCENE_MOODS[savedMood]) currentSceneMood = savedMood;
  } catch (_) {}

  let lastTime = performance.now();
  let toastTimer = null;

  // =========================================================================
  // UTF-8 Base64URL Share Link Codec
  // =========================================================================
  function encodeInvitePayload(obj) {
    try {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      let bin = '';
      for (let i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (_) {
      return '';
    }
  }

  function decodeInvitePayload(token) {
    try {
      const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '==='.slice((base64.length + 3) % 4);
      const bin = atob(padded);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function buildShareUrl() {
    const baseUrl = window.location.href.split('?')[0].split('#')[0];
    if (pierState.code) {
      const url = new URL(baseUrl);
      url.searchParams.set('room', pierState.code);
      const targetName = (outgoingInviteName || '').trim().slice(0, 28);
      if (targetName) {
        url.searchParams.set('for', targetName);
      }
      return url.toString();
    }
    const compact = {
      r: pierState.roomId,
      c: getCapacity(),
      f: pierState.friendInviteName || '',
      u: pierState.updatedAt,
      ft: pierState.fortunes,
      lw: (pierState.lanternWishes || []).slice(-4),
      s: pierState.slots.map((sl) =>
        sl
          ? {
              n: sl.name,
              w: sl.wish,
              st: sl.style,
              fl: sl.flower,
              ca: sl.candle,
              lk: sl.secretLock ? 1 : 0,
              ch: sl.cheers || 1
            }
          : null
      )
    };
    const encoded = encodeInvitePayload(compact);
    const url = new URL(baseUrl);
    url.searchParams.set('pier', encoded);
    return url.toString();
  }

  function expandCompactPayload(data) {
    if (!data || !Array.isArray(data.s)) return null;
    const cap = Number(data.c) === 4 || data.s.length === 4 ? 4 : 2;
    const slots = [];
    const fortunes = [];
    for (let idx = 0; idx < cap; idx++) {
      const raw = data.s[idx];
      fortunes.push(Array.isArray(data.ft) ? data.ft[idx] || null : null);
      if (!raw || !raw.w) {
        slots.push(null);
      } else {
        slots.push({
          name: String(raw.n || (idx === 0 ? 'เราเอง' : `เพื่อน ${idx}`)).slice(0, 28),
          wish: String(raw.w).slice(0, 160),
          style: raw.st || 'banana',
          flower: raw.fl || 'marigold',
          candle: raw.ca || 'gold',
          secretLock: !!raw.lk,
          cheers: Number(raw.ch || raw.ht) || 1,
          owner: '',
          ts: Number(data.u) || Date.now()
        });
      }
    }
    return normalizePierState({
      roomId: data.r || generateRoomId(),
      capacity: cap,
      friendInviteName: data.f || data.p || '',
      updatedAt: data.u || Date.now(),
      fortunes,
      lanternWishes: Array.isArray(data.lw) ? data.lw.slice(-6) : [],
      lastSignal: null,
      slots
    });
  }

  // =========================================================================
  // Persistence, Admin Room Join & Real-Time Room Sync
  // =========================================================================
  function getCapacity() {
    return pierState.capacity === 4 ? 4 : 2;
  }

  function isAdminRoom() {
    return Boolean(pierState.code);
  }

  function hasActiveRoom() {
    return Boolean(pierState.code) || hasLegacyPierToken;
  }

  function isRoomClosed() {
    return pierState.status === 'closed';
  }

  function countFilledSlots() {
    return pierState.slots.filter(Boolean).length;
  }

  function getFirstEmptySlot() {
    const cap = getCapacity();
    for (let i = 0; i < cap; i++) {
      if (!pierState.slots[i]) return i;
    }
    return -1;
  }

  function getMyOwnedSlotIdx() {
    const cap = getCapacity();
    for (let i = 0; i < cap; i++) {
      if (pierState.slots[i] && pierState.slots[i].owner === clientId) return i;
    }
    return -1;
  }

  function getActiveFortuneSlotIdx() {
    const owned = getMyOwnedSlotIdx();
    if (owned >= 0) return owned;
    const cap = getCapacity();
    return myDefaultRoleIdx >= 0 && myDefaultRoleIdx < cap ? myDefaultRoleIdx : 0;
  }

  function saveLocalState(skipPush = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pierState));
    } catch (_) {}
    if (shareUrlOutput) {
      shareUrlOutput.value = buildShareUrl();
    }
    if (!skipPush) {
      pushRoomStateToServer();
    }
  }

  function loadInitialState() {
    const params = new URLSearchParams(window.location.search);
    const roomParam = (params.get('room') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const forParam = (params.get('for') || '').trim().slice(0, 28);
    if (forParam) {
      invitedRecipientName = forParam;
    }
    if (roomParam) {
      pendingRoomCodeToJoin = roomParam;
      // Never flash a previously saved room from localStorage when opening a specific ?room= link
      pierState = createFreshLocalState();
      return;
    }

    const token = params.get('pier') || params.get('invite');
    if (token && !roomParam) {
      const decoded = expandCompactPayload(decodeInvitePayload(token));
      if (decoded) {
        pierState = decoded;
        hasLegacyPierToken = true;
        if (pierState.slots[0] && !pierState.slots[1]) {
          isInvitedGuestView = true;
          myDefaultRoleIdx = 1;
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(pierState));
        } catch (_) {}
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.code && Array.isArray(parsed.slots) && (parsed.slots.length === 2 || parsed.slots.length === 4)) {
          pierState = normalizePierState(parsed);
          if (pierState.lastSignal && pierState.lastSignal.id) {
            lastHandledSignalId = pierState.lastSignal.id;
          }
        }
      }
    } catch (_) {}
  }

  function setJoinCodeError(msg) {
    if (joinCodeError) {
      joinCodeError.textContent = msg || '';
      joinCodeError.classList.toggle('visible', Boolean(msg));
    }
    if (lobbyJoinError) {
      lobbyJoinError.textContent = msg || '';
      lobbyJoinError.classList.toggle('visible', Boolean(msg));
    }
  }

  function setLobbyCreateError(msg) {
    if (!lobbyCreateError) return;
    lobbyCreateError.textContent = msg || '';
    lobbyCreateError.classList.toggle('visible', Boolean(msg));
  }

  function switchLobbyTab(mode) {
    const isCreate = mode !== 'join';
    if (tabLobbyCreate) {
      tabLobbyCreate.classList.toggle('active', isCreate);
      tabLobbyCreate.setAttribute('aria-selected', String(isCreate));
    }
    if (tabLobbyJoin) {
      tabLobbyJoin.classList.toggle('active', !isCreate);
      tabLobbyJoin.setAttribute('aria-selected', String(!isCreate));
    }
    if (lobbyCreateForm) lobbyCreateForm.classList.toggle('is-hidden', !isCreate);
    if (lobbyJoinForm) lobbyJoinForm.classList.toggle('is-hidden', isCreate);
    setLobbyCreateError('');
    setJoinCodeError('');
  }

  function openRoomLobby(defaultTab = 'create', initialError = '') {
    closeAllPopovers();
    closeCreatorModal();
    closeMomentModal();
    closeBurnModal();
    closeFortuneModal();
    closeLanternModal();
    if (document.body.classList.contains('zen-mode')) {
      document.body.classList.remove('zen-mode');
      btnExitZen.classList.add('is-hidden');
    }
    switchLobbyTab(defaultTab);
    if (initialError) {
      if (defaultTab === 'join') setJoinCodeError(initialError);
      else setLobbyCreateError(initialError);
    }
    document.body.classList.add('lobby-locked');
    if (roomLobbyOverlay) {
      roomLobbyOverlay.setAttribute('aria-hidden', 'false');
      roomLobbyOverlay.classList.add('is-open');
    }
  }

  function closeRoomLobby() {
    document.body.classList.remove('lobby-locked');
    if (roomLobbyOverlay) {
      roomLobbyOverlay.classList.remove('is-open');
      roomLobbyOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  function resetTransientRoomUI({ keepRecipient = false } = {}) {
    outgoingInviteName = '';
    if (inputPartnerInviteName) inputPartnerInviteName.value = '';
    if (!keepRecipient) {
      invitedRecipientName = '';
    }

    // Clear all form inputs & custom captions so zero text from previous room can leak
    if (inputName) inputName.value = '';
    if (inputWish) inputWish.value = '';
    if (wishCharCount) wishCharCount.textContent = '0/150';
    if (inputReplyText) inputReplyText.value = '';
    if (inputFloatWish) inputFloatWish.value = '';
    if (inputLanternText) inputLanternText.value = '';
    if (lanternCharCount) lanternCharCount.textContent = '0/36';
    if (inputBurnText) inputBurnText.value = '';
    momentConfig.caption = DEFAULT_MOMENT_CAPTION;
    if (inputMomentCaption) inputMomentCaption.value = DEFAULT_MOMENT_CAPTION;
    if (popoverRepliesList) popoverRepliesList.innerHTML = '';

    // Clear IG live wishes DOM, timers & editing state
    seenLiveFeedIds.clear();
    clearTimeout(igNoteSwapTimer);
    clearInterval(igNoteCycleTimer);
    igNoteCycleTimer = null;
    igNoteCursor = 0;
    cancelEditingLiveWish();
    if (floatingWishesLayer) {
      floatingWishesLayer.innerHTML = '';
      floatingWishesLayer.setAttribute('aria-hidden', 'true');
    }
    if (floatWishMyList) {
      floatWishMyList.innerHTML = '';
      floatWishMyList.classList.add('is-hidden');
    }

    // Clear active river & sky effects from previous room
    riverEntities.length = 0;
    rockets.length = 0;
    rocketSparks.length = 0;
    fireworks.length = 0;
    petals.length = 0;
    ripples.length = 0;
    waterGlints.length = 0;

    // Reset selection & close every modal/overlay
    activePopoverSlot = null;
    editingSlotIndex = 0;
    activeFortuneSlotIdx = 0;
    if (inviteIntroOverlay) {
      inviteIntroOverlay.classList.remove('is-open');
      inviteIntroOverlay.setAttribute('aria-hidden', 'true');
    }
    closeAllPopovers();
    closeCreatorModal();
    closeMomentModal();
    closeBurnModal();
    closeFortuneModal();
    closeLanternModal();
  }

  async function createPublicRoom(name, capacity) {
    if (window.location.protocol === 'file:') {
      setLobbyCreateError('กรุณาเปิดผ่านเซิร์ฟเวอร์ (http://localhost:8080) เพื่อสร้างห้อง');
      return false;
    }
    setLobbyCreateError('');
    if (btnLobbyCreate) btnLobbyCreate.disabled = true;
    if (lobbyCreateBtnText) lobbyCreateBtnText.textContent = 'กำลังสร้างห้อง...';
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(name || '').trim() || 'ห้องลอยกระทง',
          capacity: Number(capacity) === 4 ? 4 : 2
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data || !data.code) {
        setLobbyCreateError(data.error || 'ไม่สามารถสร้างห้องได้ในขณะนี้');
        return false;
      }

      liveServerAvailable = true;
      resetTransientRoomUI({ keepRecipient: false });
      pierState = normalizePierState(data);
      lastServerRev = pierState.rev || 1;
      lastHandledSignalId = '';
      hasLegacyPierToken = false;
      isInvitedGuestView = false;
      myDefaultRoleIdx = 0;

      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', `/?room=${encodeURIComponent(pierState.code)}`);
      }
      if (lobbyRoomName) lobbyRoomName.value = '';
      saveLocalState(true);
      handleSyncSuccess();
      closeRoomLobby();
      initLanterns();
      syncRiverDOMWithState(-1);
      updateHUDAndActions();
      syncPersistentIgNoteDock({ jumpToLatest: true, pulse: false });

      if (!prefersReducedMotion) {
        launchFirework(width * 0.5, horizonY * 0.28, 'willow');
      }
      showToast(`สร้างห้อง “${pierState.name}” (รหัส ${pierState.code}) แล้ว พร้อมลอยกระทงได้เลย`);
      return true;
    } catch (_) {
      setLobbyCreateError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง');
      return false;
    } finally {
      if (btnLobbyCreate) btnLobbyCreate.disabled = false;
      if (lobbyCreateBtnText) lobbyCreateBtnText.textContent = 'สร้างห้องและเข้าสู่ท่าน้ำ';
    }
  }

  async function joinRoomByCode(rawCode, { silent = false } = {}) {
    const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4 || code.length > 8) {
      setJoinCodeError('กรุณากรอกรหัสห้อง 5 ตัวอักษรให้ถูกต้อง');
      if (!silent) showToast('กรุณากรอกรหัสห้องให้ถูกต้อง');
      return false;
    }
    if (window.location.protocol === 'file:') {
      setJoinCodeError('ต้องเปิดผ่านเซิร์ฟเวอร์จึงจะเข้าร่วมห้องด้วยรหัสได้');
      return false;
    }

    setJoinCodeError('');
    try {
      const res = await fetch(`/api/join?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.status === 404) {
        const msg = 'ไม่พบรหัสห้องนี้ ลองตรวจสอบรหัสอีกครั้ง';
        setJoinCodeError(msg);
        showToast(msg);
        return false;
      }
      if (res.status === 403) {
        const msg = 'ห้องนี้ถูกปิดโดยผู้ดูแลแล้ว';
        setJoinCodeError(msg);
        showToast(msg);
        return false;
      }
      if (!res.ok || !data || !data.roomId) {
        setJoinCodeError('ไม่สามารถเข้าร่วมห้องได้ในขณะนี้');
        return false;
      }

      liveServerAvailable = true;
      const keepForFromUrl = Boolean(pendingRoomCodeToJoin && invitedRecipientName);
      resetTransientRoomUI({ keepRecipient: keepForFromUrl });
      pendingRoomCodeToJoin = '';
      pierState = normalizePierState(data);
      lastServerRev = pierState.rev || 0;
      (pierState.liveFeed || []).forEach((item) => {
        if (item && item.id) seenLiveFeedIds.add(item.id);
      });
      lastHandledSignalId = (pierState.lastSignal && pierState.lastSignal.id) || '';
      isInvitedGuestView = false;
      const firstEmpty = getFirstEmptySlot();
      myDefaultRoleIdx = firstEmpty >= 0 ? firstEmpty : 0;

      // Persist or restore recipient name from ?for=NAME scoped strictly to this roomId
      const recipientKey = 'loy_for_' + pierState.roomId;
      let shouldShowGreeting = false;
      if (invitedRecipientName) {
        try { sessionStorage.setItem(recipientKey, invitedRecipientName); } catch (_) {}
        if (getMyOwnedSlotIdx() === -1 && firstEmpty >= 0) {
          isInvitedGuestView = true;
          shouldShowGreeting = true;
        }
      } else {
        try {
          const remembered = sessionStorage.getItem(recipientKey);
          if (remembered) invitedRecipientName = remembered.slice(0, 28);
        } catch (_) {}
      }

      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', `/?room=${encodeURIComponent(pierState.code)}`);
      }
      if (inputJoinCode) inputJoinCode.value = '';
      if (lobbyJoinCode) lobbyJoinCode.value = '';
      hasLegacyPierToken = false;
      saveLocalState(true);
      handleSyncSuccess();
      closeRoomLobby();
      initLanterns();
      syncRiverDOMWithState(-1);
      updateHUDAndActions();
      syncPersistentIgNoteDock({ jumpToLatest: true, pulse: false });

      if (shouldShowGreeting) {
        maybeShowInvitationIntro();
      }

      const modeLabel = pierState.capacity === 4 ? '2 ต่อ 2 (4 กระทง)' : '1 ต่อ 1 (2 กระทง)';
      if (!silent) {
        showToast(`เข้าห้อง ${pierState.name || pierState.code} • ${modeLabel} แล้ว`);
      } else {
        showToast(`เชื่อมต่อห้อง ${pierState.name || pierState.code} (${modeLabel}) แล้ว`);
      }
      return true;
    } catch (_) {
      setJoinCodeError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง');
      return false;
    }
  }

  function leaveAdminRoom(customMessage) {
    if (pierState && pierState.roomId) {
      try { sessionStorage.removeItem('loy_for_' + pierState.roomId); } catch (_) {}
    }
    resetTransientRoomUI({ keepRecipient: false });
    pierState = createFreshLocalState();
    lastServerRev = 0;
    lastHandledSignalId = '';
    hasLegacyPierToken = false;
    isInvitedGuestView = false;
    myDefaultRoleIdx = 0;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    initLanterns();
    syncRiverDOMWithState(-1);
    updateHUDAndActions();
    syncPersistentIgNoteDock({ jumpToLatest: true, pulse: false });
    setSyncHealth('idle');
    openRoomLobby('create');
    showToast(typeof customMessage === 'string' && customMessage ? customMessage : 'ออกจากห้องแล้ว เลือกสร้างหรือเข้าห้องใหม่ได้เลย');
  }

  function broadcastLiveSignal(type, text = '') {
    if (isRoomClosed()) return;
    const sig = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      text
    };
    lastHandledSignalId = sig.id;
    pierState.lastSignal = sig;
    pierState.updatedAt = Date.now();
    saveLocalState();
  }

  function handleIncomingSignal(sig) {
    if (!sig || !sig.id || sig.id === lastHandledSignalId) return;
    lastHandledSignalId = sig.id;
    if (sig.type === 'shootingStar') {
      spawnHeroWishingStar();
      showToast('เพื่อนส่งดาวตกอธิษฐานข้ามท้องฟ้ามาให้');
    } else if (sig.type === 'petals') {
      spawnPetalShower(32);
      showToast('เพื่อนโปรยกลีบดอกไม้เหนือสายน้ำ');
    } else if (sig.type === 'fireworks') {
      triggerFireworkSalvo();
    } else if (sig.type === 'lantern' && sig.text) {
      releaseHeroSkyLantern(sig.text);
      showToast(`โคมลอยของเพื่อน: “${sig.text}”`);
    } else if (sig.type === 'countdown') {
      runCelebrationCountdown(true);
    } else if (sig.type === 'floatWish' && sig.text) {
      spawnFloatingWishBubble(sig.text);
    }
  }

  function applyRemoteRoomState(remote, { fromPush = false } = {}) {
    if (!remote || !Array.isArray(remote.slots)) return;
    const prevFilled = pierState.slots.map(Boolean);
    const prevStatus = pierState.status;
    const prevLiveJson = JSON.stringify(getActiveLiveFeed());
    const epochAdvanced = (remote.epoch || 0) > (pierState.epoch || 0);
    const capChanged = Boolean(remote.capacity && Number(remote.capacity) !== getCapacity());
    const statusChanged = Boolean(remote.status && remote.status !== pierState.status);

    pierState = normalizePierState(remote);
    lastServerRev = Math.max(lastServerRev, pierState.rev || 0);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pierState));
    } catch (_) {}

    if (epochAdvanced || capChanged) {
      riverEntities.length = 0;
      initLanterns();
      if (activePopoverSlot !== null && !pierState.slots[activePopoverSlot]) {
        closeWishPopover();
      }
    }

    if (remote.lastSignal) {
      handleIncomingSignal(remote.lastSignal);
    }

    // Update persistent IG-style rotating blessing card when new/edited/deleted messages arrive
    if (Array.isArray(pierState.liveFeed)) {
      let hasNewFromPeer = false;
      let hasAnyNew = false;
      for (const item of getActiveLiveFeed()) {
        if (item && item.id && !seenLiveFeedIds.has(item.id)) {
          seenLiveFeedIds.add(item.id);
          hasAnyNew = true;
          if (item.owner !== clientId) hasNewFromPeer = true;
        }
      }
      const nextLiveJson = JSON.stringify(getActiveLiveFeed());
      if (hasAnyNew) {
        syncPersistentIgNoteDock({ jumpToLatest: true, pulse: true });
        if (hasNewFromPeer && window.SoundFX) {
          window.SoundFX.playCheerChime();
        }
      } else if (epochAdvanced || nextLiveJson !== prevLiveJson) {
        syncPersistentIgNoteDock({ jumpToLatest: false, pulse: false });
      }
      renderMyLiveWishList();
    }

    let newIdx = -1;
    if (!fromPush && !epochAdvanced && !capChanged) {
      for (let i = 0; i < getCapacity(); i++) {
        if (!prevFilled[i] && pierState.slots[i]) {
          newIdx = i;
          break;
        }
      }
    }

    syncRiverDOMWithState(newIdx);
    updateHUDAndActions();

    if (activePopoverSlot !== null && wishPopover.classList.contains('is-open')) {
      const curSl = pierState.slots[activePopoverSlot];
      if (curSl) {
        popoverCheers.textContent = String(curSl.cheers || 1);
        renderPopoverReplies(activePopoverSlot);
      } else {
        closeWishPopover();
      }
    }

    if (statusChanged && prevStatus !== 'closed' && pierState.status === 'closed') {
      showToast('ผู้ดูแลได้ปิดห้องนี้แล้ว');
    }
  }

  function setSyncHealth(nextState) {
    syncHealthState = nextState;
    if (!syncStatusPill || !syncStatusLabel) return;
    if (!hasActiveRoom() || window.location.protocol === 'file:' || nextState === 'idle') {
      syncStatusPill.classList.add('is-hidden');
      syncStatusPill.classList.remove('is-live', 'is-reconnecting', 'is-offline');
      return;
    }
    syncStatusPill.classList.remove('is-hidden', 'is-live', 'is-reconnecting', 'is-offline');
    if (nextState === 'live') {
      syncStatusPill.classList.add('is-live');
      syncStatusLabel.textContent = 'สด';
      syncStatusPill.title = 'เชื่อมต่อห้องแบบเรียลไทม์แล้ว';
    } else if (nextState === 'reconnecting') {
      syncStatusPill.classList.add('is-reconnecting');
      syncStatusLabel.textContent = 'กำลังต่อ...';
      syncStatusPill.title = 'การเชื่อมต่อสะดุด กำลังลองเชื่อมต่อใหม่';
    } else {
      syncStatusPill.classList.add('is-offline');
      syncStatusLabel.textContent = 'ออฟไลน์';
      syncStatusPill.title = 'ขาดการเชื่อมต่ออินเทอร์เน็ต กำลังรอเชื่อมต่อใหม่';
    }
  }

  function handleSyncSuccess() {
    const wasDegraded = hasNotifiedDisconnect || syncHealthState === 'reconnecting' || syncHealthState === 'offline';
    consecutivePollFailures = 0;
    hasNotifiedDisconnect = false;
    liveServerAvailable = true;
    setSyncHealth('live');
    updateSyncStatusText();
    if (wasDegraded && hasActiveRoom()) {
      showToast('กลับมาเชื่อมต่อห้องแบบเรียลไทม์แล้ว');
    }
  }

  function handleSyncFailure() {
    if (!hasActiveRoom() || window.location.protocol === 'file:') return;
    consecutivePollFailures += 1;
    const isNavigatorOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isNavigatorOffline) {
      setSyncHealth('offline');
      if (!hasNotifiedDisconnect) {
        hasNotifiedDisconnect = true;
        showToast('ออฟไลน์อยู่ — จะซิงค์ห้องให้อัตโนมัติเมื่อกลับมาออนไลน์');
      }
      return;
    }
    if (consecutivePollFailures >= 2) {
      setSyncHealth('reconnecting');
      if (!hasNotifiedDisconnect) {
        hasNotifiedDisconnect = true;
        showToast('การเชื่อมต่อสะดุด กำลังเชื่อมต่อห้องใหม่อัตโนมัติ...');
      }
    }
  }

  async function pushRoomStateToServer() {
    if (window.location.protocol === 'file:' || !hasActiveRoom()) return;
    const targetRoomId = pierState.roomId;
    try {
      const res = await fetch(`/api/room?id=${encodeURIComponent(targetRoomId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pierState)
      });
      if (pierState.roomId !== targetRoomId) return;
      if (res.status === 404 && isAdminRoom()) {
        leaveAdminRoom('ห้องนี้ถูกลบโดยผู้ดูแลแล้ว กลับมาที่ท่าน้ำส่วนตัว');
        return;
      }
      if (res.status === 403) {
        pierState.status = 'closed';
        updateHUDAndActions();
        showToast('ห้องนี้ถูกปิดโดยผู้ดูแลแล้ว');
        return;
      }
      if (res.ok) {
        handleSyncSuccess();
        const merged = await res.json().catch(() => null);
        if (merged && merged.roomId === pierState.roomId) {
          const prevSlotsJson = JSON.stringify(pierState.slots);
          const mergedSlotsJson = JSON.stringify(merged.slots || []);
          const hasUnseenLive = Array.isArray(merged.liveFeed) && merged.liveFeed.some((it) => it && it.id && !seenLiveFeedIds.has(it.id));
          const epochAdvanced = (merged.epoch || 0) > (pierState.epoch || 0);
          lastServerRev = Math.max(lastServerRev, merged.rev || 0);
          pierState.rev = merged.rev || pierState.rev;
          pierState.updatedAt = merged.updatedAt || pierState.updatedAt;
          if (epochAdvanced || mergedSlotsJson !== prevSlotsJson || hasUnseenLive) {
            applyRemoteRoomState(merged, { fromPush: true });
          }
        }
      } else if (res.status >= 500 || res.status === 429) {
        handleSyncFailure();
      }
    } catch (_) {
      handleSyncFailure();
    }
  }

  async function pollRoomStateFromServer() {
    if (window.location.protocol === 'file:' || !hasActiveRoom() || document.hidden || isPollingInFlight) return;
    const targetRoomId = pierState.roomId;
    isPollingInFlight = true;
    try {
      const sinceQuery = lastServerRev > 0 ? `&sinceRev=${encodeURIComponent(String(lastServerRev))}` : '';
      const res = await fetch(`/api/room?id=${encodeURIComponent(targetRoomId)}${sinceQuery}`, {
        cache: 'no-store'
      });
      if (pierState.roomId !== targetRoomId) return;
      if (res.status === 304) {
        handleSyncSuccess();
        return;
      }
      if (!res.ok) {
        if (res.status >= 500 || res.status === 429) handleSyncFailure();
        return;
      }
      handleSyncSuccess();

      const remote = await res.json().catch(() => null);
      if (!remote) return;
      if (remote.unchanged) return;
      if (remote.deleted && isAdminRoom()) {
        leaveAdminRoom('ห้องนี้ถูกลบโดยผู้ดูแลแล้ว กลับมาที่ท่าน้ำส่วนตัว');
        return;
      }
      if (remote.empty || !Array.isArray(remote.slots)) return;

      const revAdvanced = (remote.rev || 0) > lastServerRev;
      const epochAdvanced = (remote.epoch || 0) > (pierState.epoch || 0);
      const statusChanged = Boolean(remote.status && remote.status !== pierState.status);
      const nameChanged = remote.name !== undefined && remote.name !== pierState.name;
      const capChanged = Boolean(remote.capacity && Number(remote.capacity) !== getCapacity());

      if (revAdvanced || epochAdvanced || statusChanged || nameChanged || capChanged) {
        applyRemoteRoomState(remote, { fromPush: false });
      }
    } catch (_) {
      handleSyncFailure();
    } finally {
      isPollingInFlight = false;
    }
  }

  function updateSyncStatusText() {
    if (!liveSyncBadge || !liveServerAvailable) return;
    liveSyncBadge.textContent = isAdminRoom()
      ? `เชื่อมต่อห้อง ${pierState.code} แบบ Real-time แล้ว — ทุกคนในห้องจะเห็นกระทง โคมลอย และดาวตกพร้อมกัน`
      : 'เชื่อมต่อท่าน้ำแบบ Real-time แล้ว — เมื่อเพื่อนปล่อยกระทง โคมลอย หรือส่งดาวตก จะแสดงบนจอนี้ทันที';
  }

  // =========================================================================
  // General UI & Sound Helpers
  // =========================================================================
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function syncBodyModalLock() {
    const anyModalOpen = [creatorModal, momentModal, burnModal, fortuneModal, lanternModal, inviteIntroOverlay].some(
      (el) => el && el.classList.contains('is-open')
    );
    document.body.classList.toggle('modal-open', anyModalOpen);
  }

  function flashButtonCopied(btn, copiedLabel = 'คัดลอกแล้ว ✓') {
    if (!btn) return;
    if (!btn.dataset.origLabel) {
      btn.dataset.origLabel = btn.textContent;
    }
    clearTimeout(btn._copyResetTimer);
    btn.classList.add('is-copied');
    btn.textContent = copiedLabel;
    btn._copyResetTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      if (btn.dataset.origLabel) btn.textContent = btn.dataset.origLabel;
    }, 1800);
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toastEl.classList.remove('is-visible');
    void toastEl.offsetWidth;
    toastEl.textContent = message;
    toastEl.setAttribute('aria-hidden', 'false');
    toastEl.classList.add('is-visible');

    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 3200);
  }

  function syncSoundButtonsUI(isOn) {
    iconSoundOn.classList.toggle('is-hidden', !isOn);
    iconSoundOff.classList.toggle('is-hidden', isOn);
    btnSound.classList.toggle('sound-active', isOn);
    btnToggleMasterSound.classList.toggle('is-active', isOn);
    btnToggleMasterSound.textContent = isOn ? 'เปิดอยู่' : 'เปิดเสียง';
  }

  function fillRoundedBar(targetCtx, x, y, w, h, r) {
    if (w <= 0 || h <= 0) return;
    const radius = Math.min(r, w * 0.5, h * 0.5);
    targetCtx.beginPath();
    if (typeof targetCtx.roundRect === 'function') {
      targetCtx.roundRect(x, y, w, h, radius);
    } else {
      targetCtx.rect(x, y, w, h);
    }
    targetCtx.fill();
  }

  function getResponsiveBaseScale() {
    if (height < 520) return 0.72;
    if (width < 420) return 0.8;
    if (width < 768) return 0.9;
    if (width > 1800) return 1.14;
    return 1.02;
  }

  function updateInvitePreviewUI() {
    if (!invitePersonalPreview) return;
    const targetName = isAdminRoom()
      ? (outgoingInviteName || '').trim()
      : (pierState.friendInviteName || '').trim();
    if (targetName) {
      invitePersonalPreview.textContent =
        `เมื่อ “${targetName}” เปิดลิงก์นี้ จะเห็นการ์ดทักทายชื่อของตัวเอง และระบบจะกรอกชื่อ “${targetName}” ในกระทงให้อัตโนมัติ`;
      invitePersonalPreview.classList.remove('is-hidden');
    } else {
      invitePersonalPreview.classList.add('is-hidden');
      invitePersonalPreview.textContent = '';
    }
  }

  function isPairComplete() {
    return countFilledSlots() >= getCapacity();
  }

  function isSlotWishLocked(slotIdx) {
    const sl = pierState.slots[slotIdx];
    if (!sl || !sl.secretLock) return false;
    if (isPairComplete()) return false;
    if (sl.owner && sl.owner === clientId) return false;
    return isInvitedGuestView || (isAdminRoom() && Boolean(sl.owner) && sl.owner !== clientId);
  }

  function hasPendingSecretBadge(slotIdx) {
    const sl = pierState.slots[slotIdx];
    return Boolean(sl && sl.secretLock && !isPairComplete());
  }

  // =========================================================================
  // HUD & Smart Bottom Action Bar (Dynamic 2 or 4 Slots)
  // =========================================================================
  function getSlotShortPlaceholder(idx) {
    const cap = getCapacity();
    if (cap === 2) {
      if (idx === 0) return 'ใบที่ 1 • ว่าง';
      return pierState.friendInviteName ? `รอ ${pierState.friendInviteName}` : 'ใบที่ 2 • รอเพื่อน';
    }
    return `ใบ ${idx + 1}`;
  }

  function renderHudPair() {
    if (!hudPair) return;
    const cap = getCapacity();
    const full = isPairComplete();
    hudPair.classList.toggle('is-quad', cap === 4);

    if (cap === 2) {
      const s0 = pierState.slots[0];
      const s1 = pierState.slots[1];
      hudPair.innerHTML = `
        <button type="button" class="pair-chip ${!s0 ? 'is-empty' : ''}" data-slot-idx="0" aria-label="กระทงใบที่ 1">
          <span class="chip-indicator" aria-hidden="true"></span>
          <span>${escapeHtml(s0 ? s0.name : getSlotShortPlaceholder(0))}</span>
        </button>
        <span class="pair-divider ${full ? 'is-joined' : ''}" aria-hidden="true"></span>
        <button type="button" class="pair-chip ${!s1 ? 'is-empty' : ''}" data-slot-idx="1" aria-label="กระทงใบที่ 2">
          <span class="chip-indicator" aria-hidden="true"></span>
          <span>${escapeHtml(s1 ? s1.name : getSlotShortPlaceholder(1))}</span>
        </button>
      `;
    } else {
      const renderPill = (idx) => {
        const sl = pierState.slots[idx];
        return `
          <button type="button" class="pair-chip ${!sl ? 'is-empty' : ''}" data-slot-idx="${idx}" aria-label="กระทงใบที่ ${idx + 1}">
            <span class="chip-indicator" aria-hidden="true"></span>
            <span>${escapeHtml(sl ? sl.name : getSlotShortPlaceholder(idx))}</span>
          </button>
        `;
      };
      const pair1Joined = Boolean(pierState.slots[0] && pierState.slots[1]);
      const pair2Joined = Boolean(pierState.slots[2] && pierState.slots[3]);
      hudPair.innerHTML = `
        ${renderPill(0)}
        <span class="pair-divider ${pair1Joined ? 'is-joined' : ''}" aria-hidden="true"></span>
        ${renderPill(1)}
        <span class="pair-group-sep" aria-hidden="true"></span>
        ${renderPill(2)}
        <span class="pair-divider ${pair2Joined ? 'is-joined' : ''}" aria-hidden="true"></span>
        ${renderPill(3)}
      `;
    }
  }

  function updateHUDAndActions() {
    const cap = getCapacity();
    const filled = countFilledSlots();
    const full = isPairComplete();
    const adminRoom = isAdminRoom();
    const closed = isRoomClosed();
    const s0 = pierState.slots[0];
    const s1 = pierState.slots[1];

    renderHudPair();

    if (btnMomentLabel) {
      btnMomentLabel.textContent = full ? 'แชร์ Moment' : adminRoom ? 'ห้อง / แชร์' : 'ชวนเพื่อน';
    }

    // Admin room banner & invite panel sync
    if (activeRoomBanner) {
      activeRoomBanner.classList.toggle('is-hidden', !adminRoom);
      if (adminRoom) {
        activeRoomLabel.textContent = `${pierState.name || 'ห้องลอยกระทง'} • ${pierState.code}`;
        const modeTxt = cap === 4 ? '2 ต่อ 2 (4 กระทง)' : '1 ต่อ 1 (2 กระทง)';
        activeRoomMeta.textContent = closed
          ? `${modeTxt} • ปิดห้องแล้ว`
          : `${modeTxt} • ลอยแล้ว ${filled}/${cap} ใบ`;
      }
    }
    if (partnerNameFieldBlock) {
      partnerNameFieldBlock.classList.remove('is-hidden');
    }
    updateInvitePreviewUI();
    if (btnResetRiver) {
      btnResetRiver.classList.toggle('is-hidden', adminRoom);
    }
    if (invitePaneTitle && invitePaneDesc) {
      if (adminRoom) {
        invitePaneTitle.textContent = `แชร์ลิงก์ห้อง ${pierState.code}`;
        invitePaneDesc.textContent =
          cap === 4
            ? 'ส่งลิงก์หรือรหัสห้องนี้ให้เพื่อนอีก 3 คน เพื่อเข้ามาลอยกระทงแบบ 2 ต่อ 2 พร้อมกันได้เลย'
            : 'ส่งลิงก์หรือรหัสห้องนี้ให้เพื่อน เพื่อเข้ามาลอยกระทงในห้องเดียวกันแบบ Real-time';
      } else {
        invitePaneTitle.textContent = 'ส่งลิงก์ชวนเพื่อนมาลอยด้วยกัน';
        invitePaneDesc.textContent =
          'ส่งลิงก์นี้ให้เพื่อน เพื่อนจะเห็นกระทงของคุณลอยรออยู่ และจัดกระทงของตัวเองมาลอยข้างกันได้ทันที';
      }
    }

    if (closed) {
      headerSubStatus.textContent = `${pierState.name || 'ห้อง ' + pierState.code} • ปิดห้องแล้ว`;
      primaryActionLabel.textContent = 'แชร์ Moment คืนวันเพ็ญ';
      btnSecondaryAction.classList.add('is-hidden');
      skyHintText.textContent = 'ห้องนี้ถูกปิดโดยผู้ดูแลแล้ว สามารถดูคำอธิษฐานและแชร์ภาพ Moment เก็บไว้ได้';
    } else if (cap === 4) {
      const roomPrefix = pierState.name ? `${pierState.name} • ` : `ห้อง ${pierState.code || ''} • `;
      if (filled === 0) {
        headerSubStatus.textContent = `${roomPrefix}2 ต่อ 2 (ว่าง 4 ใบ)`;
        primaryActionLabel.textContent = 'สร้างกระทงใบแรก';
        btnSecondaryAction.classList.remove('is-hidden');
        secondaryActionLabel.textContent = 'แชร์ลิงก์ห้อง';
        skyHintText.textContent = 'ห้องลอยกระทง 2 ต่อ 2 (4 ใบ) • แตะสร้างกระทง หรือส่งลิงก์ให้เพื่อนเข้ามาร่วมลอยได้เลย';
      } else if (!full) {
        headerSubStatus.textContent = `${roomPrefix}ลอยแล้ว ${filled}/4 ใบ`;
        const mySlot = getMyOwnedSlotIdx();
        if (mySlot >= 0) {
          primaryActionLabel.textContent = 'ส่งลิงก์ชวนเพื่อนเข้าห้อง';
          btnSecondaryAction.classList.remove('is-hidden');
          secondaryActionLabel.textContent = `วางใบที่ ${getFirstEmptySlot() + 1}`;
        } else {
          primaryActionLabel.textContent = invitedRecipientName
            ? `จัดกระทงของ ${invitedRecipientName}`
            : `จัดกระทงใบที่ ${getFirstEmptySlot() + 1}`;
          btnSecondaryAction.classList.remove('is-hidden');
          secondaryActionLabel.textContent = 'แชร์ลิงก์ห้อง';
        }
        skyHintText.textContent = `ลอยแล้ว ${filled} จาก 4 ใบ • ชวนเพื่อนเข้าห้องด้วยรหัส ${pierState.code} เพื่อลอยครบทั้ง 2 คู่`;
      } else {
        headerSubStatus.textContent = `${roomPrefix}ลอยครบทั้ง 4 ใบแล้ว`;
        primaryActionLabel.textContent = 'แชร์ Moment คืนวันเพ็ญ';
        btnSecondaryAction.classList.remove('is-hidden');
        secondaryActionLabel.textContent = 'แก้ไขกระทง';
        skyHintText.textContent = 'ลอยกระทงครบทั้ง 4 ใบแล้ว • แตะแต่ละใบเพื่ออ่านคำอธิษฐาน หรือแชร์ภาพ Moment เก็บไว้ได้เลย';
      }
    } else {
      // Standard 2-slot mode (both personal pier and 1-on-1 admin room)
      const roomPrefix = adminRoom ? `${pierState.name || 'ห้อง ' + pierState.code} • ` : '';
      if (!s0 && !s1) {
        headerSubStatus.textContent = adminRoom
          ? `${roomPrefix}1 ต่อ 1 (ว่าง 2 ใบ)`
          : 'ท่าน้ำส่วนตัว • ลอยด้วยกัน 2 คน';
        primaryActionLabel.textContent = 'สร้างกระทงใบแรก';
        if (adminRoom) {
          btnSecondaryAction.classList.remove('is-hidden');
          secondaryActionLabel.textContent = 'แชร์ลิงก์ห้อง';
        } else {
          btnSecondaryAction.classList.add('is-hidden');
        }
        skyHintText.textContent = 'แตะท้องฟ้าเพื่อจุดพลุ • ลากนิ้วบนผิวน้ำเพื่อวาดคลื่นแสง';
      } else if (s0 && !s1) {
        headerSubStatus.textContent = `${roomPrefix}${s0.name} ลอยแล้ว • รอเพื่อนอีก 1 ใบ`;
        if (isInvitedGuestView || (adminRoom && s0.owner && s0.owner !== clientId)) {
          const guestLabel = invitedRecipientName || pierState.friendInviteName;
          primaryActionLabel.textContent = guestLabel
            ? `จัดกระทงของ ${guestLabel}`
            : 'จัดกระทงของคุณมาลอยข้างกัน';
          btnSecondaryAction.classList.add('is-hidden');
        } else {
          primaryActionLabel.textContent = 'ส่งลิงก์ชวนเพื่อนมาลอย';
          btnSecondaryAction.classList.remove('is-hidden');
          secondaryActionLabel.textContent = 'วางใบที่ 2 เอง';
        }
        skyHintText.textContent = `กระทงของ ${s0.name} ลอยรออยู่ริมน้ำ • ส่งลิงก์ชวนเพื่อนมาวางใบที่ 2 ข้างกันได้เลย`;
      } else if (!s0 && s1) {
        headerSubStatus.textContent = `${roomPrefix}รอวางกระทงใบที่ 1`;
        primaryActionLabel.textContent = 'สร้างกระทงใบที่ 1';
        btnSecondaryAction.classList.add('is-hidden');
      } else {
        headerSubStatus.textContent = `${roomPrefix}${s0.name} & ${s1.name} • ลอยครบทั้ง 2 ใบ`;
        primaryActionLabel.textContent = 'แชร์ Moment คืนวันเพ็ญ';
        btnSecondaryAction.classList.remove('is-hidden');
        secondaryActionLabel.textContent = 'แก้ไขกระทง';
        skyHintText.textContent = `กระทงของ ${s0.name} และ ${s1.name} ลอยเคียงกันแล้ว • ลองเสี่ยงเซียมซีหรือแชร์ภาพ Moment เก็บไว้ได้เลย`;
      }
    }

    if (shareUrlOutput) {
      shareUrlOutput.value = buildShareUrl();
    }
  }

  // =========================================================================
  // Friend Invitation Intro
  // =========================================================================
  function maybeShowInvitationIntro() {
    const guestName = invitedRecipientName || pierState.friendInviteName;
    if (!isInvitedGuestView && !guestName) return;
    if (!isInvitedGuestView) return;

    const filledSlots = pierState.slots.filter(Boolean);
    const hostNames = filledSlots.map((s) => s.name).filter(Boolean);
    const hasLocked = filledSlots.some((s) => s.secretLock);
    const roomLabel = pierState.name ? `ห้อง “${pierState.name}”` : 'ท่าน้ำคืนวันเพ็ญ';

    inviteIntroTitle.textContent = guestName
      ? `หวัดดี ${guestName} มาลอยกระทงกัน`
      : 'แวะมาลอยกระทงด้วยกันนะ';

    if (hostNames.length > 0) {
      inviteIntroMessage.textContent =
        `คืนวันเพ็ญนี้ ${hostNames.join(' และ ')} ปล่อยกระทงรอไว้ที่${roomLabel}แล้ว ` +
        (hasLocked
          ? 'แถมฝากคำอวยพรซ่อนไว้รอเปิดอ่านพร้อมกัน มาเลือกกระทงของเธอแล้วปล่อยลงน้ำด้วยกันนะ'
          : 'มาเลือกแบบกระทงที่ชอบ เขียนคำอธิษฐาน แล้วปล่อยลงน้ำด้วยกันนะ');
    } else {
      inviteIntroMessage.textContent =
        `ยินดีต้อนรับสู่${roomLabel} ระบบเตรียมชื่อของคุณไว้ให้เรียบร้อยแล้ว มาเลือกแบบกระทงและเขียนคำอธิษฐานกันได้เลย`;
    }

    inviteIntroOverlay.setAttribute('aria-hidden', 'false');
    inviteIntroOverlay.classList.add('is-open');
    syncBodyModalLock();
  }

  function acceptInvitationIntro() {
    inviteIntroOverlay.classList.remove('is-open');
    inviteIntroOverlay.setAttribute('aria-hidden', 'true');
    syncBodyModalLock();

    if (window.SoundFX && !window.SoundFX.enabled) {
      const isOn = window.SoundFX.toggle(true);
      syncSoundButtonsUI(isOn);
    }

    spawnHeroWishingStar();
    setTimeout(() => {
      const firstExisting = riverEntities.findIndex(Boolean);
      if (firstExisting >= 0) {
        openWishPopover(firstExisting);
      } else if (hasActiveRoom() && !isRoomClosed()) {
        openCreatorModal(0);
      }
    }, 650);
  }

  // =========================================================================
  // River Krathong DOM & Companion Drift Physics (2-Slot & 4-Slot 2-on-2)
  // =========================================================================
  function computeWaterY(slotIdx) {
    const cap = getCapacity();
    const riverSpan = Math.max(90, height - horizonY - (height < 520 ? 64 : 108));
    if (cap === 4) {
      const ratios = [0.42, 0.56, 0.44, 0.58];
      return horizonY + riverSpan * (ratios[slotIdx] !== undefined ? ratios[slotIdx] : 0.52);
    }
    const ratio = slotIdx === 0 ? 0.54 : 0.6;
    return horizonY + riverSpan * ratio;
  }

  function computeSlotTargetX(slotIdx, centerSwayX, timeSec, motionScale) {
    const cap = getCapacity();
    if (cap === 4) {
      const spread = Math.min(width * 0.36, width < 420 ? 128 : width < 768 ? 210 : 320);
      const subGap = Math.min(spread * 0.52, width < 420 ? 64 : width < 768 ? 100 : 148);
      const pairCenter = slotIdx < 2 ? centerSwayX - spread * 0.52 : centerSwayX + spread * 0.52;
      const inPairSign = slotIdx % 2 === 0 ? -1 : 1;
      const sway = Math.sin(timeSec * 0.6 + slotIdx * 1.1) * 4.5 * motionScale;
      const rawX = pairCenter + inPairSign * subGap * 0.5 + sway;
      return Math.max(54, Math.min(width - 54, rawX));
    }
    const pairGap = Math.min(168, Math.max(110, width * 0.25));
    const filled = countFilledSlots();
    if (filled === 1) {
      return centerSwayX - pairGap * 0.42;
    }
    const sign = slotIdx === 0 ? -1 : 1;
    return centerSwayX + sign * pairGap * 0.5 + Math.sin(timeSec * 0.6) * 6 * motionScale * -sign;
  }

  function syncRiverDOMWithState(newlyLaunchedIdx = -1, { deferPopover = false } = {}) {
    const cap = getCapacity();
    riverLayer.innerHTML = '';
    friendSpotEl = null;

    // Warm pre-cache of SVG images for 1080p Share Moment Studio
    for (let idx = 0; idx < cap; idx++) {
      if (pierState.slots[idx]) {
        preloadKrathongSvgImage(pierState.slots[idx]);
      }
    }

    // Trim any stale entities if capacity shrunk
    riverEntities.length = cap;

    for (let idx = 0; idx < cap; idx++) {
      const sl = pierState.slots[idx];
      if (!sl) {
        riverEntities[idx] = null;
        continue;
      }

      const prev = riverEntities[idx];
      const startX = prev ? prev.x : computeSlotTargetX(idx, width * 0.5, 0, 0);
      const startY = computeWaterY(idx);

      const entity = {
        slotIdx: idx,
        x: startX,
        y: startY,
        phase: idx * 1.7,
        el: null
      };

      const candleMeta = window.KrathongSVG.getCandleMeta(sl.candle);
      const node = document.createElement('div');
      node.className = 'krathong-node';
      if (newlyLaunchedIdx === idx) {
        node.classList.add('just-launched');
        setTimeout(() => node.classList.remove('just-launched'), 1600);
      }
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-label', `กระทงของ ${sl.name}`);
      node.style.setProperty('--bob-duration', `${4.0 + idx * 0.35}s`);
      node.style.setProperty('--bob-delay', `${-idx * 1.2}s`);
      node.style.setProperty('--glow-color', candleMeta.waterGlow);

      const lockTag = hasPendingSecretBadge(idx) ? ' • รอเปิดพร้อมกัน' : '';
      node.innerHTML = `
        <div class="krathong-bob">
          <div class="krathong-water-glow"></div>
          <div class="krathong-selected-ring"></div>
          <div class="krathong-svg-wrap">
            ${window.KrathongSVG.createKrathongSVG({
              style: sl.style,
              flower: sl.flower,
              candle: sl.candle
            })}
          </div>
          <span class="krathong-name-tag">${escapeHtml(sl.name)}${lockTag}</span>
        </div>
      `;

      node.addEventListener('click', (e) => {
        e.stopPropagation();
        openWishPopover(idx);
      });
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openWishPopover(idx);
        }
      });

      riverLayer.appendChild(node);
      entity.el = node;
      riverEntities[idx] = entity;
      updateEntityTransform(entity);
    }

    const filled = countFilledSlots();
    const firstEmpty = getFirstEmptySlot();
    if (!isRoomClosed() && filled > 0 && firstEmpty >= 0) {
      const spot = document.createElement('div');
      spot.className = 'friend-spot-node';
      spot.dataset.slotIdx = String(firstEmpty);
      spot.setAttribute('role', 'button');
      spot.setAttribute('tabindex', '0');
      const guestSpotName =
        (getMyOwnedSlotIdx() === -1 && invitedRecipientName) ||
        (cap === 2 && firstEmpty === 1 && pierState.friendInviteName) ||
        '';
      const labelText = guestSpotName
        ? `+ ที่ว่างของ ${guestSpotName}`
        : `+ วางกระทงใบที่ ${firstEmpty + 1} ตรงนี้`;
      spot.setAttribute('aria-label', labelText);
      const label = guestSpotName
        ? `+ ที่ว่างของ ${escapeHtml(guestSpotName)}`
        : `+ วางกระทงใบที่ ${firstEmpty + 1} ตรงนี้`;

      spot.innerHTML = `
        <div class="friend-spot-ring">+</div>
        <span class="friend-spot-label">${label}</span>
      `;

      const handleSpotOpen = (e) => {
        e.stopPropagation();
        openCreatorModal(firstEmpty);
      };
      spot.addEventListener('click', handleSpotOpen);
      spot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSpotOpen(e);
        }
      });

      riverLayer.appendChild(spot);
      friendSpotEl = spot;
    }

    if (newlyLaunchedIdx >= 0 && newlyLaunchedIdx < cap) {
      const ent = riverEntities[newlyLaunchedIdx];
      if (ent) {
        launchSpotlight = { x: ent.x, y: ent.y, alpha: 1 };
        setTimeout(() => {
          spawnRipple(ent.x, ent.y, 94, 'rgba(243, 212, 151, 0.85)');
          spawnWaterGlints(ent.x, ent.y, 14);
        }, 420);
        setTimeout(() => spawnRipple(ent.x, ent.y, 136, 'rgba(140, 197, 214, 0.52)'), 680);
        setTimeout(() => spawnRipple(ent.x, ent.y, 174, 'rgba(243, 212, 151, 0.34)'), 940);
      }

      if (!deferPopover) {
        if (isPairComplete()) {
          triggerFireworkSalvo();
          spawnPetalShower(26);
          if (window.SoundFX) window.SoundFX.playPairJoinedSound();
          showToast(`ลอยกระทงครบทั้ง ${cap} ใบแล้ว แชร์ภาพ Moment เก็บไว้ได้เลย`);
        } else {
          launchFirework(width * 0.5, horizonY * 0.3, 'willow');
          releaseHeroSkyLantern('');
          if (window.SoundFX) window.SoundFX.playLaunchSound();
          showToast(
            cap === 4
              ? `ปล่อยกระทงลงน้ำแล้ว (ลอยแล้ว ${countFilledSlots()}/4 ใบ)`
              : 'ปล่อยกระทงลงน้ำแล้ว กดชวนเพื่อนมาวางใบที่ 2 ข้างกันได้เลย'
          );
        }

        setTimeout(() => {
          if (riverEntities[newlyLaunchedIdx]) openWishPopover(newlyLaunchedIdx);
        }, 1250);
      } else {
        releaseHeroSkyLantern('');
        if (window.SoundFX) window.SoundFX.playWaterDrop();
      }
    }
  }

  function updateEntityTransform(entity) {
    if (!entity || !entity.el) return;
    const cap = getCapacity();
    const quadFactor = cap === 4 ? (width < 480 ? 0.78 : 0.88) : 1;
    const depthScale = entity.slotIdx % 2 === 0 ? 0.96 : 1.03;
    const scale = getResponsiveBaseScale() * quadFactor * depthScale;
    const px = entity.x + parallax.cx * 14;
    const py = entity.y + parallax.cy * 8;
    entity.el.style.zIndex = String(entity.slotIdx % 2 === 0 ? 50 + entity.slotIdx : 56 + entity.slotIdx);
    entity.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
  }

  // =========================================================================
  // Sky & Water Effects: Wishing Stars, Petals, Hero Lanterns & Fireworks
  // =========================================================================
  function isMobileKeyboardResize(newW, newH) {
    const active = document.activeElement;
    const isInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
    return isInput && Math.abs(newW - width) < 20 && newH < height * 0.82;
  }

  function resizeCanvas() {
    const newW = window.innerWidth;
    const newH = window.innerHeight;
    if (isMobileKeyboardResize(newW, newH)) return;

    const prevW = width || newW;
    const prevHorizon = horizonY || Math.floor(newH * 0.5);

    width = newW;
    height = newH;
    const horizonRatio = height < 520 ? 0.48 : width < 600 ? 0.47 : 0.51;
    horizonY = Math.floor(height * horizonRatio);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (stars.length === 0) {
      initStars();
    } else {
      const scaleX = width / prevW;
      const scaleSkyY = horizonY / Math.max(1, prevHorizon);
      for (const s of stars) {
        s.x = (s.x * scaleX + width) % width;
        s.y = Math.min(horizonY - 12, s.y * scaleSkyY);
      }
      for (const l of lanterns) {
        l.x *= scaleX;
        l.y *= scaleSkyY;
      }
      for (const f of fireflies) {
        f.x = (f.x * scaleX + width) % width;
        f.y = Math.max(horizonY + 12, Math.min(height - 20, f.y));
      }
      for (let idx = 0; idx < riverEntities.length; idx++) {
        if (riverEntities[idx]) {
          riverEntities[idx].x *= scaleX;
          riverEntities[idx].y = computeWaterY(idx);
          updateEntityTransform(riverEntities[idx]);
        }
      }
    }

    initShimmerLines();
    initMistBands();
  }

  function initStars() {
    const count = Math.min(210, Math.max(70, Math.floor((width * horizonY) / 3300)));
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * (horizonY - 16),
        r: Math.random() * 1.55 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.65 + Math.random() * 1.9,
        tint: Math.random() > 0.8 ? '#f5d69b' : Math.random() > 0.65 ? '#bae6fd' : '#ffffff'
      });
    }
  }

  function initShimmerLines() {
    shimmerLines = [];
    for (let i = 0; i < 46; i++) {
      const depth = i / 46;
      shimmerLines.push({
        depth,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.3,
        widthFactor: 0.5 + Math.random() * 0.9
      });
    }
  }

  function initMistBands() {
    mistBands = [
      { yOffset: -6, height: 34, phase: 0, alpha: 0.055 },
      { yOffset: 12, height: 42, phase: 2.1, alpha: 0.042 },
      { yOffset: 30, height: 50, phase: 4.2, alpha: 0.032 }
    ];
  }

  function initLanterns() {
    lanterns = [];
    const count = width < 600 ? 9 : 14;
    for (let i = 0; i < count; i++) {
      lanterns.push(createLantern(true));
    }
    // Restore recent custom lantern wishes into sky
    (pierState.lanternWishes || []).slice(-3).forEach((msg, idx) => {
      const l = createLantern(true, msg);
      l.scale = 1.28;
      l.y = horizonY * (0.28 + idx * 0.2);
      lanterns.push(l);
    });
  }

  function createLantern(randomY = false, customLabel = '') {
    const scale = customLabel ? 1.38 : 0.42 + Math.random() * 0.72;
    return {
      x: Math.random() * (width * 0.7) + width * 0.15,
      y: randomY ? Math.random() * (horizonY - 16) : horizonY + 22,
      vx: (Math.random() - 0.45) * 7,
      vy: customLabel ? -15 : -(11 + scale * 15),
      scale,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.35 + Math.random() * 0.55,
      flickerPhase: Math.random() * Math.PI * 2,
      alpha: customLabel ? 0.96 : 0.68 + Math.random() * 0.3,
      label: customLabel
    };
  }

  function releaseHeroSkyLantern(wishText = '') {
    const l = createLantern(false, wishText);
    l.x = width * (0.36 + Math.random() * 0.28);
    l.y = horizonY + 28;
    lanterns.push(l);
    if (lanterns.length > 36) lanterns.shift();
  }

  function spawnHeroWishingStar() {
    shootingStars.push({
      x: width * (0.08 + Math.random() * 0.2),
      y: Math.max(40, horizonY * (0.14 + Math.random() * 0.2)),
      vx: 440 + Math.random() * 140,
      vy: 95 + Math.random() * 50,
      life: 1.35,
      isHero: true
    });
    if (window.SoundFX) window.SoundFX.playShootingStar();
  }

  function spawnPetalShower(count = 28) {
    const colors = ['#f5d69b', '#fbcfe8', '#fde047', '#f9a8d4'];
    for (let i = 0; i < count; i++) {
      const targetWaterY = horizonY + 24 + Math.random() * (height - horizonY - 60);
      petals.push({
        x: Math.random() * width,
        y: -15 - Math.random() * 160,
        vx: -14 + Math.random() * 28,
        vy: 34 + Math.random() * 28,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3,
        size: 3.2 + Math.random() * 2.8,
        color: colors[i % colors.length],
        targetWaterY,
        life: 1
      });
    }
    if (petals.length > 90) {
      petals.splice(0, petals.length - 90);
    }
    if (window.SoundFX) window.SoundFX.playCheerChime();
  }

  function initFireflies() {
    fireflies = [];
    const count = width < 600 ? 18 : 28;
    for (let i = 0; i < count; i++) {
      fireflies.push({
        x: Math.random() * width,
        y: horizonY + 14 + Math.random() * Math.max(40, height - horizonY - 40),
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.5) * 9,
        phase: Math.random() * Math.PI * 2,
        r: 1.3 + Math.random() * 1.8,
        coolTint: i % 3 === 0
      });
    }
  }

  function spawnWaterGlints(x, y, count = 8) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 10 + Math.random() * 28;
      waterGlints.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.45 - 8,
        r: 1.2 + Math.random() * 1.6,
        life: 1,
        color: Math.random() > 0.4 ? '#f5d69b' : '#7dd3fc'
      });
    }
    if (waterGlints.length > 130) {
      waterGlints.splice(0, waterGlints.length - 130);
    }
  }

  const FIREWORK_PALETTES = [
    ['#fffbeb', '#f5d69b', '#e0ad5e'],
    ['#e0f2fe', '#7dd3fc', '#f5d69b'],
    ['#fefce8', '#fde047', '#fb923c'],
    ['#f3e8ff', '#c084fc', '#bae6fd']
  ];

  function launchFirework(targetX, targetY, forcedType = '', opts = {}) {
    const clampedX = Math.max(48, Math.min(width - 48, targetX));
    const clampedY = Math.max(58, Math.min(horizonY - 52, targetY));
    const startX = clampedX + (Math.random() - 0.5) * 60;
    const startY = horizonY + 8;
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const types = ['willow', 'lotusRing', 'chrysanthemum'];
    const burstType = forcedType || types[Math.floor(Math.random() * types.length)];

    rockets.push({
      x: startX,
      y: startY,
      cx: startX,
      cy: startY,
      tx: clampedX,
      ty: clampedY,
      palette,
      burstType,
      ambient: Boolean(opts.ambient),
      progress: 0,
      duration: 0.54 + Math.random() * 0.22
    });
  }

  function isAnyModalOpen() {
    return (
      creatorModal.classList.contains('is-open') ||
      momentModal.classList.contains('is-open') ||
      burnModal.classList.contains('is-open') ||
      fortuneModal.classList.contains('is-open') ||
      lanternModal.classList.contains('is-open')
    );
  }

  function pickAmbientSkySpot(side = 0) {
    // Frame the full moon gracefully (left wing, right wing, or high sky)
    let xRatio;
    let yRatio;
    if (side < 0) {
      xRatio = 0.14 + Math.random() * 0.24;
      yRatio = 0.2 + Math.random() * 0.36;
    } else if (side > 0) {
      xRatio = 0.62 + Math.random() * 0.24;
      yRatio = 0.2 + Math.random() * 0.36;
    } else {
      xRatio = 0.36 + Math.random() * 0.28;
      yRatio = 0.14 + Math.random() * 0.14;
    }
    return { x: width * xRatio, y: horizonY * yRatio };
  }

  function scheduleAmbientFirework() {
    if (prefersReducedMotion) return;
    const delayMs = 4500 + Math.random() * 5000;
    setTimeout(() => {
      if (!document.hidden && !isAnyModalOpen() && rockets.length < 3) {
        const roll = Math.random();
        const side = roll < 0.42 ? -1 : roll < 0.84 ? 1 : 0;
        const spot = pickAmbientSkySpot(side);
        launchFirework(spot.x, spot.y, '', { ambient: true });

        // ~30% chance of a graceful paired second burst on the opposite side
        if (side !== 0 && Math.random() < 0.3) {
          const secondDelay = 360 + Math.random() * 200;
          setTimeout(() => {
            if (!document.hidden && !isAnyModalOpen()) {
              const spot2 = pickAmbientSkySpot(-side);
              launchFirework(spot2.x, spot2.y, '', { ambient: true });
            }
          }, secondDelay);
        }
      }
      scheduleAmbientFirework();
    }, delayMs);
  }

  function triggerFireworkSalvo() {
    launchFirework(width * 0.5, horizonY * 0.24, 'willow');
    setTimeout(() => launchFirework(width * 0.32, horizonY * 0.34, 'lotusRing'), 230);
    setTimeout(() => launchFirework(width * 0.68, horizonY * 0.32, 'chrysanthemum'), 460);
  }

  function explodeFirework(x, y, palette, burstType, isAmbient = false) {
    if (burstType === 'lotusRing') {
      for (let i = 0; i < 38; i++) {
        const angle = (Math.PI * 2 * i) / 38;
        const speed = 132 + Math.random() * 16;
        fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[1],
          life: 1,
          decay: 0.64,
          gravity: 48,
          size: 2.0,
          strobe: i % 2 === 0
        });
      }
      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20 + 0.14;
        const speed = 66 + Math.random() * 12;
        fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[0],
          life: 1,
          decay: 0.76,
          gravity: 42,
          size: 1.7,
          strobe: false
        });
      }
    } else if (burstType === 'willow') {
      const count = 52;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 45 + Math.random() * 145;
        fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.46 + Math.random() * 0.24,
          gravity: 88,
          size: 1.7 + Math.random() * 1.3,
          strobe: true
        });
      }
    } else {
      const count = 50;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 50 + Math.random() * 150;
        fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.62 + Math.random() * 0.35,
          gravity: 64,
          size: 1.6 + Math.random() * 1.6,
          strobe: i % 3 === 0
        });
      }
    }

    if (fireworks.length > 420) {
      fireworks.splice(0, fireworks.length - 420);
    }
    if (window.SoundFX) {
      if (isAmbient) window.SoundFX.playFireworkPop(0.042, 560);
      else window.SoundFX.playFireworkPop();
    }
  }

  function spawnRipple(x, y, maxRadius = 78, color = 'rgba(243, 212, 151, 0.55)') {
    ripples.push({ x, y, r: 5, maxR: maxRadius, alpha: 0.82, color });
    if (ripples.length > 48) ripples.shift();
  }

  // =========================================================================
  // Canvas Drawing Routines
  // =========================================================================
  function getActiveSceneMood() {
    return SCENE_MOODS[currentSceneMood] || SCENE_MOODS.midnight;
  }

  function applySceneMood(moodId, { announce = false } = {}) {
    if (!SCENE_MOODS[moodId]) return;
    currentSceneMood = moodId;
    const mood = SCENE_MOODS[moodId];
    try { localStorage.setItem(MOOD_STORAGE_KEY, moodId); } catch (_) {}
    if (btnMoodCycle) {
      btnMoodCycle.title = `สลับโทนท้องฟ้าและสายน้ำ (${mood.label})`;
      btnMoodCycle.classList.toggle('sound-active', moodId !== 'midnight');
    }
    // Keep Share Moment Studio theme synced with live sky mood
    momentConfig.theme = moodId;
    if (momentThemeGroup) {
      momentThemeGroup.querySelectorAll('[data-theme]').forEach((el) => {
        el.classList.toggle('active', el.dataset.theme === moodId);
      });
    }
    if (announce) {
      showToast(`เปลี่ยนบรรยากาศเป็น “${mood.label}” แล้ว`);
      if (window.SoundFX) window.SoundFX.playCheerChime();
    }
  }

  function cycleSceneMood() {
    const idx = MOOD_ORDER.indexOf(currentSceneMood);
    const nextId = MOOD_ORDER[(idx + 1) % MOOD_ORDER.length];
    applySceneMood(nextId, { announce: true });
  }

  function renderInviteQr() {
    if (!inviteQrCanvas || !window.SimpleQR) return;
    const url = buildShareUrl();
    const ok = window.SimpleQR.drawToCanvas(inviteQrCanvas, url, { size: 220, bg: '#f6efe2', fg: '#081122' });
    if (inviteQrBox) {
      inviteQrBox.classList.toggle('is-hidden', !ok);
    }
    if (inviteQrCaption) {
      const targetName = (isAdminRoom() ? outgoingInviteName : pierState.friendInviteName || '').trim();
      if (targetName) {
        inviteQrCaption.textContent = `QR ชวน “${targetName}” เข้าห้อง ${pierState.code || ''}`.trim();
      } else if (pierState.code) {
        inviteQrCaption.textContent = `สแกน QR เข้าห้อง ${pierState.code}`;
      } else {
        inviteQrCaption.textContent = 'สแกน QR เพื่อเข้าห้องทันที';
      }
    }
  }

  function getActiveLiveFeed() {
    return (Array.isArray(pierState.liveFeed) ? pierState.liveFeed : []).filter(
      (x) => x && x.id && !x.deleted && x.text
    );
  }

  function renderMyLiveWishList() {
    if (!floatWishMyList) return;
    const mine = getActiveLiveFeed().filter((x) => x.owner === clientId).slice().reverse();
    if (mine.length === 0) {
      floatWishMyList.innerHTML = '';
      floatWishMyList.classList.add('is-hidden');
      return;
    }
    floatWishMyList.classList.remove('is-hidden');
    floatWishMyList.innerHTML = mine
      .map(
        (item) => `
          <div class="float-my-item ${item.id === editingLiveWishId ? 'is-editing' : ''}">
            <span class="float-my-text" title="${escapeHtml(item.text)}">${escapeHtml(item.text)}</span>
            <div class="float-my-actions">
              <button type="button" class="float-my-btn" data-edit-live="${escapeHtml(item.id)}">แก้ไข</button>
              <button type="button" class="float-my-btn is-del" data-del-live="${escapeHtml(item.id)}">ลบ</button>
            </div>
          </div>
        `
      )
      .join('');
  }

  function startEditingLiveWish(id) {
    const item = getActiveLiveFeed().find((x) => x.id === id && x.owner === clientId);
    if (!item || !inputFloatWish) return;
    editingLiveWishId = id;
    inputFloatWish.value = item.text;
    inputFloatWish.focus();
    if (btnFloatWishSend) btnFloatWishSend.textContent = 'บันทึก';
    if (btnCancelFloatEdit) btnCancelFloatEdit.classList.remove('is-hidden');
    renderMyLiveWishList();
  }

  function cancelEditingLiveWish() {
    editingLiveWishId = '';
    if (inputFloatWish) inputFloatWish.value = '';
    if (btnFloatWishSend) btnFloatWishSend.textContent = 'ส่ง';
    if (btnCancelFloatEdit) btnCancelFloatEdit.classList.add('is-hidden');
    renderMyLiveWishList();
  }

  function deleteLiveWish(id) {
    if (!Array.isArray(pierState.liveFeed) || isRoomClosed()) return;
    const item = pierState.liveFeed.find((x) => x && x.id === id && x.owner === clientId);
    if (!item) return;
    const nowTs = Date.now();
    item.deleted = true;
    item.text = '';
    item.editedAt = nowTs;
    pierState.updatedAt = nowTs;
    if (editingLiveWishId === id) {
      cancelEditingLiveWish();
    } else {
      renderMyLiveWishList();
    }
    syncPersistentIgNoteDock({ jumpToLatest: false, pulse: false });
    saveLocalState();
    showToast('ลบข้อความคำอวยพรแล้ว');
  }

  function renderIgNoteCard(pulse = false) {
    if (!floatingWishesLayer) return;
    const feed = getActiveLiveFeed();
    if (feed.length === 0) {
      floatingWishesLayer.innerHTML = '';
      floatingWishesLayer.setAttribute('aria-hidden', 'true');
      return;
    }

    if (igNoteCursor >= feed.length || igNoteCursor < 0) {
      igNoteCursor = feed.length - 1;
    }
    const item = feed[igNoteCursor];
    const author = item.author || 'เพื่อน';
    const isSelf = item.owner === clientId;
    const initial = Array.from(author.trim())[0] || 'พ';
    const counterHtml =
      feed.length > 1 ? `<span class="ig-note-counter">${igNoteCursor + 1}/${feed.length}</span>` : '';

    floatingWishesLayer.setAttribute('aria-hidden', 'false');

    const existingCard = floatingWishesLayer.querySelector('.ig-note-card');
    if (existingCard) {
      const oldSlide = existingCard.querySelector('.ig-note-slide');
      const swapNow = () => {
        existingCard.className = `ig-note-card ${isSelf ? 'is-self' : 'is-peer'}${pulse ? ' is-pulse' : ''}`;
        existingCard.innerHTML = `
          <span class="ig-live-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
          <span class="ig-note-viewport">
            <span class="ig-note-slide">
              <span class="ig-live-author">${escapeHtml(isSelf ? `${author} (คุณ)` : author)}</span>
              <span class="ig-live-text">${escapeHtml(item.text)}</span>
            </span>
          </span>
          ${counterHtml}
        `;
      };
      clearTimeout(igNoteSwapTimer);
      if (oldSlide) {
        oldSlide.classList.add('is-leaving');
        igNoteSwapTimer = setTimeout(swapNow, 220);
      } else {
        swapNow();
      }
      return;
    }

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `ig-note-card ${isSelf ? 'is-self' : 'is-peer'}${pulse ? ' is-pulse' : ''}`;
    card.setAttribute('aria-label', 'คำอวยพรสดในห้อง แตะเพื่อสลับข้อความถัดไป');
    card.innerHTML = `
      <span class="ig-live-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
      <span class="ig-note-viewport">
        <span class="ig-note-slide">
          <span class="ig-live-author">${escapeHtml(isSelf ? `${author} (คุณ)` : author)}</span>
          <span class="ig-live-text">${escapeHtml(item.text)}</span>
        </span>
      </span>
      ${counterHtml}
    `;
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      const curFeed = getActiveLiveFeed();
      if (curFeed.length > 1) {
        igNoteCursor = (igNoteCursor + 1) % curFeed.length;
        renderIgNoteCard(false);
        restartIgNoteCycleTimer();
      } else if (btnQuickFloatWish) {
        btnQuickFloatWish.click();
      }
    });
    floatingWishesLayer.innerHTML = '';
    floatingWishesLayer.appendChild(card);
  }

  function restartIgNoteCycleTimer() {
    clearInterval(igNoteCycleTimer);
    igNoteCycleTimer = null;
    const feed = getActiveLiveFeed();
    if (feed.length < 2) return;
    igNoteCycleTimer = setInterval(() => {
      if (document.hidden) return;
      const curFeed = getActiveLiveFeed();
      if (curFeed.length < 2) {
        clearInterval(igNoteCycleTimer);
        igNoteCycleTimer = null;
        return;
      }
      igNoteCursor = (igNoteCursor + 1) % curFeed.length;
      renderIgNoteCard(false);
    }, 4200);
  }

  function syncPersistentIgNoteDock({ jumpToLatest = false, pulse = false } = {}) {
    const feed = getActiveLiveFeed();
    if (feed.length === 0) {
      clearInterval(igNoteCycleTimer);
      igNoteCycleTimer = null;
      igNoteCursor = 0;
      renderIgNoteCard(false);
      return;
    }
    if (jumpToLatest) {
      igNoteCursor = feed.length - 1;
    } else if (igNoteCursor >= feed.length) {
      igNoteCursor = feed.length - 1;
    }
    renderIgNoteCard(pulse);
    restartIgNoteCycleTimer();
  }

  function spawnFloatingWishBubble(itemOrText) {
    if (!itemOrText) return;
    if (typeof itemOrText === 'string') {
      sendLiveWishMessage(itemOrText);
      return;
    }
    syncPersistentIgNoteDock({ jumpToLatest: true, pulse: true });
  }

  function sendLiveWishMessage(rawText) {
    const text = String(rawText || '').trim().slice(0, 60);
    if (!text || isRoomClosed()) return;
    const nowTs = Date.now();

    if (editingLiveWishId) {
      const target = (pierState.liveFeed || []).find((x) => x && x.id === editingLiveWishId && x.owner === clientId);
      if (target) {
        target.text = text;
        target.editedAt = nowTs;
        pierState.updatedAt = nowTs;
        const activeIdx = getActiveLiveFeed().findIndex((x) => x.id === target.id);
        if (activeIdx >= 0) igNoteCursor = activeIdx;
        cancelEditingLiveWish();
        syncPersistentIgNoteDock({ jumpToLatest: false, pulse: true });
        if (window.SoundFX) window.SoundFX.playCheerChime();
        saveLocalState();
        showToast('แก้ไขข้อความคำอวยพรแล้ว');
        return;
      }
      cancelEditingLiveWish();
    }

    const item = {
      id: `lw-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
      author: getMyDisplayNameForReply(),
      text,
      owner: clientId,
      ts: nowTs,
      editedAt: 0,
      deleted: false
    };
    seenLiveFeedIds.add(item.id);
    if (!Array.isArray(pierState.liveFeed)) pierState.liveFeed = [];
    pierState.liveFeed.push(item);
    pierState.liveFeed = pierState.liveFeed.slice(-20);
    pierState.updatedAt = nowTs;
    syncPersistentIgNoteDock({ jumpToLatest: true, pulse: true });
    renderMyLiveWishList();
    if (window.SoundFX) window.SoundFX.playCheerChime();
    saveLocalState();
  }

  function runCelebrationCountdown(fromPeer = false, onComplete = null) {
    if (!countdownOverlay || !countdownNum || isCountdownRunning) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    isCountdownRunning = true;
    closeAllPopovers();
    countdownOverlay.setAttribute('aria-hidden', 'false');
    countdownOverlay.classList.add('is-open');

    const steps = [
      { label: '3', sub: fromPeer ? 'เพื่อนชวนนับถอยหลังอธิษฐานพร้อมกัน' : 'เตรียมอธิษฐานพร้อมกันทั้งห้อง', freq: 523.25 },
      { label: '2', sub: 'ตั้งจิตอธิษฐานในใจ...', freq: 659.25 },
      { label: '1', sub: 'ปล่อยเรื่องเหนื่อยใจไปกับสายน้ำ...', freq: 783.99 },
      { label: 'ลอยกระทงกัน!', sub: 'ขอให้คำอธิษฐานคืนนี้เป็นจริงทุกประการ', go: true }
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        countdownNum.classList.remove('is-go');
        countdownNum.style.animation = 'none';
        void countdownNum.offsetWidth;
        countdownNum.style.animation = '';
        countdownNum.textContent = step.label;
        if (step.go) countdownNum.classList.add('is-go');
        if (countdownSub) countdownSub.textContent = step.sub;

        if (step.go) {
          triggerFireworkSalvo();
          spawnPetalShower(36);
          spawnHeroWishingStar();
          if (window.SoundFX) window.SoundFX.playPairJoinedSound();
        } else if (window.SoundFX && window.SoundFX.enabled) {
          window.SoundFX.playChime(step.freq, 0.09, 0.9);
        }
      }, idx * 950);
    });

    setTimeout(() => {
      countdownOverlay.classList.remove('is-open');
      countdownOverlay.setAttribute('aria-hidden', 'true');
      isCountdownRunning = false;
      if (typeof onComplete === 'function') onComplete();
    }, steps.length * 950 + 900);
  }

  function drawSky(timeSec) {
    const mood = getActiveSceneMood();
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, mood.sky[0]);
    skyGrad.addColorStop(0.45, mood.sky[1]);
    skyGrad.addColorStop(0.82, mood.sky[2]);
    skyGrad.addColorStop(1, mood.sky[3]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY + 2);

    const nebX = width * 0.34 + parallax.cx * 6;
    const nebY = horizonY * 0.34 + parallax.cy * 4;
    const neb = ctx.createRadialGradient(nebX, nebY, 10, nebX, nebY, width * 0.45);
    neb.addColorStop(0, mood.nebulaA);
    neb.addColorStop(0.6, mood.nebulaB);
    neb.addColorStop(1, 'transparent');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, width, horizonY);

    for (const s of stars) {
      const sx = (s.x + parallax.cx * 5 + width) % width;
      const sy = Math.max(2, s.y + parallax.cy * 3);
      const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!prefersReducedMotion && Math.random() < 0.0045 && shootingStars.length < 2) {
      shootingStars.push({
        x: Math.random() * width * 0.72 + width * 0.08,
        y: Math.random() * (horizonY * 0.36),
        vx: 360 + Math.random() * 180,
        vy: 100 + Math.random() * 70,
        life: 1,
        isHero: false
      });
    }

    for (const st of shootingStars) {
      ctx.save();
      const tailFactor = st.isHero ? 0.28 : 0.16;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * tailFactor, st.y - st.vy * tailFactor);
      grad.addColorStop(0, `rgba(255, 248, 220, ${Math.min(1, st.life)})`);
      grad.addColorStop(1, 'rgba(255, 248, 220, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = st.isHero ? 2.8 : 1.7;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * tailFactor, st.y - st.vy * tailFactor);
      ctx.stroke();

      if (st.isHero) {
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawMoon(timeSec) {
    const moonX = width * 0.5 + parallax.cx * 10;
    const moonY = Math.max(134, horizonY * 0.38) + parallax.cy * 6;
    const moonR = Math.min(52, Math.max(27, Math.min(width, height) * 0.058));
    const pulse = 1 + Math.sin(timeSec * 0.75) * 0.025;

    const outerHalo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 5.4 * pulse);
    outerHalo.addColorStop(0, 'rgba(255, 244, 212, 0.35)');
    outerHalo.addColorStop(0.34, 'rgba(243, 212, 151, 0.12)');
    outerHalo.addColorStop(0.7, 'rgba(125, 211, 252, 0.035)');
    outerHalo.addColorStop(1, 'transparent');
    ctx.fillStyle = outerHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 5.4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const discGrad = ctx.createRadialGradient(
      moonX - moonR * 0.24,
      moonY - moonR * 0.24,
      moonR * 0.08,
      moonX,
      moonY,
      moonR
    );
    discGrad.addColorStop(0, '#ffffff');
    discGrad.addColorStop(0.66, '#f8e7bf');
    discGrad.addColorStop(1, '#dfc082');
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(180, 145, 85, 0.14)';
    ctx.beginPath();
    ctx.arc(moonX - moonR * 0.25, moonY + moonR * 0.12, moonR * 0.2, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.26, moonY - moonR * 0.17, moonR * 0.15, 0, Math.PI * 2);
    ctx.fill();

    return { moonX, moonY, moonR };
  }

  function drawLanterns(timeSec) {
    for (const l of lanterns) {
      const swayX = Math.sin(timeSec * 1.05 + l.swayPhase) * 8 * l.swayAmp;
      const x = l.x + swayX + parallax.cx * 8 * l.scale;
      const y = l.y + parallax.cy * 4 * l.scale;
      const w = 13 * l.scale;
      const h = 18 * l.scale;
      const flicker = 0.88 + 0.12 * Math.sin(timeSec * 6 + l.flickerPhase);

      const glow = ctx.createRadialGradient(x, y, 1, x, y, h * 2.0);
      glow.addColorStop(0, `rgba(255, 210, 118, ${0.44 * l.alpha * flicker})`);
      glow.addColorStop(0.5, `rgba(245, 158, 11, ${0.15 * l.alpha})`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, h * 2.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = l.alpha;
      const bodyGrad = ctx.createLinearGradient(x, y - h * 0.5, x, y + h * 0.5);
      bodyGrad.addColorStop(0, '#d97706');
      bodyGrad.addColorStop(0.48, '#fcd34d');
      bodyGrad.addColorStop(1, '#fffbeb');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.42, y + h * 0.48);
      ctx.quadraticCurveTo(x - w * 0.65, y - h * 0.1, x - w * 0.38, y - h * 0.5);
      ctx.quadraticCurveTo(x, y - h * 0.62, x + w * 0.38, y - h * 0.5);
      ctx.quadraticCurveTo(x + w * 0.65, y - h * 0.1, x + w * 0.42, y + h * 0.48);
      ctx.closePath();
      ctx.fill();

      if (l.label) {
        ctx.font = '400 11px Prompt, sans-serif';
        const tw = ctx.measureText(l.label).width + 14;
        ctx.fillStyle = 'rgba(8, 15, 28, 0.68)';
        fillRoundedBar(ctx, x - tw * 0.5, y + h * 0.62, tw, 18, 9);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f6efe2';
        ctx.fillText(l.label, x, y + h * 0.62 + 12.5);
      }
      ctx.restore();
    }
  }

  function drawRiversideArchitecture(timeSec) {
    ctx.save();
    const archScale = Math.min(1.3, Math.max(0.66, Math.min(width, height * 1.4) / 900));
    const baseY = horizonY;
    const px = parallax.cx * 15;

    ctx.fillStyle = '#071021';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    const step = Math.max(24, Math.floor(width / 36));
    for (let x = 0; x <= width + step; x += step) {
      const edgeCurve = Math.pow((x - width * 0.5) / (width * 0.5), 2) * 24 * archScale;
      const hill = Math.sin((x - px * 0.5) * 0.007) * 8 * archScale;
      ctx.lineTo(x, baseY - 8 * archScale - edgeCurve - Math.abs(hill));
    }
    ctx.lineTo(width, baseY);
    ctx.closePath();
    ctx.fill();

    const sx = width * 0.17 + px;
    const salaGlow = ctx.createRadialGradient(sx, baseY - 22 * archScale, 4, sx, baseY - 22 * archScale, 74 * archScale);
    salaGlow.addColorStop(0, 'rgba(243, 212, 151, 0.22)');
    salaGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = salaGlow;
    ctx.beginPath();
    ctx.arc(sx, baseY - 22 * archScale, 74 * archScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#050a16';
    ctx.beginPath();
    ctx.moveTo(sx - 44 * archScale, baseY);
    ctx.lineTo(sx - 38 * archScale, baseY - 22 * archScale);
    ctx.lineTo(sx - 50 * archScale, baseY - 24 * archScale);
    ctx.lineTo(sx - 20 * archScale, baseY - 40 * archScale);
    ctx.lineTo(sx, baseY - 58 * archScale);
    ctx.lineTo(sx + 20 * archScale, baseY - 40 * archScale);
    ctx.lineTo(sx + 50 * archScale, baseY - 24 * archScale);
    ctx.lineTo(sx + 38 * archScale, baseY - 22 * archScale);
    ctx.lineTo(sx + 44 * archScale, baseY);
    ctx.closePath();
    ctx.fill();

    const tx = width * 0.83 + px;
    ctx.beginPath();
    ctx.moveTo(tx - 26 * archScale, baseY);
    ctx.lineTo(tx - 16 * archScale, baseY - 34 * archScale);
    ctx.lineTo(tx - 7 * archScale, baseY - 68 * archScale);
    ctx.lineTo(tx, baseY - 102 * archScale);
    ctx.lineTo(tx + 7 * archScale, baseY - 68 * archScale);
    ctx.lineTo(tx + 16 * archScale, baseY - 34 * archScale);
    ctx.lineTo(tx + 26 * archScale, baseY);
    ctx.closePath();
    ctx.fill();

    const fgPx = parallax.cx * 22;
    ctx.strokeStyle = 'rgba(5, 10, 20, 0.76)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const sway = Math.sin(timeSec * 0.85 + i) * 6;
      const lx = 16 + i * 22 * archScale + fgPx * 0.4;
      const len = (72 + (5 - i) * 18) * archScale;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.quadraticCurveTo(lx + sway, len * 0.55, lx + sway * 1.5, len);
      ctx.stroke();

      const rx = width - (16 + i * 22 * archScale) + fgPx * 0.4;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.quadraticCurveTo(rx - sway, len * 0.55, rx - sway * 1.5, len);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawHorizonMist(timeSec) {
    for (const band of mistBands) {
      const y = horizonY + band.yOffset;
      const shift = Math.sin(timeSec * 0.22 + band.phase) * 36 + parallax.cx * 12;
      const grad = ctx.createLinearGradient(0, y - band.height * 0.5, 0, y + band.height * 0.5);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0)');
      grad.addColorStop(0.5, `rgba(205, 230, 248, ${band.alpha})`);
      grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(shift - 40, y - band.height * 0.5, width + 80, band.height);
    }
  }

  function drawRiverScene(timeSec, moon) {
    const mood = getActiveSceneMood();
    const riverGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    riverGrad.addColorStop(0, mood.river[0]);
    riverGrad.addColorStop(0.28, mood.river[1]);
    riverGrad.addColorStop(0.68, mood.river[2]);
    riverGrad.addColorStop(1, mood.river[3]);
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    const hLine = ctx.createLinearGradient(0, horizonY, width, horizonY);
    hLine.addColorStop(0, 'rgba(243, 212, 151, 0.04)');
    hLine.addColorStop(0.5, mood.horizonGlow);
    hLine.addColorStop(1, 'rgba(243, 212, 151, 0.04)');
    ctx.fillStyle = hLine;
    ctx.fillRect(0, horizonY, width, 1.5);

    const riverHeight = Math.max(60, height - horizonY - 18);
    for (const line of shimmerLines) {
      const y = horizonY + 7 + Math.pow(line.depth, 1.35) * riverHeight;
      const spread = (18 + line.depth * Math.min(165, width * 0.28)) * line.widthFactor;
      const offset = Math.sin(timeSec * line.speed + line.phase) * (6 + line.depth * 15);
      const alpha = (0.28 - line.depth * 0.17) * (0.65 + 0.35 * Math.sin(timeSec * 2 + line.phase));
      const barH = 1.3 + line.depth * 2.3;

      ctx.fillStyle = `rgba(${mood.shimmerRgb}, ${Math.max(0.025, alpha)})`;
      fillRoundedBar(ctx, moon.moonX - spread / 2 + offset, y, spread, barH, 2);
    }

    if (launchSpotlight.alpha > 0.01) {
      ctx.save();
      const beamGrad = ctx.createLinearGradient(moon.moonX, moon.moonY, launchSpotlight.x, launchSpotlight.y);
      beamGrad.addColorStop(0, `rgba(255, 245, 215, ${0.02 * launchSpotlight.alpha})`);
      beamGrad.addColorStop(0.65, `rgba(243, 212, 151, ${0.09 * launchSpotlight.alpha})`);
      beamGrad.addColorStop(1, `rgba(243, 212, 151, ${0.18 * launchSpotlight.alpha})`);
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(moon.moonX - 18, moon.moonY);
      ctx.lineTo(moon.moonX + 18, moon.moonY);
      ctx.lineTo(launchSpotlight.x + 88, launchSpotlight.y + 18);
      ctx.lineTo(launchSpotlight.x - 88, launchSpotlight.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const baseScale = getResponsiveBaseScale() * (getCapacity() === 4 ? 0.85 : 1);
    for (let idx = 0; idx < riverEntities.length; idx++) {
      const ent = riverEntities[idx];
      if (!ent) continue;
      const ex = ent.x + parallax.cx * 14;
      const ey = ent.y + parallax.cy * 8;
      const rx = 44 * baseScale + Math.sin(timeSec * 2.4 + ent.phase) * 3;
      const ry = rx * 0.24;

      ctx.save();
      ctx.strokeStyle = 'rgba(243, 212, 151, 0.24)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 3, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const pairLinks = getCapacity() === 4 ? [[0, 1], [2, 3]] : [[0, 1]];
    for (const [a, b] of pairLinks) {
      if (riverEntities[a] && riverEntities[b]) {
        const e0x = riverEntities[a].x + parallax.cx * 14;
        const e0y = riverEntities[a].y + parallax.cy * 8;
        const e1x = riverEntities[b].x + parallax.cx * 14;
        const e1y = riverEntities[b].y + parallax.cy * 8;
        const midX = (e0x + e1x) * 0.5;
        const midY = (e0y + e1y) * 0.5 + 8 * Math.sin(timeSec * 1.6 + a);

        ctx.save();
        const waveGrad = ctx.createLinearGradient(e0x, e0y, e1x, e1y);
        waveGrad.addColorStop(0, 'rgba(243, 212, 151, 0.05)');
        waveGrad.addColorStop(0.5, 'rgba(243, 212, 151, 0.38)');
        waveGrad.addColorStop(1, 'rgba(243, 212, 151, 0.05)');
        ctx.strokeStyle = waveGrad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(e0x, e0y + 4);
        ctx.quadraticCurveTo(midX, midY + 12, e1x, e1y + 4);
        ctx.stroke();
        ctx.restore();
      }
    }

    for (const rp of ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.27, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const g of waterGlints) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, g.life);
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const f of fireflies) {
      const fx = f.x + parallax.cx * 16;
      const fy = f.y + parallax.cy * 9;
      const glowAlpha = 0.24 + 0.76 * (0.5 + 0.5 * Math.sin(timeSec * 2.9 + f.phase));
      const g = ctx.createRadialGradient(fx, fy, 0.4, fx, fy, f.r * 4.2);
      g.addColorStop(
        0,
        f.coolTint ? `rgba(125, 211, 252, ${glowAlpha})` : `rgba(253, 230, 138, ${glowAlpha})`
      );
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, f.r * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFireworksAndPetals(timeSec) {
    for (const sp of rocketSparks) {
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const r of rockets) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r.cx, r.cy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of fireworks) {
      const twinkleFactor = p.strobe ? 0.55 + 0.45 * Math.sin(timeSec * 28 + p.x) : 1;
      const alpha = Math.max(0, p.life * twinkleFactor);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      if (p.y < horizonY) {
        const reflY = horizonY + (horizonY - p.y) * 0.44;
        if (reflY < height) {
          ctx.globalAlpha = alpha * 0.22;
          ctx.beginPath();
          ctx.ellipse(p.x, reflY, p.size * 2.4, p.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Drifting Blossom Petals
    for (const pt of petals) {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.globalAlpha = Math.max(0, pt.life * 0.9);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 1.4, pt.size * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // Main 60fps Animation Loop
  // =========================================================================
  function animate(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const timeSec = now / 1000;
    const motionScale = prefersReducedMotion ? 0.25 : 1;

    parallax.cx += (parallax.tx - parallax.cx) * Math.min(1, dt * 4.5);
    parallax.cy += (parallax.ty - parallax.cy) * Math.min(1, dt * 4.5);

    if (launchSpotlight.alpha > 0) {
      launchSpotlight.alpha = Math.max(0, launchSpotlight.alpha - dt * 0.45);
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.life -= dt * (st.isHero ? 0.95 : 1.45);
      if (st.life <= 0) shootingStars.splice(i, 1);
    }

    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.x += l.vx * dt * motionScale;
      l.y += l.vy * dt * motionScale;
      if (l.y < -60 || l.x < -80 || l.x > width + 80) {
        if (l.label) {
          // Wrap hero inscribed lantern softly from horizon again so wishes keep floating!
          l.y = horizonY + 24;
          l.x = width * (0.25 + Math.random() * 0.5);
        } else {
          lanterns[i] = createLantern(false);
        }
      }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.progress += dt / r.duration;
      const ease = 1 - Math.pow(1 - Math.min(1, r.progress), 1.6);
      r.cx = r.x + (r.tx - r.x) * ease;
      r.cy = r.y + (r.ty - r.y) * ease;

      if (!prefersReducedMotion && Math.random() < 0.75) {
        rocketSparks.push({
          x: r.cx + (Math.random() - 0.5) * 3,
          y: r.cy + 2,
          r: 1.0 + Math.random() * 1.1,
          life: 0.42
        });
      }
      if (r.progress >= 1) {
        explodeFirework(r.tx, r.ty, r.palette, r.burstType, r.ambient);
        rockets.splice(i, 1);
      }
    }

    for (let i = rocketSparks.length - 1; i >= 0; i--) {
      const sp = rocketSparks[i];
      sp.y += 18 * dt;
      sp.life -= dt * 1.8;
      if (sp.life <= 0) rocketSparks.splice(i, 1);
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
      const p = fireworks[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.984;
      p.vy = p.vy * 0.984 + p.gravity * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) fireworks.splice(i, 1);
    }

    for (let i = petals.length - 1; i >= 0; i--) {
      const pt = petals[i];
      pt.x += (pt.vx + Math.sin(timeSec * 2 + i) * 14) * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vRot * dt;
      if (pt.y >= pt.targetWaterY) {
        spawnRipple(pt.x, pt.y, 28, 'rgba(243, 212, 151, 0.38)');
        petals.splice(i, 1);
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 48 * dt;
      rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * 0.72;
      if (rp.r >= rp.maxR) ripples.splice(i, 1);
    }

    for (let i = waterGlints.length - 1; i >= 0; i--) {
      const g = waterGlints[i];
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.life -= dt * 1.25;
      if (g.life <= 0) waterGlints.splice(i, 1);
    }

    for (const f of fireflies) {
      f.x += (f.vx + Math.sin(timeSec + f.phase) * 6) * dt * motionScale;
      f.y += (f.vy + Math.cos(timeSec * 0.8 + f.phase) * 4) * dt * motionScale;
      if (f.x < -12) f.x = width + 12;
      if (f.x > width + 12) f.x = -12;
      if (f.y < horizonY + 10) f.y = horizonY + 10;
      if (f.y > height - 16) f.y = height - 16;
    }

    const cap = getCapacity();
    const swayAmp = cap === 4 ? Math.min(34, width * 0.05) : Math.min(92, width * 0.13);
    const centerSwayX = width * 0.5 + Math.sin(timeSec * 0.26) * swayAmp * motionScale;

    for (let idx = 0; idx < cap; idx++) {
      const ent = riverEntities[idx];
      if (!ent) continue;
      const targetX = computeSlotTargetX(idx, centerSwayX, timeSec, motionScale);
      ent.x += (targetX - ent.x) * Math.min(1, dt * 1.8);
      ent.y = computeWaterY(idx) + Math.sin(timeSec * 0.78 + idx * 1.4) * 3.5 * motionScale;
      updateEntityTransform(ent);
    }

    if (friendSpotEl) {
      const spotIdx = Number(friendSpotEl.dataset.slotIdx || getFirstEmptySlot());
      const safeSpotIdx = spotIdx >= 0 ? spotIdx : 1;
      const pairGap = Math.min(168, Math.max(110, width * 0.25));
      const spotBaseX =
        cap === 2 && countFilledSlots() === 1
          ? centerSwayX + pairGap * 0.48
          : computeSlotTargetX(safeSpotIdx, centerSwayX, timeSec, motionScale);
      const spotX = spotBaseX + parallax.cx * 14;
      const spotY = computeWaterY(safeSpotIdx) + Math.cos(timeSec * 0.78) * 3 * motionScale + parallax.cy * 8;
      friendSpotEl.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0)`;
    }

    drawSky(timeSec);
    const moon = drawMoon(timeSec);
    drawLanterns(timeSec);
    drawRiversideArchitecture(timeSec);
    drawHorizonMist(timeSec);
    drawRiverScene(timeSec, moon);
    drawFireworksAndPetals(timeSec);

    if (activePopoverSlot !== null && riverEntities[activePopoverSlot]) {
      updatePopoverPosition(riverEntities[activePopoverSlot]);
    }

    if (isBurnAnimating) {
      stepBurnCanvas(dt);
    }

    requestAnimationFrame(animate);
  }

  // =========================================================================
  // Wish Card Popover
  // =========================================================================
  function renderPopoverReplies(slotIdx) {
    if (!popoverRepliesWrap || !popoverRepliesList) return;
    const sl = pierState.slots[slotIdx];
    const locked = isSlotWishLocked(slotIdx);
    const replies = sl && Array.isArray(sl.replies) ? sl.replies : [];

    popoverRepliesWrap.classList.toggle('is-hidden', locked);
    if (locked) return;

    popoverRepliesList.innerHTML = replies
      .map(
        (r) =>
          `<div class="wish-reply-item"><strong>${escapeHtml(r.author)}:</strong>${escapeHtml(r.text)}</div>`
      )
      .join('');

    if (replyForm) {
      replyForm.classList.toggle('is-hidden', isRoomClosed());
    }
  }

  function getMyDisplayNameForReply() {
    const owned = getMyOwnedSlotIdx();
    if (owned >= 0 && pierState.slots[owned] && pierState.slots[owned].name) {
      return pierState.slots[owned].name;
    }
    if (invitedRecipientName) return invitedRecipientName;
    return 'เพื่อน';
  }

  function openWishPopover(slotIdx) {
    const sl = pierState.slots[slotIdx];
    const ent = riverEntities[slotIdx];
    if (!sl || !ent) return;

    activePopoverSlot = slotIdx;
    for (let idx = 0; idx < riverEntities.length; idx++) {
      if (riverEntities[idx] && riverEntities[idx].el) {
        riverEntities[idx].el.classList.toggle('is-selected', idx === slotIdx);
      }
    }

    const styleMeta = window.KrathongSVG.getStyleMeta(sl.style);
    const cap = getCapacity();
    popoverSlotTag.textContent =
      cap === 4 ? `คู่ที่ ${slotIdx < 2 ? 1 : 2} • ใบที่ ${slotIdx + 1}` : `กระทงใบที่ ${slotIdx + 1}`;
    popoverBadge.textContent = styleMeta.fullName;
    popoverAuthor.textContent = `จาก ${sl.name}`;
    popoverCheers.textContent = String(sl.cheers || 1);

    const lockedForViewer = isSlotWishLocked(slotIdx);
    const ownedByOther = Boolean(isAdminRoom() && sl.owner && sl.owner !== clientId);
    const ft = pierState.fortunes && pierState.fortunes[slotIdx];

    if (popoverFortuneBtn) {
      if (ft) {
        popoverFortuneBtn.classList.remove('is-hidden', 'is-invite-shake');
        popoverFortuneBadge.textContent = `เซียมซี${ft.num} • ${ft.title}`;
        popoverFortuneAction.textContent = 'อ่านทั้งหมด →';
        popoverFortuneSnippet.textContent = ft.meaning || ft.tag || '';
        popoverFortuneSnippet.classList.remove('is-hidden');
      } else if (!ownedByOther && !isRoomClosed()) {
        popoverFortuneBtn.classList.remove('is-hidden');
        popoverFortuneBtn.classList.add('is-invite-shake');
        popoverFortuneBadge.textContent = 'ยังไม่มีใบเซียมซีแสงจันทร์';
        popoverFortuneAction.textContent = 'เสี่ยงเซียมซี →';
        popoverFortuneSnippet.textContent = '';
        popoverFortuneSnippet.classList.add('is-hidden');
      } else {
        popoverFortuneBtn.classList.add('is-hidden');
      }
    }

    btnEditSlot.classList.toggle('is-hidden', lockedForViewer || isRoomClosed() || ownedByOther);

    if (lockedForViewer) {
      popoverWish.classList.add('is-locked-note');
      popoverWish.textContent =
        cap === 4
          ? `คำอวยพรของ ${sl.name} ถูกตั้งเวลารอเปิดอ่านพร้อมกัน ลองจัดกระทงให้ครบทั้ง 4 ใบเพื่อเปิดอ่านได้เลย`
          : `คำอวยพรของ ${sl.name} ถูกตั้งเวลารอเปิดอ่านพร้อมกัน ลองจัดกระทงใบที่ 2 มาปล่อยลงน้ำข้างกันเพื่อเปิดอ่านได้เลย`;
    } else {
      popoverWish.classList.remove('is-locked-note');
      popoverWish.textContent = `“${sl.wish}”`;
    }

    renderPopoverReplies(slotIdx);
    wishPopover.setAttribute('aria-hidden', 'false');
    wishPopover.classList.add('is-open');
    updatePopoverPosition(ent);
  }

  function updatePopoverPosition(ent) {
    if (!ent || !wishPopover.classList.contains('is-open')) return;
    const scale = getResponsiveBaseScale();
    const popW = wishPopover.offsetWidth || Math.min(334, width - 24);
    const popH = wishPopover.offsetHeight || 168;

    const ex = ent.x + parallax.cx * 14;
    const ey = ent.y + parallax.cy * 8;

    let left = ex - popW * 0.5;
    left = Math.max(12, Math.min(width - popW - 12, left));

    let top = ey - 92 * scale - popH - 14;
    let arrowOnTop = false;
    const minSafeTop = width < 768 ? 64 : 78;
    const bottomSafe = width < 768 ? 122 : 96;
    if (top < minSafeTop) {
      top = ey + 26 * scale + 14;
      arrowOnTop = true;
    }
    top = Math.max(minSafeTop, Math.min(height - popH - bottomSafe, top));

    wishPopover.classList.toggle('arrow-top', arrowOnTop);
    wishPopover.style.left = `${left.toFixed(1)}px`;
    wishPopover.style.top = `${top.toFixed(1)}px`;

    const arrowLeft = Math.max(22, Math.min(popW - 22, ex - left));
    popoverArrow.style.left = `${arrowLeft.toFixed(1)}px`;
  }

  function closeWishPopover() {
    activePopoverSlot = null;
    wishPopover.classList.remove('is-open');
    wishPopover.setAttribute('aria-hidden', 'true');
    for (let idx = 0; idx < riverEntities.length; idx++) {
      if (riverEntities[idx] && riverEntities[idx].el) {
        riverEntities[idx].el.classList.remove('is-selected');
      }
    }
  }

  function spawnGoldenSparks(x, y) {
    for (let i = 0; i < 6; i++) {
      const mote = document.createElement('span');
      mote.className = 'spark-mote';
      mote.style.left = `${x + (Math.random() - 0.5) * 36}px`;
      mote.style.top = `${y - 4}px`;
      mote.style.setProperty('--dx', `${(Math.random() - 0.5) * 42}px`);
      document.body.appendChild(mote);
      setTimeout(() => mote.remove(), 980);
    }
  }

  // =========================================================================
  // Krathong Studio Modal
  // =========================================================================
  function initCreatorOptions() {
    styleOptionsEl.innerHTML = window.KrathongSVG.STYLES.map(
      (s) => `
        <button type="button" role="radio" aria-checked="${s.id === draft.style}" class="style-mini-card ${
          s.id === draft.style ? 'active' : ''
        }" data-style="${s.id}">
          <span class="mini-svg-thumb">${window.KrathongSVG.createMiniThumbSVG(s.id)}</span>
          <span>${s.name}</span>
        </button>
      `
    ).join('');

    flowerOptionsEl.innerHTML = window.KrathongSVG.FLOWERS.map(
      (f) => `
        <button type="button" role="radio" aria-checked="${f.id === draft.flower}" class="choice-chip ${
          f.id === draft.flower ? 'active' : ''
        }" data-flower="${f.id}">
          <span class="color-pip" style="background:${f.primary};"></span>
          <span>${f.name}</span>
        </button>
      `
    ).join('');

    candleOptionsEl.innerHTML = window.KrathongSVG.CANDLES.map(
      (c) => `
        <button type="button" role="radio" aria-checked="${c.id === draft.candle}" class="choice-chip ${
          c.id === draft.candle ? 'active' : ''
        }" data-candle="${c.id}">
          <span class="color-pip" style="background:${c.halo}; box-shadow: 0 0 6px ${c.halo};"></span>
          <span>${c.name}</span>
        </button>
      `
    ).join('');

    updateCreatorPreview(false);
  }

  function syncCreatorOptionHighlights() {
    styleOptionsEl.querySelectorAll('.style-mini-card').forEach((el) => {
      const active = el.dataset.style === draft.style;
      el.classList.toggle('active', active);
      el.setAttribute('aria-checked', String(active));
    });
    flowerOptionsEl.querySelectorAll('.choice-chip').forEach((el) => {
      const active = el.dataset.flower === draft.flower;
      el.classList.toggle('active', active);
      el.setAttribute('aria-checked', String(active));
    });
    candleOptionsEl.querySelectorAll('.choice-chip').forEach((el) => {
      const active = el.dataset.candle === draft.candle;
      el.classList.toggle('active', active);
      el.setAttribute('aria-checked', String(active));
    });
  }

  function updateCreatorPreview(animatePop = true) {
    krathongPreview.innerHTML = window.KrathongSVG.createKrathongSVG(draft);
    const styleMeta = window.KrathongSVG.getStyleMeta(draft.style);
    const flowerMeta = window.KrathongSVG.getFlowerMeta(draft.flower);
    previewStyleName.textContent = styleMeta.fullName;
    previewFlowerName.textContent = flowerMeta.cleanName;

    if (animatePop) {
      krathongPreview.classList.add('pop-refresh');
      setTimeout(() => krathongPreview.classList.remove('pop-refresh'), 240);
    }
  }

  function renderSlotTabs() {
    if (!slotTabsContainer) return;
    const cap = getCapacity();
    let html = '';
    for (let idx = 0; idx < cap; idx++) {
      const sl = pierState.slots[idx];
      const active = idx === editingSlotIndex;
      const title = cap === 4 ? `ใบที่ ${idx + 1}` : idx === 0 ? 'ใบที่ 1' : 'ใบที่ 2';
      const sub = sl
        ? sl.name
        : cap === 2 && idx === 1
          ? pierState.friendInviteName || 'ของเพื่อน'
          : idx === 0 && !isAdminRoom()
            ? 'ของคุณ'
            : 'ว่าง';
      html += `
        <button type="button" role="tab" aria-selected="${active}" class="seg-tab ${active ? 'active' : ''}" data-slot-idx="${idx}">
          <span class="seg-title">${title}</span>
          <span class="seg-meta">${escapeHtml(sub)}</span>
        </button>
      `;
    }
    slotTabsContainer.innerHTML = html;
  }

  function selectCreatorSlot(slotIdx) {
    const cap = getCapacity();
    if (slotIdx < 0 || slotIdx >= cap) slotIdx = 0;

    if (isSlotWishLocked(slotIdx)) {
      const emptyIdx = getFirstEmptySlot();
      if (emptyIdx >= 0) {
        showToast(`กระทงใบที่ ${slotIdx + 1} ซ่อนคำอวยพรไว้ มาจัดกระทงใบที่ ${emptyIdx + 1} กันเลย`);
        slotIdx = emptyIdx;
      }
    }
    editingSlotIndex = slotIdx;
    const existing = pierState.slots[slotIdx];

    renderSlotTabs();

    const defaultPresets = [
      { style: 'banana', flower: 'marigold', candle: 'gold' },
      { style: 'lotus', flower: 'pinklotus', candle: 'ivory' },
      { style: 'coconut', flower: 'orchid', candle: 'celadon' },
      { style: 'lotus', flower: 'jasmine', candle: 'blush' }
    ];

    if (existing) {
      draft.style = existing.style;
      draft.flower = existing.flower;
      draft.candle = existing.candle;
      inputName.value = existing.name;
      inputWish.value = isSlotWishLocked(slotIdx) ? '' : existing.wish;
      inputSecretLock.checked = Boolean(existing.secretLock);
    } else {
      const preset = defaultPresets[slotIdx % defaultPresets.length];
      draft.style = preset.style;
      draft.flower = preset.flower;
      draft.candle = preset.candle;
      const prefillName =
        (getMyOwnedSlotIdx() === -1 && invitedRecipientName) ||
        (cap === 2 && slotIdx === 1 && pierState.friendInviteName) ||
        '';
      inputName.value = prefillName;
      inputWish.value = '';
      inputSecretLock.checked = slotIdx === 0 && !isAdminRoom();
    }

    wishCharCount.textContent = `${inputWish.value.length}/150`;
    labelInputName.textContent =
      cap === 4
        ? `ชื่อเจ้าของกระทงใบที่ ${slotIdx + 1}`
        : slotIdx === 0
          ? 'ชื่อของคุณ'
          : 'ชื่อของเพื่อน';
    inputName.placeholder = slotIdx === 0 ? 'ใส่ชื่อเล่นของคุณ...' : 'เช่น มายด์, แพรว...';
    labelInputWish.textContent =
      cap === 4
        ? 'คำอธิษฐาน หรือข้อความฝากถึงเพื่อนในห้อง'
        : slotIdx === 0
          ? 'คำอธิษฐาน หรือคำอวยพรฝากให้เพื่อน'
          : 'คำอธิษฐาน หรือคำอวยพรตอบกลับ';

    const wouldCompleteRoom = !existing && countFilledSlots() + 1 >= cap;
    secretLockRow.classList.toggle('is-hidden', isPairComplete() || wouldCompleteRoom);
    const lockHint = secretLockRow.querySelector('small');
    if (lockHint) {
      lockHint.textContent =
        cap === 4
          ? 'ซ่อนข้อความไว้ก่อน แล้วปลดล็อกอัตโนมัติเมื่อลอยกระทงครบทั้ง 4 ใบ'
          : 'ซ่อนข้อความไว้ก่อน แล้วปลดล็อกอัตโนมัติเมื่อเพื่อนลอยกระทงใบที่ 2 เสร็จ';
    }

    submitKrathongText.textContent = existing
      ? 'บันทึกการแก้ไขกระทง'
      : cap === 2 && slotIdx === 1 && pierState.slots[0]
        ? `ปล่อยกระทงลอยข้าง ${pierState.slots[0].name}`
        : `ปล่อยกระทงใบที่ ${slotIdx + 1} ลงสู่สายน้ำ`;

    clearWishError();
    syncCreatorOptionHighlights();
    updateCreatorPreview(false);
  }

  function openCreatorModal(preferredSlot) {
    if (!hasActiveRoom()) {
      openRoomLobby('create');
      return;
    }
    if (isRoomClosed()) {
      showToast('ห้องนี้ถูกปิดโดยผู้ดูแลแล้ว ไม่สามารถวางกระทงเพิ่มได้');
      return;
    }
    closeAllPopovers();
    let targetSlot = preferredSlot;
    if (typeof targetSlot !== 'number') {
      const empty = getFirstEmptySlot();
      const owned = getMyOwnedSlotIdx();
      targetSlot = empty >= 0 ? empty : owned >= 0 ? owned : 0;
    }
    selectCreatorSlot(targetSlot);
    creatorModal.setAttribute('aria-hidden', 'false');
    creatorModal.classList.add('is-open');
    syncBodyModalLock();
  }

  function closeCreatorModal() {
    creatorModal.classList.remove('is-open');
    creatorModal.setAttribute('aria-hidden', 'true');
    syncBodyModalLock();
  }

  function renderWishHelper() {
    if (!wishCategoryTabs || !wishPresetList) return;
    wishCategoryTabs.innerHTML = WISH_HELPER_CATEGORIES.map(
      (cat) => `
        <button type="button" role="tab" aria-selected="${cat.id === activeWishCategoryId}" class="wish-cat-btn ${
          cat.id === activeWishCategoryId ? 'active' : ''
        }" data-wish-cat="${cat.id}">
          ${escapeHtml(cat.label)}
        </button>
      `
    ).join('');

    const currentCat =
      WISH_HELPER_CATEGORIES.find((c) => c.id === activeWishCategoryId) || WISH_HELPER_CATEGORIES[0];
    wishPresetList.innerHTML = currentCat.items
      .map(
        (item) => `
          <button type="button" class="preset-chip" data-wish="${escapeHtml(item.full)}">${escapeHtml(item.short)}</button>
        `
      )
      .join('');
  }

  function applyWishText(text) {
    const clean = String(text || '').trim().slice(0, 150);
    inputWish.value = clean;
    wishCharCount.textContent = `${inputWish.value.length}/150`;
    clearWishError();
  }

  function inspireRandomWish() {
    const currentCat =
      WISH_HELPER_CATEGORIES.find((c) => c.id === activeWishCategoryId) || WISH_HELPER_CATEGORIES[0];
    const pool = currentCat.items.filter((i) => i.full !== lastInspiredWishText);
    const list = pool.length > 0 ? pool : currentCat.items;
    const picked = list[Math.floor(Math.random() * list.length)];
    lastInspiredWishText = picked.full;
    applyWishText(picked.full);
    if (window.SoundFX) window.SoundFX.playCheerChime();
  }

  function appendWishClosing() {
    const cur = inputWish.value.trim();
    if (!cur) {
      inspireRandomWish();
      return;
    }
    const nextIdx = (lastAppendIndex + 1) % WISH_APPEND_CLOSINGS.length;
    lastAppendIndex = nextIdx;
    const closing = WISH_APPEND_CLOSINGS[nextIdx];
    const sep = cur.endsWith(' ') ? '' : ' ';
    if (cur.length + sep.length + closing.length > 150) {
      showToast('ข้อความใกล้ครบ 150 ตัวอักษรแล้ว ลองกดสุ่มหรือปรับข้อความสั้นลงนิดนึงนะ');
      return;
    }
    applyWishText(cur + sep + closing);
    if (window.SoundFX) window.SoundFX.playCheerChime();
  }

  function clearWishError() {
    inputWish.classList.remove('has-error');
    wishError.textContent = '';
    wishError.classList.remove('visible');
  }

  // =========================================================================
  // SHARE MOMENT STUDIO (1080p IG Story 9:16, Postcard 4:5, Polaroid Film)
  // =========================================================================
  function getKrathongCacheKey(cfg) {
    return `${cfg.style || 'banana'}_${cfg.flower || 'marigold'}_${cfg.candle || 'gold'}`;
  }

  function preloadKrathongSvgImage(cfg) {
    if (typeof Image === 'undefined') return null;
    const key = getKrathongCacheKey(cfg);
    if (svgImageCache.has(key)) return svgImageCache.get(key);

    const rawSvg = window.KrathongSVG.createKrathongSVG(cfg);
    const dataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(rawSvg);
    const img = new Image();
    img.onload = () => {
      if (momentModal.classList.contains('is-open')) {
        renderMomentCanvas();
      }
    };
    img.src = dataUri;
    svgImageCache.set(key, img);
    return img;
  }

  function wrapThaiText(kctx, text, maxWidth, maxLines = 3) {
    let segments = [];
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const seg = new Intl.Segmenter('th', { granularity: 'word' });
      for (const part of seg.segment(text)) {
        segments.push(part.segment);
      }
    } else {
      segments = Array.from(text);
    }

    const lines = [];
    let current = '';
    for (const token of segments) {
      const candidate = current + token;
      if (kctx.measureText(candidate).width > maxWidth && current.length > 0) {
        lines.push(current.trim());
        current = token.trimStart();
      } else {
        current = candidate;
      }
    }
    if (current.trim()) lines.push(current.trim());
    if (lines.length > maxLines) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, -2) + '...';
      return lines.slice(0, maxLines);
    }
    return lines;
  }

  function getMomentThemePalette(themeId) {
    if (themeId === 'celadon') {
      return {
        skyTop: '#041019',
        skyMid: '#0b2838',
        horizon: '#144256',
        waterTop: '#082231',
        waterBot: '#030d16',
        accent: '#7dd3fc',
        gold: '#e6f4f1'
      };
    }
    if (themeId === 'twilight') {
      return {
        skyTop: '#0b071a',
        skyMid: '#1e163b',
        horizon: '#352659',
        waterTop: '#161130',
        waterBot: '#070514',
        accent: '#d8b4fe',
        gold: '#f5d69b'
      };
    }
    return {
      skyTop: '#050a16',
      skyMid: '#0d1b36',
      horizon: '#1b3158',
      waterTop: '#0b1c36',
      waterBot: '#040914',
      accent: '#f3d497',
      gold: '#f6efe2'
    };
  }

  function drawFallbackKrathongIllustration(kctx, cx, cy, scale, petalColor) {
    kctx.save();
    kctx.translate(cx, cy);
    kctx.scale(scale, scale);

    const g = kctx.createRadialGradient(0, -14, 4, 0, 0, 74);
    g.addColorStop(0, 'rgba(243, 212, 151, 0.48)');
    g.addColorStop(1, 'transparent');
    kctx.fillStyle = g;
    kctx.beginPath();
    kctx.arc(0, 0, 74, 0, Math.PI * 2);
    kctx.fill();

    kctx.fillStyle = '#15803d';
    kctx.beginPath();
    kctx.ellipse(0, 14, 58, 12, 0, 0, Math.PI * 2);
    kctx.fill();

    kctx.fillStyle = petalColor;
    [-30, -15, 0, 15, 30].forEach((dx) => {
      kctx.beginPath();
      kctx.ellipse(dx, 0, 14, 24, dx * 0.014, 0, Math.PI * 2);
      kctx.fill();
    });

    kctx.fillStyle = '#fef3c7';
    kctx.fillRect(-4, -42, 8, 26);
    kctx.fillStyle = '#facc15';
    kctx.beginPath();
    kctx.ellipse(0, -50, 5, 11, 0, 0, Math.PI * 2);
    kctx.fill();
    kctx.restore();
  }

  function drawMomentFireworkBurst(kctx, cx, cy, radius, colors, waterLineY, sceneBottom) {
    kctx.save();
    // Soft ambient bloom behind burst
    const bloom = kctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.35);
    bloom.addColorStop(0, 'rgba(255, 246, 214, 0.34)');
    bloom.addColorStop(0.45, 'rgba(243, 212, 151, 0.12)');
    bloom.addColorStop(1, 'transparent');
    kctx.fillStyle = bloom;
    kctx.beginPath();
    kctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
    kctx.fill();

    // Outer willow rays
    const rays = 26;
    for (let i = 0; i < rays; i++) {
      const angle = (Math.PI * 2 * i) / rays + (i % 2) * 0.05;
      const len = radius * (i % 3 === 0 ? 1.0 : i % 2 === 0 ? 0.82 : 0.64);
      const ex = cx + Math.cos(angle) * len;
      const ey = cy + Math.sin(angle) * len + len * 0.14;
      const mx = cx + Math.cos(angle) * len * 0.55;
      const my = cy + Math.sin(angle) * len * 0.55;
      const col = colors[i % colors.length];

      const grad = kctx.createLinearGradient(cx, cy, ex, ey);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
      grad.addColorStop(0.55, col);
      grad.addColorStop(1, '#fffbeb');

      kctx.strokeStyle = grad;
      kctx.lineWidth = i % 3 === 0 ? 2.4 : 1.5;
      kctx.lineCap = 'round';
      kctx.beginPath();
      kctx.moveTo(cx + Math.cos(angle) * 10, cy + Math.sin(angle) * 10);
      kctx.quadraticCurveTo(mx, my, ex, ey);
      kctx.stroke();

      // Luminous tip spark
      kctx.fillStyle = '#fffbeb';
      kctx.beginPath();
      kctx.arc(ex, ey, i % 3 === 0 ? 3.0 : 2.0, 0, Math.PI * 2);
      kctx.fill();
    }

    // Inner lotus sparkle ring
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + 0.12;
      const r = radius * 0.38;
      kctx.fillStyle = colors[0];
      kctx.globalAlpha = 0.85;
      kctx.beginPath();
      kctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 2.2, 0, Math.PI * 2);
      kctx.fill();
    }
    kctx.globalAlpha = 1;

    // Subtle colored reflection on water below
    const reflY = waterLineY + (waterLineY - cy) * 0.36;
    if (reflY > waterLineY + 10 && reflY < sceneBottom - 40) {
      const refl = kctx.createRadialGradient(cx, reflY, 4, cx, reflY, radius * 0.9);
      refl.addColorStop(0, 'rgba(253, 230, 138, 0.2)');
      refl.addColorStop(0.55, 'rgba(243, 212, 151, 0.07)');
      refl.addColorStop(1, 'transparent');
      kctx.fillStyle = refl;
      kctx.beginPath();
      kctx.ellipse(cx, reflY, radius * 0.95, radius * 0.22, 0, 0, Math.PI * 2);
      kctx.fill();
    }
    kctx.restore();
  }

  function drawMomentSkyLantern(kctx, x, y, scale, labelText = '') {
    const w = 22 * scale;
    const h = 30 * scale;
    kctx.save();

    const glow = kctx.createRadialGradient(x, y, 2, x, y, h * 2.1);
    glow.addColorStop(0, 'rgba(255, 214, 122, 0.45)');
    glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.14)');
    glow.addColorStop(1, 'transparent');
    kctx.fillStyle = glow;
    kctx.beginPath();
    kctx.arc(x, y, h * 2.1, 0, Math.PI * 2);
    kctx.fill();

    const body = kctx.createLinearGradient(x, y - h * 0.5, x, y + h * 0.5);
    body.addColorStop(0, '#d97706');
    body.addColorStop(0.45, '#fcd34d');
    body.addColorStop(1, '#fffbeb');
    kctx.fillStyle = body;
    kctx.beginPath();
    kctx.moveTo(x - w * 0.42, y + h * 0.48);
    kctx.quadraticCurveTo(x - w * 0.66, y - h * 0.1, x - w * 0.38, y - h * 0.5);
    kctx.quadraticCurveTo(x, y - h * 0.62, x + w * 0.38, y - h * 0.5);
    kctx.quadraticCurveTo(x + w * 0.66, y - h * 0.1, x + w * 0.42, y + h * 0.48);
    kctx.closePath();
    kctx.fill();

    // Tiny flame core at base
    kctx.fillStyle = '#ffffff';
    kctx.beginPath();
    kctx.arc(x, y + h * 0.32, 2.2 * scale, 0, Math.PI * 2);
    kctx.fill();

    if (labelText) {
      kctx.font = '400 18px Prompt, sans-serif';
      const tw = kctx.measureText(labelText).width + 22;
      kctx.fillStyle = 'rgba(8, 15, 30, 0.72)';
      fillRoundedBar(kctx, x - tw * 0.5, y + h * 0.64, tw, 28, 14);
      kctx.textAlign = 'center';
      kctx.fillStyle = '#f6efe2';
      kctx.fillText(labelText, x, y + h * 0.64 + 20);
    }
    kctx.restore();
  }

  function drawMomentCornerOrnaments(kctx, x, y, w, h, color) {
    kctx.save();
    kctx.strokeStyle = color;
    kctx.lineWidth = 2;
    kctx.strokeRect(x, y, w, h);

    // Subtle editorial corner accents
    const L = 24;
    kctx.strokeStyle = 'rgba(243, 212, 151, 0.72)';
    kctx.lineWidth = 2.5;
    const corners = [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1]
    ];
    for (const [cx, cy, dx, dy] of corners) {
      kctx.beginPath();
      kctx.moveTo(cx, cy + dy * L);
      kctx.lineTo(cx, cy);
      kctx.lineTo(cx + dx * L, cy);
      kctx.stroke();
    }
    kctx.restore();
  }

  function fitTextToWidth(kctx, text, maxWidth, startSize, minSize, weight = 500) {
    let size = startSize;
    while (size > minSize) {
      kctx.font = `${weight} ${size}px Prompt, sans-serif`;
      if (kctx.measureText(text).width <= maxWidth) break;
      size -= 2;
    }
    kctx.font = `${weight} ${size}px Prompt, sans-serif`;
    return size;
  }

  function renderMomentCanvas() {
    if (!keepsakeCanvas) return;
    const kctx = keepsakeCanvas.getContext('2d');
    const fmt = momentConfig.format;
    const pal = getMomentThemePalette(momentConfig.theme);

    const W = 1080;
    const H = fmt === 'story' ? 1920 : fmt === 'postcard' ? 1350 : 1280;
    if (keepsakeCanvas.width !== W || keepsakeCanvas.height !== H) {
      keepsakeCanvas.width = W;
      keepsakeCanvas.height = H;
    }

    const isStory = fmt === 'story';
    const isPolaroid = fmt === 'polaroid';
    const padX = isPolaroid ? 68 : 0;
    const padTop = isPolaroid ? 68 : 0;
    const sceneW = isPolaroid ? W - 136 : W;
    const sceneH = isPolaroid ? 900 : H;

    if (isPolaroid) {
      kctx.fillStyle = '#f4efe6';
      kctx.fillRect(0, 0, W, H);
    }

    // Clip to scene viewport
    kctx.save();
    kctx.beginPath();
    kctx.rect(padX, padTop, sceneW, sceneH);
    kctx.clip();

    // Pixel-verified vertical layout anchors (Zero Overlap Guarantee)
    const waterLineY = isPolaroid ? padTop + 486 : isStory ? 820 : 550;
    const moonX = W * 0.5;
    const moonY = isPolaroid ? padTop + 216 : isStory ? 300 : 230;
    const moonR = isStory ? 72 : 56;

    // Night Sky & River Gradient
    const waterStop = Math.max(0.25, Math.min(0.75, (waterLineY - padTop) / sceneH));
    const bg = kctx.createLinearGradient(0, padTop, 0, padTop + sceneH);
    bg.addColorStop(0, pal.skyTop);
    bg.addColorStop(Math.max(0.05, waterStop - 0.14), pal.skyMid);
    bg.addColorStop(Math.max(0.1, waterStop - 0.01), pal.horizon);
    bg.addColorStop(Math.min(0.95, waterStop + 0.01), pal.waterTop);
    bg.addColorStop(1, pal.waterBot);
    kctx.fillStyle = bg;
    kctx.fillRect(padX, padTop, sceneW, sceneH);

    // Soft atmospheric nebula glow
    const neb = kctx.createRadialGradient(
      padX + sceneW * 0.28,
      padTop + (waterLineY - padTop) * 0.42,
      20,
      padX + sceneW * 0.28,
      padTop + (waterLineY - padTop) * 0.42,
      sceneW * 0.52
    );
    neb.addColorStop(0, 'rgba(125, 211, 252, 0.08)');
    neb.addColorStop(0.6, 'rgba(243, 212, 151, 0.04)');
    neb.addColorStop(1, 'transparent');
    kctx.fillStyle = neb;
    kctx.fillRect(padX, padTop, sceneW, waterLineY - padTop);

    // Twinkling Stars
    for (let i = 0; i < 96; i++) {
      const sx = padX + ((i * 211 + 47) % (sceneW - 64)) + 32;
      const sy = padTop + ((i * 131 + 29) % Math.max(60, Math.floor(waterLineY - padTop - 48))) + 24;
      kctx.fillStyle = i % 3 === 0 ? pal.accent : '#ffffff';
      kctx.globalAlpha = 0.24 + (i % 5) * 0.13;
      kctx.beginPath();
      kctx.arc(sx, sy, i % 3 === 0 ? 2.2 : 1.4, 0, Math.PI * 2);
      kctx.fill();
    }
    kctx.globalAlpha = 1;

    // Shooting Star Accent in upper right sky (clear of kicker & moon)
    const stX1 = padX + sceneW * 0.85;
    const stY1 = padTop + (waterLineY - padTop) * 0.25;
    const stX2 = padX + sceneW * 0.7;
    const stY2 = padTop + (waterLineY - padTop) * 0.14;
    const stGrad = kctx.createLinearGradient(stX1, stY1, stX2, stY2);
    stGrad.addColorStop(0, 'rgba(255, 252, 232, 0.92)');
    stGrad.addColorStop(1, 'rgba(255, 252, 232, 0)');
    kctx.strokeStyle = stGrad;
    kctx.lineWidth = 2.8;
    kctx.lineCap = 'round';
    kctx.beginPath();
    kctx.moveTo(stX1, stY1);
    kctx.lineTo(stX2, stY2);
    kctx.stroke();
    kctx.fillStyle = '#fffbeb';
    kctx.beginPath();
    kctx.arc(stX1, stY1, 3.2, 0, Math.PI * 2);
    kctx.fill();

    // Luminous Full Moon
    const halo = kctx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 4.0);
    halo.addColorStop(0, 'rgba(255, 246, 218, 0.4)');
    halo.addColorStop(0.45, 'rgba(243, 212, 151, 0.13)');
    halo.addColorStop(1, 'transparent');
    kctx.fillStyle = halo;
    kctx.beginPath();
    kctx.arc(moonX, moonY, moonR * 4.0, 0, Math.PI * 2);
    kctx.fill();

    const moonDisc = kctx.createRadialGradient(
      moonX - moonR * 0.22,
      moonY - moonR * 0.22,
      moonR * 0.1,
      moonX,
      moonY,
      moonR
    );
    moonDisc.addColorStop(0, '#ffffff');
    moonDisc.addColorStop(0.68, '#f8e7bf');
    moonDisc.addColorStop(1, '#dfc082');
    kctx.fillStyle = moonDisc;
    kctx.beginPath();
    kctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    kctx.fill();

    // Festive Fireworks strictly framing left & right wings (never behind center text)
    drawMomentFireworkBurst(
      kctx,
      padX + sceneW * 0.19,
      moonY - (isStory ? 22 : 12),
      isStory ? 112 : 88,
      ['#fffbeb', '#f5d69b', '#fb923c'],
      waterLineY,
      padTop + sceneH
    );
    drawMomentFireworkBurst(
      kctx,
      padX + sceneW * 0.82,
      moonY + (isStory ? 14 : 8),
      isStory ? 100 : 80,
      ['#e0f2fe', '#f5d69b', '#fbcfe8'],
      waterLineY,
      padTop + sceneH
    );

    // Floating Yi Peng Sky Lanterns strictly on outer left & right wings
    // (Center 28%..72% stays clean so title & caption are 100% legible!)
    const customLanterns = (pierState.lanternWishes || []).slice(-2);
    const skySpan = waterLineY - padTop;
    const lanternSpots = [
      { xr: 0.11, yr: 0.72, s: 0.88, lbl: '' },
      { xr: 0.23, yr: 0.22, s: 0.56, lbl: '' },
      { xr: 0.21, yr: 0.54, s: 0.96, lbl: isStory && customLanterns[0] ? customLanterns[0] : '' },
      { xr: 0.79, yr: 0.56, s: 0.96, lbl: isStory && customLanterns[1] ? customLanterns[1] : '' },
      { xr: 0.77, yr: 0.22, s: 0.58, lbl: '' },
      { xr: 0.89, yr: 0.74, s: 0.84, lbl: '' }
    ];
    for (const ls of lanternSpots) {
      drawMomentSkyLantern(
        kctx,
        padX + sceneW * ls.xr,
        padTop + skySpan * ls.yr,
        ls.s * (isPolaroid ? 0.86 : 1),
        ls.lbl
      );
    }

    // Distant Horizon Ridge + Thai Riverside Sala & Temple Spire Silhouette
    kctx.fillStyle = '#050b17';
    kctx.beginPath();
    kctx.moveTo(padX, waterLineY);
    for (let x = padX; x <= padX + sceneW; x += 36) {
      const curve = Math.pow((x - W * 0.5) / (sceneW * 0.5), 2) * 30;
      kctx.lineTo(x, waterLineY - 10 - curve - Math.abs(Math.sin(x * 0.01) * 9));
    }
    kctx.lineTo(padX + sceneW, waterLineY);
    kctx.closePath();
    kctx.fill();

    // Left Thai Pavilion (Sala) silhouette
    const sx = padX + sceneW * 0.13;
    kctx.fillStyle = '#040812';
    kctx.beginPath();
    kctx.moveTo(sx - 40, waterLineY);
    kctx.lineTo(sx - 34, waterLineY - 20);
    kctx.lineTo(sx - 46, waterLineY - 22);
    kctx.lineTo(sx - 18, waterLineY - 36);
    kctx.lineTo(sx, waterLineY - 52);
    kctx.lineTo(sx + 18, waterLineY - 36);
    kctx.lineTo(sx + 46, waterLineY - 22);
    kctx.lineTo(sx + 34, waterLineY - 20);
    kctx.lineTo(sx + 40, waterLineY);
    kctx.closePath();
    kctx.fill();

    // Right Temple Spire silhouette
    const tx = padX + sceneW * 0.87;
    kctx.beginPath();
    kctx.moveTo(tx - 22, waterLineY);
    kctx.lineTo(tx - 14, waterLineY - 28);
    kctx.lineTo(tx - 6, waterLineY - 56);
    kctx.lineTo(tx, waterLineY - 86);
    kctx.lineTo(tx + 6, waterLineY - 56);
    kctx.lineTo(tx + 14, waterLineY - 28);
    kctx.lineTo(tx + 22, waterLineY);
    kctx.closePath();
    kctx.fill();

    // Soft moonlit mist along horizon
    const mist = kctx.createLinearGradient(0, waterLineY - 22, 0, waterLineY + 22);
    mist.addColorStop(0, 'rgba(205, 230, 248, 0)');
    mist.addColorStop(0.5, 'rgba(205, 230, 248, 0.08)');
    mist.addColorStop(1, 'rgba(205, 230, 248, 0)');
    kctx.fillStyle = mist;
    kctx.fillRect(padX, waterLineY - 22, sceneW, 44);

    // Horizon hairline glow
    const hGlow = kctx.createLinearGradient(padX, waterLineY, padX + sceneW, waterLineY);
    hGlow.addColorStop(0, 'rgba(243, 212, 151, 0.04)');
    hGlow.addColorStop(0.5, 'rgba(243, 212, 151, 0.4)');
    hGlow.addColorStop(1, 'rgba(243, 212, 151, 0.04)');
    kctx.fillStyle = hGlow;
    kctx.fillRect(padX, waterLineY, sceneW, 2);

    // Shimmering Water Path
    for (let i = 0; i < 20; i++) {
      const wy = waterLineY + 14 + i * (isStory ? 22 : 16);
      const ww = 72 + i * 18;
      kctx.fillStyle = `rgba(243, 212, 151, ${Math.max(0.03, 0.24 - i * 0.01)})`;
      fillRoundedBar(kctx, moonX - ww * 0.5, wy, ww, 3, 1.5);
    }

    // Golden Water Fireflies
    for (let i = 0; i < 18; i++) {
      const fx = padX + ((i * 193 + 61) % (sceneW - 80)) + 40;
      const fy = waterLineY + 24 + ((i * 97 + 19) % Math.max(80, Math.floor((padTop + sceneH - waterLineY) * 0.55)));
      const fg = kctx.createRadialGradient(fx, fy, 0.5, fx, fy, 11);
      fg.addColorStop(0, i % 3 === 0 ? 'rgba(125, 211, 252, 0.7)' : 'rgba(253, 230, 138, 0.76)');
      fg.addColorStop(1, 'transparent');
      kctx.fillStyle = fg;
      kctx.beginPath();
      kctx.arc(fx, fy, 11, 0, Math.PI * 2);
      kctx.fill();
    }

    // Draw 2 or 4 Friends' Krathongs cleanly above the Quote Boxes zone
    const cap = getCapacity();
    const defaultCfgs = [
      { style: 'banana', flower: 'marigold', candle: 'gold', fallbackColor: '#22c55e' },
      { style: 'lotus', flower: 'pinklotus', candle: 'ivory', fallbackColor: '#f472b6' },
      { style: 'coconut', flower: 'orchid', candle: 'celadon', fallbackColor: '#c084fc' },
      { style: 'lotus', flower: 'jasmine', candle: 'blush', fallbackColor: '#facc15' }
    ];

    const kSize =
      cap === 4
        ? isPolaroid ? 190 : isStory ? 218 : 186
        : isPolaroid ? 238 : isStory ? 276 : 226;
    const ky = isPolaroid ? waterLineY + 148 : isStory ? 975 : 676;
    const xPositions = cap === 4 ? [W * 0.19, W * 0.4, W * 0.6, W * 0.81] : [W * 0.34, W * 0.66];
    const yOffsets = cap === 4 ? [0, 22, 4, 24] : [0, 14];

    // Golden connecting water light curves between pairs
    const pairConns = cap === 4 ? [[0, 1], [2, 3]] : [[0, 1]];
    for (const [a, b] of pairConns) {
      const ax = xPositions[a];
      const ay = ky + yOffsets[a] + kSize * 0.34;
      const bx = xPositions[b];
      const by = ky + yOffsets[b] + kSize * 0.34;
      const wg = kctx.createLinearGradient(ax, ay, bx, by);
      wg.addColorStop(0, 'rgba(243, 212, 151, 0.06)');
      wg.addColorStop(0.5, 'rgba(243, 212, 151, 0.48)');
      wg.addColorStop(1, 'rgba(243, 212, 151, 0.06)');
      kctx.strokeStyle = wg;
      kctx.lineWidth = 2.2;
      kctx.beginPath();
      kctx.moveTo(ax, ay);
      kctx.quadraticCurveTo((ax + bx) * 0.5, (ay + by) * 0.5 + 14, bx, by);
      kctx.stroke();
    }

    for (let idx = 0; idx < cap; idx++) {
      const cfg = pierState.slots[idx] || defaultCfgs[idx];
      const img = preloadKrathongSvgImage(cfg);
      const cx = xPositions[idx];
      const drawY = ky + yOffsets[idx];

      // Water ripple & glow under krathong
      const wg = kctx.createRadialGradient(cx, drawY + kSize * 0.32, 8, cx, drawY + kSize * 0.32, kSize * 0.48);
      wg.addColorStop(0, 'rgba(243, 212, 151, 0.42)');
      wg.addColorStop(1, 'transparent');
      kctx.fillStyle = wg;
      kctx.beginPath();
      kctx.ellipse(cx, drawY + kSize * 0.34, kSize * 0.46, kSize * 0.13, 0, 0, Math.PI * 2);
      kctx.fill();

      kctx.strokeStyle = 'rgba(243, 212, 151, 0.32)';
      kctx.lineWidth = 1.6;
      kctx.beginPath();
      kctx.ellipse(cx, drawY + kSize * 0.35, kSize * 0.38, kSize * 0.1, 0, 0, Math.PI * 2);
      kctx.stroke();

      if (img && img.complete && img.naturalWidth > 0) {
        kctx.drawImage(img, cx - kSize * 0.5, drawY - kSize * 0.5, kSize, kSize * 0.9);
      } else {
        drawFallbackKrathongIllustration(kctx, cx, drawY + 20, cap === 4 ? 1.0 : 1.25, defaultCfgs[idx].fallbackColor);
      }
    }

    if (!isPolaroid) {
      drawMomentCornerOrnaments(kctx, 42, 42, W - 84, H - 84, 'rgba(243, 212, 151, 0.28)');
    }

    kctx.restore();

    // Names & Typography Overlay (100% Prompt — Strictly Measured for Zero Overlap)
    const names = [];
    for (let i = 0; i < cap; i++) {
      if (pierState.slots[i]) {
        names.push(pierState.slots[i].name);
      } else if (cap === 2) {
        names.push(i === 0 ? 'เรา' : pierState.friendInviteName || 'เพื่อน');
      } else {
        names.push(`เพื่อน ${i + 1}`);
      }
    }
    const headlineNames = names.join('  •  ');
    const captionText = (inputMomentCaption && inputMomentCaption.value.trim()) || momentConfig.caption;
    const todayStamp = new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

    if (isPolaroid) {
      // Polaroid Bottom Matte (y = 968 .. 1280) — Generous spacing, zero left/right collision
      kctx.textAlign = 'left';
      kctx.fillStyle = '#1c1917';
      fitTextToWidth(kctx, headlineNames, 590, cap === 4 ? 28 : 34, 20, 600);
      const safeTitle = wrapThaiText(kctx, headlineNames, 590, 1)[0] || headlineNames;
      kctx.fillText(safeTitle, 72, 1044);

      kctx.textAlign = 'right';
      kctx.fillStyle = '#8c857d';
      kctx.font = '500 18px Prompt, sans-serif';
      kctx.fillText(`${todayStamp} • LOY KRATHONG`, W - 72, 1042);

      kctx.textAlign = 'left';
      kctx.fillStyle = '#57534e';
      kctx.font = '400 23px Prompt, sans-serif';
      const safeCap = wrapThaiText(kctx, captionText, W - 144, 1)[0] || captionText;
      kctx.fillText(safeCap, 72, 1094);

      if (momentConfig.showWishes) {
        let sampleWish = '';
        for (let i = 0; i < cap; i++) {
          if (pierState.slots[i] && !isSlotWishLocked(i)) {
            sampleWish = pierState.slots[i].wish;
            break;
          }
        }
        if (sampleWish) {
          kctx.fillStyle = '#78716c';
          kctx.font = '300 20px Prompt, sans-serif';
          const wishLines = wrapThaiText(kctx, `“${sampleWish}”`, W - 144, 2);
          wishLines.forEach((ln, idx) => {
            kctx.fillText(ln, 72, 1146 + idx * 30);
          });
        }
      }

      if (pierState.name || pierState.code) {
        kctx.textAlign = 'right';
        kctx.fillStyle = '#a8a29e';
        kctx.font = '400 17px Prompt, sans-serif';
        kctx.fillText(pierState.name ? `ห้อง ${pierState.name}` : `ROOM ${pierState.code}`, W - 72, 1240);
      }
      return;
    }

    // Story (9:16) & Postcard (4:5) Editorial Overlays
    kctx.textAlign = 'center';
    kctx.fillStyle = pal.accent;
    kctx.font = '500 20px Prompt, sans-serif';
    const topKicker = pierState.name
      ? `LOY KRATHONG • ${pierState.name}`
      : 'LOY KRATHONG • FULL MOON NIGHT';
    const safeKicker = wrapThaiText(kctx, topKicker, W - 180, 1)[0] || topKicker;
    kctx.fillText(safeKicker, W * 0.5, isStory ? 108 : 92);

    // Subtle readability scrim behind center title block
    const titleY = isStory ? 565 : 392;
    const scrim = kctx.createRadialGradient(W * 0.5, titleY + 18, 20, W * 0.5, titleY + 18, 430);
    scrim.addColorStop(0, 'rgba(6, 12, 26, 0.56)');
    scrim.addColorStop(1, 'transparent');
    kctx.fillStyle = scrim;
    kctx.fillRect(80, titleY - 70, W - 160, 190);

    kctx.fillStyle = pal.gold;
    fitTextToWidth(kctx, headlineNames, W - 180, cap === 4 ? 36 : 46, 24, 500);
    kctx.fillText(headlineNames, W * 0.5, titleY);

    // Ornamental hairline divider under names
    const divY = titleY + 24;
    const divGrad = kctx.createLinearGradient(W * 0.5 - 64, divY, W * 0.5 + 64, divY);
    divGrad.addColorStop(0, 'transparent');
    divGrad.addColorStop(0.5, 'rgba(243, 212, 151, 0.72)');
    divGrad.addColorStop(1, 'transparent');
    kctx.fillStyle = divGrad;
    kctx.fillRect(W * 0.5 - 64, divY, 128, 2);

    kctx.fillStyle = 'rgba(246, 239, 226, 0.88)';
    kctx.font = '300 23px Prompt, sans-serif';
    const capLines = wrapThaiText(kctx, captionText, W - 200, isStory ? 2 : 1);
    capLines.forEach((ln, idx) => {
      kctx.fillText(ln, W * 0.5, divY + 38 + idx * 34);
    });

    if (momentConfig.showWishes) {
      const boxStartY = isStory ? 1190 : 836;
      if (cap === 4) {
        const boxH = isStory ? 248 : 184;
        const gap = isStory ? 24 : 18;
        const colW = (W - 168 - gap) * 0.5;
        for (let i = 0; i < 4; i++) {
          const sl = pierState.slots[i];
          const wTxt = sl
            ? isSlotWishLocked(i)
              ? 'คำอวยพรซ่อนไว้รอเปิดพร้อมกัน...'
              : sl.wish
            : `รอคำอธิษฐานใบที่ ${i + 1}...`;
          const ft = pierState.fortunes && pierState.fortunes[i] ? ` | ${pierState.fortunes[i].num}` : '';
          const col = i % 2;
          const row = Math.floor(i / 2);
          const bx = 84 + col * (colW + gap);
          const by = boxStartY + row * (boxH + gap);
          drawMomentQuoteBox(kctx, bx, by, colW, boxH, `${names[i]}${ft}`, wTxt, pal.accent, true);
        }
      } else {
        const w1 = pierState.slots[0]
          ? isSlotWishLocked(0)
            ? 'คำอวยพรซ่อนไว้รอเปิดอ่านพร้อมกัน...'
            : pierState.slots[0].wish
          : 'รอเขียนคำอธิษฐานใบที่ 1...';
        const w2 = pierState.slots[1]
          ? pierState.slots[1].wish
          : 'รอคำอธิษฐานใบที่ 2 จากเพื่อน...';

        const f1 = pierState.fortunes && pierState.fortunes[0] ? `  |  เซียมซี${pierState.fortunes[0].num}` : '';
        const f2 = pierState.fortunes && pierState.fortunes[1] ? `  |  เซียมซี${pierState.fortunes[1].num}` : '';

        const r1 = pierState.slots[0] && Array.isArray(pierState.slots[0].replies) && pierState.slots[0].replies.length
          ? pierState.slots[0].replies[pierState.slots[0].replies.length - 1]
          : null;
        const r2 = pierState.slots[1] && Array.isArray(pierState.slots[1].replies) && pierState.slots[1].replies.length
          ? pierState.slots[1].replies[pierState.slots[1].replies.length - 1]
          : null;

        const boxH = isStory ? 248 : 184;
        const gap = isStory ? 28 : 20;

        drawMomentQuoteBox(kctx, 84, boxStartY, W - 168, boxH, `${names[0]}${f1}`, w1, pal.accent, false, r1);
        drawMomentQuoteBox(kctx, 84, boxStartY + boxH + gap, W - 168, boxH, `${names[1]}${f2}`, w2, pal.accent, false, r2);
      }
    } else {
      // Minimal aesthetic stamp when wishes are hidden for public IG Story
      const pillY = isStory ? 1480 : 1048;
      kctx.fillStyle = 'rgba(10, 18, 34, 0.78)';
      fillRoundedBar(kctx, W * 0.5 - 310, pillY, 620, 76, 38);
      kctx.fillStyle = pal.accent;
      kctx.font = '300 23px Prompt, sans-serif';
      kctx.fillText('ฝากคำอธิษฐานไว้กับสายน้ำและพระจันทร์แล้ว', W * 0.5, pillY + 46);
    }

    kctx.textAlign = 'center';
    kctx.fillStyle = 'rgba(205, 214, 230, 0.72)';
    kctx.font = '300 19px Prompt, sans-serif';
    const footerLabel = isAdminRoom()
      ? `คืนวันเพ็ญริมน้ำ • ${pierState.name || 'ห้อง ' + pierState.code} • ${todayStamp}`
      : `คืนวันเพ็ญริมน้ำ • ${todayStamp}`;
    const safeFooter = wrapThaiText(kctx, footerLabel, W - 180, 1)[0] || footerLabel;
    kctx.fillText(safeFooter, W * 0.5, isStory ? H - 72 : H - 68);
  }

  function drawMomentQuoteBox(kctx, x, y, w, h, authorLabel, wishText, accentColor, compact = false, latestReply = null) {
    kctx.fillStyle = 'rgba(8, 15, 30, 0.84)';
    kctx.strokeStyle = 'rgba(243, 212, 151, 0.22)';
    kctx.lineWidth = 1.5;
    kctx.beginPath();
    if (typeof kctx.roundRect === 'function') {
      kctx.roundRect(x, y, w, h, 22);
    } else {
      kctx.rect(x, y, w, h);
    }
    kctx.fill();
    kctx.stroke();

    const pad = compact ? 22 : 30;
    const innerW = w - pad * 2;
    kctx.textAlign = 'left';
    kctx.fillStyle = accentColor;
    kctx.font = compact ? '500 19px Prompt, sans-serif' : '500 21px Prompt, sans-serif';
    const safeAuthor = wrapThaiText(kctx, authorLabel, innerW, 1)[0] || authorLabel;
    kctx.fillText(safeAuthor, x + pad, y + (compact ? 36 : 40));

    kctx.fillStyle = '#f5f2eb';
    kctx.font = compact ? '300 19px Prompt, sans-serif' : '300 23px Prompt, sans-serif';
    const hasReplyLine = Boolean(latestReply && latestReply.text && !compact);
    const maxLines = hasReplyLine ? 2 : h >= 220 ? 3 : 2;
    const lineH = compact ? 32 : 37;
    const wrapped = wrapThaiText(kctx, `“${wishText}”`, innerW, maxLines);
    wrapped.forEach((line, idx) => {
      kctx.fillText(line, x + pad, y + (compact ? 72 : 82) + idx * lineH);
    });

    if (hasReplyLine) {
      kctx.fillStyle = 'rgba(243, 212, 151, 0.86)';
      kctx.font = '300 18px Prompt, sans-serif';
      const replyLine = wrapThaiText(kctx, `↳ ${latestReply.author}: ${latestReply.text}`, innerW, 1)[0] || '';
      kctx.fillText(replyLine, x + pad, y + h - 22);
    }
  }

  function switchMomentModalTab(mode) {
    const isMoment = mode === 'moment';
    tabModeMoment.classList.toggle('active', isMoment);
    tabModeMoment.setAttribute('aria-selected', String(isMoment));
    tabModeInvite.classList.toggle('active', !isMoment);
    tabModeInvite.setAttribute('aria-selected', String(!isMoment));

    panelMomentStudio.classList.toggle('is-hidden', !isMoment);
    panelInviteLink.classList.toggle('is-hidden', isMoment);

    if (isMoment) renderMomentCanvas();
    else renderInviteQr();
  }

  function openMomentModal(defaultTab = 'moment') {
    closeAllPopovers();
    inputPartnerInviteName.value = isAdminRoom()
      ? outgoingInviteName || ''
      : pierState.friendInviteName || '';
    shareUrlOutput.value = buildShareUrl();
    updateInvitePreviewUI();
    switchMomentModalTab(defaultTab);
    momentModal.setAttribute('aria-hidden', 'false');
    momentModal.classList.add('is-open');
    syncBodyModalLock();
  }

  function closeMomentModal() {
    momentModal.classList.remove('is-open');
    momentModal.setAttribute('aria-hidden', 'true');
    syncBodyModalLock();
  }

  function canvasToPngBlob(canvasEl) {
    return new Promise((resolve) => {
      if (typeof canvasEl.toBlob === 'function') {
        canvasEl.toBlob((b) => resolve(b), 'image/png');
      } else {
        resolve(null);
      }
    });
  }

  // =========================================================================
  // LET IT GO — Burn Away Worries Ritual (#burnModal)
  // =========================================================================
  function openBurnModal() {
    closeAllPopovers();
    resetBurnStage();
    burnModal.setAttribute('aria-hidden', 'false');
    burnModal.classList.add('is-open');
    syncBodyModalLock();
  }

  function closeBurnModal() {
    clearTimeout(burnRevealTimer);
    burnRevealTimer = null;
    burnModal.classList.remove('is-open');
    burnModal.setAttribute('aria-hidden', 'true');
    isBurnAnimating = false;
    syncBodyModalLock();
  }

  function resetBurnStage() {
    clearTimeout(burnRevealTimer);
    burnRevealTimer = null;
    isPaperBurnedState = false;
    isBurnAnimating = false;
    burnParticles = [];
    burnPaperCard.classList.remove('is-burning', 'is-hidden');
    burnSuccessMsg.classList.add('is-hidden');
    inputBurnText.value = '';
    burnBtnText.textContent = 'จุดเทียนเผาทิ้งให้สลายไป';
    const bctx = burnCanvas.getContext('2d');
    bctx.clearRect(0, 0, burnCanvas.width, burnCanvas.height);
  }

  function triggerPaperBurn() {
    if (isPaperBurnedState) {
      resetBurnStage();
      inputBurnText.focus();
      return;
    }

    const txt = inputBurnText.value.trim();
    if (!txt) {
      inputBurnText.value = 'ความเหนื่อยล้าและเรื่องหนักใจตลอดปีนี้';
    }

    isPaperBurnedState = true;
    isBurnAnimating = true;
    burnPaperCard.classList.add('is-burning');
    burnBtnText.textContent = 'เขียนเรื่องอื่นเพิ่มอีกครั้ง';

    if (window.SoundFX) window.SoundFX.playPaperBurn();

    const W = burnCanvas.width;
    const H = burnCanvas.height;
    burnParticles = [];
    for (let i = 0; i < 88; i++) {
      burnParticles.push({
        x: W * 0.2 + Math.random() * W * 0.6,
        y: H * 0.45 + Math.random() * H * 0.38,
        vx: (Math.random() - 0.5) * 42,
        vy: -(38 + Math.random() * 75),
        r: 1.5 + Math.random() * 3.2,
        life: 0.9 + Math.random() * 0.7,
        color: i % 3 === 0 ? '#fffbeb' : i % 2 === 0 ? '#f59e0b' : '#fcd34d'
      });
    }

    // Also release golden stardust glints on the main river scene
    spawnWaterGlints(width * 0.5, horizonY + 40, 18);

    clearTimeout(burnRevealTimer);
    burnRevealTimer = setTimeout(() => {
      if (!isPaperBurnedState) return;
      burnPaperCard.classList.add('is-hidden');
      burnSuccessMsg.classList.remove('is-hidden');
    }, 1050);
  }

  function stepBurnCanvas(dt) {
    const bctx = burnCanvas.getContext('2d');
    bctx.clearRect(0, 0, burnCanvas.width, burnCanvas.height);
    for (let i = burnParticles.length - 1; i >= 0; i--) {
      const p = burnParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 0.68;
      if (p.life <= 0) {
        burnParticles.splice(i, 1);
        continue;
      }
      bctx.globalAlpha = Math.min(1, p.life);
      bctx.fillStyle = p.color;
      bctx.beginPath();
      bctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bctx.fill();
    }
    bctx.globalAlpha = 1;
    if (burnParticles.length === 0) {
      isBurnAnimating = false;
    }
  }

  // =========================================================================
  // MOONLIT FORTUNE SLIP (#fortuneModal — เซียมซีแสงจันทร์)
  // =========================================================================
  function openFortuneModal(slotIdxOverride, readOnlyOverride = false) {
    closeAllPopovers();
    const cap = getCapacity();
    const targetIdx =
      typeof slotIdxOverride === 'number' && slotIdxOverride >= 0 && slotIdxOverride < cap
        ? slotIdxOverride
        : getActiveFortuneSlotIdx();
    activeFortuneSlotIdx = targetIdx;
    fortuneViewReadOnly = Boolean(readOnlyOverride);

    const ownerSlot = pierState.slots && pierState.slots[targetIdx];
    const ownerName = ownerSlot ? ownerSlot.name : '';
    const slotFortune = pierState.fortunes && pierState.fortunes[targetIdx];

    if (fortuneModalTitle) {
      fortuneModalTitle.textContent =
        fortuneViewReadOnly && ownerName ? `เซียมซีแสงจันทร์ของ ${ownerName}` : 'เซียมซีแสงจันทร์';
    }
    if (fortuneModalSub) {
      fortuneModalSub.textContent =
        fortuneViewReadOnly && ownerName
          ? `คำทำนายและคำอวยพรประจำกระทงของ ${ownerName} ในคืนวันเพ็ญนี้`
          : 'ตั้งจิตอธิษฐานสั้นๆ แล้วเขย่ารับคำอวยพรประจำปีหน้าติดตัวกลับไป';
    }
    if (fortuneOwnerChip) {
      if (ownerName) {
        fortuneOwnerChip.textContent = `ของ ${ownerName}`;
        fortuneOwnerChip.classList.remove('is-hidden');
      } else {
        fortuneOwnerChip.classList.add('is-hidden');
      }
    }

    if (slotFortune) {
      showFortuneResultUI(slotFortune);
    } else {
      fortuneTubeWrap.classList.remove('is-hidden');
      fortuneResultCard.classList.add('is-hidden');
      shakeFortuneText.textContent = 'เขย่าเซียมซีรับคำอวยพร';
    }

    if (btnShakeFortune) {
      btnShakeFortune.classList.toggle('is-hidden', fortuneViewReadOnly);
    }

    fortuneModal.setAttribute('aria-hidden', 'false');
    fortuneModal.classList.add('is-open');
    syncBodyModalLock();
  }

  function closeFortuneModal() {
    fortuneModal.classList.remove('is-open');
    fortuneModal.setAttribute('aria-hidden', 'true');
    syncBodyModalLock();
  }

  function showFortuneResultUI(ft) {
    fortuneTubeWrap.classList.add('is-hidden');
    fortuneNumber.textContent = `เซียมซีแสงจันทร์ • ${ft.num}`;
    fortuneTitle.textContent = ft.title;
    fortuneMeaning.textContent = ft.meaning;
    fortuneKeyword.textContent = ft.tag;
    fortuneResultCard.classList.remove('is-hidden');
    shakeFortuneText.textContent = 'เขย่าใบใหม่อีกครั้ง';
  }

  function shakeFortuneSlip() {
    if (isShakingFortune || fortuneViewReadOnly) return;
    isShakingFortune = true;

    fortuneResultCard.classList.add('is-hidden');
    fortuneTubeWrap.classList.remove('is-hidden');
    fortuneCylinder.classList.remove('is-shaking');
    void fortuneCylinder.offsetWidth;
    fortuneCylinder.classList.add('is-shaking');

    if (window.SoundFX) window.SoundFX.playFortuneShake();

    setTimeout(() => {
      fortuneCylinder.classList.remove('is-shaking');
      const picked = {
        ...MOONLIT_FORTUNES[Math.floor(Math.random() * MOONLIT_FORTUNES.length)],
        ts: Date.now()
      };
      const cap = getCapacity();
      if (!Array.isArray(pierState.fortunes) || pierState.fortunes.length !== cap) {
        pierState.fortunes = Array(cap).fill(null);
      }
      const targetIdx =
        activeFortuneSlotIdx >= 0 && activeFortuneSlotIdx < cap
          ? activeFortuneSlotIdx
          : getActiveFortuneSlotIdx();
      pierState.fortunes[targetIdx] = picked;
      pierState.updatedAt = Date.now();
      saveLocalState();

      showFortuneResultUI(picked);
      if (window.SoundFX) window.SoundFX.playCheerChime();
      isShakingFortune = false;
    }, 1250);
  }

  // =========================================================================
  // CUSTOM INSCRIBED SKY LANTERN (#lanternModal)
  // =========================================================================
  function openLanternModal() {
    closeAllPopovers();
    lanternModal.setAttribute('aria-hidden', 'false');
    lanternModal.classList.add('is-open');
    syncBodyModalLock();
  }

  function closeLanternModal() {
    lanternModal.classList.remove('is-open');
    lanternModal.setAttribute('aria-hidden', 'true');
    syncBodyModalLock();
  }

  function closeAllPopovers() {
    closeWishPopover();
    soundMixerPopover.classList.remove('is-open');
    soundMixerPopover.setAttribute('aria-hidden', 'true');
    btnSound.setAttribute('aria-expanded', 'false');
    if (floatWishTray) {
      floatWishTray.classList.remove('is-open');
      floatWishTray.setAttribute('aria-hidden', 'true');
    }
    if (btnQuickFloatWish) {
      btnQuickFloatWish.setAttribute('aria-expanded', 'false');
    }
    if (editingLiveWishId) {
      cancelEditingLiveWish();
    }
  }

  // =========================================================================
  // 3D Card Tilt Helper
  // =========================================================================
  function bindCardTilt(el, maxDeg = 4.5) {
    if (!el || prefersReducedMotion) return;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      el.style.transform = `perspective(700px) rotateY(${(nx * maxDeg * 2).toFixed(2)}deg) rotateX(${(
        -ny *
        maxDeg *
        2
      ).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  window.addEventListener('resize', resizeCanvas);

  window.addEventListener('pointermove', (e) => {
    if (!prefersReducedMotion) {
      parallax.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      parallax.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
    }

    if (isDraggingWater && e.clientY >= horizonY) {
      const now = performance.now();
      if (now - lastTrailTime > 55) {
        lastTrailTime = now;
        spawnRipple(e.clientX, e.clientY, 54, 'rgba(140, 197, 214, 0.42)');
        spawnWaterGlints(e.clientX, e.clientY, 3);
      }
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (
      wishPopover.classList.contains('is-open') ||
      soundMixerPopover.classList.contains('is-open') ||
      (floatWishTray && floatWishTray.classList.contains('is-open'))
    ) {
      closeAllPopovers();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (y < horizonY) {
      launchFirework(x, y);
    } else {
      isDraggingWater = true;
      spawnRipple(x, y, 76, 'rgba(243, 212, 151, 0.58)');
      spawnWaterGlints(x, y, 7);
      if (window.SoundFX) window.SoundFX.playWaterDrop();
    }
  });

  window.addEventListener('pointerup', () => { isDraggingWater = false; });
  window.addEventListener('pointercancel', () => { isDraggingWater = false; });

  // Header Slot Chips (dynamic 2 or 4 slots via delegation)
  if (hudPair) {
    hudPair.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slot-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.slotIdx);
      if (Number.isNaN(idx) || idx < 0 || idx >= getCapacity()) return;
      if (pierState.slots[idx]) openWishPopover(idx);
      else openCreatorModal(idx);
    });
  }

  // Bottom Main & Secondary CTA
  btnPrimaryAction.addEventListener('click', () => {
    if (isRoomClosed() || isPairComplete()) {
      openMomentModal('moment');
      return;
    }
    const cap = getCapacity();
    const filled = countFilledSlots();
    const firstEmpty = getFirstEmptySlot();

    if (cap === 4) {
      if (filled === 0) {
        openCreatorModal(0);
      } else if (getMyOwnedSlotIdx() >= 0) {
        openMomentModal('invite');
      } else {
        openCreatorModal(firstEmpty >= 0 ? firstEmpty : 0);
      }
      return;
    }

    if (!pierState.slots[0]) {
      openCreatorModal(0);
    } else if (!pierState.slots[1]) {
      if (isInvitedGuestView || (isAdminRoom() && pierState.slots[0].owner && pierState.slots[0].owner !== clientId)) {
        openCreatorModal(1);
      } else {
        openMomentModal('invite');
      }
    } else {
      openMomentModal('moment');
    }
  });

  btnSecondaryAction.addEventListener('click', () => {
    const cap = getCapacity();
    const filled = countFilledSlots();
    const firstEmpty = getFirstEmptySlot();

    if (cap === 4) {
      if (filled === 0) {
        openMomentModal('invite');
      } else if (!isPairComplete()) {
        if (getMyOwnedSlotIdx() >= 0) {
          openCreatorModal(firstEmpty >= 0 ? firstEmpty : 0);
        } else {
          openMomentModal('invite');
        }
      } else {
        const owned = getMyOwnedSlotIdx();
        openCreatorModal(owned >= 0 ? owned : 0);
      }
      return;
    }

    if (isAdminRoom() && filled === 0) {
      openMomentModal('invite');
    } else if (pierState.slots[0] && !pierState.slots[1]) {
      openCreatorModal(1);
    } else {
      const owned = getMyOwnedSlotIdx();
      openCreatorModal(owned >= 0 ? owned : 0);
    }
  });

  // Top Controls: Burn, Fortune, Lantern, Moment
  btnBurnModal.addEventListener('click', openBurnModal);
  btnCloseBurnModal.addEventListener('click', closeBurnModal);
  burnModal.addEventListener('click', (e) => { if (e.target === burnModal) closeBurnModal(); });
  btnTriggerBurn.addEventListener('click', triggerPaperBurn);
  document.querySelectorAll('.burn-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (isPaperBurnedState) resetBurnStage();
      inputBurnText.value = chip.dataset.worry || '';
    });
  });

  btnFortuneModal.addEventListener('click', () => openFortuneModal());
  btnCloseFortuneModal.addEventListener('click', closeFortuneModal);
  fortuneModal.addEventListener('click', (e) => { if (e.target === fortuneModal) closeFortuneModal(); });
  btnShakeFortune.addEventListener('click', shakeFortuneSlip);

  btnLanternModal.addEventListener('click', openLanternModal);
  btnCloseLanternModal.addEventListener('click', closeLanternModal);
  lanternModal.addEventListener('click', (e) => { if (e.target === lanternModal) closeLanternModal(); });
  inputLanternText.addEventListener('input', () => {
    lanternCharCount.textContent = `${inputLanternText.value.length}/36`;
  });
  document.querySelectorAll('.lantern-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      inputLanternText.value = chip.dataset.lantern || '';
      lanternCharCount.textContent = `${inputLanternText.value.length}/36`;
    });
  });
  lanternForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = inputLanternText.value.trim();
    if (!txt) {
      inputLanternText.focus();
      return;
    }
    releaseHeroSkyLantern(txt);
    pierState.lanternWishes = [...(pierState.lanternWishes || []).slice(-5), txt];
    broadcastLiveSignal('lantern', txt);
    if (window.SoundFX) window.SoundFX.playCheerChime();
    inputLanternText.value = '';
    lanternCharCount.textContent = '0/36';
    closeLanternModal();
    showToast('ปล่อยโคมลอยสลักคำอธิษฐานขึ้นสู่ท้องฟ้าแล้ว');
  });

  // Quick Atmosphere Magic Dock (Synced Across Both Friends!)
  btnQuickStar.addEventListener('click', () => {
    spawnHeroWishingStar();
    broadcastLiveSignal('shootingStar');
    showToast('ส่งดาวตกอธิษฐานข้ามท้องฟ้าแล้ว');
  });

  btnQuickPetals.addEventListener('click', () => {
    spawnPetalShower(32);
    broadcastLiveSignal('petals');
    showToast('โปรยกลีบดอกไม้ลงสู่สายน้ำแล้ว');
  });

  btnFirework.addEventListener('click', () => {
    triggerFireworkSalvo();
    broadcastLiveSignal('fireworks');
  });

  if (btnQuickCountdown) {
    btnQuickCountdown.addEventListener('click', () => {
      runCelebrationCountdown(false);
      broadcastLiveSignal('countdown', '');
    });
  }

  if (btnQuickFloatWish && floatWishTray) {
    btnQuickFloatWish.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !floatWishTray.classList.contains('is-open');
      closeAllPopovers();
      floatWishTray.classList.toggle('is-open', open);
      floatWishTray.setAttribute('aria-hidden', String(!open));
      btnQuickFloatWish.setAttribute('aria-expanded', String(open));
      if (open) renderMyLiveWishList();
      else cancelEditingLiveWish();
    });

    floatWishTray.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-live]');
      if (editBtn) {
        startEditingLiveWish(editBtn.dataset.editLive);
        return;
      }
      const delBtn = e.target.closest('[data-del-live]');
      if (delBtn) {
        deleteLiveWish(delBtn.dataset.delLive);
        return;
      }
      const btn = e.target.closest('[data-float-wish]');
      if (!btn) return;
      const text = (btn.dataset.floatWish || '').trim();
      if (!text) return;
      sendLiveWishMessage(text);
    });

    if (btnCancelFloatEdit) {
      btnCancelFloatEdit.addEventListener('click', cancelEditingLiveWish);
    }

    if (floatWishForm && inputFloatWish) {
      floatWishForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = inputFloatWish.value.trim();
        if (!text) {
          inputFloatWish.focus();
          return;
        }
        sendLiveWishMessage(text);
        inputFloatWish.value = '';
      });
    }
  }

  if (btnMoodCycle) {
    btnMoodCycle.addEventListener('click', cycleSceneMood);
  }

  // Sound Mixer & Zen Mode
  btnSound.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !soundMixerPopover.classList.contains('is-open');
    closeWishPopover();
    soundMixerPopover.classList.toggle('is-open', open);
    soundMixerPopover.setAttribute('aria-hidden', String(!open));
    btnSound.setAttribute('aria-expanded', String(open));
    // Auto-turn on sound first time user clicks speaker icon if currently muted
    if (open && window.SoundFX && !window.SoundFX.enabled) {
      const isOn = window.SoundFX.toggle(true);
      syncSoundButtonsUI(isOn);
    }
  });

  btnToggleMasterSound.addEventListener('click', () => {
    if (!window.SoundFX) return;
    const isOn = window.SoundFX.toggle();
    syncSoundButtonsUI(isOn);
  });

  volMusic.addEventListener('input', () => {
    if (window.SoundFX) window.SoundFX.setLayerVolume('music', Number(volMusic.value) / 100);
  });
  volWater.addEventListener('input', () => {
    if (window.SoundFX) window.SoundFX.setLayerVolume('water', Number(volWater.value) / 100);
  });
  volChime.addEventListener('input', () => {
    if (window.SoundFX) window.SoundFX.setLayerVolume('chime', Number(volChime.value) / 100);
  });

  btnZenMode.addEventListener('click', () => {
    closeAllPopovers();
    document.body.classList.add('zen-mode');
    btnExitZen.classList.remove('is-hidden');
    showToast('เข้าสู่โหมดชมวิวเต็มจอ');
  });

  btnExitZen.addEventListener('click', () => {
    document.body.classList.remove('zen-mode');
    btnExitZen.classList.add('is-hidden');
  });

  btnAcceptInvite.addEventListener('click', acceptInvitationIntro);

  // Wish Popover Actions
  btnClosePopover.addEventListener('click', closeWishPopover);
  if (popoverFortuneBtn) {
    popoverFortuneBtn.addEventListener('click', () => {
      if (activePopoverSlot === null) return;
      const idx = activePopoverSlot;
      const sl = pierState.slots[idx];
      const ownedByOther = Boolean(isAdminRoom() && sl && sl.owner && sl.owner !== clientId);
      openFortuneModal(idx, ownedByOther || isRoomClosed());
    });
  }
  btnEditSlot.addEventListener('click', () => {
    if (activePopoverSlot === null) return;
    const target = activePopoverSlot;
    closeWishPopover();
    openCreatorModal(target);
  });

  btnCheerReact.addEventListener('click', (e) => {
    if (activePopoverSlot === null) return;
    const sl = pierState.slots[activePopoverSlot];
    if (!sl) return;
    sl.cheers = (sl.cheers || 1) + 1;
    pierState.updatedAt = Date.now();
    popoverCheers.textContent = String(sl.cheers);
    saveLocalState();

    const rect = e.currentTarget.getBoundingClientRect();
    spawnGoldenSparks(rect.left + rect.width * 0.5, rect.top);
    launchFirework(width * (0.35 + Math.random() * 0.3), horizonY * 0.28, 'lotusRing');
    if (window.SoundFX) window.SoundFX.playCheerChime();
  });

  if (replyForm && inputReplyText) {
    replyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (activePopoverSlot === null || isRoomClosed()) return;
      const sl = pierState.slots[activePopoverSlot];
      if (!sl) return;
      const text = inputReplyText.value.trim().slice(0, 80);
      if (!text) {
        inputReplyText.focus();
        return;
      }
      if (!Array.isArray(sl.replies)) sl.replies = [];
      sl.replies.push({
        id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        author: getMyDisplayNameForReply(),
        text,
        ts: Date.now()
      });
      sl.replies = sl.replies.slice(-6);
      pierState.updatedAt = Date.now();
      inputReplyText.value = '';
      renderPopoverReplies(activePopoverSlot);
      if (riverEntities[activePopoverSlot]) {
        updatePopoverPosition(riverEntities[activePopoverSlot]);
      }
      saveLocalState();
      if (window.SoundFX) window.SoundFX.playCheerChime();
    });
  }

  // Krathong Studio Controls
  btnCloseCreator.addEventListener('click', closeCreatorModal);
  creatorModal.addEventListener('click', (e) => { if (e.target === creatorModal) closeCreatorModal(); });
  if (slotTabsContainer) {
    slotTabsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slot-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.slotIdx);
      if (!Number.isNaN(idx)) selectCreatorSlot(idx);
    });
  }

  styleOptionsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-style]');
    if (!btn) return;
    draft.style = btn.dataset.style;
    syncCreatorOptionHighlights();
    updateCreatorPreview(true);
  });

  flowerOptionsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-flower]');
    if (!btn) return;
    draft.flower = btn.dataset.flower;
    syncCreatorOptionHighlights();
    updateCreatorPreview(true);
  });

  candleOptionsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-candle]');
    if (!btn) return;
    draft.candle = btn.dataset.candle;
    syncCreatorOptionHighlights();
    updateCreatorPreview(true);
  });

  btnRandomize.addEventListener('click', () => {
    const styles = window.KrathongSVG.STYLES;
    const flowers = window.KrathongSVG.FLOWERS;
    const candles = window.KrathongSVG.CANDLES;
    draft.style = styles[Math.floor(Math.random() * styles.length)].id;
    draft.flower = flowers[Math.floor(Math.random() * flowers.length)].id;
    draft.candle = candles[Math.floor(Math.random() * candles.length)].id;
    syncCreatorOptionHighlights();
    updateCreatorPreview(true);
    if (window.SoundFX) window.SoundFX.playCheerChime();
  });

  inputWish.addEventListener('input', () => {
    wishCharCount.textContent = `${inputWish.value.length}/150`;
    if (inputWish.value.trim()) clearWishError();
  });

  if (wishCategoryTabs) {
    wishCategoryTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-wish-cat]');
      if (!btn) return;
      activeWishCategoryId = btn.dataset.wishCat;
      renderWishHelper();
    });
  }

  if (wishPresetList) {
    wishPresetList.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-wish]');
      if (!chip) return;
      applyWishText(chip.dataset.wish || '');
    });
  }

  if (btnInspireWish) {
    btnInspireWish.addEventListener('click', inspireRandomWish);
  }

  if (btnAppendBlessing) {
    btnAppendBlessing.addEventListener('click', appendWishClosing);
  }

  krathongForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isRoomClosed()) {
      showToast('ห้องนี้ถูกปิดโดยผู้ดูแลแล้ว');
      closeCreatorModal();
      return;
    }
    const wishText = inputWish.value.trim();
    if (!wishText) {
      inputWish.classList.add('has-error');
      wishError.textContent = 'เขียนคำอธิษฐานสั้นๆ หรือแตะเลือกประโยคด้านล่างก่อนปล่อยกระทงนะ';
      wishError.classList.add('visible');
      inputWish.focus();
      return;
    }

    const cap = getCapacity();
    const existing = pierState.slots[editingSlotIndex];
    const fallbackName =
      cap === 2 && editingSlotIndex === 1
        ? pierState.friendInviteName || 'เพื่อน'
        : editingSlotIndex === 0
          ? 'เราเอง'
          : `เพื่อน ${editingSlotIndex + 1}`;
    const nowTs = Date.now();
    const willBeFull = !existing && countFilledSlots() + 1 >= cap;

    pierState.slots[editingSlotIndex] = {
      name: inputName.value.trim() || fallbackName,
      wish: wishText,
      style: draft.style,
      flower: draft.flower,
      candle: draft.candle,
      secretLock: !isPairComplete() && !willBeFull && Boolean(inputSecretLock.checked),
      cheers: existing && existing.cheers ? existing.cheers : 1,
      owner: (existing && existing.owner) || clientId,
      ts: nowTs,
      replies: existing && Array.isArray(existing.replies) ? existing.replies : []
    };
    pierState.updatedAt = nowTs;
    myDefaultRoleIdx = editingSlotIndex;
    isInvitedGuestView = false;

    if (!isAdminRoom() && window.history && window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    const launchedIdx = editingSlotIndex;
    const isFreshLaunch = !existing;

    closeCreatorModal();
    syncRiverDOMWithState(launchedIdx, { deferPopover: isFreshLaunch });
    updateHUDAndActions();

    if (isFreshLaunch) {
      broadcastLiveSignal('countdown', '');
      runCelebrationCountdown(false, () => {
        if (isPairComplete()) {
          showToast(`ลอยกระทงครบทั้ง ${cap} ใบแล้ว แชร์ภาพ Moment เก็บไว้ได้เลย`);
        } else {
          showToast(
            cap === 4
              ? `ปล่อยกระทงลงน้ำแล้ว (ลอยแล้ว ${countFilledSlots()}/4 ใบ)`
              : 'ปล่อยกระทงลงน้ำแล้ว กดชวนเพื่อนมาวางใบที่ 2 ข้างกันได้เลย'
          );
        }
        if (riverEntities[launchedIdx]) openWishPopover(launchedIdx);
      });
    } else {
      saveLocalState();
      showToast('บันทึกการแก้ไขกระทงเรียบร้อยแล้ว');
    }
  });

  // Share Moment Studio & Invite Modal Controls
  btnMomentModal.addEventListener('click', () => {
    openMomentModal(isPairComplete() ? 'moment' : pierState.slots[0] ? 'invite' : 'moment');
  });
  btnCloseMomentModal.addEventListener('click', closeMomentModal);
  momentModal.addEventListener('click', (e) => { if (e.target === momentModal) closeMomentModal(); });

  tabModeMoment.addEventListener('click', () => switchMomentModalTab('moment'));
  tabModeInvite.addEventListener('click', () => switchMomentModalTab('invite'));

  momentFormatGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-format]');
    if (!btn) return;
    momentConfig.format = btn.dataset.format;
    momentFormatGroup.querySelectorAll('.choice-chip').forEach((el) => el.classList.toggle('active', el === btn));
    renderMomentCanvas();
  });

  momentThemeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    momentConfig.theme = btn.dataset.theme;
    momentThemeGroup.querySelectorAll('.choice-chip').forEach((el) => el.classList.toggle('active', el === btn));
    renderMomentCanvas();
  });

  inputMomentCaption.addEventListener('input', () => {
    momentConfig.caption = inputMomentCaption.value;
    renderMomentCanvas();
  });

  toggleShowWishesOnCard.addEventListener('change', () => {
    momentConfig.showWishes = Boolean(toggleShowWishesOnCard.checked);
    renderMomentCanvas();
  });

  btnNativeShareMoment.addEventListener('click', async () => {
    renderMomentCanvas();
    const blob = await canvasToPngBlob(keepsakeCanvas);
    const shareUrl = buildShareUrl();

    if (blob && navigator.share && navigator.canShare) {
      const file = new File([blob], `loy-krathong-${momentConfig.format}.png`, { type: 'image/png' });
      const shareData = {
        files: [file],
        title: 'คืนวันเพ็ญริมน้ำ • ลอยกระทงออนไลน์',
        text: momentConfig.caption
      };
      if (navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
          showToast('แชร์ภาพ Moment เรียบร้อยแล้ว');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
    }

    // Desktop graceful fallback: download high-res PNG & copy link
    const a = document.createElement('a');
    a.download = `loy-krathong-${momentConfig.format}.png`;
    a.href = keepsakeCanvas.toDataURL('image/png');
    a.click();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(shareUrl); } catch (_) {}
    }
    showToast('บันทึกภาพ Moment คมชัดสูง และคัดลอกลิงก์ให้แล้ว');
  });

  btnDownloadCard.addEventListener('click', () => {
    renderMomentCanvas();
    const a = document.createElement('a');
    a.download = `loy-krathong-${momentConfig.format}.png`;
    a.href = keepsakeCanvas.toDataURL('image/png');
    a.click();
    showToast('ดาวน์โหลดภาพ Moment (PNG) เรียบร้อยแล้ว');
  });

  btnCopyCardImage.addEventListener('click', async () => {
    renderMomentCanvas();
    const blob = await canvasToPngBlob(keepsakeCanvas);
    if (blob && navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== 'undefined') {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        flashButtonCopied(btnCopyCardImage, 'คัดลอกรูปภาพแล้ว ✓');
        showToast('คัดลอกรูปภาพแล้ว กดวาง (Ctrl+V) ส่งในแชทได้เลย');
        return;
      } catch (_) {}
    }
    showToast('เบราว์เซอร์นี้ไม่รองรับคัดลอกรูปโดยตรง แนะนำกดดาวน์โหลด PNG แทนครับ');
  });

  inputPartnerInviteName.addEventListener('input', () => {
    const val = inputPartnerInviteName.value.trim().slice(0, 28);
    if (isAdminRoom()) {
      outgoingInviteName = val;
      shareUrlOutput.value = buildShareUrl();
      updateInvitePreviewUI();
      renderInviteQr();
      return;
    }
    pierState.friendInviteName = val;
    pierState.updatedAt = Date.now();
    saveLocalState();
    updateHUDAndActions();
    syncRiverDOMWithState(-1);
    renderMomentCanvas();
    renderInviteQr();
  });

  if (btnDownloadQr && inviteQrCanvas) {
    btnDownloadQr.addEventListener('click', () => {
      renderInviteQr();
      const a = document.createElement('a');
      a.download = `loy-krathong-qr-${pierState.code || 'room'}.png`;
      a.href = inviteQrCanvas.toDataURL('image/png');
      a.click();
      showToast('บันทึกภาพ QR Code เรียบร้อยแล้ว');
    });
  }

  btnCopyInviteLink.addEventListener('click', async () => {
    const link = buildShareUrl();
    shareUrlOutput.value = link;
    const recipient = (isAdminRoom() ? outgoingInviteName : pierState.friendInviteName || '').trim();
    const okMsg = recipient
      ? `คัดลอกลิงก์ชวน “${recipient}” แล้ว ส่งเข้าแชทได้เลย`
      : 'คัดลอกลิงก์ชวนเพื่อนแล้ว ส่งเข้าแชทได้เลย';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(link);
        flashButtonCopied(btnCopyInviteLink, 'คัดลอกแล้ว ✓');
        showToast(okMsg);
        return;
      } catch (_) {}
    }
    shareUrlOutput.select();
    flashButtonCopied(btnCopyInviteLink, 'เลือกลิงก์แล้ว');
    showToast('เลือกลิงก์แล้ว กดคัดลอกส่งให้เพื่อนได้เลย');
  });

  // Mandatory Room Lobby Gate Listeners
  if (tabLobbyCreate) {
    tabLobbyCreate.addEventListener('click', () => switchLobbyTab('create'));
  }
  if (tabLobbyJoin) {
    tabLobbyJoin.addEventListener('click', () => {
      switchLobbyTab('join');
      if (lobbyJoinCode) lobbyJoinCode.focus();
    });
  }
  if (lobbyCapacityGroup) {
    lobbyCapacityGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-capacity]');
      if (!btn) return;
      lobbySelectedCapacity = Number(btn.dataset.capacity) === 4 ? 4 : 2;
      lobbyCapacityGroup.querySelectorAll('[data-capacity]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-checked', String(active));
      });
    });
  }
  if (lobbyCreateForm) {
    lobbyCreateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      createPublicRoom(lobbyRoomName ? lobbyRoomName.value : '', lobbySelectedCapacity);
    });
  }
  if (lobbyJoinForm) {
    lobbyJoinForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (btnLobbyJoin) btnLobbyJoin.disabled = true;
      if (lobbyJoinBtnText) lobbyJoinBtnText.textContent = 'กำลังเข้าห้อง...';
      try {
        await joinRoomByCode(lobbyJoinCode ? lobbyJoinCode.value : '');
      } finally {
        if (btnLobbyJoin) btnLobbyJoin.disabled = false;
        if (lobbyJoinBtnText) lobbyJoinBtnText.textContent = 'เข้าห้องลอยกระทง';
      }
    });
  }
  if (lobbyJoinCode) {
    lobbyJoinCode.addEventListener('input', () => setJoinCodeError(''));
  }

  if (btnJoinByCode && inputJoinCode) {
    btnJoinByCode.addEventListener('click', () => {
      joinRoomByCode(inputJoinCode.value);
    });
    inputJoinCode.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        joinRoomByCode(inputJoinCode.value);
      }
    });
    inputJoinCode.addEventListener('input', () => {
      setJoinCodeError('');
    });
  }

  if (btnLeaveAdminRoom) {
    btnLeaveAdminRoom.addEventListener('click', () => leaveAdminRoom());
  }

  btnResetRiver.addEventListener('click', () => {
    resetTransientRoomUI({ keepRecipient: false });
    pierState = createFreshLocalState();
    lastServerRev = 0;
    lastHandledSignalId = '';
    isInvitedGuestView = false;
    myDefaultRoleIdx = 0;
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    saveLocalState();
    initLanterns();
    syncRiverDOMWithState(-1);
    updateHUDAndActions();
    syncPersistentIgNoteDock({ jumpToLatest: true, pulse: false });
    showToast('ล้างข้อมูลท่าน้ำเรียบร้อย พร้อมเริ่มต้นใหม่');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCreatorModal();
      closeMomentModal();
      closeBurnModal();
      closeFortuneModal();
      closeLanternModal();
      if (inviteIntroOverlay && inviteIntroOverlay.classList.contains('is-open')) {
        inviteIntroOverlay.classList.remove('is-open');
        inviteIntroOverlay.setAttribute('aria-hidden', 'true');
        syncBodyModalLock();
      }
      closeAllPopovers();
      if (document.body.classList.contains('zen-mode')) {
        document.body.classList.remove('zen-mode');
        btnExitZen.classList.add('is-hidden');
      }
    }
  });

  window.addEventListener('offline', () => {
    if (hasActiveRoom()) {
      setSyncHealth('offline');
      if (!hasNotifiedDisconnect) {
        hasNotifiedDisconnect = true;
        showToast('ออฟไลน์อยู่ — จะซิงค์ห้องให้อัตโนมัติเมื่อกลับมาออนไลน์');
      }
    }
  });

  window.addEventListener('online', () => {
    if (hasActiveRoom()) {
      setSyncHealth('reconnecting');
      pollRoomStateFromServer();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      lastTime = performance.now();
      pollRoomStateFromServer();
    }
  });

  // =========================================================================
  // Boot
  // =========================================================================
  loadInitialState();
  resizeCanvas();
  initLanterns();
  initFireflies();
  initCreatorOptions();
  renderWishHelper();
  applySceneMood(currentSceneMood, { announce: false });
  bindCardTilt(previewStage, 4.5);
  bindCardTilt(postcardTiltWrap, 4.5);
  syncRiverDOMWithState(-1);
  updateHUDAndActions();
  maybeShowInvitationIntro();

  if (pendingRoomCodeToJoin) {
    joinRoomByCode(pendingRoomCodeToJoin, { silent: true }).then((ok) => {
      if (!ok) {
        if (lobbyJoinCode) lobbyJoinCode.value = pendingRoomCodeToJoin;
        openRoomLobby('join', (lobbyJoinError && lobbyJoinError.textContent) || 'ไม่พบห้องนี้หรือห้องถูกปิดแล้ว');
      }
    });
  } else if (hasLegacyPierToken) {
    pollRoomStateFromServer().then(() => {
      pushRoomStateToServer();
    });
  } else if (pierState.code) {
    joinRoomByCode(pierState.code, { silent: true }).then((ok) => {
      if (!ok) {
        pierState = createFreshLocalState();
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, '', window.location.pathname);
        }
        openRoomLobby('create');
      }
    });
  } else {
    openRoomLobby('create');
  }
  setInterval(pollRoomStateFromServer, 1800);

  if (!prefersReducedMotion) {
    if (!isInvitedGuestView && hasActiveRoom()) {
      setTimeout(() => launchFirework(width * 0.5, horizonY * 0.28, 'willow'), 750);
    }
    scheduleAmbientFirework();
  }

  setTimeout(() => {
    skyHintEl.classList.add('fade-out');
  }, 13000);

  requestAnimationFrame(animate);
})();
