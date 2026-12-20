/* Optional local browser tests.
   node maintenance/check_reader.cjs [chromium|webkit|firefox]
   Defaults to docs/index.html. READER_URL can point to the same page on loopback.
   Only local files and loopback requests are permitted. */
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const pw = require(process.env.PLAYWRIGHT_ROOT || 'playwright');
const root = path.join(__dirname, '..');
const source = process.env.READER_URL || pathToFileURL(path.join(root, 'docs/index.html')).href;
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const records = read('agents_final.json'), retired = read('deprecated_ids.json');
const {tasks, alerts, routes, notes, source_notes} = read('reader_links.json');
const engine = process.argv[2] || 'chromium';
const checks = {engine, protocol:new URL(source).protocol};
const errors = [], requests = [];
const local = address => {
  const url = new URL(address);
  return ['file:', 'data:'].includes(url.protocol) ||
    (url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname));
};
assert(local(source), 'Use a file or a loopback URL');
const sort = a => [...a].sort();
const expected = test => sort(records.filter(test).map(r=>r.id));
const all = expected(()=>true);
const shown = page => page.locator('tr.row').evaluateAll(nodes=>nodes.map(el=>el.id).sort());
const norm = v => v.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
const byId = Object.fromEntries(records.map(row=>[row.id,row]));
const lookup = new Map();
for (const r of records) {
  for (const name of [r.id, r.name, ...(r.aliases || [])]) {
    const key=norm(name);
    if (!lookup.has(key)) lookup.set(key,new Set());
    lookup.get(key).add(r.id);
  }
}
const query = page => page.locator('#q');
async function landing(page) {
  await page.goto(source);
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(await shown(page),all);
  assert(await page.locator('#local').isVisible());
  assert.equal(await query(page).inputValue(),'');
  assert(await page.evaluate(()=>[...document.fonts].some(f=>f.status==='loaded')));
}
async function panel(page) {
  if (!await page.locator('#filter-panel').isVisible()) await page.locator('#filters').click();
}
const chip = (page,key) => page.locator('.chip[data-k="'+key+'"]');

async function actions(page) {
  await landing(page);
  await panel(page);
  await chip(page,'A5').click();
  const top = r=>r.autonomy.endsWith('A5');
  assert.deepEqual(await shown(page),expected(top));
  for (const part of ['single','range','all']) {
    await page.locator('[data-part="'+part+'"]').click();
    const matches = r=>top(r) && (part==='all' || (r.autonomy==='A5') === (part==='single'));
    assert.deepEqual(await shown(page),expected(matches));
    await chip(page,'paper-only').click();
    assert.deepEqual(await shown(page),expected(r=>matches(r) && r.access==='paper-only'));
    await chip(page,'paper-only').click();
  }
  await page.locator('[data-part=single]').click();
  await chip(page,'A5').click();
  assert(await page.locator('#a5-panel').isHidden());
  assert.deepEqual(await shown(page),all);
  await chip(page,'A5').click();
  assert.deepEqual(await shown(page),expected(top));
  await query(page).fill('PaperQA2');
  assert.deepEqual(await shown(page),[]);
  assert.match(await page.locator('#readerNote').innerText(),/PaperQA2 does not match/);
  await page.locator('[data-action=unfilter]').click();
  assert.equal(await query(page).inputValue(),'PaperQA2');
  assert.deepEqual(await shown(page),['asa-paperqa2']);
  const mentions = page.locator('[data-action=keywords]');
  if (await mentions.count()) {
    await mentions.click();
    assert.equal(await page.locator('tr.row').first().getAttribute('id'),'asa-paperqa2');
    assert((await shown(page)).length>1);
    await mentions.click();
    assert.deepEqual(await shown(page),['asa-paperqa2']);
  }
  await query(page).press('Enter');
  assert(await page.locator('#results').evaluate(e=>e===document.activeElement));
  const exp = page.locator('.exp').first();
  await exp.focus();
  await exp.press('Space');
  assert.equal(await exp.getAttribute('aria-expanded'),'true');
  await page.locator('details.sources summary').press('Enter');
  assert(await page.locator('details.sources').evaluate(e=>e.open));
  await page.keyboard.press('Escape');
  assert.equal(await exp.getAttribute('aria-expanded'),'false');
  assert(await exp.evaluate(e=>document.activeElement===e));
  await exp.press('Enter');
  await page.locator('.permalink').click();
  assert.equal(new URL(page.url()).hash,'#asa-paperqa2');
  assert.equal(await query(page).inputValue(),'PaperQA2');
  await query(page).fill('⟦no results expected⟧');
  assert.equal(new URL(page.url()).hash,'');
  assert.deepEqual(await shown(page),[]);
  await page.locator('#clear-search').click();
  assert.deepEqual(await shown(page),all);
  await panel(page);
  await chip(page,'open-source').click();
  for (const [id,alert] of Object.entries(alerts)) {
    const row=byId[id];
    if (alert.listed!=='open-source') continue;
    for (const text of [row.id, row.name, row.name.split(' (')[0]]) {
      await query(page).fill(text);
      assert(!(await shown(page)).includes(row.id));
      if (!(await shown(page)).length) {
        assert.match(await page.locator('#readerNote').innerText(),/Check access/);
        await page.locator('[data-action=unfilter]').click();
        assert.equal(await query(page).inputValue(),text);
        assert((await shown(page)).includes(id));
        await chip(page,'open-source').click();
      }
    }
  }
  await query(page).fill('asa-paperqa2');
  await query(page).press('Escape');
  assert.deepEqual(await shown(page),expected(r=>r.access==='open-source' && !(r.id in alerts)));
  await query(page).fill('asa-lab-bench');
  await page.locator('#refine').click();
  assert.equal(await query(page).inputValue(),'asa-lab-bench');
  await page.locator('#reset').click();
  assert.deepEqual(await shown(page),all);
  assert.equal(await page.locator('.chip[aria-pressed=true]').count(),0);
  assert.equal(await page.locator('tr.open').count(),0);
  await page.locator('#back').click();
  assert(await query(page).evaluate(e=>e===document.activeElement));
}

async function identities(page) {
  await landing(page);
  const cases=[...lookup].map(([key,ids])=>[key.replace(/[a-z]/g,c=>c.toUpperCase()).replace(/ /g,'   '),sort(ids)]);
  const bad = await page.evaluate(cases=>{
    const q=document.getElementById('q');
    const issues=[];
    for(const [text,ids] of cases){
      q.value='  '+text+'   ';
      q.dispatchEvent(new Event('input',{bubbles:true}));
      const actual=Array.from(document.querySelectorAll('tr.row'),el=>el.id).sort();
      if(JSON.stringify(actual)!==JSON.stringify(ids) ||
         document.querySelectorAll('tr.exact-match').length!==ids.length) issues.push([text,ids,actual.slice(0,6)]);
      if(issues.length>10)break;
    }
    q.value='';
    q.dispatchEvent(new Event('input',{bubbles:true}));
    return issues;
  },cases);
  assert.deepEqual(bad,[]);
  checks.searches=cases.length;
  const titles=new Map();
  for(const row of records) {
    if(!row.name.includes(' (') || !row.name.endsWith(')'))continue;
    const short=norm(row.name.split(' (')[0]);
    if(!titles.has(short))titles.set(short,new Set());
    titles.get(short).add(row.id);
  }
  let ambiguities=0;
  for(const [text,ids] of titles) {
    await query(page).fill(text);
    const targets=lookup.get(text) || ids;
    assert.deepEqual(await shown(page),sort(targets),text);
    const others=[...ids].filter(id=>!targets.has(id));
    const links=page.locator('[data-action=title]');
    assert.equal(await links.count(),others.length);
    if(others.length||targets.size>1)ambiguities++;
    for(const id of others) {
      await query(page).fill(text);
      await page.locator('[data-action=title][data-id="'+id+'"]').click();
      assert.deepEqual(await shown(page),[id]);
    }
  }
  checks.shortTitles=titles.size;
  checks.ambiguousTitles=ambiguities;
  // Check literal mentions for short names, including substrings of common words.
  for (const text of ['OPERA','ARIA','PaperQA2','Science Sandboxes']) {
    await query(page).fill(text);
    const more=page.locator('[data-action=keywords]');
    if (!await more.count()) continue;
    await more.click();
    const others=await page.locator('tr.row:not(.exact-match)').evaluateAll(rows=>rows.map(r=>r.id));
    const phrase=new RegExp(String.raw`(?:^|[^\p{L}\p{N}])${norm(text)}(?:$|[^\p{L}\p{N}])`,'u');
    for (const id of others) {
      const row=byId[id];
      const fields=[row.id,row.name,...(row.aliases||[]),row.domain,row.inputs,row.outputs,row.notes];
      assert(phrase.test(norm(fields.join(' '))),text+' in '+id);
    }
  }
}

async function filters(page) {
  await landing(page);
  await panel(page);
  const options = await page.locator('.chip').evaluateAll(els=>els.map(e=>({
    group:e.parentNode.id,key:e.dataset.k,count:Number(e.querySelector('.c').textContent)
  })));
  const sets=[[]];
  const choose=(row,{group,key})=>{
    if(group==='catchips')return row.category===key;
    if(group==='accchips')return (row.id in alerts ? 'check':row.access)===key;
    if(group==='auchips')return row.autonomy.split('-').at(-1)===key;
    if(key==='systems')return row.category!=='benchmark';
    if(key==='hasRepo')return row.repo_links.some(link=>!alerts[row.id]?.unavailable.includes(link.url));
    throw Error('Unknown filter '+key);
  };
  for (const [i,opt] of options.entries()) {
    assert.equal(opt.count,expected(r=>choose(r,opt)).length,opt.key);
    sets.push([opt]);
    for (const other of options.slice(i+1)) sets.push([opt,other]);
  }
  const tests=sets.map(picks=>({
    picks, ids:expected(r=>picks.length===2 && picks[0].group===picks[1].group && picks[0].group!=='togchips' ?
      picks.some(opt=>choose(r,opt)) : picks.every(opt=>choose(r,opt)))
  }));
  const issues=await page.evaluate(tests=>{
    const wrong=[], get=id=>document.getElementById(id);
    for(const {picks,ids} of tests){
      for(const {group,key} of picks)get(group).querySelector('[data-k="'+key+'"]').click();
      const actual=Array.from(document.querySelectorAll('tr.row'),el=>el.id).sort();
      if(JSON.stringify(actual)!==JSON.stringify(ids))wrong.push([picks,ids.length,actual.length]);
      if(picks.length)get('refine').click();
      if(wrong.length>5)break;
    }
    return wrong;
  },tests);
  assert.deepEqual(issues,[]);
  checks.filterCombinations=tests.length;
}

async function examples(page) {
  await landing(page);
  assert.equal(await page.locator('.qcbtn').count(),tasks.length);
  for (const [i,task] of tasks.entries()) {
    await page.locator('.qc summary').click();
    const item=page.locator('.example').nth(i);
    const text=await item.innerText();
    assert(text.includes(task.label));
    for (const id of task.ids) assert(text.includes(byId[id].name),id);
    await item.locator('button').click();
    assert.deepEqual(await shown(page),sort(task.ids));
    await query(page).fill(task.ids[0]);
    assert.deepEqual(await shown(page),[task.ids[0]]);
    await page.locator('#clear-search').click();
    assert.deepEqual(await shown(page),sort(task.ids));
    await page.locator('[data-action=task]').click();
    assert.deepEqual(await shown(page),all);
  }
  checks.tasks=tasks.length;
}

async function sorting(page) {
  await landing(page);
  const keys=['name','category','access','ap'];
  const ranks={
    category:['crossdomain','biology','chemistry','physics','benchmark'],
    access:['open-source','source-available','open-data','platform','lab-gated','paper-only','list','check'],
    ap:['A1','A2','A3','A4','A5','B']
  };
  const labels=records.map(r=>({name:r.name, category:r.category, access:alerts[r.id]?'check':r.access,
    ap:r.autonomy.split('-').at(-1), id:r.id}));
  const defaultOrder=await page.locator('tr.row').evaluateAll(nodes=>nodes.map(r=>r.id));
  for (const k of keys) {
    const th=page.locator('thead th[data-k="'+k+'"]');
    for (const direction of ['ascending','descending']) {
      await th.locator('button').click();
      assert.equal(await th.getAttribute('aria-sort'),direction);
      const issues=await page.evaluate(({labels,k,ranks,direction})=>{
        const labelsById=Object.fromEntries(labels.map(o=>[o.id,o]));
        const nodes=[...document.querySelectorAll('tr.row')];
        const alpha=new Intl.Collator('en',{sensitivity:'base',numeric:true});
        const errors=[];
        for(let i=1;i<nodes.length;i++){
          const a=labelsById[nodes[i-1].id][k], b=labelsById[nodes[i].id][k];
          const delta=k==='name'?alpha.compare(a,b):ranks[k].indexOf(a)-ranks[k].indexOf(b);
          if(direction==='ascending'?delta>0:delta<0)errors.push([a,b]);
        }
        return errors.slice(0,5);
      },{labels,k,ranks,direction});
      assert.deepEqual(issues,[]);
      assert.deepEqual(await shown(page),all);
    }
    await th.locator('button').click();
    assert.equal(await th.getAttribute('aria-sort'),null);
    assert.deepEqual(await page.locator('tr.row').evaluateAll(nodes=>nodes.map(r=>r.id)),defaultOrder);
  }
  checks.sortButtons=keys.length;
}

async function details(page) {
  await landing(page);
  const bad=await page.evaluate(({records,alerts,routes,source_notes,notes})=>{
    const issues=[];
    const strip=s=>s.replace(/\s+/g,' ').trim();
    for(const r of records){
      const tr=document.getElementById(r.id);
      const error=(ok,what)=>{if(!ok)issues.push([r.id,what])};
      const button=tr.querySelector('.exp');
      const alert=alerts[r.id];
      const access=alert?'check':r.access;
      error(tr.querySelector('.nm').textContent===r.name,'name');
      error(tr.querySelector('.access').dataset.access===access,'access');
      error(tr.querySelector('.autonomy').dataset.level===r.autonomy.split('-').at(-1),'level');
      error(tr.querySelector('.au').textContent===r.autonomy.replace('-','–'),'range');
      button.click();
      const detail=document.getElementById(button.getAttribute('aria-controls'));
      error(!!detail && button.getAttribute('aria-expanded')==='true','expand');
      const text=strip(detail.textContent);
      const links=[...tr.querySelectorAll('a'), ...detail.querySelectorAll('a')].map(a=>a.getAttribute('href'));
      const dates=[r.verified,r.date_added];
      if(r.date_modified>r.verified)dates.push(r.date_modified);
      for(const field of [r.domain,r.notes,r.inputs,r.outputs,...dates,...(r.aliases||[])]){
        error(text.includes(strip(field)),field.slice(0,35));
      }
      for(const url of [...r.repo_links,...r.paper_links].map(l=>l.url).concat(r.sources)){
        if(alert?.unavailable.includes(url)){
          error(!links.includes(url) && text.includes(url),'historical address');
        } else error(links.includes(url),'address '+url);
      }
      if(r.access_evidence){
        error(text.includes(strip(r.access_evidence.software_license)),'terms');
        error(links.includes(r.access_evidence.source_url),'licence evidence');
      }
      for (const recordNote of [notes[r.id],source_notes[r.id],alert]) {
        if(recordNote)error(text.includes(strip(recordNote.text)),'reader note');
      }
      if(r.access==='paper-only')error(!!detail.querySelector('.reader-warning'),'paper-only explanation');
      if(routes[r.id])error(links.includes(routes[r.id].url),'collection route');
      error(links.includes('#'+r.id),'record link');
      button.click();
      error(!detail.isConnected && button.getAttribute('aria-expanded')==='false','collapse');
      if(issues.length>=10)break;
    }
    return issues;
  },{records,alerts,routes,notes,source_notes});
  assert.deepEqual(bad,[]);
  checks.records=records.length;
}

async function addresses(page) {
  await landing(page);
  // A fragment change must load the requested record even after a restrictive search.
  await query(page).fill('missing-record-example');
  // Real browser navigation, with a bounded wait per address. In-page automation
  // can be throttled if a script updates the hash hundreds of times in a burst.
  for (const id of all) {
    await page.goto(source+'#'+id,{timeout:8500});
    await page.waitForFunction(id=>{
      const row=document.querySelector('tr.row.open');
      return row?.id===id && document.querySelectorAll('tr.row').length===1 &&
        document.querySelector('.permalink')?.getAttribute('href')==='#'+id;
    },id,{timeout:4500});
  }
  await page.reload();
  assert.equal(await page.locator('tr.row.open').getAttribute('id'),all.at(-1));
  for(const entry of retired){
    await page.goto(source+'#'+entry.id);
    await page.waitForFunction(id=>document.getElementById('readerNote').textContent.includes(id),entry.id);
    assert.deepEqual(await shown(page),[]);
    const text=await page.locator('#readerNote').innerText();
    assert(text.includes(entry.reason) && text.includes(entry.removed));
    const replacement=page.locator('#readerNote a[href^="#asa-"]');
    if(entry.replacement_id){
      assert.equal(await replacement.getAttribute('href'),'#'+entry.replacement_id);
      await replacement.click();
      await page.locator('#'+entry.replacement_id+'.open').waitFor();
      assert.deepEqual(await shown(page),[entry.replacement_id]);
    } else assert.equal(await replacement.count(),0);
    await page.locator('#reset').click();
    assert.equal(new URL(page.url()).hash,'');
    await query(page).fill(entry.id.toUpperCase());
    assert.match(await page.locator('#readerNote').innerText(),/Retired ID/);
    await page.locator('#reset').click();
  }
  await page.goto(source+'#asa-nonexistent-example');
  await page.locator('[data-action=all]').waitFor();
  assert.deepEqual(await shown(page),[]);
  await page.locator('[data-action=all]').click();
  assert.deepEqual(await shown(page),all);
  await page.goto(source+'#%E0%A4%A');
  assert.deepEqual(await shown(page),all);
  checks.directLinks=all.length;
  checks.retiredIds=retired.length;
}

async function layouts(page) {
  await landing(page);
  const widths=[320,360,375,390,430,480,640,670,671,768,899,900,901,980,1024,1130,1131,1280,1440,1920];
  const longest=[...records].sort((a,b)=>b.notes.length-a.notes.length)[0];
  const frame=()=>page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const controls=document.querySelector('.controls'), heading=document.querySelector('thead th');
    return {width:document.documentElement.scrollWidth,
      controls:getComputedStyle(controls).position, heading:getComputedStyle(heading).position,
      bottom:controls.getBoundingClientRect().bottom,top:heading.getBoundingClientRect().top,
      clipped:document.querySelector('.tablewrap').scrollWidth>document.querySelector('.tablewrap').clientWidth+1};
  });
  await panel(page);
  for(const w of widths) {
    await page.setViewportSize({width:w,height:820});
    await page.evaluate(()=>window.scrollTo(0,1700));
    const pos=await frame();
    assert(pos.width<=w+1 && !pos.clipped,'Overflow at '+w);
    if(w>900){
      assert.equal(pos.controls,'sticky');
      assert.equal(pos.heading,'sticky');
      assert(Math.abs(pos.top-pos.bottom)<=0.5,'Misaligned sticky table at '+w);
    }else{
      assert.equal(pos.controls,'static');
      assert.equal(pos.heading,'static');
    }
  }
  await page.evaluate(()=>window.scrollTo(0,0));
  await chip(page,'A5').click();
  await page.locator('[data-part=range]').click();
  await chip(page,'paper-only').click();
  await page.evaluate(()=>window.scrollTo(0,1100));
  const top=await frame();
  assert(Math.abs(top.top-top.bottom)<=0.5,'Sticky table after filters');
  await page.locator('#reset').click();
  await query(page).fill(longest.id);
  await page.locator('button.exp').first().click();
  await page.evaluate(()=>document.querySelectorAll('details').forEach(e=>e.open=true));
  for (const w of widths) {
    await page.setViewportSize({width:w,height:850});
    const result=await frame();
    assert(result.width<=w+1 && !result.clipped,'Expanded overflow at '+w);
    assert(await page.locator('.detail').isVisible());
  }
  checks.layoutWidths=widths.length;
}

(async()=>{
  const browser=await pw[engine].launch({headless:true});
  try {
    checks.version=browser.version();
    const context=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce',serviceWorkers:'block'});
    await context.route('**/*',route=>{
      if(local(route.request().url()))return route.continue();
      requests.push(route.request().url());
      return route.abort();
    });
    const page=await context.newPage();
    page.setDefaultTimeout(8500);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',response=>{if(response.status()>=400)errors.push([response.status(),response.url()])});
    for (const test of [actions,identities,filters,examples,sorting,details,addresses,layouts]) {
      const start=Date.now();
      await test(page);
      console.log(test.name,'passed',Date.now()-start,'ms');
    }
    await page.setViewportSize({width:390,height:844});
    await actions(page);
    assert.deepEqual(requests,[],'Unexpected external request');
    assert.deepEqual(errors,[],'Browser errors');
    checks.externalRequests=requests.length;
    checks.errors=errors.length;
    console.log(JSON.stringify(checks));
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
