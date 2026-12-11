// Keep shared bedtime inputs out of the address before analytics loads.
// Accept legacy query links as well as the newer fragment links.
(() => {
  const url = new URL(location.href);
  const hasBedtimeFragment = url.hash.startsWith('#bedtime?');
  const fragment = new URLSearchParams(hasBedtimeFragment ? url.hash.slice(9) : '');
  const state = {};
  for (const field of ['age', 'last']) {
    const value = fragment.get(field) ?? url.searchParams.get(field);
    if (value !== null) state[field] = value;
    url.searchParams.delete(field);
  }
  if (hasBedtimeFragment) url.hash = '';
  if (url.href !== location.href) history.replaceState(null, '', url);
  window.obBedtimeShareState = state;
})();
