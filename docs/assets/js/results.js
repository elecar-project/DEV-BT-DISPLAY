/* Six peer-level tabs preserve map state and result deep links. */
(() => {
  const tablist = document.querySelector('.results-tabs');
  if (!tablist) return;
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[data-results-panel]')];
  const names = panels.map(panel => panel.dataset.resultsPanel);
  const aliases = {main:'nodes', 'node-view-main':'nodes', 'node-view-bev':'bev', 'node-view-suv':'suv', 'node-view-suv-bev':'suv-bev', 'node-view-legacy':'legacy'};
  function activate(name, updateHistory = true, focus = false) {
    if (!names.includes(name)) name = 'nodes';
    panels.forEach(panel => { panel.hidden = panel.dataset.resultsPanel !== name; });
    tabs.forEach(tab => {
      const selected = tab.id === `results-tab-${name}`;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) {
        tab.focus({preventScroll: true});
        tab.scrollIntoView({block:'nearest', inline:'nearest'});
      }
    });
    if (updateHistory && location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
    document.dispatchEvent(new CustomEvent('results-panel-change', {detail:{panel:name}}));
  }
  function restoreFragment() {
    let fragment;
    try { fragment = decodeURIComponent(location.hash.slice(1)); } catch { fragment = ''; }
    const target = document.getElementById(fragment);
    const panel = target?.closest('[data-results-panel]');
    activate(panel?.dataset.resultsPanel || aliases[fragment] || fragment, false);
    if (panel && target !== panel) requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => activate(tab.id.replace('results-tab-','')));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault(); activate(tabs[next].id.replace('results-tab-',''),true,true);
    });
  });
  tablist.hidden = false;
  window.addEventListener('hashchange',restoreFragment);
  window.addEventListener('popstate',restoreFragment);
  restoreFragment();
})();
