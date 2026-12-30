/* The index and every search run locally. Only an explicit record link uses a fragment. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {rows, retired, tasks, routes, alerts, notes, source_notes:sourceNotes, categories, access, levels} =
    JSON.parse($('catalogue-data').textContent);
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const fold = value => String(value ?? '').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
  const q = $('q'), table = $('tb'), note = $('readerNote'), panel = $('filter-panel');
  const current = new Map(rows.map(row => [row.id, row]));
  const previous = new Map(retired.map(item => [item.id, item]));
  const alphabetical = new Intl.Collator('en', {sensitivity:'base', numeric:true});
  const visibleAccess = r => alerts[r.id] ? 'check' : r.access;
  const upper = r => r.autonomy.split('-').pop();
  const levelText = r => r.autonomy.replace('-', '–');
  const available = (r, url) => !alerts[r.id]?.unavailable.includes(url);
  const resources = r => r.repo_links.filter(link => available(r, link.url));
  const names = new Map(), shortTitles = new Map(), keywordIndex = new Map();
  for (const row of rows) {
    const labels = [row.id, row.name, ...(row.aliases || [])];
    for (const text of labels) {
      const key = fold(text);
      if (!names.has(key)) names.set(key, new Set());
      names.get(key).add(row.id);
    }
    // Parenthetical descriptions distinguish systems sharing a short title.
    // These are search hints only. Never promote them to catalogue aliases.
    const short = row.name.match(/^(.+?) \(.+\)$/);
    if (short) {
      const key = fold(short[1]);
      if (!shortTitles.has(key)) shortTitles.set(key, new Set());
      shortTitles.get(key).add(row.id);
    }
    const text = [...labels, row.domain, categories[row.category], row.inputs, row.outputs, row.notes,
      row.autonomy, levelText(row), levels[upper(row)], access[visibleAccess(row)]];
    keywordIndex.set(row.id, fold(text.join(' ')));
  }

  const fields = {
    catchips: {labels:categories, value:r => r.category},
    accchips: {labels:access, value:visibleAccess},
    auchips: {labels:levels, value:upper},
  };
  const limits = {
    systems: {label:'Research systems', test:r => r.category !== 'benchmark'},
    hasRepo: {label:'Has a resource link', test:r => resources(r).length > 0},
  };
  const choices = {catchips:new Set(), accchips:new Set(), auchips:new Set(), togchips:new Set()};
  const state = {task:null, part:'all', order:'', dir:1, keywords:false, record:null};
  const chips = [];
  const exampleButtons = [];
  const openIds = new Set();
  const header = document.querySelectorAll('th[data-k]');

  function passes(row) {
    if (state.task && !state.task.ids.includes(row.id)) return false;
    for (const [id, field] of Object.entries(fields)) {
      if (choices[id].size && !choices[id].has(field.value(row))) return false;
    }
    if (upper(row) === 'A5' && state.part !== 'all') {
      if ((state.part === 'single') !== (row.autonomy === 'A5')) return false;
    }
    return [...choices.togchips].every(key => limits[key].test(row));
  }

  // An exact name remains distinct from other records which only mention that name.
  function nameMention(text, name) {
    // Treat a short label such as OPERA as a name, not part of "operation".
    // Searching literal text avoids treating scientific punctuation as a pattern.
    let start = text.indexOf(name);
    const word = /[\p{L}\p{N}]/u;
    while (start >= 0) {
      const end = start + name.length;
      if ((!start || !word.test(text[start - 1])) &&
          (end === text.length || !word.test(text[end]))) return true;
      start = text.indexOf(name, start + 1);
    }
    return false;
  }

  const taskSearch = createTaskSearch({
    records:rows, displayName:r=>r.name,
    fields:r=>({input:r.inputs, output:r.outputs, topic:r.domain, use:r.notes,
      identity:[r.name,...(r.aliases || []),categories[r.category]].join(' ')})
  });

  function search() {
    const query = fold(q.value);
    const titles = shortTitles.get(query) || new Set();
    const exact = names.get(query) || titles;
    const short = !names.has(query) && titles.size > 0;
    const alternatives = [...titles].filter(id => !exact.has(id));
    const removed = previous.get(query);
    const missing = query.startsWith('asa-') && !current.has(query) && !removed;
    if (removed || (missing && state.record)) return {matches:[], exact, removed, missing};
    const words = query.split(' ').filter(Boolean);
    const scores = taskSearch.begin(query, !exact.size && !missing);
    const matches = [], mentions = [], hidden = [], excluded = [];
    for (const row of rows) {
      if (exact.has(row.id)) {
        (passes(row) ? matches : hidden).push(row);
      } else if (!current.has(query) && !titles.has(row.id)) {
        const text = keywordIndex.get(row.id);
        const found = scores ? scores.has(row.id) : exact.size ? nameMention(text, query) : words.every(word => text.includes(word));
        if (!found) continue;
        if (passes(row)) (exact.size ? mentions : matches).push(row);
        else if (query && !exact.size) excluded.push(row);
      }
    }
    matches.sort(scores && !state.order ?
      (a,b) => scores.get(b.id) - scores.get(a.id) || compare(a,b) : compare);
    if (state.keywords && mentions.length) matches.push(...mentions.sort(compare));
    return {matches, exact, short, alternatives, hidden, mentions, excluded,
      missing:missing && !matches.length && !excluded.length};
  }

  const byCategory = Object.keys(categories), byAccess = Object.keys(access), byLevel = Object.keys(levels);
  const comparators = {
    name: (a,b) => alphabetical.compare(a.name, b.name),
    category: (a,b) => byCategory.indexOf(a.category) - byCategory.indexOf(b.category),
    access: (a,b) => byAccess.indexOf(visibleAccess(a)) - byAccess.indexOf(visibleAccess(b)),
    ap: (a,b) => byLevel.indexOf(upper(a)) - byLevel.indexOf(upper(b)),
  };
  function compare(a, b) {
    const value = state.order ? comparators[state.order](a,b) :
      comparators.category(a,b) || comparators.access(a,b);
    return state.dir * value || comparators.name(a,b) || a.id.localeCompare(b.id);
  }

  function buildChip(id, key, label, total) {
    if (!total) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.k = key;
    button.innerHTML = esc(label) + ' <span class="c">' + total + '</span>';
    button.addEventListener('click', () => {
      const set = choices[id];
      if (set.has(key)) set.delete(key);
      else set.add(key);
      if (!choices.auchips.has('A5')) state.part = 'all';
      changed();
    });
    $(id).append(button);
    chips.push({id,key,label,button});
  }
  for (const [id, field] of Object.entries(fields)) {
    for (const [key,label] of Object.entries(field.labels)) {
      buildChip(id, key, label, rows.filter(row => field.value(row) === key).length);
    }
  }
  for (const [key,limit] of Object.entries(limits)) {
    buildChip('togchips', key, limit.label, rows.filter(limit.test).length);
  }
  for (const button of $('a5chips').querySelectorAll('button')) {
    button.addEventListener('click', () => { state.part = button.dataset.part; changed(); });
  }
  for (const task of tasks) {
    const item = document.createElement('div');
    item.className = 'example';
    const button = document.createElement('button');
    button.className = 'qcbtn';
    button.type = 'button';
    button.textContent = task.label + ' (' + task.ids.length + ')';
    const names = document.createElement('span');
    names.textContent = task.ids.map(id => current.get(id).name).join(', ');
    button.addEventListener('click', () => {
      state.task = state.task === task ? null : task;
      button.closest('details').open = false;
      changed();
      goToResults();
    });
    item.append(button, names);
    $('examples').append(item);
    exampleButtons.push({button,task});
  }

  function syncControls() {
    const active = [];
    for (const {id,key,label,button} of chips) {
      const pressed = choices[id].has(key);
      button.setAttribute('aria-pressed', String(pressed));
      if (pressed) active.push(label);
    }
    for (const {button,task} of exampleButtons) {
      button.setAttribute('aria-pressed', String(state.task === task));
    }
    $('a5-panel').hidden = !choices.auchips.has('A5');
    for (const button of $('a5chips').querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.part === state.part));
    }
    if (state.part !== 'all') active.push(state.part === 'single' ? 'A5 alone' : 'A5 range');
    if (state.task) active.push(state.task.label);
    $('active').textContent = active.length > 3 ? active.length + ' filters selected' : active.join(' · ');
    $('active').hidden = !active.length;
    $('clear-search').hidden = !q.value;
    $('refine').disabled = !active.length;
    $('reset').disabled = !active.length && !q.value && !state.order && !openIds.size;
    for (const th of header) {
      const isSorted = th.dataset.k === state.order;
      if (isSorted) th.setAttribute('aria-sort', state.dir === 1 ? 'ascending' : 'descending');
      else th.removeAttribute('aria-sort');
    }
    syncSticky();
  }

  const action = (name,label) => '<button class="inline" type="button" data-action="' +
    name + '">' + esc(label) + '</button>';
  function explain(result) {
    const {matches, exact, short, alternatives, removed, missing, mentions, hidden, excluded} = result;
    const lines = [];
    if (state.task) {
      lines.push('<b>' + esc(state.task.label) + '</b> · ' + matches.length + ' of ' +
        state.task.ids.length + ' examples ' + action('task','Remove task'));
    }
    if (removed) {
      const next = current.get(removed.replacement_id);
      const link = next ? '<a href="#' + esc(next.id) + '">Open ' + esc(next.name) + '</a>' :
        'No replacement is listed.';
      lines.push('<strong>Retired ID · ' + esc(removed.id) + '</strong> · Removed ' +
        esc(removed.removed) + '<br>' + esc(removed.reason) + ' · ' + link +
        ' · <a href="deprecated_ids.json">See retired IDs</a>');
    } else if (missing) {
      lines.push('This ID is absent from the current catalogue and the retired ID register. ' +
        action('all','Show all records'));
    } else if (exact.size) {
      if (hidden.length) {
        const label = hidden.length === 1 ? esc(hidden[0].name) + ' does' : hidden.length + ' matching records do';
        lines.push('<strong>' + label + ' not match the selected filters.</strong> ' +
          action('unfilter','Show without filters'));
      }
      if (exact.size > 1) lines.push('Several records share this name. Check the area and ID.');
      for (const id of alternatives) {
        lines.push('Another system uses this short name. ' +
          '<button class="inline" type="button" data-action="title" data-id="' + esc(id) + '">' +
          esc(current.get(id).name) + '</button>');
      }
      if (mentions.length) {
        const n = mentions.length;
        const named = matches.find(row => exact.has(row.id));
        const kind = short ? 'Title match' : 'Exact match';
        const first = named && exact.size === 1 ? '<b>' + kind + ' · ' + esc(named.name) + '</b> &nbsp; ' : '';
        lines.push(first + action('keywords', state.keywords ? 'Hide other mentions' :
          'Show ' + n + ' other ' + (n === 1 ? 'mention' : 'mentions')));
      }
    }
    if (!removed && !missing && !matches.length && !exact.size) {
      if (excluded.length) {
        const label = excluded.length === 1 ? esc(excluded[0].name) + ' matches your search' :
          excluded.length + ' records match your search';
        lines.push(label + ' outside the selected filters. ' + action('unfilter','Show without filters'));
      } else if (fold(q.value)) {
        lines.push('No records match. Try fewer words or a broader term.');
      } else {
        lines.push('No records match this combination. ' + action('unfilter','Clear filters'));
      }
    }
    const candidate = exact.size ? hidden : excluded;
    if (candidate?.length === 1 && alerts[candidate[0].id]) {
      lines.push('This record is listed under <b>Check access</b> while its public availability is uncertain.');
    }
    note.innerHTML = lines.map(line => '<p>' + line + '</p>').join('');
    note.hidden = !lines.length;
    document.querySelector('.tablewrap').hidden = !matches.length;
  }

  const anchor = (url, label, title='') =>
    '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"' +
      (title ? ' aria-label="' + esc(title) + '"' : '') + '>' + esc(label) + '</a>';
  const badge = row => '<span class="badge b-' + visibleAccess(row) + '">' +
    esc(access[visibleAccess(row)]) + '</span>';
  const level = row => '<span class="au au-' + upper(row) + '">' + esc(levelText(row)) + '</span>';
  const field = (name, value) => value ? '<p><b>' + esc(name) + '</b> &nbsp;' + esc(value) + '</p>' : '';
  const rowCache = new Map();

  function rowElement(row) {
    if (rowCache.has(row.id)) return rowCache.get(row.id);
    const tr = document.createElement('tr');
    tr.id = row.id;
    tr.className = 'row';
    const links = [], refs = resources(row);
    const paper = row.paper_links[0];
    if (paper) links.push(anchor(paper.url, 'Paper', 'Paper for ' + row.name));
    if (refs.length) links.push(anchor(refs[0].url, refs[0].label === 'Link' ? 'Resource' : refs[0].label,
      (refs[0].label === 'Link' ? 'Resource' : refs[0].label) + ' for ' + row.name));
    const area = row.category === 'benchmark' ? 'Benchmark / list' : categories[row.category];
    tr.innerHTML =
      '<th scope="row"><button class="exp" type="button" aria-expanded="false">' +
      '<span class="nm">' + esc(row.name) + '</span></button></th>' +
      '<td class="area"><span class="category">' + esc(area) + '</span><span class="domain">' +
        esc(row.domain) + '</span></td>' +
      '<td class="access" data-access="' + visibleAccess(row) + '">' + badge(row) + '</td>' +
      '<td class="autonomy" data-level="' + upper(row) + '">' + level(row) + '</td>' +
      '<td class="io"><span>' + esc(row.inputs) + ' → ' + esc(row.outputs) + '</span></td>' +
      '<td class="lnk"><div>' + links.join(' ') + '</div></td>';
    rowCache.set(row.id, tr);
    return tr;
  }

  function detailLinks(row, items) {
    return items.filter(link => available(row, link.url)).map(link =>
      anchor(link.url, link.label === 'Link' ? new URL(link.url).hostname : link.label)).join(' ');
  }

  function evidence(row) {
    const terms = row.access_evidence;
    const sources = row.sources.map(url => available(row, url) ?
      '<li>' + anchor(url, url) + '</li>' :
      '<li>Historical address · 404 when checked · ' + esc(url) + '</li>');
    let result = '';
    if (terms) {
      result += field('Software terms', terms.software_license);
      result += '<p><b>Commercial use in this record</b> &nbsp;' +
        (terms.commercial_use ? 'Yes, subject to the stated terms.' : 'No.') + ' ' +
        (available(row, terms.source_url) ? anchor(terms.source_url, 'Licence evidence') : '') + '</p>';
    }
    return result + '<details class="sources"><summary>Evidence sources (' + sources.length +
      ')</summary><ul>' + sources.join('') + '</ul></details>';
  }

  function detailsFor(row) {
    const route = routes[row.id], alert = alerts[row.id], revision = notes[row.id];
    const sourceNote = sourceNotes[row.id];
    const resources = detailLinks(row, row.repo_links);
    const papers = detailLinks(row, row.paper_links);
    const dated = row.date_modified && row.date_modified > row.verified ?
      ' · Edited ' + esc(row.date_modified) : '';
    let warning = '';
    if (alert) warning += '<p class="reader-warning"><b>Check access · ' + esc(alert.checked) +
      '</b> ' + esc(alert.text) + '</p>';
    if (revision) warning += '<p class="reader-warning"><b>Editorial note · ' +
      esc(revision.modified) + '</b> ' + esc(revision.text) + '</p>';
    if (sourceNote) warning += '<p class="reader-warning"><b>Source check · ' +
      esc(sourceNote.checked) + '</b> ' + esc(sourceNote.text) + '</p>';
    if (row.access === 'paper-only') warning +=
      '<p class="reader-warning"><b>Paper-only</b> The review could not confirm a runnable public implementation.</p>';
    const explanation = {
      A1:'Assistant', A2:'Uses tools', A3:'Coordinates a workflow',
      A4:'Runs a computational research cycle', A5:'Includes a physical feedback loop',
      B:'Benchmark, evaluation tool or list. No autonomy rating.'
    }[upper(row)];
    const range = row.autonomy.includes('-') ? '. The level varies by configuration.' : '';
    const description = alert || revision ? 'Description at review' : 'What it covers';
    return '<div class="detail"><div class="detail-head"><div class="dates">Evidence checked ' +
      esc(row.verified) + dated + '</div><a class="permalink" href="#' + esc(row.id) +
      '" title="Direct link to this record">' + esc(row.id) + ' ↗</a></div>' + warning +
      '<div class="columns"><div><h3>' + description + '</h3>' +
      '<p>' + esc(row.notes) + '</p>' + field('Domain', row.domain) +
      field('Also known as', (row.aliases || []).join(' · ')) +
      field('Inputs', row.inputs) + field('Outputs', row.outputs) +
      '</div><div><h3>Autonomy &amp; access</h3><p>' + level(row) + ' ' + esc(explanation + range) + '</p>' +
      '<p>' + badge(row) + (alert ? ' Recorded access at review · ' + esc(access[row.access]) : '') + '</p>' +
      (papers ? '<div class="links"><b>Papers</b> ' + papers + '</div>' : '') +
      (resources ? '<div class="links"><b>Resources</b> ' + resources + '</div>' : '') +
      (route ? '<p class="related">' + anchor(route.url, route.label + ' ↗') + '</p>' : '') +
      evidence(row) + '<p class="added">Added ' + esc(row.date_added) + '</p>' +
      '</div></div></div>';
  }

  // Keep the summary rows. Opening one entry never recreates its neighbours.
  function expand(id, opened, focus=false) {
    const tr = rowCache.get(id);
    const button = tr.querySelector('.exp');
    const detailId = 'detail-' + id;
    if (opened && !openIds.has(id)) {
      const detail = document.createElement('tr');
      detail.id = detailId;
      detail.className = 'detailrow';
      detail.innerHTML = '<td colspan="6">' + detailsFor(current.get(id)) + '</td>';
      tr.after(detail);
      button.setAttribute('aria-controls', detailId);
      openIds.add(id);
    } else if (!opened) {
      $(detailId)?.remove();
      button.removeAttribute('aria-controls');
      openIds.delete(id);
    }
    tr.classList.toggle('open', opened);
    button.setAttribute('aria-expanded', String(opened));
    if (focus) button.focus({preventScroll:true});
    $('reset').disabled = $('refine').disabled && !q.value && !state.order && !openIds.size;
  }

  function render() {
    const result = search();
    for (const id of openIds) expand(id, false);
    const elements = result.matches.map(row => {
      const tr = rowElement(row);
      tr.classList.toggle('exact-match', result.exact.has(row.id));
      return tr;
    });
    table.replaceChildren(...elements);
    $('count').textContent = elements.length + ' of ' + rows.length + ' records';
    syncControls();
    explain(result);
    if (result.removed || result.missing) taskSearch.begin('',false);
    taskSearch.describe(result.matches.length, !result.exact.size && !result.removed &&
      !result.missing && !result.excluded?.length);
  }

  function dropRecordLink() {
    if (!state.record) return;
    state.record = null;
    try { history.replaceState(null, '', location.href.split('#')[0]); }
    catch { location.hash = ''; }
  }
  function clearFilters() {
    for (const set of Object.values(choices)) set.clear();
    state.part = 'all';
    state.task = null;
  }
  function changed() {
    dropRecordLink();
    state.keywords = false;
    render();
  }
  function goToResults() {
    $('results').focus({preventScroll:true});
    $('results').scrollIntoView({block:'start'});
  }
  function goToSearch() {
    q.focus({preventScroll:true});
    $('search-start').scrollIntoView({block:'start'});
  }
  function reset() {
    clearFilters();
    showPanel(!window.matchMedia('(max-width:900px)').matches);
    q.value = '';
    state.order = '';
    state.dir = 1;
    changed();
  }
  function syncSticky() {
    const controls = $('search-area');
    const height = getComputedStyle(controls).position === 'sticky' ?
      controls.getBoundingClientRect().height : 0;
    document.documentElement.style.setProperty('--sticky-controls-height', height + 'px');
  }
  function showPanel(open) {
    panel.hidden = !open;
    $('filters').setAttribute('aria-expanded', String(open));
  }
  $('filters').addEventListener('click', () => {
    // When filters have scrolled out of view, bring them back on the first click.
    const offscreen = panel.getBoundingClientRect().top + 2 <
      $('search-area').getBoundingClientRect().bottom;
    const show = panel.hidden || offscreen;
    showPanel(show);
    if (show) $('search-start').scrollIntoView({block:'start'});
  });

  note.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const command = button.dataset.action;
    if (command === 'keywords') {
      state.keywords = !state.keywords;
      render();
      note.querySelector('[data-action="keywords"]').focus({preventScroll:true});
      return;
    }
    if (command === 'title') q.value = current.get(button.dataset.id).name;
    if (command === 'task') state.task = null;
    if (command === 'unfilter') clearFilters();
    if (command === 'all') reset();
    else changed();
    goToResults();
  });
  q.addEventListener('input', () => {
    const above = $('results').getBoundingClientRect().top < 0;
    changed();
    if (above) $('results').scrollIntoView({block:'start'});
  });
  q.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') { event.preventDefault(); goToResults(); }
    if (event.key === 'Escape') { event.preventDefault(); q.value = ''; changed(); }
  });
  $('clear-search').addEventListener('click', () => { q.value = ''; changed(); q.focus(); });
  $('refine').addEventListener('click', () => { clearFilters(); changed(); goToSearch(); });
  $('reset').addEventListener('click', () => { reset(); goToSearch(); });
  $('jump').addEventListener('click', goToResults);
  $('back').addEventListener('click', goToSearch);

  for (const th of header) {
    th.querySelector('button').addEventListener('click', () => {
      if (state.order !== th.dataset.k) { state.order = th.dataset.k; state.dir = 1; }
      else if (state.dir === 1) state.dir = -1;
      else { state.order = ''; state.dir = 1; }
      render();
    });
  }

  table.addEventListener('click', event => {
    const link = event.target.closest('a.permalink');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      state.record = link.hash.slice(1);
      try { history.replaceState(null, '', link.hash); }
      catch { location.hash = link.hash; }
      return;
    }
    const tr = event.target.closest('tr.row');
    if (!tr || event.target.closest('a') ||
        (!event.target.closest('button') && window.getSelection()?.toString())) return;
    if (state.record === tr.id && openIds.has(tr.id)) dropRecordLink();
    expand(tr.id, !openIds.has(tr.id), !!event.target.closest('button'));
  });
  table.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const tr = event.target.closest('tr');
    const id = tr?.classList.contains('detailrow') ? tr.previousElementSibling.id : tr?.id;
    if (!openIds.has(id)) return;
    if (state.record === id) dropRecordLink();
    expand(id, false, true);
    rowCache.get(id).querySelector('button').scrollIntoView({block:'nearest'});
  });

  function openFragment() {
    let id;
    try { id = fold(decodeURIComponent(location.hash.slice(1))); }
    catch { return false; }
    if (!/^asa-[a-z0-9-]+$/.test(id)) return false;
    clearFilters();
    state.record = id;
    state.keywords = false;
    state.order = '';
    state.dir = 1;
    q.value = id;
    showPanel(false);
    render();
    if (current.has(id)) expand(id, true);
    const target = current.has(id) ? $(id).querySelector('button') : note;
    target.focus({preventScroll:true});
    $('results').scrollIntoView({block:'start'});
    return true;
  }
  window.addEventListener('hashchange', () => {
    if (!openFragment() && !location.hash && state.record) reset();
  });
  window.addEventListener('resize', syncSticky);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(syncSticky).observe($('search-area'));
  if (document.fonts) document.fonts.ready.then(syncSticky);
  $('local').hidden = !(location.protocol === 'file:' ||
    ['localhost','127.0.0.1','[::1]'].includes(location.hostname));
  showPanel(!window.matchMedia('(max-width:900px)').matches);
  if (!openFragment()) render();
})();
