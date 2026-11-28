/* Navigate to verified node results in the current tab, independently of hints. */
(() => {
  'use strict';
  const maps = [...document.querySelectorAll('#map-nodes, #map-bev')];
  if (!maps.length) return;
  const base = document.querySelector('meta[name="site-baseurl"]')?.content || '';
  const boundDocuments = new WeakSet();
  function resultUrl(node) {
    if (!node || !/^(nodes|bev)-[a-z0-9-]+$/.test(node.dataset.id || '')) return null;
    if (!node.dataset.resultUrl && node.dataset.progressState !== 'complete' && !node.classList.contains('is-complete')) return null;
    const url = new URL(`${base}/results/research-node.html`, location.href);
    url.searchParams.set('node',node.dataset.id);
    return url.href;
  }
  function annotate(node) {
    const url = resultUrl(node);
    if (!url) return;
    node.setAttribute('role','link');
    node.removeAttribute('aria-haspopup');
    node.style.cursor = 'pointer';
  }
  function navigate(url) {
    document.dispatchEvent(new CustomEvent('research-result-open'));
    document.querySelectorAll('.result-node-tooltip').forEach(t => { t.hidden = true; });
    location.assign(url);
  }
  function bind(map) {
    let doc;
    try { doc = map.contentDocument; } catch { return; }
    if (!doc || boundDocuments.has(doc)) return;
    boundDocuments.add(doc);
    // Delegate from the SVG document, so later-parsed nodes and cached maps
    // without the new result attributes work as well. Run before node tooltip
    // handlers; a click/tap always navigates, with either hint setting.
    doc.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const node = event.target.closest?.('g[data-id]'), url = resultUrl(node);
      if (!url) return;
      event.preventDefault(); event.stopImmediatePropagation();
      annotate(node); navigate(url);
    },true);
    doc.addEventListener('keydown', event => {
      if (!['Enter',' '].includes(event.key)) return;
      const node = event.target.closest?.('g[data-id]'), url = resultUrl(node);
      if (!url) return;
      event.preventDefault(); event.stopImmediatePropagation();
      annotate(node); navigate(url);
    },true);
    doc.querySelectorAll('g[data-id]').forEach(annotate);
    new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(added => {
        if (added.nodeType !== 1) return;
        if (added.matches?.('g[data-id]')) annotate(added);
        added.querySelectorAll?.('g[data-id]').forEach(annotate);
      }));
    }).observe(doc,{childList:true,subtree:true});
  }
  maps.forEach(map => { map.addEventListener('load',()=>bind(map)); bind(map); });
})();
