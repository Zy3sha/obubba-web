function track(card, name, platform) {
  try {
    if (localStorage.getItem('ob_analytics_consent') !== 'granted') return false;
    if (typeof window.gtag !== 'function') return false;
    window.gtag('event', name, {
      page_id: card.dataset.productCta,
      page_category: card.dataset.ctaCategory,
      language: card.dataset.ctaLanguage,
      cta_position: card.dataset.ctaPosition,
      ...(platform ? { platform } : {}),
      page_location: location.origin + location.pathname,
      page_referrer: '',
      transport_type: 'beacon',
    });
    return true;
  } catch {
    return false;
  }
}

function wireCard(card) {
  if (new URLSearchParams(location.search).get('embed') === '1') return;

  let visible = false;
  let viewed = false;
  function recordView() {
    if (!visible || viewed || document.visibilityState !== 'visible') return;
    viewed = track(card, 'product_cta_view');
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      recordView();
    }, { rootMargin: '0px 0px -48px 0px' });
    observer.observe(card);
    document.addEventListener('visibilitychange', recordView);
    // The site's consent handler stores the visitor's choice during the click.
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-ob-accept]')) recordView();
    });
  }

  function recordClick(event) {
    const platform = event.target.closest('[data-cta-platform]')?.dataset.ctaPlatform;
    if (!platform) return;
    track(card, 'product_cta_click', platform);
    track(card, platform === 'ios' ? 'app_store_click' : 'play_store_click', platform);
  }

  card.addEventListener('click', recordClick);
  card.addEventListener('auxclick', (event) => {
    if (event.button === 1) recordClick(event);
  });
  card.addEventListener('ob-calculator-completed', () => track(card, 'calculator_completed'));
}

document.querySelectorAll('[data-product-cta]').forEach(wireCard);
