export type SimulationMode = 
  | 'real' 
  | 'xp' 
  | 'vista' 
  | 'old_browser' 
  | 'win10_modern'
  | 'android_old'
  | 'android_new'
  | 'ios_old'
  | 'ios_new'
  | 'mac_linux_old'
  | 'mac_linux_new';

export type WarningType = 'none' | 'windows_xp_vista' | 'old_android' | 'old_ios' | 'old_mac_linux' | 'old_browser';

export interface SystemCompatibilityResult {
  osName: string;
  osVersion: string;
  browserName: string;
  browserVersion: number;
  isWindowsXpOrVista: boolean;
  isOldAndroid: boolean;
  isIOS: boolean;
  isOldIOS: boolean;
  isOldMacLinux: boolean;
  isOldBrowser: boolean;
  isModernSystem: boolean;
  pwaUpdateSupported: boolean;
  pwaSecuritySupported: boolean;
  pwaStatusMessage: string;
  warningType: WarningType;
  detailsReason: string;
}

export function detectSystemCompatibility(simMode: SimulationMode = 'real'): SystemCompatibilityResult {
  if (simMode === 'xp') {
    return {
      osName: 'Windows XP / Server 2003',
      osVersion: '5.1 / 5.2 (NT)',
      browserName: 'Mypal 78.0.3 XP (Deprecated)',
      browserVersion: 78,
      isWindowsXpOrVista: true,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: true,
      isModernSystem: false,
      pwaUpdateSupported: false,
      pwaSecuritySupported: false,
      pwaStatusMessage: '🛑 Старые Системы — Не получится: Обновление приложения DuoWindo6601 Progressive Web App (PWA) и Обновление безопасности недоступны на Windows XP/2003. Отсутствует поддержка Service Worker v2, CacheStorage API и TLS 1.3.',
      warningType: 'windows_xp_vista',
      detailsReason: 'Прекращена поддержка браузера Mypal 78.0.3 XP, OneCore API и Windows XP / Windows Server 2003. Завершение поддержки устаревшего Microsoft Speech API 4.0. Старые Системы не получат обновления приложения и безопасности DuoWindo6601 PWA.'
    };
  }

  if (simMode === 'vista') {
    return {
      osName: 'Windows Vista',
      osVersion: '6.0 (NT)',
      browserName: 'Firefox (Outdated)',
      browserVersion: 52,
      isWindowsXpOrVista: true,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: true,
      isModernSystem: false,
      pwaUpdateSupported: false,
      pwaSecuritySupported: false,
      pwaStatusMessage: '🛑 Старые Системы — Не получится: Операционная система Windows Vista снята с поддержки. Обновление DuoWindo6601 PWA и патчи безопасности недоступны.',
      warningType: 'windows_xp_vista',
      detailsReason: 'Операционная система Windows Vista снята с поддержки DuoWindo6601. Для старых систем обновление PWA невозможно.'
    };
  }

  if (simMode === 'old_browser') {
    return {
      osName: 'Windows 10 / Legacy Browser',
      osVersion: '10.0 (NT)',
      browserName: 'Internet Explorer / Safari (iOS 12)',
      browserVersion: 11,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: true,
      isModernSystem: false,
      pwaUpdateSupported: false,
      pwaSecuritySupported: false,
      pwaStatusMessage: '🛑 Прекращение поддержки (10 декабря 2026 г.): Internet Explorer и устаревшие браузеры больше не поддерживаются — требуется Google Chrome, Apple Safari, Mozilla Firefox или Microsoft Edge. Отсутствует поддержка JavaScript/WebAssembly («Browser not supported»).',
      warningType: 'old_browser',
      detailsReason: 'Прекращение поддержки Internet Explorer и устаревших браузеров (10 декабря 2026 г.). Веб-версия DuoWindo6601 требует актуальные браузеры: Google Chrome, Apple Safari, Mozilla Firefox или Microsoft Edge. Устаревшие движки без JavaScript/WebAssembly выдают ошибку «Browser not supported» или зависают при загрузке.'
    };
  }

  if (simMode === 'win10_modern') {
    return {
      osName: 'Windows 7 / 8 / 10 / 11',
      osVersion: '10.0 (NT)',
      browserName: 'Chrome / Edge / Firefox / Safari',
      browserVersion: 131,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: false,
      isModernSystem: true,
      pwaUpdateSupported: true,
      pwaSecuritySupported: true,
      pwaStatusMessage: '✅ Новый Систем: Обновление приложения DuoWindo6601 Progressive Web App (PWA) и Обновление безопасности активны (Google Chrome / Microsoft Edge / Firefox)!',
      warningType: 'none',
      detailsReason: 'Новая система полностью поддерживается (Windows 7/8/8.1/10/11 + актуальный Google Chrome, Microsoft Edge или Mozilla Firefox). PWA и WebAssembly активны.'
    };
  }

  if (simMode === 'android_old') {
    return {
      osName: 'Android (Старая версия 4.4–8.0)',
      osVersion: '4.4 - 8.0 (Oreo / Lollipop)',
      browserName: 'Android WebKit / Legacy Chrome',
      browserVersion: 60,
      isWindowsXpOrVista: false,
      isOldAndroid: true,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: true,
      isModernSystem: false,
      pwaUpdateSupported: false,
      pwaSecuritySupported: false,
      pwaStatusMessage: '🛑 С 10 декабря 2026 г. поддержка Android 4.4–8.0 прекращена: обновление DuoWindo6601 и патчи безопасности не поддерживаются. Требуется Android 9 / 10 / 16+.',
      warningType: 'old_android',
      detailsReason: 'Android 4.4–8.0 (10 декабря 2026 г.): официальная поддержка старых версий Android прекращена. Для стабильной работы актуального приложения DuoWindo6601 требуется более свежая версия ОС — Android 9 / 10 / 16+ (обычно Android 10 и выше).'
    };
  }

  if (simMode === 'android_new') {
    return {
      osName: 'Android (Новая версия)',
      osVersion: '10.0 / 16.0 (Android 9/10/16+)',
      browserName: 'Google Chrome Mobile',
      browserVersion: 131,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: false,
      isModernSystem: true,
      pwaUpdateSupported: true,
      pwaSecuritySupported: true,
      pwaStatusMessage: '✅ Новый Систем: Android 9 / 10 / 16+ (рекомендуется Android 10 и выше) полностью поддерживает приложение DuoWindo6601 PWA и обновления безопасности.',
      warningType: 'none',
      detailsReason: 'Современная система Android (9 / 10 / 16+, рекомендуется Android 10 и выше) и Google Chrome полностью поддерживаются после 10 декабря 2026 г.'
    };
  }

  if (simMode === 'ios_old') {
    return {
      osName: 'Apple iOS / iPad (iOS 12 и старее)',
      osVersion: '12.5.7 (Legacy iOS/iPadOS)',
      browserName: 'Built-in Safari (Legacy WebKit)',
      browserVersion: 12,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: true,
      isOldIOS: true,
      isOldMacLinux: false,
      isOldBrowser: true,
      isModernSystem: false,
      pwaUpdateSupported: false,
      pwaSecuritySupported: false,
      pwaStatusMessage: '🛑 Прекращение с 10 декабря 2026 г. (iOS 12 и старее): приложение требует iOS 18.0+ / iOS 2.7. Старые версии теряют связь с серверами, а Safari выдает «Browser not supported» (нет JS/WebAssembly).',
      warningType: 'old_ios',
      detailsReason: 'iOS 12 и старее (10 декабря 2026 г.): приложение DuoWindo6601 требует iOS 18.0 или новее (iOS 18 / iOS 2.7). Поддержка iOS 12 завершилась, старые версии перестают подключаться к серверам из-за устаревших протоколов безопасности, а встроенный Safari больше не поддерживает современные веб-стандарты (JavaScript/WebAssembly), из-за чего сайт выдает ошибку «Browser not supported» или зависает.'
    };
  }

  if (simMode === 'ios_new') {
    return {
      osName: 'Apple iOS or iPad (Новый Систем)',
      osVersion: '18.0 / iOS 2.7 (iOS / iPadOS)',
      browserName: 'Apple Safari 18+',
      browserVersion: 18,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: true,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: false,
      isModernSystem: true,
      pwaUpdateSupported: true,
      pwaSecuritySupported: true,
      pwaStatusMessage: '✅ Новый Систем: iOS 18.0+ / iOS 2.7 полностью поддерживают приложение DuoWindo6601, защищённое соединение с сервером, WebAssembly и PWA-обновления!',
      warningType: 'none',
      detailsReason: 'Новая система Apple iOS 18.0+ / iOS 2.7 (iPhone и iPad) с актуальным Apple Safari полностью поддерживается. Доступны современные протоколы безопасности, JavaScript/WebAssembly и PWA.'
    };
  }

  if (simMode === 'mac_linux_old') {
    return {
      osName: 'macOS / Linux (Старая версия)',
      osVersion: 'Mac OS X 10.11 El Capitan / Old Kernel',
      browserName: 'Safari (Legacy) / Firefox Old',
      browserVersion: 52,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: true,
      isOldBrowser: true,
      isModernSystem: false,
      pwaUpdateSupported: false,
      pwaSecuritySupported: false,
      pwaStatusMessage: '🛑 Старые Системы — Не получится: Устаревшая версия macOS (10.9-10.12) или старый Linux. Обновление PWA и WebAssembly ограничены.',
      warningType: 'old_mac_linux',
      detailsReason: 'Устаревшая версия macOS (10.9-10.12) или Linux с неактуальным браузером. Требуется актуальный Google Chrome, Apple Safari, Mozilla Firefox или Microsoft Edge.'
    };
  }

  if (simMode === 'mac_linux_new') {
    return {
      osName: 'macOS / Linux (Новая версия)',
      osVersion: 'macOS 15 Sequoia / Modern Linux',
      browserName: 'Apple Safari 18 / Chrome 131 / Firefox 132 / Edge',
      browserVersion: 131,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: false,
      isModernSystem: true,
      pwaUpdateSupported: true,
      pwaSecuritySupported: true,
      pwaStatusMessage: '✅ Новый Систем: macOS 11+ и Linux с актуальным Safari / Chrome / Firefox / Edge полностью поддерживают DuoWindo6601 PWA и безопасность.',
      warningType: 'none',
      detailsReason: 'Современные версии macOS (11+) и Linux с актуальными браузерами (Google Chrome, Apple Safari, Mozilla Firefox, Microsoft Edge) полностью поддерживаются.'
    };
  }

  // REAL DETECTION
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      osName: 'Modern System',
      osVersion: '1.0',
      browserName: 'Modern Browser',
      browserVersion: 131,
      isWindowsXpOrVista: false,
      isOldAndroid: false,
      isIOS: false,
      isOldIOS: false,
      isOldMacLinux: false,
      isOldBrowser: false,
      isModernSystem: true,
      pwaUpdateSupported: true,
      pwaSecuritySupported: true,
      pwaStatusMessage: '✅ Новый Систем: Обновление приложения DuoWindo6601 Progressive Web App (PWA) и обновление безопасности активны.',
      warningType: 'none',
      detailsReason: 'Современное окружение'
    };
  }

  const ua = navigator.userAgent;
  const navPlatform = (navigator as any).platform || '';
  const maxTouchPoints = (navigator as any).maxTouchPoints || 0;

  let osName = 'Неизвестная ОС';
  let osVersion = '';
  let iosMajorVersion = 0;
  let isWindowsXpOrVista = false;
  let isOldAndroid = false;
  let isIOS = false;
  let isOldIOS = false;
  let isOldMacLinux = false;

  // Detect iOS or iPad (including modern iPadOS with desktop Safari UA)
  const isIPad = /iPad/.test(ua) || (navPlatform === 'MacIntel' && maxTouchPoints > 1);
  const isIPhoneOrIPod = /iPhone|iPod/.test(ua);

  if (isIPad || isIPhoneOrIPod) {
    isIOS = true;
    osName = isIPad ? 'Apple iPadOS (iPad)' : 'Apple iOS (iPhone)';
    const iosMatch = ua.match(/OS\s+([\d_]+)\s+like\s+Mac/);
    if (iosMatch) {
      osVersion = iosMatch[1].replace(/_/g, '.');
      iosMajorVersion = parseFloat(osVersion);
      // Policy effective Dec 10, 2026: iOS 12 and older are completely discontinued; app requires iOS 18.0+ / iOS 2.7
      if (iosMajorVersion < 18.0) {
        isOldIOS = true;
      }
    } else if (isIPad && maxTouchPoints > 1) {
      // Modern iPad running desktop-class iPadOS Safari
      osVersion = '18+';
      iosMajorVersion = 18;
    }
  } else if (ua.includes('Windows NT 5.1') || ua.includes('Windows NT 5.2') || ua.includes('Mypal')) {
    osName = 'Windows XP / Server 2003';
    osVersion = '5.1 / 5.2';
    isWindowsXpOrVista = true;
  } else if (ua.includes('Windows NT 6.0')) {
    osName = 'Windows Vista';
    osVersion = '6.0';
    isWindowsXpOrVista = true;
  } else if (ua.includes('Windows NT 6.1')) {
    osName = 'Windows 7';
    osVersion = '6.1';
  } else if (ua.includes('Windows NT 6.2')) {
    osName = 'Windows 8';
    osVersion = '6.2';
  } else if (ua.includes('Windows NT 6.3')) {
    osName = 'Windows 8.1';
    osVersion = '6.3';
  } else if (ua.includes('Windows NT 10.0')) {
    osName = 'Windows 10 / 11';
    osVersion = '10.0';
  } else if (ua.includes('Android')) {
    osName = 'Android';
    const androidMatch = ua.match(/Android\s+([\d.]+)/);
    if (androidMatch) {
      osVersion = androidMatch[1];
      const majorVersion = parseFloat(osVersion);
      // Policy effective Dec 10, 2026: Android 4.4–8.0 discontinued; requires Android 9 / 10 / 16+
      if (majorVersion < 9.0) {
        isOldAndroid = true;
      }
    }
  } else if (ua.includes('Mac OS X') || ua.includes('Macintosh')) {
    osName = 'macOS';
    const macMatch = ua.match(/Mac OS X\s+([\d_]+)/);
    if (macMatch) {
      osVersion = macMatch[1].replace(/_/g, '.');
      if (osVersion.startsWith('10.9') || osVersion.startsWith('10.10') || osVersion.startsWith('10.11') || osVersion.startsWith('10.12')) {
        isOldMacLinux = true;
      }
    }
  } else if (ua.includes('Linux')) {
    osName = 'Linux';
  }

  // Browser Check (Chrome, Safari, Firefox, Microsoft Edge vs discontinued Internet Explorer & legacy Safari)
  let browserName = 'Современный браузер';
  let browserVersion = 100;
  let isOldBrowser = false;

  if (ua.includes('MSIE') || ua.includes('Trident/')) {
    browserName = 'Internet Explorer (Прекращён)';
    browserVersion = 11;
    isOldBrowser = true;
  } else if (ua.includes('Mypal')) {
    browserName = 'Mypal 78.0.3 XP';
    browserVersion = 78;
    isOldBrowser = true;
  } else {
    const edgMatch = ua.match(/Edg(?:e|A|iOS)?\/(\d+)/);
    const chromeMatch = ua.match(/(?:Chrome|CriOS)\/(\d+)/);
    const firefoxMatch = ua.match(/(?:Firefox|FxiOS)\/(\d+)/);
    const safariMatch = ua.match(/Version\/(\d+).*Safari/);
    const legacyEdgeMatch = ua.match(/Edge\/(\d+)/);

    if (legacyEdgeMatch) {
      browserName = 'Legacy Edge (Прекращён)';
      browserVersion = parseInt(legacyEdgeMatch[1], 10);
      if (browserVersion < 90) isOldBrowser = true;
    } else if (edgMatch) {
      browserName = 'Microsoft Edge';
      browserVersion = parseInt(edgMatch[1], 10);
      if (browserVersion < 90) isOldBrowser = true;
    } else if (chromeMatch) {
      browserName = 'Google Chrome';
      browserVersion = parseInt(chromeMatch[1], 10);
      if (browserVersion < 90) isOldBrowser = true;
    } else if (firefoxMatch) {
      browserName = 'Mozilla Firefox';
      browserVersion = parseInt(firefoxMatch[1], 10);
      if (browserVersion < 90) isOldBrowser = true;
    } else if (safariMatch) {
      browserName = 'Apple Safari';
      browserVersion = parseInt(safariMatch[1], 10);
      if (browserVersion < 14 || (isIOS && iosMajorVersion > 0 && iosMajorVersion <= 12)) {
        isOldBrowser = true;
      }
    }
  }

  // Feature checks for missing ES6/HTML5/WebAssembly standard features
  const hasMissingFeatures = !window.fetch || 
                             !window.Promise || 
                             !window.Symbol || 
                             !Array.prototype.flat || 
                             !window.customElements ||
                             typeof WebAssembly === 'undefined';

  if (hasMissingFeatures) {
    isOldBrowser = true;
  }

  let warningType: WarningType = 'none';
  let detailsReason = `Система полностью поддерживается (${osName} ${osVersion} + ${browserName}). Актуально с 10 декабря 2026 г.`;

  if (isWindowsXpOrVista) {
    warningType = 'windows_xp_vista';
    detailsReason = `Прекращена поддержка браузера Mypal 78.0.3 XP, OneCore API и ${osName}. Прекращение Microsoft Speech API 4.0. Переход на Microsoft Speech API (SAPI) 5.3 вместе с современными Windows AI APIs для распознавания речи на устройстве. Старые Системы не получится обновить PWA.`;
  } else if (isOldAndroid) {
    warningType = 'old_android';
    detailsReason = `Android ${osVersion} (политика от 10 декабря 2026 г.): официальная поддержка старых версий Android 4.4–8.0 прекращена. Для стабильной работы актуального приложения DuoWindo6601 требуется Android 9 / 10 / 16+ (обычно Android 10 и выше).`;
  } else if (isOldIOS) {
    warningType = 'old_ios';
    if (iosMajorVersion > 0 && iosMajorVersion <= 12) {
      detailsReason = `Apple iOS / iPadOS ${osVersion} (iOS 12 и старее • с 10 декабря 2026 г.): поддержка iOS 12 завершилась. Приложение DuoWindo6601 требует iOS 18.0+ / iOS 2.7. Старые версии теряют соединение с серверами из-за устаревших протоколов безопасности, а встроенный Safari больше не поддерживает JavaScript/WebAssembly («Browser not supported» или зависание).`;
    } else {
      detailsReason = `Apple iOS / iPadOS ${osVersion}: с 10 декабря 2026 г. приложение DuoWindo6601 требует iOS 18.0 или новее (iOS 18 / iOS 2.7) и актуальный Apple Safari с полной поддержкой WebAssembly и современных протоколов безопасности.`;
    }
  } else if (isOldMacLinux) {
    warningType = 'old_mac_linux';
    detailsReason = `Версия ${osName} (${osVersion}) или текущий браузер устарели. Обновите ОС или установите актуальный Google Chrome, Apple Safari, Mozilla Firefox или Microsoft Edge.`;
  } else if (isOldBrowser) {
    warningType = 'old_browser';
    detailsReason = `Браузер ${browserName} v${browserVersion} устарел (прекращение поддержки с 10 декабря 2026 г.). Internet Explorer и устаревший Safari не поддерживают современные стандарты JavaScript/WebAssembly («Browser not supported»). Требуется актуальный Google Chrome, Apple Safari, Mozilla Firefox или Microsoft Edge.`;
  }

  const isModernSystem = !isWindowsXpOrVista && !isOldAndroid && !isOldIOS && !isOldMacLinux && !isOldBrowser;
  const pwaUpdateSupported = isModernSystem;
  const pwaSecuritySupported = isModernSystem;

  let pwaStatusMessage = '';
  if (isModernSystem) {
    pwaStatusMessage = `✅ Новый Систем: Обновление приложения DuoWindo6601 Progressive Web App (PWA) и Обновление безопасности активны на ${osName}.`;
  } else {
    pwaStatusMessage = `🛑 Старые Системы (10 декабря 2026 г.) — Не получится: на ${osName} (${browserName}) поддержка прекращена. Требуются Android 9/10/16+, iOS 18.0+/iOS 2.7 и актуальный Chrome / Safari / Firefox / Microsoft Edge.`;
  }

  return {
    osName,
    osVersion,
    browserName,
    browserVersion,
    isWindowsXpOrVista,
    isOldAndroid,
    isIOS,
    isOldIOS,
    isOldMacLinux,
    isOldBrowser,
    isModernSystem,
    pwaUpdateSupported,
    pwaSecuritySupported,
    pwaStatusMessage,
    warningType,
    detailsReason
  };
}
