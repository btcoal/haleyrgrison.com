(() => {
  const apps = {
    'uber-eats': { ios: '1058959277', android: 'com.ubercab.eats' },
    rappi: { ios: '984044296', android: 'com.grability.rappi' },
    'didi-food': { ios: '1434256853', android: 'com.xiaojukeji.didi.global.customer' },
  };

  const ipadDesktopMode = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) || ipadDesktopMode;
  const android = navigator.userAgentData?.platform === 'Android' || /Android/i.test(navigator.userAgent);
  if (!appleMobile && !android) return;

  const store = appleMobile ? 'App Store' : 'Google Play';
  for (const link of document.querySelectorAll('a[data-delivery-app]')) {
    const app = apps[link.dataset.deliveryApp];
    link.href = appleMobile
      ? `https://apps.apple.com/app/id${app.ios}`
      : `https://play.google.com/store/apps/details?id=${app.android}`;
    link.setAttribute('aria-label', `${link.textContent.trim()} on ${store}`);
  }
})();
