/* Experiment settings, dataset descriptions, UMAP metrics and stopword histories. */
(() => {
const preferenceKey = 'dev-bt:results:node-hints';
const toggles = [...document.querySelectorAll('[data-node-hints-toggle]')];
const hideHints = new Set();
let hintsEnabled = true;
try { hintsEnabled = localStorage.getItem(preferenceKey) !== 'off'; } catch { /* Use the default when storage is unavailable. */ }

function updateToggleState() {
  toggles.forEach(button => {
    button.setAttribute('aria-pressed', String(hintsEnabled));
    button.querySelector('[data-node-hints-state]').textContent = hintsEnabled ? '開啟' : '關閉';
    button.hidden = false;
  });
  if (!hintsEnabled) hideHints.forEach(hide => hide());
}
toggles.forEach(button => button.addEventListener('click', () => {
  hintsEnabled = !hintsEnabled;
  updateToggleState();
  try { localStorage.setItem(preferenceKey, hintsEnabled ? 'on' : 'off'); } catch { /* The current page still works. */ }
}));
window.addEventListener('storage', event => {
  if (event.key !== preferenceKey && event.key !== null) return;
  hintsEnabled = event.newValue !== 'off';
  updateToggleState();
});
updateToggleState();

document.querySelectorAll('.experiment-map-full').forEach((map) => {
  const viewport = map?.closest('.experiment-map-scroll');
  if (!map || !viewport) return;
  const tooltip = document.createElement('div');
  tooltip.className = 'result-node-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  document.body.append(tooltip);
  let current, pinned = false, overTooltip = false, hideTimer, frame, svgDocument;

  function hide() {
    clearTimeout(hideTimer);
    tooltip.hidden = true;
    current = null;
    pinned = false;
    overTooltip = false;
  }
  hideHints.add(hide);
  function position() {
    if (!current || tooltip.hidden) return;
    const outer = map.getBoundingClientRect(), inner = current.getBoundingClientRect();
    const area = viewport.getBoundingClientRect();
    const rect = {left: outer.left + inner.left, right: outer.left + inner.right, top: outer.top + inner.top, bottom: outer.top + inner.bottom};
    if (rect.right <= Math.max(area.left, 0) || rect.left >= Math.min(area.right, innerWidth) || rect.bottom <= Math.max(area.top, 0) || rect.top >= Math.min(area.bottom, innerHeight)) return hide();
    const gap = 9, margin = 12;
    let size = tooltip.getBoundingClientRect(), above = false;
    if (tooltip.classList.contains('is-iterations')) {
      const belowSpace = innerHeight - margin - rect.bottom - gap;
      const aboveSpace = rect.top - gap - margin;
      above = tooltip.scrollHeight + 2 > belowSpace && aboveSpace > belowSpace;
      tooltip.style.maxHeight = `${Math.max(60, Math.floor(Math.min(innerHeight - margin * 2, above ? aboveSpace : belowSpace)))}px`;
      size = tooltip.getBoundingClientRect();
    }
    const left = Math.max(margin, Math.min(rect.left + (rect.right - rect.left - size.width) / 2, innerWidth - size.width - margin));
    let top = above ? rect.top - size.height - gap : rect.bottom + gap;
    if (top + size.height > innerHeight - margin) top = rect.top - size.height - gap;
    top = Math.max(margin, Math.min(top, innerHeight - size.height - margin));
    tooltip.style.left = `${Math.round(left)}px`;
    tooltip.style.top = `${Math.round(top)}px`;
  }
  function queuePosition() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(position);
  }
  function show(node, keep = false) {
    if (!hintsEnabled) return;
    clearTimeout(hideTimer);
    current = node;
    pinned = keep;
    tooltip.classList.toggle('is-iterations', ['stopwords', 'stopword-settings', 'umap-settings', 'cluster-settings', 'planned'].includes(node.dataset.noteKind));
    tooltip.classList.toggle('is-result-preview', ['map-nodes','map-bev'].includes(map.id) &&
      Boolean(node.dataset.resultUrl || node.dataset.progressState === 'complete'));
    tooltip.style.maxHeight = '';
    tooltip.replaceChildren();
    if (node.dataset.noteKind === 'planned') {
      const heading = document.createElement('div'), body = document.createElement('p');
      heading.className = 'result-node-tooltip-heading';
      heading.textContent = node.dataset.noteTitle;
      body.className = 'result-node-tooltip-copy';
      body.textContent = node.dataset.nodeNote;
      tooltip.append(heading, body);
    } else if (node.dataset.noteKind === 'umap') {
      const heading = document.createElement('div');
      heading.className = 'result-node-tooltip-heading';
      heading.textContent = node.dataset.selectionTitle;
      const list = document.createElement('ul');
      [['主題數', node.dataset.topicCount], ['noise ratio', node.dataset.noiseRatio], ['最大主題比例', node.dataset.largestTopicRatio]].forEach(([label, value]) => {
        const item = document.createElement('li'), name = document.createElement('strong');
        name.textContent = label;
        item.append(document.createTextNode('- '), name, document.createTextNode(`：${value}`));
        list.append(item);
      });
      tooltip.append(heading, list);
    } else if (node.dataset.noteKind === 'cluster-settings') {
      JSON.parse(node.dataset.noteStages).forEach((stage) => {
        const line = document.createElement('p'), label = document.createElement('strong');
        line.className = 'result-node-tooltip-stage';
        label.textContent = `${stage.label}｜`;
        line.append(label, document.createTextNode(stage.text));
        tooltip.append(line);
      });
      const list = document.createElement('ul'), summary = document.createElement('p'), total = document.createElement('strong'), footnote = document.createElement('p');
      JSON.parse(node.dataset.noteItems).forEach((text) => {
        const item = document.createElement('li');
        item.textContent = `- ${text}`;
        list.append(item);
      });
      summary.className = 'result-node-tooltip-stage';
      total.textContent = node.dataset.noteSummary;
      summary.append(total);
      footnote.className = 'result-node-tooltip-note';
      footnote.textContent = node.dataset.noteFootnote;
      tooltip.append(list, summary, footnote);
    } else if (node.dataset.noteKind === 'umap-settings') {
      const list = document.createElement('ul'), divider = document.createElement('hr');
      JSON.parse(node.dataset.noteItems).forEach((text) => {
        const item = document.createElement('li');
        item.textContent = `- ${text}`;
        list.append(item);
      });
      divider.className = 'result-node-tooltip-divider';
      tooltip.append(list, divider);
      JSON.parse(node.dataset.noteStages).forEach((stage) => {
        const line = document.createElement('p'), label = document.createElement('strong');
        line.className = 'result-node-tooltip-stage';
        label.textContent = `${stage.label}｜`;
        line.append(label, document.createTextNode(stage.text));
        tooltip.append(line);
      });
    } else if (node.dataset.noteKind === 'stopword-settings') {
      const heading = document.createElement('div'), list = document.createElement('ul'), footnote = document.createElement('p');
      heading.className = 'result-node-tooltip-heading';
      heading.textContent = node.dataset.noteTitle;
      JSON.parse(node.dataset.noteItems).forEach((text) => {
        const item = document.createElement('li');
        item.textContent = `- ${text}`;
        list.append(item);
      });
      footnote.className = 'result-node-tooltip-note';
      footnote.textContent = node.dataset.noteFootnote;
      tooltip.append(heading, list, footnote);
    } else if (node.dataset.noteKind === 'stopwords') {
      const heading = document.createElement('div');
      heading.className = 'result-node-tooltip-heading';
      heading.textContent = node.dataset.noteTitle;
      tooltip.append(heading);
      JSON.parse(node.dataset.noteIterations).forEach((revision) => {
        const block = document.createElement('div'), title = document.createElement('p'), version = document.createElement('strong'), summary = document.createElement('p');
        block.className = 'result-node-iteration';
        version.textContent = revision.version;
        title.append(version, document.createTextNode(` ${revision.label}`));
        summary.textContent = revision.summary;
        block.append(title, summary); tooltip.append(block);
      });
    } else if (['sentence', 'paragraph'].includes(node.dataset.noteKind)) {
      node.dataset.nodeNote.split('\n').forEach((text) => {
        const line = document.createElement('div'), label = document.createElement('strong');
        const separator = text.indexOf('：');
        label.textContent = text.slice(0, separator);
        line.append(label, document.createTextNode(text.slice(separator)));
        tooltip.append(line);
      });
    } else tooltip.textContent = node.dataset.nodeNote;
    tooltip.hidden = false;
    tooltip.scrollTop = 0;
    position();
  }
  function leave() {
    if (pinned || svgDocument?.activeElement === current) return;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 180);
  }
  function bind() {
    let doc;
    try { doc = map.contentDocument; } catch { return; }
    if (!doc?.documentElement || doc === svgDocument) return;
    hide(); svgDocument = doc;
    doc.querySelectorAll('[data-node-note]').forEach((node) => {
      // SVG descriptions stay available to assistive technology. The native
      // title remains in the source as a standalone/no-JavaScript fallback.
      node.querySelector('title[data-hint-fallback]')?.remove();
      node.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'touch') show(node);
      });
      node.addEventListener('pointerleave', leave);
      node.addEventListener('focus', () => show(node));
      node.addEventListener('blur', () => { if (current === node && !overTooltip) hide(); });
      node.addEventListener('click', (event) => {
        if (!hintsEnabled) return;
        const touch = event.pointerType === 'touch';
        if (node.getAttribute('role') === 'button') {
          event.preventDefault(); event.stopImmediatePropagation();
          if (current === node && pinned) hide(); else show(node, true);
        } else if (touch && !(current === node && pinned)) {
          // A touch can inspect the description; a second tap follows the
          // existing result link. Mouse and keyboard navigation stay direct.
          event.preventDefault(); event.stopImmediatePropagation(); show(node, true);
        } else if (node.dataset.noteKind === 'umap' && node.closest('a')) {
          // The year nodes also have legacy ancestor links. Let the SVG's
          // existing A04 node handler navigate, without a competing default.
          event.preventDefault();
        }
      }, true);
      node.addEventListener('keydown', (event) => {
        if (!hintsEnabled) return;
        if (event.key === 'Escape') { event.preventDefault(); hide(); }
        else if (current === node && tooltip.classList.contains('is-iterations') && !tooltip.hidden && tooltip.scrollHeight > tooltip.clientHeight && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          if (event.key === 'Home') tooltip.scrollTop = 0;
          else if (event.key === 'End') tooltip.scrollTop = tooltip.scrollHeight;
          else tooltip.scrollTop += (['ArrowUp', 'PageUp'].includes(event.key) ? -1 : 1) * (event.key.startsWith('Page') ? tooltip.clientHeight * .8 : 40);
        }
        else if (event.key === 'Enter' || (event.key === ' ' && node.getAttribute('role') === 'button')) {
          // Result links keep their normal keyboard activation; tooltip-only
          // nodes still toggle the description through a synthetic click.
          if (node.dataset.resultUrl) return;
          event.preventDefault();
          node.dispatchEvent(new doc.defaultView.MouseEvent('click', {bubbles: true, cancelable: true}));
        }
      });
    });
    doc.addEventListener('pointerdown', (event) => { if (!event.target.closest('[data-node-note]')) hide(); });
    doc.addEventListener('keydown', (event) => { if (event.key === 'Escape') hide(); });
  }
  tooltip.addEventListener('pointerenter', () => { overTooltip = true; clearTimeout(hideTimer); });
  tooltip.addEventListener('pointerleave', () => { overTooltip = false; leave(); });
  tooltip.addEventListener('pointerdown', () => { overTooltip = true; pinned = true; });
  document.addEventListener('pointerdown', (event) => { if (!tooltip.contains(event.target) && event.target !== map) hide(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') hide(); });
  document.addEventListener('results-panel-change', hide);
  document.addEventListener('research-result-open', hide);
  document.addEventListener('research-result-close', hide);
  document.addEventListener('scroll', queuePosition, true);
  window.addEventListener('resize', queuePosition);
  map.closest('[data-results-panel]')?.querySelector('[data-map-zoom]')?.addEventListener('change', queuePosition);
  map.closest('[data-results-panel]')?.querySelector('[data-map-fit]')?.addEventListener('click', queuePosition);
  if ('ResizeObserver' in window) new ResizeObserver(queuePosition).observe(map);
  map.addEventListener('load', bind);
  bind();
});
})();
