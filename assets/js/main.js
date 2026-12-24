/* ==========================================================================
   Chatrphol's portfolio: the console, on a stage
   Warm near-black, light grotesk heads with a serif-italic turn, a stage manager's
   cues for labels, and motion: a curtain that parts on the first visit, smooth
   scroll, a portrait called up out of 0s and 1s, a word-by-word about, a prompt
   book that types over a live circuit board, a gallery hallway of projects,
   experience cut like film on a clapperboard, activities you can put on stage.
   Reads content.yml (the same file index.html reads). Edit content.yml, never this file.
   ========================================================================== */
(() => {
  'use strict';

  const CONTENT_FILE = 'content.yml';
  const doc = document;
  const root = doc.documentElement;
  const $ = (s, el = doc) => el.querySelector(s);
  const $$ = (s, el = doc) => Array.from(el.querySelectorAll(s));
  const MOTION = root.classList.contains('motion');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------- helpers for values from content.yml ---------------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
  const str = (v) => (v === null || v === undefined ? '' : String(v).trim());
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const arr = (v) => {
    if (Array.isArray(v)) return v.filter((x) => x !== null && x !== undefined && x !== '');
    if (typeof v === 'string' && v.trim()) return v.split(',').map((x) => x.trim()).filter(Boolean);
    return [];
  };
  const truthy = (v) => v === true || /^(true|yes|y|on|1|ใช่)$/i.test(str(v));
  const link = (v) => {
    const u = str(v);
    if (!u || u === '#') return '';
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';
    if (/^\/\//.test(u)) return 'https:' + u;
    if (/^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(u)) return 'mailto:' + u;
    if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(u) && !/\.(png|jpe?g|gif|webp|svg|avif|pdf|mp4)$/i.test(u)) return 'https://' + u;
    return u.replace(/^\/+/, '');
  };
  const ext = (u) => (/^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '');
  const plain = (t) =>
    str(t)
      .replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D\uFE0F]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.;:!?)])/g, '$1')
      .replace(/"([^"]*)"/g, '\u201C$1\u201D')
      .replace(/'/g, '\u2019')
      .trim();
  const span = (t) => plain(t).replace(/\s+[-–—]\s+/g, ' to ');
  /* Heads set roman with the last word turned italic: "Selected work." */
  const turn = (t) => {
    const s = plain(t);
    // a short last word ("on", "far") turns with the word before it
    const m = s.match(/^(.*\s)?(\S+\s\S{1,3}[.!?]?)$/) || s.match(/^(.*\s)?(\S+)$/);
    if (!m) return esc(s);
    return `${m[1] ? esc(m[1]) : ''}<em>${esc(m[2])}</em>`;
  };
  const BULLET = /^[-•*]\s+/;
  const paragraphs = (t) =>
    str(t)
      .split(/\n\s*\n/)
      .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
      .filter((ls) => ls.length)
      .map((ls) => {
        const runs = [];
        ls.forEach((l) => {
          const bullet = BULLET.test(l);
          const last = runs[runs.length - 1];
          if (last && last.bullet === bullet) last.lines.push(l);
          else runs.push({ bullet, lines: [l] });
        });
        return runs
          .map((r) =>
            r.bullet
              ? `<ul class="bullets">${r.lines.map((l) => `<li>${esc(plain(l.replace(BULLET, '')))}</li>`).join('')}</ul>`
              : `<p>${r.lines.map((l) => esc(plain(l))).join('<br>')}</p>`
          )
          .join('');
      })
      .join('');
  const firstGlyph = (t) => {
    const g = Array.from(str(t)).filter((c) => /[\p{L}\p{N}]/u.test(c));
    return g.length ? g[0].toUpperCase() : 'P';
  };
  const pad2 = (n) => String(n).padStart(2, '0');

  const thumbOf = (src, size) => {
    const m = src.match(/^images\/(?!thumbs\/)(.+)\.(png|jpe?g|webp)$/i);
    return m ? `images/thumbs/${size}/${m[1]}.webp` : '';
  };
  const fast = (src, size) => thumbOf(link(src), size) || link(src);
  const img = (src, size, alt, extra = '') => {
    const s = link(src);
    if (!s) return '';
    const t = thumbOf(s, size);
    return `<img src="${esc(t || s)}"${t ? ` data-full="${esc(s)}"` : ''} alt="${esc(alt)}" decoding="async" ${extra}>`;
  };
  function watchImage(el) {
    const fail = () => {
      if (el.dataset.full && el.getAttribute('src') !== el.dataset.full) { el.removeAttribute('srcset'); el.src = el.dataset.full; return; }
      el.closest('[data-media]')?.classList.add('is-empty');
      el.remove();
    };
    if (el.complete && el.naturalWidth === 0) fail();
    else el.addEventListener('error', fail);
  }
  const fileName = (src) => (str(src).split('/').pop() || '').replace(/\.[a-z0-9]+$/i, '');

  const LOGO_ALIAS = { html5: 'html', css3: 'css', js: 'javascript', visualstudiocode: 'vscode', golang: 'go' };
  const logoSlugs = (name) =>
    str(name)
      .split('/')
      .map((p) => p.toLowerCase().replace(/\+/g, 'plus').replace(/#/g, 'sharp').replace(/[^a-z0-9]/g, ''))
      .filter(Boolean)
      .map((s) => LOGO_ALIAS[s] || s);

  const ARROW = '<svg class="ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const OUT = '<svg class="ic" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';

  /* ---------------- load ---------------- */
  async function loadContent() {
    if (location.protocol === 'file:') throw Object.assign(new Error('Open this page through a web server (GitHub Pages, Live Server, or python3 -m http.server).'), { kind: 'file' });
    const res = await fetch(`${CONTENT_FILE}?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw Object.assign(new Error(`content.yml: HTTP ${res.status}`), { kind: 'missing' });
    const text = await res.text();
    try { return obj(window.jsyaml.load(text)); } catch (e) { e.kind = 'yaml'; throw e; }
  }
  function showError(err) {
    const line = err.mark ? err.mark.line + 1 : null;
    $('#main').innerHTML = `
      <section class="wrap load-error" role="alert">
        <p class="mono label">// error</p>
        <h1 class="h2">${esc(err.kind === 'yaml' ? `There’s a typo in content.yml${line ? ` near line ${line}` : ''}` : 'The content could not load')}</h1>
        <p class="muted">${esc(err.kind === 'yaml' ? 'Check that line for indentation (spaces, never Tab), and wrap text that holds : or # in quotes.' : err.message)}</p>
        ${err.kind === 'yaml' && err.mark && err.mark.snippet ? `<pre class="mono">${esc(err.mark.snippet)}</pre>` : ''}
      </section>`;
    console.error('[portfolio]', err);
  }

  /* the years an item covers: "Dec 2026 - Jan 2027" is 2026 and 2027; "to Present" runs to this year */
  function yearsOf(raw) {
    raw = str(raw);
    const ys = (raw.match(/\b(19|20)\d{2}\b/g) || []).map(Number);
    if (!ys.length) return [];
    const lo = Math.min(...ys);
    let hi = Math.max(...ys);
    if (/present|now|ปัจจุบัน/i.test(raw)) hi = Math.max(hi, new Date().getFullYear());
    if (/[-–—]|\bto\b/i.test(raw)) return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    return [...new Set(ys)];
  }
  const isGitHub = (u) => /^https?:\/\/(www\.)?github\.com\//i.test(u);
  const STAR = '<svg class="ic" viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/></svg>';
  const TICKET = '<svg class="ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5h18v3.2a2.3 2.3 0 0 0 0 4.6v3.2H3v-3.2a2.3 2.3 0 0 0 0-4.6z"/><path d="M15 6.5v11" stroke-dasharray="1.6 2"/></svg>';
  // a project and the activity it came from point at each other: matched by the activity's title
  const same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
  const GH = '<svg class="ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>';

  const normItems = (list) =>
    arr(list)
      .map(obj)
      .map((p) => ({
        title: plain(p.title),
        category: arr(p.category).map(str)[0] || '',
        team: [...arr(p.team), ...arr(p.type)].map(plain).filter(Boolean),
        year: span(p.year),
        rawYear: str(p.year),
        description: str(p.description),
        details: str(p.details),
        image: str(p.image),
        link: link(p.link),
        github: link(p.github || p.repo),
        years: yearsOf(p.year),
        link_text: str(p.link_text),
        activity: arr(p.activity).map(plain).filter(Boolean),
        tags: arr(p.tags).map(plain).filter(Boolean),
        featured: truthy(p.featured),
      }))
      .filter((p) => p.title);

  const state = { data: {}, lenis: null };
  // a long trip across the page: smooth where motion is on, straight there otherwise
  const glide = (y, done) => {
    if (state.lenis) state.lenis.scrollTo(Math.max(0, y), { duration: 1.3, onComplete: done });
    else { scrollTo(0, Math.max(0, y)); done?.(); }
  };
  const L = (k, f) => plain(obj(state.data.labels)[k]) || f;

  /* the zone for the clock: Bangkok when the location says so */
  const ZONES = [[/bangkok|thailand/i, 'Asia/Bangkok', 'ICT'], [/london|uk|england/i, 'Europe/London', ''], [/tokyo|japan/i, 'Asia/Tokyo', 'JST'], [/singapore/i, 'Asia/Singapore', 'SGT']];
  const zoneOf = (loc) => ZONES.find(([re]) => re.test(loc)) || null;
  const timeIn = (zone) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone[1] }).format(new Date());

  /* ---------------- sections ---------------- */
  /* every section is a cue in the stage manager's book: Q01, Q02 ... */
  let QN = 0;
  const cue = (text) => `<p class="mono label cue-label"><span class="q">Q${pad2(++QN)}</span>${esc(text)}</p>`;
  const HOVER = matchMedia('(hover: hover)').matches;
  const mqFine = matchMedia('(pointer: fine)');

  function renderNav(sections, profile) {
    const name = plain(profile.name);
    const m = name.match(/^(.*?)\s*(\(.*\))$/);
    // each letter of the name takes a bow, one after another, when the pointer comes to it
    let k = 0;
    const bow = (t) => [...t].map((c) => (c === ' ' ? ' ' : `<span class="bow" style="--k:${k++}">${esc(c)}</span>`)).join('');
    const mark = $('#nav-mark');
    mark.setAttribute('aria-label', name || 'Portfolio');
    mark.innerHTML = `<span aria-hidden="true">${m ? `${bow(m[1])} <em>${bow(m[2])}</em>` : bow(name || 'Portfolio')}</span>`;
    $('#nav-links').innerHTML = sections.map((s) => `<a href="#${s.id}">${esc(s.menu)}</a>`).join('');
    $('#nav-talk').textContent = L('nav_button', 'Let’s talk');
  }

  function renderHero(profile) {
    const name = plain(profile.name) || 'Portfolio';
    const greet = plain(profile.greeting);
    const intro = plain(profile.intro);
    const loc = plain(profile.location);
    const zone = zoneOf(loc);
    const note = truthy(profile.available) ? plain(profile.available_text) : '';
    const photo = fast(profile.photo, 'lg');
    return `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero__grid">
    <div class="hero__text">
      ${loc ? `<p class="mono hero__where"><span class="lamp" aria-hidden="true"></span>now playing in ${esc(loc.toLowerCase())}${zone ? `<b class="hero__clock" data-clock="${esc(zone[1])}" data-abbr="${esc(zone[2])}">${esc(timeIn(zone))}${zone[2] ? ` ${esc(zone[2])}` : ''}</b>` : ''}</p>` : ''}
      <h1 class="hero__h" id="hero-h">
        ${greet ? `<span class="line"><span>${esc(greet)}</span></span>` : ''}
        <span class="line"><span><em>${esc(name)}.</em></span></span>
      </h1>
      ${intro ? `<p class="hero__lede" data-rise>${esc(intro)}</p>` : ''}
      <div class="hero__actions" data-rise>
        <a class="pill pill--fill" href="#work">${esc(L('view_work', 'View my work'))}</a>
        ${link(profile.email) ? `<a class="pill pill--line" href="${esc(link(profile.email))}">${esc(L('contact_me', 'Get in touch'))}</a>` : ''}
      </div>
      ${note ? `<div class="hero__avail" data-rise><span class="ghost" aria-hidden="true"></span><p class="mono label">status</p><p>${esc(note)}</p></div>` : ''}
    </div>
    ${photo ? `<figure class="hero__fig">
      <canvas id="ascii" data-src="${esc(photo)}" role="img" aria-label="${esc(`A portrait of ${name}`)}"></canvas>
      <figcaption class="mono label">${esc(fileName(profile.photo) || 'portrait')}${HOVER ? ', hover to see it in 0 and 1' : ', drawn up from 0 and 1'}</figcaption>
    </figure>` : ''}
  </div>
</section>`;
  }

  function renderTools(s) {
    s = obj(s);
    const seen = new Set();
    const tools = arr(s.items).map(plain).filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()));
    if (!tools.length) return '';
    const item = (t) => `<li><span class="tool__logos" aria-hidden="true">${logoSlugs(t).map((g) => `<span class="tile"><img src="assets/icons/skills/${g}.svg" alt="" width="26" height="26" data-logo></span>`).join('')}</span><span class="tool__name">${esc(t)}</span></li>`;
    const hl = arr(s.highlights).map(plain).filter(Boolean);
    return `
<section class="wrap sec tools-sec" id="skills" aria-labelledby="tools-h">
  <div class="head">
    <div>
      ${cue((plain(s.menu) || 'tools').toLowerCase())}
      <h2 class="h2" id="tools-h" data-rise>${turn(s.title || 'Tools')}</h2>
    </div>
    ${plain(s.subtitle) ? `<p class="head__aside">${esc(plain(s.subtitle))}</p>` : ''}
  </div>
  <div class="sign">
    <div class="sign__panel">
      <div class="sign__bar mono"><span>now showing, ${tools.length} tools</span><button class="sign__pause mono" type="button" id="marquee-pause" aria-pressed="false">pause</button></div>
      <div class="marquee" id="marquee"><ul class="marquee__track">${tools.map(item).join('')}</ul><ul class="marquee__track" aria-hidden="true">${tools.map(item).join('')}</ul></div>
    </div>
  </div>
  ${hl.length ? `<p class="focus"><span class="mono label">in the spotlight</span>${hl.map((h) => `<span class="focus__item">${esc(h)}</span>`).join('')}</p>` : ''}
</section>`;
  }

  /* The hall itself is drawn on a canvas (makeHall), with what the sign over its door says */
  const hallShell = (sign) => `<canvas class="hall__room" width="0" height="0" data-sign="${esc(sign)}" aria-hidden="true"></canvas>`;

  /* The way from one section to the next: a stretch of hall with real photos on its walls and the next
     section's name over the door. Scrolling walks you through. Decoration, so hidden from readers. */
  const renderPass = (name, photos) => `
<div class="lights lights--pass" aria-hidden="true"><i></i></div>
<div class="pass" aria-hidden="true" data-shots="${esc(JSON.stringify(photos.map((p) => ({ src: fast(p, 'sm'), full: link(p) }))))}">
  <div class="hall__view">${hallShell(name)}</div>
</div>`;

  /* Projects: a gallery hallway. Each project is a framed picture on the wall with a label beside it.
     On a wide screen it is a hall in 3D that scrolling walks you down; elsewhere it is one long wall
     you swipe along. The pictures, labels and controls are the same markup in both. */
  function renderWork(d) {
    d = obj(d);
    const items = normItems(d.items);
    if (!items.length) return '';
    state.work = items.map((p) => ({ years: p.years.map(String), cat: p.category, tags: p.tags.map((t) => t.toLowerCase()) }));
    const years = [...new Set(items.flatMap((p) => p.years))].sort((a, b) => a - b);
    const cats = [...new Set([...arr(d.categories).map(str), ...items.map((p) => p.category)].filter(Boolean))];
    const all = L('all', 'All');
    const chip = (v, label, n) => `<button class="chip" type="button" data-year="${esc(v)}" aria-pressed="${v === '*'}">${esc(label)}<sup>${n}</sup></button>`;
    const filters = years.length > 1 || cats.length > 1 ? `
      <div class="pfilter wfilter">
        ${years.length > 1 ? `<div class="pfilter__row" role="group" aria-label="Filter projects by year">${chip('*', all, items.length)}${years.map((y) => chip(String(y), String(y), items.filter((p) => p.years.includes(y)).length)).join('')}</div>` : ''}
        ${cats.length > 1 ? `<label class="pick"><span class="visually-hidden">Filter projects by topic</span><select id="work-topic"><option value="*">All topics</option>${cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label>` : ''}
      </div>` : '';
    // the activities a project came from: a button to each ticket in Activities, or just the name
    const acts = normItems(obj(state.data.activities).items);
    const from = (p) => p.activity.map((t) => {
      const k = acts.findIndex((a) => same(a.title, t));
      return k < 0 ? `<span class="tok tok--plain">${esc(t)}</span>` : `<button class="tok tok--act" type="button" data-act="${k}" aria-label="${esc(acts[k].title)}, see it in Activities">${TICKET}${esc(acts[k].title)}</button>`;
    }).join('');
    // a tag other projects share is a button that walks to the next one; the rest are plain
    const uses = (t) => items.filter((p) => p.tags.some((x) => same(x, t))).length;
    const tag = (t) => (uses(t) > 1
      ? `<button class="tok" type="button" data-tag="${esc(t.toLowerCase())}" title="Next project with ${esc(t)}">${esc(t)}</button>`
      : `<span class="tok tok--plain">${esc(t)}</span>`);
    // small screens take the small copy of a cover, and only once it is close
    const sizes = (src) => {
      const [sm, lg] = ['sm', 'lg'].map((z) => thumbOf(link(src), z));
      return `loading="lazy"${sm ? ` srcset="${esc(encodeURI(sm))} 960w, ${esc(encodeURI(lg))} 1600w" sizes="(max-width: 900px) 300px, 820px"` : ''}`;
    };
    const works = items.map((p, i) => {
      // the live project and its repository: a github.com link in `link` counts as the repository
      const live = p.link && !isGitHub(p.link) ? p.link : '';
      const repo = p.github || (isGitHub(p.link) ? p.link : '');
      const links = [
        live ? `<a class="pill pill--fill pill--sm" href="${esc(live)}"${ext(live)}>${esc(p.link_text || L('visit_project', 'View live project'))} ${OUT}</a>` : '',
        repo ? `<a class="pill ${live ? 'pill--line' : 'pill--fill'} pill--sm" href="${esc(repo)}"${ext(repo)}>${GH} ${esc(L('github_repo', 'GitHub'))}</a>` : '',
      ].join('');
      const rows = [
        [L('meta_type', 'type'), esc(p.team.join(', '))],
        [L('meta_category', 'topic'), esc(p.category)],
        [L('meta_when', 'duration'), esc(p.year)],
        [L('meta_activity', 'activity'), p.activity.length ? `<span class="toks">${from(p)}</span>` : ''],
      ].filter(([, v]) => v);
      return `
        <article class="piece" data-i="${i}" aria-labelledby="piece-${i}">
          <div class="piece__frame"><div class="piece__pic" data-media>${p.image ? img(p.image, 'lg', '', sizes(p.image)) : ''}<span class="piece__type" aria-hidden="true">${esc(p.title)}</span></div></div>
          <div class="placard">
            <h3 class="placard__title" id="piece-${i}">${esc(p.title)}</h3>
            ${p.featured ? `<p class="placard__feat"><span class="feat">${STAR}${esc(L('featured', 'Featured'))}</span></p>` : ''}
            ${plain(p.description) ? `<div class="placard__desc">${paragraphs(p.description)}</div>` : ''}
            ${rows.length ? `<dl class="placard__meta">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
            ${p.tags.length ? `<p class="toks" role="group" aria-label="${esc(L('meta_stack', 'tags'))}">${p.tags.map(tag).join('')}</p>` : ''}
            ${links ? `<p class="placard__links">${links}</p>` : ''}
          </div>
        </article>`;
    }).join('');
    const thumbs = items.map((p, i) => `<button class="hthumb" type="button" data-i="${i}" title="${esc(p.title)}" aria-label="${esc(p.title)}${p.featured ? `, ${esc(L('featured', 'Featured').toLowerCase())}` : ''}"><span data-media>${p.image ? img(p.image, 'sm', '') : ''}<b aria-hidden="true">${i + 1}</b></span>${p.featured ? `<i aria-hidden="true">${STAR}</i>` : ''}</button>`).join('');
    const after = plain(obj(state.data.experiences).menu);
    return `
<section class="work" id="work" aria-labelledby="work-h" style="--n:${items.length}">
  <div class="work__pin">
    <div class="wrap work__top">
      <div class="head">
        <div>
          ${cue((plain(d.menu) || 'projects').toLowerCase())}
          <h2 class="h2" id="work-h" data-rise>${turn(d.title || 'Projects')}</h2>
        </div>
        <div class="work__side">
          ${plain(d.subtitle) ? `<p class="head__aside">${esc(plain(d.subtitle))}</p>` : ''}
          ${filters}
        </div>
      </div>
    </div>
    <div class="hall">
      <div class="hall__view">
        ${hallShell(after ? `Next: ${after}` : '')}
        <div class="hall__works">${works}</div>
      </div>
      <div class="hall__desk">
        <p class="hall__count" id="work-count" aria-live="polite"></p>
        <div class="hall__nav">
          <button class="hall__step" type="button" id="work-prev" aria-label="Previous project">${ARROW}</button>
          <div class="hall__thumbs" role="group" aria-label="All projects">${thumbs}</div>
          <button class="hall__step" type="button" id="work-next" aria-label="Next project">${ARROW}</button>
        </div>
        ${after ? `<a href="#experiences" class="hall__skip">Skip to ${esc(after)}</a>` : ''}
      </div>
    </div>
  </div>
</section>`;
  }

  /* Experience: scenes cut like film. Each one is called on a clapperboard, the sticks snap shut and
     the shot cuts in hard. The scene's details sit inside a frame of bulbs, like the tools sign. */
  const slate = (p, i) => `<div class="slate" aria-hidden="true"><div class="slate__body">
                <div class="slate__sticks"><span class="slate__stick"></span><span class="slate__bar"></span></div>
                <div class="slate__board">
                  <p class="slate__row"><span>production</span><b>${esc(p.title)}</b></p>
                  <div class="slate__grid"><p><span>scene</span><b>${pad2(i + 1)}</b></p><p><span>take</span><b>1</b></p><p><span>roll</span><b>${esc((p.category || 'a').toLowerCase())}</b></p></div>
                  ${p.year ? `<p class="slate__row"><span>date</span><b>${esc(p.year)}</b></p>` : ''}
                </div>
              </div></div>`;

  function renderExperiences(d) {
    d = obj(d);
    const items = normItems(d.items);
    if (!items.length) return '';
    return `
<section class="exp" id="experiences" aria-labelledby="exp-h" style="--n:${items.length}">
  <div class="exp__pin">
    <div class="wrap">
      <div class="head">
        <div>
          ${cue((plain(d.menu) || 'experience').toLowerCase())}
          <h2 class="h2" id="exp-h" data-rise>${turn(d.title || 'Experience')}</h2>
        </div>
        ${plain(d.subtitle) ? `<p class="head__aside">${esc(plain(d.subtitle))}</p>` : ''}
      </div>
      <div class="exp__stage">
        <ol class="exp__list">
          ${items
            .map(
              (p, i) => `
          <li class="exp__item${i === 0 ? ' is-on' : ''}" data-k="${i}">
            <div class="exp__pic" data-media>
              <span class="exp__glyph" aria-hidden="true">${esc(firstGlyph(p.title))}</span>
              ${img(p.image, 'lg', p.title, 'loading="lazy"')}
              ${slate(p, i)}
            </div>
            <div class="exp__text bulbs">
              <span class="bulbs__hot" aria-hidden="true"><i></i></span>
              <div class="exp__panel" data-lenis-prevent>
                <span class="exp__num" aria-hidden="true">${pad2(i + 1)}</span>
                ${p.category ? `<p class="exp__cat mono">${esc(p.category.toLowerCase())}</p>` : ''}
                <h3 class="exp__title"><span class="visually-hidden">Scene ${i + 1}: ${esc(p.title)}</span><span class="exp__decode" aria-hidden="true" data-text="${esc(p.title)}">${esc(p.title)}</span></h3>
                <p class="exp__when mono">${esc(p.year)}</p>
                ${plain(p.description) ? `<div class="exp__desc">${paragraphs(p.description)}</div>` : ''}
                ${p.tags.length ? `<ul class="exp__tags mono" aria-label="Tags">${p.tags.map((t) => `<li>${esc(t.toLowerCase())}</li>`).join('')}</ul>` : ''}
                ${p.link ? `<a class="exp__link" href="${esc(p.link)}"${ext(p.link)}>${esc(p.link_text || L('open_project', 'View'))} ${OUT}</a>` : ''}
                <div class="exp__reel" aria-hidden="true"><i></i></div>
              </div>
            </div>
          </li>`
            )
            .join('')}
        </ol>
        <div class="exp__dots">
          ${items
            .map(
              (p, i) => `<button class="exp__dot${i === 0 ? ' is-on' : ''}" type="button" data-k="${i}" aria-label="${esc(`Scene ${i + 1}: ${p.title}`)}">${p.image ? `<img src="${esc(fast(p.image, 'sm'))}" alt="" loading="lazy">` : `<span>${esc(firstGlyph(p.title))}</span>`}</button>`
            )
            .join('')}
        </div>
      </div>
    </div>
  </div>
</section>`;
  }

  function renderAbout(a, profile, socials) {
    a = obj(a);
    const text = arr(str(a.text).split(/\n\s*\n/)).map((p) => plain(p.replace(/\n/g, ' '))).filter(Boolean);
    const stats = arr(a.stats).map(obj).filter((s) => str(s.label));
    if (!text.length) return '';
    const avatar = fast(profile.photo, 'sm');
    let w = 0;
    const words = (t) => t.split(/\s+/).map((x) => `<span class="w" style="--w:${w++}">${esc(x)}</span>`).join(' ');
    return `
<section class="wrap sec about" id="about" aria-labelledby="about-h">
  ${cue((plain(a.menu) || 'about').toLowerCase())}
  <h2 class="visually-hidden" id="about-h">${esc(plain(a.title) || 'About')}</h2>
  <div class="about__text" id="about-text">
    ${text.map((t, i) => `<p>${i === 0 && avatar ? `<span class="about__face" data-media><img src="${esc(avatar)}" alt="" loading="lazy"></span> ` : ''}${words(t)}</p>`).join('')}
  </div>
  ${stats.length ? `<ul class="stats">${stats
    .map((s) => {
      const n = Number(String(s.number ?? '').replace(/,/g, ''));
      const gh = str(s.github).toLowerCase();
      return `<li><b><span${gh ? ` data-github="${esc(gh)}"` : ''}>${Number.isFinite(n) ? n.toLocaleString('en-US') : esc(str(s.number))}</span>${esc(str(s.suffix))}</b><span class="mono">${esc(plain(s.label).toLowerCase())}</span></li>`;
    })
    .join('')}</ul>` : ''}
  ${socials.length ? `<p class="about__links">${socials.map((s) => `<a href="${esc(s.url)}"${ext(s.url)}>${esc(s.name)}</a>`).join('')}</p>` : ''}
</section>`;
  }

  function renderEducation(e) {
    e = obj(e);
    const items = arr(e.items).map(obj).filter((x) => str(x.title));
    if (!items.length) return '';
    const gLabel = L('gpax', 'GPAX').toLowerCase();
    const lines = [];
    items.forEach((x) => {
      const g = typeof x.gpax === 'number' ? x.gpax.toFixed(2) : str(x.gpax);
      lines.push(`<span class="t-k">[${esc(span(x.period).toLowerCase())}]</span>`);
      lines.push(`  <span class="t-v">${esc(plain(x.title))}</span>`);
      if (plain(x.place)) lines.push(`  <span class="t-d">@ ${esc(plain(x.place))}</span>`);
      if (g) lines.push(`  <span class="t-d">${esc(gLabel)}</span> <span class="t-a">${esc(plain(g).toLowerCase())}</span>`);
      // detail: |  keeps its lines, each one a comment line in the prompt book; a blank line stays a bare #
      const said = str(x.detail).split('\n').map((l) => plain(l));
      while (said.length && !said[0]) said.shift();
      while (said.length && !said[said.length - 1]) said.pop();
      said.forEach((l, k) => { if (l || said[k - 1]) lines.push(`  <span class="cm">#${l ? ` ${esc(l)}` : ''}</span>`); });
      // a way out of the prompt book: a page, a repository, or a section of this page (#work)
      const href = link(x.link);
      if (href) {
        const gh = isGitHub(href);
        const out = /^https?:/i.test(href) && !gh;
        lines.push(`  <a class="t-btn" href="${esc(href)}"${ext(href)}>${gh ? GH : ''}${esc(plain(x.link_text) || L('view_coursework', 'View coursework'))}${out ? OUT : ''}</a>`);
      }
      lines.push('');
    });
    return `
<section class="wrap sec" id="education" aria-labelledby="edu-h">
  <div class="head">
    <div>
      ${cue((plain(e.menu) || 'education').toLowerCase())}
      <h2 class="h2" id="edu-h" data-rise>${turn(e.title || 'Education')}</h2>
    </div>
  </div>
  <div class="term">
    <div class="term__bar mono"><span>prompt book</span><span>education.log</span></div>
    <div class="term__screen">
      <canvas class="term__pcb" id="pcb" aria-hidden="true"></canvas>
      <pre class="term__body mono" id="term"><span class="t-l"><span class="t-p">$</span> cat education.log</span>
${lines.map((l) => `<span class="t-l">${l}</span>`).join('\n')}<span class="t-l"><span class="t-p">$</span> <span class="caret" aria-hidden="true"></span></span></pre>
    </div>
  </div>
</section>`;
  }

  /* Activities: the list scrolls on the right; the stage on the left shows the one in the light */
  const stageText = (i) => {
    const a = (state.acts || [])[i];
    if (!a) return '';
    return `<p class="stage__head mono">${a.cat ? `<span class="stage__cat">${a.cat}</span>` : ''}${a.date ? `<span>${a.date}</span>` : ''}</p><h3 class="stage__title">${a.title}</h3>${a.roles}<div class="stage__words">${a.words}</div>`;
  };

  function renderActivities(d) {
    d = obj(d);
    const items = normItems(d.items);
    if (!items.length) return '';
    const n = items.length;
    const words = (p) => paragraphs(p.details || p.description);
    const tags = (p) => (p.tags.length ? `<p class="mono act-tags">${p.tags.map((t) => `<span>#${esc(t.toLowerCase().replace(/\s+/g, '-'))}</span>`).join(' ')}</p>` : '');
    const projs = normItems(obj(state.data.projects).items);
    const cueOf = (p) => projs.findIndex((x) => x.activity.some((t) => same(t, p.title)));
    const roles = (p) => (p.team.length ? `<ul class="roles" aria-label="Roles">${p.team.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
    state.acts = items.map((p) => ({
      cat: esc(p.category.toLowerCase()),
      date: esc(p.year),
      title: esc(p.title),
      roles: roles(p),
      words: words(p) + tags(p),
    }));
    // the type filter: every category in content.yml (activities.categories first, in that order)
    const cats = [...new Set([...arr(d.categories).map(plain), ...items.map((p) => p.category)].filter(Boolean))].filter((c) => items.some((p) => p.category === c));
    const achip = (v, label, k) => `<button class="chip" type="button" data-acat="${esc(v)}" aria-pressed="${v === '*'}">${esc(label)}<sup>${k}</sup></button>`;
    const filter = cats.length > 1 ? `<div class="pfilter afilter"><div class="pfilter__row" role="group" aria-label="Filter activities by type"><span class="mono label">type</span>${achip('*', L('all', 'All'), n)}${cats.map((c) => achip(c, c, items.filter((p) => p.category === c).length)).join('')}</div></div>` : '';
    return `
<section class="wrap sec" id="activities" aria-labelledby="act-h">
  <div class="head">
    <div>
      ${cue((plain(d.menu) || 'activities').toLowerCase())}
      <h2 class="h2" id="act-h" data-rise>${turn(d.title || 'Activities')}</h2>
    </div>
    ${plain(d.subtitle) ? `<p class="head__aside">${esc(plain(d.subtitle))}</p>` : ''}
  </div>
  ${filter}
  <div class="act">
    <div class="act__stage">
      <div class="stage" id="stage" aria-hidden="true">
        <div class="stage__pics">
          ${items
            .map(
              (p, i) => `<div class="stage__pic${i === 0 ? ' is-on' : ''}" data-i="${i}"${p.image ? ' data-media' : ''}><span class="stage__glyph">${esc(firstGlyph(p.title))}</span>${p.image ? img(p.image, 'lg', '', 'loading="lazy"') : ''}</div>`
            )
            .join('')}
        </div>
        <div class="stage__spot"></div>
        <div class="stage__curtain stage__curtain--l"></div>
        <div class="stage__curtain stage__curtain--r"></div>
        <div class="stage__valance"></div>
        <div class="stage__run"><i id="stage-run"></i></div>
      </div>
      <div class="desk">
        <div class="desk__strip" aria-hidden="true" style="--n:${n}">
          ${items
            .map(
              (p, i) => `<button class="desk__chip${i === 0 ? ' is-on' : ''}" type="button" tabindex="-1" data-i="${i}" title="${esc(p.title)}">${p.image ? `<img src="${esc(fast(p.image, 'sm'))}" alt="" loading="lazy">` : ''}<span class="mono">${pad2(i + 1)}</span></button>`
            )
            .join('')}
        </div>
        <div class="desk__ctrl">
          <button class="ide__step mono" type="button" id="act-prev" aria-label="Previous activity">\u2190 prev</button>
          <span class="desk__count mono" id="act-count" aria-hidden="true">01 / ${pad2(n)}</span>
          <button class="ide__step mono" type="button" id="act-next" aria-label="Next activity">next \u2192</button>
          <button class="ide__step mono desk__play" type="button" id="act-play" aria-pressed="false">play the show</button>
        </div>
        <p class="visually-hidden" id="act-live" aria-live="polite"></p>
      </div>
      <div class="stage__text" id="stage-text" aria-hidden="true">${stageText(0)}</div>
    </div>
    <ol class="acts" id="acts">
      ${items
        .map(
          (p, i) => `
      <li class="act-row${i === 0 ? ' is-on' : ''}" data-i="${i}" data-cat="${esc(p.category)}">
        <div class="ticket__stub">
          <span class="ticket__n" aria-hidden="true">${pad2(i + 1)}</span>
          ${p.year ? `<span class="ticket__date mono">${esc(p.year)}</span>` : ''}
        </div>
        <div class="ticket__main">
          ${p.category ? `<p class="ticket__cat mono">${esc(p.category.toLowerCase())}</p>` : ''}
          <h3 class="act-row__title"><button class="act-row__pick" type="button" aria-pressed="${i === 0}">${esc(p.title)}</button></h3>
          ${roles(p)}
          <div class="act-row__more">
            ${p.image ? `<div class="act-row__pic" data-media>${img(p.image, 'sm', p.title, 'loading="lazy"')}</div>` : ''}
            <div class="act-row__words">${words(p)}${tags(p)}</div>
          </div>
          ${p.link ? `<a class="act-row__link" href="${esc(p.link)}"${ext(p.link)}>${esc(p.link_text || L('open_project', 'View'))} ${OUT}</a>` : ''}
          ${cueOf(p) >= 0 ? `<button class="act-row__link act-row__cue" type="button" data-cue="${cueOf(p)}"><span class="act-row__lamp" aria-hidden="true"></span>${esc(L('see_project', 'See the project'))}</button>` : ''}
          <span class="ticket__stamp mono" aria-hidden="true">on stage</span>
        </div>
      </li>`
        )
        .join('')}
    </ol>
  </div>
</section>`;
  }

  function renderContact(profile, footer, socials) {
    const email = link(profile.email);
    const resume = link(profile.resume);
    const line = plain(obj(footer).text);
    const rows = [];
    if (email) rows.push(['email', `<a href="${esc(email)}">${esc(str(profile.email))}</a>`]);
    socials.forEach((s) => rows.push([s.name.toLowerCase(), `<a href="${esc(s.url)}"${ext(s.url)}>${esc(s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`]));
    if (resume) rows.push(['resume', `<a href="${esc(resume)}"${ext(resume)} download>${esc(L('download_resume', 'Download resume'))}</a>`]);
    return `
<section class="wrap sec contact" id="curtain-call" aria-labelledby="contact-h">
  ${cue('curtain call')}
  <h2 class="contact__h" id="contact-h" data-rise>${turn(L('nav_button', 'Let’s talk'))}</h2>
  ${line ? `<p class="contact__line muted">${esc(line)}</p>` : ''}
  <ul class="credits">${rows.map(([k, v]) => `<li><span class="credits__k mono">${esc(k)}</span><span class="credits__dots" aria-hidden="true"></span><span class="credits__v">${v}</span></li>`).join('')}</ul>
  ${email ? `<p class="contact__go"><a class="pill pill--fill" href="${esc(email)}">${esc(L('send_email', 'Send me an email'))}</a></p>` : ''}
</section>`;
  }

  function renderFooter(profile, sections, socials) {
    const name = plain(profile.name);
    const loc = plain(profile.location);
    const zone = zoneOf(loc);
    const m = name.match(/^(.*?)\s*(\(.*\))$/);
    $('#foot').innerHTML = `
  <div class="footlights" aria-hidden="true"></div>
  <div class="wrap">
    <div class="foot__top">
      <p class="foot__mark">${m ? `${esc(m[1])} <em>${esc(m[2])}</em>` : esc(name)}</p>
      ${link(profile.email) ? `<p class="foot__mail"><a href="${esc(link(profile.email))}">${esc(str(profile.email))}</a></p>` : ''}
    </div>
    <div class="foot__cols">
      <div><p class="mono label">sitemap</p><ul>${sections.map((s) => `<li><a href="#${s.id}">${esc(s.menu)}</a></li>`).join('')}</ul></div>
      ${socials.length ? `<div><p class="mono label">elsewhere</p><ul>${socials.map((s) => `<li><a href="${esc(s.url)}"${ext(s.url)}>${esc(s.name)} ${OUT}</a></li>`).join('')}</ul></div>` : ''}
      ${loc ? `<div><p class="mono label">based</p><ul><li><span class="lamp" aria-hidden="true"></span>${esc(loc)}</li>${zone ? `<li class="mono"><span data-clock="${esc(zone[1])}" data-abbr="${esc(zone[2])}">${esc(timeIn(zone))}${zone[2] ? ` ${esc(zone[2])}` : ''}</span></li>` : ''}</ul></div>` : ''}
    </div>
    <div class="foot__base mono">
      <span>© ${new Date().getFullYear()} ${esc(name)}</span>
      <span>every word on this page comes from content.yml</span>
      <a href="#top">${esc(L('back_to_top', 'Back to top').toLowerCase())} ↑</a>
    </div>
  </div>`;
  }

  /* ---------------- render ---------------- */
  function render(data) {
    state.data = data;
    QN = 0;
    const profile = obj(data.profile);
    const title = str(profile.site_title) || plain(profile.name);
    if (title) doc.title = plain(title);
    if (plain(profile.intro)) $('meta[name="description"]').setAttribute('content', plain(profile.intro).slice(0, 160));
    const t = obj(data.theme);
    if (str(t.accent2) && window.CSS && CSS.supports('color', str(t.accent2))) root.style.setProperty('--accent', str(t.accent2));

    const socials = arr(data.socials).map(obj).map((s) => ({ name: plain(s.name), url: link(s.url) })).filter((s) => s.name && s.url);
    const parts = [
      ['', renderHero(profile)],
      ['', renderTools(data.skills)],
      ['about', renderAbout(data.about, profile, socials), data.about],
      ['education', renderEducation(data.education), data.education],
      ['work', renderWork(data.projects), data.projects],
      ['experiences', renderExperiences(data.experiences), data.experiences],
      ['activities', renderActivities(data.activities), data.activities],
      ['', renderContact(profile, data.footer, socials)],
    ].filter(([, html]) => html);
    // between the parts: a walk down the hall to the next door, or a row of footlights. The hero runs
    // straight into the tools, and the projects hall has its own door at the end
    const shots = (d) => arr(obj(d).items).map((x) => str(obj(x).image)).filter(Boolean);
    const spare = [...shots(data.activities), ...shots(data.experiences)];
    const LAST = L('nav_button', 'Let\u2019s talk');
    let hung = 0;
    const between = (k) => {
      const [id, , d] = parts[k];
      if (k < 2 || parts[k - 1][0] === 'work') return '\n<div class="lights" aria-hidden="true"><i></i></div>\n';
      const own = shots(d);
      const photos = own.length >= 4 ? own.slice(0, 4) : spare.length ? Array.from({ length: Math.min(4, spare.length) }, () => spare[hung++ % spare.length]) : [];
      return renderPass(id ? plain(obj(d).menu) : LAST, photos);
    };
    $('#main').innerHTML = parts.map(([, html], k) => (k ? between(k) : '') + html).join('');
    const sections = parts.filter(([id, , d]) => id && plain(obj(d).menu)).map(([id, , d]) => ({ id, menu: plain(obj(d).menu) }));
    renderNav(sections, profile);
    renderFooter(profile, sections, socials);

    $$('[data-media] img').forEach(watchImage);
    $$('img[data-logo]').forEach((el) => {
      const drop = () => (el.closest('.tile') || el).remove();
      if (el.complete && !el.naturalWidth) drop();
      else el.addEventListener('error', drop, { once: true });
    });
    const accent = getComputedStyle(root).getPropertyValue('--accent').trim() || '#f5ae72';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0e0d0c"/><text x="32" y="44" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="38" fill="${esc(accent)}">${esc(firstGlyph(profile.name))}</text></svg>`;
    $('#favicon').setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svg));
  }

  /* ---------------- motion and behaviour ---------------- */
  const colour = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

  /* The portrait: the photo itself, lifted off its white backdrop. On arrival it is called up out of
     0s and 1s (each digit in its own pixel's colour, row by row), then the photo settles over them.
     After that, the patch under a pointer turns back into digits. */
  function initAscii() {
    const cv = $('#ascii');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const im = new Image();
    im.decoding = 'async';
    im.src = cv.dataset.src;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let pts = [], W = 0, H = 0, cell = 0, raf = 0, t0 = 0, visible = true, tick = 0;
    let cut = null, lit = null, lc = null;
    const lens = { x: 0, y: 0, k: 0, on: false };
    const ptr = { x: 0, y: 0 };

    const tone = () => {
      const light = root.classList.contains('light');
      const f = (v) => Math.round(light ? v * 0.6 : 30 + v * 0.88);
      pts.forEach((p) => { p.c = `rgb(${f(p.r)},${f(p.g)},${f(p.b)})`; });
    };

    const build = () => {
      const box = cv.getBoundingClientRect();
      if (!box.width || !im.naturalWidth) return;
      W = box.width; H = box.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const pw = im.naturalWidth * s, ph = im.naturalHeight * s, px = (W - pw) / 2, py = (H - ph) / 2;

      // 1. the backdrop: flood the paper white in from the edges, at one sample per css pixel
      const mw = Math.round(W), mh = Math.round(H), M = mw * mh;
      const sm = doc.createElement('canvas');
      sm.width = mw; sm.height = mh;
      const sc = sm.getContext('2d', { willReadFrequently: true });
      sc.drawImage(im, px, py, pw, ph);
      const d = sc.getImageData(0, 0, mw, mh).data;
      const lo = (i) => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      const bg = new Uint8Array(M);
      const stack = [];
      for (let x = 0; x < mw; x++) stack.push(x, (mh - 1) * mw + x);
      for (let y = 0; y < mh; y++) stack.push(y * mw, y * mw + mw - 1);
      while (stack.length) {
        const i = stack.pop();
        if (bg[i] || lo(i) < 246) continue;
        bg[i] = 1;
        const x = i % mw;
        if (x > 0) stack.push(i - 1);
        if (x < mw - 1) stack.push(i + 1);
        if (i >= mw) stack.push(i - mw);
        if (i < M - mw) stack.push(i + mw);
      }
      // eat the light rim the antialiasing leaves, two pixels deep
      for (let pass = 0; pass < 2; pass++) {
        const rim = [];
        for (let i = 0; i < M; i++) {
          if (bg[i] || lo(i) < 200) continue;
          const x = i % mw;
          if ((x > 0 && bg[i - 1]) || (x < mw - 1 && bg[i + 1]) || (i >= mw && bg[i - mw]) || (i < M - mw && bg[i + mw])) rim.push(i);
        }
        rim.forEach((i) => { bg[i] = 1; });
      }
      const mk = doc.createElement('canvas');
      mk.width = mw; mk.height = mh;
      const mc = mk.getContext('2d');
      const md = mc.createImageData(mw, mh);
      for (let i = 0; i < M; i++) md.data[i * 4 + 3] = bg[i] ? 0 : 255;
      mc.putImageData(md, 0, 0);

      // 2. the photo, sharp at device pixels, cut along that mask
      cut = doc.createElement('canvas');
      cut.width = cv.width; cut.height = cv.height;
      const cc = cut.getContext('2d');
      cc.imageSmoothingQuality = 'high';
      cc.setTransform(dpr, 0, 0, dpr, 0, 0);
      cc.drawImage(im, px, py, pw, ph);
      cc.globalCompositeOperation = 'destination-in';
      cc.filter = 'blur(0.6px)';
      cc.drawImage(mk, 0, 0, W, H);
      cc.filter = 'none';
      lit = doc.createElement('canvas');
      lit.width = cv.width; lit.height = cv.height;
      lc = lit.getContext('2d');

      // 3. the digits: one per cell, cells 1.25 times taller than wide
      const cols = W < 420 ? 66 : 90;
      cell = W / cols;
      const cellH = cell * 1.25;
      const rows = Math.floor(H / cellH);
      const off = doc.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d', { willReadFrequently: true });
      o.imageSmoothingQuality = 'high';
      o.drawImage(im, px / cell, py / cellH, pw / cell, ph / cellH);
      const g = o.getImageData(0, 0, cols, rows).data;
      const cells = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cx = Math.min(mw - 1, Math.round(x * cell + cell / 2)), cy = Math.min(mh - 1, Math.round(y * cellH + cellH / 2));
          if (bg[cy * mw + cx]) continue;
          const i = (y * cols + x) * 4;
          cells.push({ x: x * cell + cell / 2, y: y * cellH + cellH / 2, row: y, r: g[i], g: g[i + 1], b: g[i + 2], l: (0.2126 * g[i] + 0.7152 * g[i + 1] + 0.0722 * g[i + 2]) / 255 });
        }
      }
      const sorted = cells.map((c) => c.l).sort((p, q) => p - q);
      const rank = (l) => {
        let a = 0, b = sorted.length;
        while (a < b) { const m = (a + b) >> 1; if (sorted[m] < l) a = m + 1; else b = m; }
        return sorted.length ? a / sorted.length : 0;
      };
      pts = cells.map((c) => ({ ...c, a: 0.55 + 0.45 * rank(c.l), ch: Math.random() < 0.5 ? '0' : '1', d: (c.row / rows) * 0.7 + Math.random() * 0.15, c: '' }));
      tone();
      t0 = performance.now();
    };

    const draw = (now) => {
      raf = 0;
      if (!visible || !pts.length) return;
      const t = (now - t0) / 1000;
      const ph = MOTION ? smooth(0.95, 1.85, t) : 1; // the photo settles over the digits
      lens.k += ((lens.on ? 1 : 0) - lens.k) * (MOTION ? 0.16 : 1);
      if (lens.k < 0.005) lens.k = 0;
      const ease = MOTION ? 0.22 : 1;
      lens.x += (ptr.x - lens.x) * ease;
      lens.y += (ptr.y - lens.y) * ease;
      const R = W * 0.16 * lens.k;
      ctx.clearRect(0, 0, W, H);
      // the photo first; under the pointer it thins so the digits read over it
      if (ph > 0) {
        ctx.globalAlpha = ph;
        if (R > 1) {
          lc.setTransform(1, 0, 0, 1, 0, 0);
          lc.globalCompositeOperation = 'source-over';
          lc.clearRect(0, 0, lit.width, lit.height);
          lc.drawImage(cut, 0, 0);
          lc.globalCompositeOperation = 'destination-out';
          const gr = lc.createRadialGradient(lens.x * dpr, lens.y * dpr, R * 0.4 * dpr, lens.x * dpr, lens.y * dpr, R * dpr);
          gr.addColorStop(0, 'rgba(0,0,0,0.6)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          lc.fillStyle = gr;
          lc.fillRect(0, 0, lit.width, lit.height);
          ctx.drawImage(lit, 0, 0, W, H);
        } else {
          ctx.drawImage(cut, 0, 0, W, H);
        }
      }
      // then the digits: all of them while the photo comes up, and the patch under the pointer
      ctx.font = `500 ${Math.max(7, cell * 1.18)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const p of pts) {
        const up = MOTION ? smooth(p.d, p.d + 0.3, t) : 1;
        let f = (1 - ph) * up;
        if (R > 1) f = Math.max(f, 1 - smooth(R * 0.4, R, Math.hypot(p.x - lens.x, p.y - lens.y)));
        if (f < 0.02) continue;
        ctx.globalAlpha = Math.min(1, p.a + 0.2) * f;
        ctx.fillStyle = p.c;
        ctx.fillText(p.ch, p.x, p.y);
        if (MOTION && Math.random() < 0.004) p.ch = p.ch === '0' ? '1' : '0';
      }
      ctx.globalAlpha = 1;
      clearTimeout(tick);
      const settling = (MOTION && t < 2) || (lens.k > 0 && lens.k < 0.995) || Math.abs(ptr.x - lens.x) + Math.abs(ptr.y - lens.y) > 0.3;
      if (settling) raf = requestAnimationFrame(draw);
      else if (MOTION && lens.k > 0) tick = setTimeout(kick, 200); // the digits under the pointer keep flickering
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(draw); };
    im.onload = () => { build(); kick(); };
    new ResizeObserver(() => { if (im.naturalWidth) { build(); kick(); } }).observe(cv);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(cv);
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      if (!lens.on) { lens.x = ptr.x; lens.y = ptr.y; }
      lens.on = true;
      kick();
    });
    cv.addEventListener('pointerleave', () => { lens.on = false; kick(); });
    addEventListener('themechange', () => { tone(); kick(); });
  }

  function initClock() {
    const els = $$('[data-clock]');
    if (!els.length) return;
    const tick = () => els.forEach((el) => {
      const z = [null, el.dataset.clock, el.dataset.abbr];
      el.textContent = `${timeIn(z)}${z[2] ? ` ${z[2]}` : ''}`;
    });
    setInterval(tick, 15000);
  }

  function initMarquee() {
    const m = $('#marquee');
    const b = $('#marquee-pause');
    if (!m || !b) return;
    b.addEventListener('click', () => {
      const paused = m.classList.toggle('is-paused');
      b.setAttribute('aria-pressed', String(paused));
      b.textContent = paused ? 'play' : 'pause';
    });
  }

  const GAP = 1150;   // the walk from one picture to the next, in px
  const EYE = 1000;   // how far you stand from the glass; the same as the perspective in the css
  const lens = (z) => EYE / (EYE - Math.min(z, EYE - 40));
  // a picture `t` past you, `w` wide and flat on its wall, is off the edge of the screen
  const passed = (t, w) => t * GAP - w / 2 > 60;
  // the same colour with nothing of it left: a fade to plain `transparent` goes through grey
  const clear = (c) => {
    const h = c.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
    const p = h ? h.slice(1).map((x) => parseInt(x, 16)) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3);
    return `rgba(${p.join(',')},0)`;
  };

  /* The hall, drawn on one canvas. Everything in it runs straight at you or straight across, so it is
     all plain four-sided shapes, and one canvas costs a phone a few MB where the same hall built out
     of 3D elements cost it close to a GB. `cam` is where you stand and `last` where the end wall is,
     both counted in pictures. The doors open as you come up to them, and past them the light settles
     into the colour of the page, so the next section is simply there. */
  const makeHall = (view) => {
    const cv = $('.hall__room', view);
    const ctx = cv.getContext('2d', { alpha: false });
    const sign = cv.dataset.sign;
    const fine = matchMedia('(pointer: fine)').matches;
    let W = 0, H = 0, hw = 0, hh = 0, k = 1, C = null, seen = null, boxes = [];

    const quad = (fill, ...p) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    const at = (x, y, z) => { const s = lens(z); return [W / 2 + x * s, H / 2 + y * s]; };
    const onWall = (fill, x, z1, z2, y1, y2) => quad(fill, at(x, y1, z1), at(x, y1, z2), at(x, y2, z2), at(x, y2, z1));
    const onFlat = (fill, y, z1, z2, x1, x2) => quad(fill, at(x1, y, z1), at(x2, y, z1), at(x2, y, z2), at(x1, y, z2));
    const blob = (x, y, rx, ry, stops, from = -1, to = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      stops.forEach(([o, c]) => g.addColorStop(o, c));
      ctx.fillStyle = g;
      ctx.fillRect(from, -1, to - from, 2);
      ctx.restore();
    };

    // a picture is asked for once, and kept only as big as it is ever drawn
    const fetchPic = (p) => {
      if (p.asked || !p.src) return;
      p.asked = true;
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, (fine ? 900 : 560) / im.naturalWidth);
        const c = doc.createElement('canvas');
        c.width = Math.round(im.naturalWidth * s);
        c.height = Math.round(im.naturalHeight * s);
        const x = c.getContext('2d');
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, 0, 0, c.width, c.height);
        p.pic = c;
        again();
      };
      im.onerror = () => { const f = p.full; p.full = ''; if (f) im.src = f; };
      im.src = p.src;
    };

    const PAD = 9;
    const hang = (p, j, t) => {
      const side = j % 2 ? 1 : -1;
      const x = side * (hw - 10);
      const z = t * GAP;
      const h = (p.w - PAD * 2) / p.ar + PAD * 2;
      const [z1, z2, y] = [z + p.w / 2, z - p.w / 2, h / 2];
      const [i1, i2, iy] = [z1 - PAD, z2 + PAD, y - PAD];
      onWall('rgba(0,0,0,0.2)', x, z1 + 8, z2 - 8, -y + 4, y + 20);
      onWall(C['surface-2'], x, i1, i2, -iy, iy);
      if (p.pic) {
        // walls run away from you, so every upright line in a picture stays upright: draw it in slivers
        const a = at(x, 0, i1)[0], b = at(x, 0, i2)[0];
        const from = Math.max(0, Math.min(a, b)), to = Math.min(W, Math.max(a, b));
        const step = (fine ? 2 : 3) / k;
        const { width: pw, height: ph } = p.pic;
        const along = (sx) => { const zz = EYE - (EYE * Math.abs(x)) / Math.max(1, Math.abs(sx - W / 2)); const u = clamp((i1 - zz) / (i1 - i2), 0, 1); return side < 0 ? u : 1 - u; };
        ctx.imageSmoothingQuality = 'medium';
        for (let sx = from; sx < to; sx += step) {
          const u1 = along(sx), u2 = along(Math.min(to, sx + step));
          const s = Math.abs(sx + step / 2 - W / 2) / Math.abs(x);
          const px = Math.min(pw - 1, u1 * pw);
          ctx.drawImage(p.pic, px, 0, clamp((u2 - u1) * pw, 0.5, pw - px), ph, sx, H / 2 - iy * s, step + 0.4, iy * 2 * s);
        }
      }
      ctx.fillStyle = C.frame;
      ctx.beginPath();
      [[z1, z2, y], [i1, i2, iy]].forEach(([n, f, v]) => {
        [at(x, -v, n), at(x, -v, f), at(x, v, f), at(x, v, n)].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.closePath();
      });
      ctx.fill('evenodd');
      ctx.strokeStyle = C['frame-edge'];
      ctx.lineWidth = 1;
      ctx.stroke();
      if (p.dark > 0.01) onWall(`rgba(0,0,0,${p.dark.toFixed(3)})`, x, z1, z2, -y, y);
      const xs = [at(x, 0, z1)[0], at(x, 0, z2)[0]];
      const s = lens(z);
      boxes.push({ j, l: Math.min(...xs), r: Math.max(...xs), t: H / 2 - y * s, b: H / 2 + y * s });
    };

    const endWall = (t, ze) => {
      const s = lens(ze);
      const [l, top] = at(-hw, -hh, ze);
      ctx.fillStyle = C['hall-far'];
      ctx.fillRect(l - 1, top - 1, hw * 2 * s + 2, hh * 2 * s + 2);
      const dw = Math.min(0.68 * hw, 0.95 * hh);
      const dh = 1.48 * hh;
      ctx.save();
      ctx.beginPath();
      ctx.rect(l, top, hw * 2 * s, hh * 2 * s);
      ctx.clip();
      const [gx, gy] = at(0, hh - dh / 2, ze);
      blob(gx, gy, (dw / 2 + 190) * s, (dh / 2 + 190) * s, [[0, C['hall-pool']], [0.45, C['hall-pool']], [1, clear(C['hall-pool'])]]);
      ctx.restore();
      const rect = (fill, x1, y1, x2, y2) => { const a = at(x1, y1, ze), b = at(x2, y2, ze); ctx.fillStyle = fill; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
      rect(C.frame, -dw / 2 - 14, hh - dh - 14, dw / 2 + 14, hh);
      const g = ctx.createLinearGradient(0, at(0, hh - dh, ze)[1], 0, at(0, hh, ze)[1]);
      g.addColorStop(0, C['door-top']);
      g.addColorStop(1, C.door);
      rect(g, -dw / 2, hh - dh, dw / 2, hh);
      ctx.globalAlpha = smooth(-0.3, 0.55, t);
      rect(C.bg, -dw / 2, hh - dh, dw / 2, hh);
      ctx.globalAlpha = 1;
      // two velvet doors that swing towards you as you come up
      const turned = smooth(-1.9, -0.45, t) * 104 * (Math.PI / 180);
      [-1, 1].forEach((d) => {
        const on = (q, y) => at(d * (dw / 2 - Math.cos(turned) * q * dw / 2), hh - dh + y * dh, ze + Math.sin(turned) * q * dw / 2);
        const leaf = (fill, q1, q2, y1, y2) => quad(fill, on(q1, y1), on(q2, y1), on(q2, y2), on(q1, y2));
        leaf(C['velvet-d'], 0, 1, 0, 1);
        leaf(C.velvet, 0.15, 0.85, 0.06, 0.94);
        const [kx, ky] = on(0.9, 0.54);
        const r = 9 * lens(ze + Math.sin(turned) * 0.45 * dw);
        ctx.fillStyle = C['carpet-edge'];
        ctx.beginPath();
        ctx.ellipse(kx, ky, Math.max(0.5, r * Math.abs(Math.cos(turned))), r, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      const px = 44 * s;
      if (sign && px > 4) {
        ctx.fillStyle = C.text;
        ctx.font = `400 ${px.toFixed(2)}px ${C.font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const [sx, sy] = at(0, -hh * 0.82 + 26, ze);
        ctx.fillText(sign, sx, sy, W * 0.94);
      }
    };

    const draw = (cam, last, pics) => {
      seen = [cam, last, pics];
      const t = cam - last;
      // through the door: the hall is behind you
      view.classList.toggle('is-through', t > 0.68);
      if (t > 0.68 || !W) return;
      const [cw, ch] = [Math.round(W * k), Math.round(H * k)];
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      if (!C) {
        C = { font: getComputedStyle(doc.body).fontFamily };
        ['hall-wall', 'hall-pier', 'hall-skirt', 'hall-floor', 'hall-seam', 'hall-ceil', 'hall-lamp', 'hall-pool', 'hall-far', 'carpet', 'carpet-edge', 'frame', 'frame-edge', 'surface-2', 'door-top', 'door', 'velvet', 'velvet-d', 'text', 'bg'].forEach((v) => { C[v] = colour(`--${v}`); });
      }
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const near = EYE - 40;
      const ze = Math.max(-6.2, t) * GAP;
      const first = Math.floor(cam) - 1;
      const end = Math.min(Math.ceil(last), first + 9);
      const zOf = (u) => (cam - u) * GAP;

      onFlat(C['hall-ceil'], -hh, near, ze, -hw, hw);
      onFlat(C['hall-floor'], hh, near, ze, -hw, hw);
      for (let u = first; u <= end; u += 0.25) {
        const z = zOf(u);
        if (z < near && z > Math.max(ze, -3400)) onFlat(C['hall-seam'], hh, z, z - 3, -hw, hw);
      }
      onFlat(C['carpet-edge'], hh, near, ze, -0.46 * hw, 0.46 * hw);
      onFlat(C.carpet, hh, near, ze, -0.44 * hw, 0.44 * hw);
      [-1, 1].forEach((side) => {
        const x = side * hw;
        onWall(C['hall-wall'], x, near, ze, -hh, hh);
        ctx.save();
        ctx.beginPath();
        [at(x, -hh, near), at(x, -hh, ze), at(x, hh, ze), at(x, hh, near)].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.clip();
        for (let j = first; j <= end; j++) {
          // pictures hang on alternate walls, each under its own light
          const z = zOf(j);
          if ((j & 1 ? 1 : -1) !== side || z > EYE - 100 || z < ze - GAP) continue;
          const c = at(x, -0.32 * hh, z);
          const ry = 1.24 * hh * lens(z);
          const stops = [[0, C['hall-pool']], [1, clear(C['hall-pool'])]];
          const rn = Math.abs(at(x, 0, z + GAP / 2)[0] - c[0]);
          const rf = Math.abs(at(x, 0, z - GAP / 2)[0] - c[0]);
          blob(c[0], c[1], side < 0 ? rn : rf, ry, stops, -1, 0);
          blob(c[0], c[1], side < 0 ? rf : rn, ry, stops, 0, 1);
        }
        ctx.restore();
        for (let j = first; j <= end; j++) {
          const z = zOf(j + 0.5);
          if (z - 35 < near && z - 35 > ze) onWall(C['hall-pier'], x, z + 35, z - 35, -hh, hh);
        }
        onWall(C['hall-skirt'], x, near, ze, hh - 34, hh);
      });
      for (let j = first; j <= end; j++) {
        const z = zOf(j);
        const [a, b] = [z + 0.12 * GAP, Math.max(ze, z - 0.12 * GAP)];
        if (b < near && a > ze) onFlat(C['hall-lamp'], -hh, a, b, -0.13 * hw, 0.13 * hw);
      }
      blob(W / 2, H / 2, hw, hh, [[0, C['hall-far']], [0.17, C['hall-far']], [0.62, clear(C['hall-far'])], [1, clear(C['hall-far'])]]);
      endWall(t, ze);
      boxes = [];
      for (let j = pics.length - 1; j >= 0; j--) {
        const p = pics[j];
        const d = cam - j;
        if (d < -7 || passed(d, p.w)) continue;
        fetchPic(p);
        if (!p.off) hang(p, j, d);
      }
    };
    let q = 0;
    const again = () => { if (!q && seen && cv.width) q = requestAnimationFrame(() => { q = 0; if (cv.width && seen) draw(...seen); }); };
    addEventListener('themechange', () => { C = null; again(); });
    doc.fonts?.ready.then(again);
    return {
      draw,
      fetchPic,
      size() {
        W = view.clientWidth;
        H = view.clientHeight;
        hw = Math.max(W * 0.52, H * 0.42);
        hh = H * 0.56;
        // sharp, within what a phone or tablet can redraw every frame
        k = Math.min(devicePixelRatio || 1, 2, Math.sqrt((fine ? 5e6 : 2.4e6) / Math.max(1, W * H)));
        return hw;
      },
      // off the screen the canvas is handed back
      rest() { if (cv.width > 1) { cv.width = 1; cv.height = 1; cv.width = 0; } },
      pick: (x, y) => boxes.reduceRight((hit, b) => (hit < 0 && x >= b.l && x <= b.r && y >= b.t && y <= b.b ? b.j : hit), -1),
    };
  };

  function initPasses() {
    if (!MOTION) return;
    $$('.pass').forEach((pass) => {
      const view = $('.hall__view', pass);
      const hall = makeHall(view);
      const pics = JSON.parse(pass.dataset.shots || '[]').map((s) => ({ ...s, ar: 1.5, w: 0, dark: 0 }));
      const last = Math.max(2, pics.length) - 0.4;
      const size = () => { hall.size(); };
      size();
      let was = null;
      const step = (force) => {
        const r = pass.getBoundingClientRect();
        // the photos are on their way before you get here
        if (r.top < innerHeight * 2.5 && r.bottom > -innerHeight) pics.forEach(hall.fetchPic);
        const on = r.bottom > 0 && r.top < innerHeight;
        if (!on) { if (was !== null) { was = null; hall.rest(); } return; }
        const H = view.clientHeight;
        // the walk starts as the hall rises into view and is over before the next section comes up
        const lead = H * 0.5;
        const run = r.height - H * 1.6;
        const cam = -0.4 + (last + 1.12) * clamp((lead - r.top) / (run + lead), 0, 1);
        if (cam === was && force !== true) return;
        was = cam;
        pics.forEach((p, j) => {
          if (p.pic) p.ar = clamp(p.pic.width / p.pic.height, 0.7, 2.4);
          p.w = Math.min(520, H * 0.62, H * 0.56 * p.ar);
          p.dark = clamp((j - cam) * 0.16, 0, 0.7);
        });
        hall.draw(cam, last, pics);
      };
      state.onScroll.push(step);
      let w = innerWidth;
      // phones resize when their address bar hides; only a new width is a new hall
      addEventListener('resize', () => { if (innerWidth !== w || mqFine.matches) { w = innerWidth; size(); step(true); } });
    });
  }

  /* The hallway. `cam` is how far down the hall you stand, counted in pictures. Coming up to a picture
     it swings out from its wall to face you, holds there with its label, then folds back as you pass.
     Where the hall doesn't fit (phones, short windows, reduced motion) the same pictures hang along
     one wall that scrolls sideways. */
  function initWork() {
    const sec = $('#work');
    if (!sec) return;
    const hall = $('.hall', sec);
    const view = $('.hall__view', sec);
    const room = makeHall(view);
    const canvas = $('.hall__room', sec);
    const works = $('.hall__works', sec);
    const pieces = $$('.piece', sec);
    const frames = pieces.map((p) => $('.piece__frame', p));
    const labels = pieces.map((p) => $('.placard', p));
    const strip = $('.hall__thumbs', sec);
    const thumbs = $$('.hthumb', sec);
    const prev = $('#work-prev');
    const next = $('#work-next');
    const topic = $('#work-topic');
    const chips = $$('.chip', sec);
    const meta = state.work || [];
    const filt = { year: '*', cat: '*' };
    const OUTRO = 1.1;  // the last stretch, through the door, as a share of one picture's scroll
    const mq = matchMedia('(min-width: 64rem) and (min-height: 640px)');
    let vis = pieces.map((_, i) => i);
    let cur = -1;
    let geo = null;
    // on the walls the pictures are part of the drawing; each becomes a real element as it turns to you
    const pics = pieces.map((p) => { const im = $('.piece__pic img', p); const full = im ? im.dataset.full || im.getAttribute('src') : ''; return { src: full && fast(full, 'sm'), full, ar: 16 / 9, w: 0, dark: 0, off: false }; });
    const pinned = () => sec.classList.contains('is-pinned');
    const at = () => Math.max(0, vis.indexOf(cur));

    const mark = (i) => {
      if (i === cur) return;
      cur = i;
      const j = at();
      thumbs.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
      $('#work-count').textContent = `${j + 1} of ${vis.length}`;
      prev.disabled = j === 0;
      next.disabled = j === vis.length - 1;
      if (strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({ left: thumbs[i].offsetLeft - (strip.clientWidth - thumbs[i].offsetWidth) / 2, behavior: MOTION ? 'smooth' : 'auto' });
    };

    /* the hall */
    const draw = (cam) => {
      const { hw } = geo;
      vis.forEach((i, j) => {
        const t = cam - j;
        const side = j % 2 ? 1 : -1;
        const f = 1 - smooth(0.1, t > 0 ? 0.42 : 0.62, Math.abs(t));
        const g = geo.at[i];
        // unlit until it turns to you, and dimmer the further off it hangs
        const dark = (1 - f) * clamp(0.16 - t * 0.13, 0.16, 0.8);
        const up = f > 0;
        Object.assign(pics[i], { w: g.w, ar: g.ar, dark, off: up });
        if (frames[i].dataset.up !== String(up)) { frames[i].dataset.up = String(up); frames[i].style.visibility = up ? 'visible' : 'hidden'; }
        if (up) {
          // turning, its far edge must clear the wall
          const room4 = hw - 10 - Math.sin(f * Math.PI / 2) * g.w / 2;
          const x = side * Math.min(room4, (hw - 10) * (1 - f) + Math.abs(g.x) * f);
          frames[i].style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${(t * GAP).toFixed(1)}px) rotateY(${(-side * 90 * (1 - f)).toFixed(2)}deg)`;
          frames[i].style.setProperty('--dark', dark.toFixed(3));
        }
        const o = (1 - smooth(0.08, 0.24, Math.abs(t))).toFixed(3);
        if (labels[i].dataset.o !== o) {
          labels[i].dataset.o = o;
          labels[i].style.opacity = o;
          labels[i].style.visibility = o > 0.02 ? 'visible' : 'hidden';
        }
      });
      room.draw(cam, vis.length + 0.1, vis.map((i) => pics[i]));
    };
    canvas.addEventListener('click', (e) => { const j = room.pick(e.offsetX, e.offsetY); if (j >= 0) go(j); });
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') canvas.style.cursor = room.pick(e.offsetX, e.offsetY) >= 0 ? 'pointer' : ''; });
    const walk = () => {
      const run = Math.max(1, sec.offsetHeight - innerHeight);
      const p = clamp(-sec.getBoundingClientRect().top / run, 0, 1);
      const last = vis.length - 1;
      const q = Math.max(0, p * (vis.length + OUTRO) - 0.5);
      const j = Math.min(last, Math.floor(q));
      // stand still in front of each picture, then walk on; after the last one, up to the door
      draw(j + (j === last ? 1.85 * smooth(0.25, 0.45 + OUTRO, q - j) : smooth(0.2, 0.8, q - j)));
      mark(vis[Math.min(last, Math.round(q))]);
    };
    // each picture and its label sit side by side, together in the middle of the hall
    const measure = () => {
      const W = view.clientWidth;
      const H = view.clientHeight;
      const content = $('.head', sec).clientWidth;
      const lw = clamp(content * 0.36, 340, 440);
      const gap = clamp(content * 0.04, 28, 56);
      const room4 = H - 36;
      sec.style.setProperty('--label-w', `${lw}px`);
      sec.style.setProperty('--label-max', `${room4}px`);
      const hw = room.size();
      geo = { hw, at: pieces.map((p, i) => {
        const ar = Number(p.dataset.ar) || 16 / 9;
        const w = Math.min(content - lw - gap, (room4 - 20) * ar, 820);
        frames[i].style.width = `${w}px`;
        const side = vis.indexOf(i) % 2 ? 1 : -1;
        const total = w + gap + lw;
        labels[i].style.left = `${Math.round(W / 2 + (side < 0 ? total / 2 - lw : -total / 2))}px`;
        labels[i].style.top = `${Math.round((H - labels[i].offsetHeight) / 2)}px`;
        labels[i].toggleAttribute('data-lenis-prevent', labels[i].scrollHeight > labels[i].clientHeight + 1);
        return { x: side * (total / 2 - w / 2), w, ar };
      }) };
    };
    const lay = () => {
      const want = MOTION && mq.matches && vis.length > 0;
      sec.classList.toggle('is-pinned', want);
      if (want) { measure(); walk(); return; }
      geo = null;
      room.rest();
      [...frames, ...labels].forEach((el) => { el.removeAttribute('style'); delete el.dataset.up; delete el.dataset.o; });
      labels.forEach((l) => l.removeAttribute('data-lenis-prevent'));
    };

    /* one long wall */
    const along = () => {
      if (pinned()) return;
      const mid = works.getBoundingClientRect().left + works.clientWidth / 2;
      let best = vis[0];
      let d = Infinity;
      vis.forEach((i) => { const r = pieces[i].getBoundingClientRect(); const k = Math.abs(r.left + r.width / 2 - mid); if (k < d) { d = k; best = i; } });
      mark(best);
    };
    let q = 0;
    works.addEventListener('scroll', () => { cancelAnimationFrame(q); q = requestAnimationFrame(along); }, { passive: true });

    const yOf = (j) => sec.getBoundingClientRect().top + scrollY + (sec.offsetHeight - innerHeight) * ((j + 0.5) / (vis.length + OUTRO));
    const go = (j) => {
      j = clamp(j, 0, vis.length - 1);
      if (pinned()) {
        // a longer walk takes a little longer
        if (state.lenis) state.lenis.scrollTo(yOf(j), { duration: 1 + 0.18 * Math.abs(j - at()) });
        else scrollTo({ top: yOf(j), behavior: 'smooth' });
        return;
      }
      const p = pieces[vis[j]];
      works.scrollTo({ left: works.scrollLeft + p.getBoundingClientRect().left - works.getBoundingClientRect().left - (works.clientWidth - p.offsetWidth) / 2, behavior: MOTION ? 'smooth' : 'auto' });
    };
    prev.addEventListener('click', () => go(at() - 1));
    next.addEventListener('click', () => go(at() + 1));
    thumbs.forEach((t, i) => t.addEventListener('click', () => go(vis.indexOf(i))));
    frames.forEach((f, i) => f.addEventListener('click', () => { if (i !== cur) go(vis.indexOf(i)); }));
    strip.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      const k = vis.indexOf(thumbs.indexOf(doc.activeElement));
      if (!step || k < 0) return;
      e.preventDefault();
      const j = clamp(k + step, 0, vis.length - 1);
      thumbs[vis[j]].focus({ preventScroll: true });
      go(j);
    });

    // tags: pointing at one rings the pictures that share it; a click walks to the next
    const has = (i, tag) => (meta[i].tags || []).includes(tag);
    const ring = (tag) => thumbs.forEach((t, i) => t.classList.toggle('is-hl', !!tag && has(i, tag)));
    $$('.tok[data-tag]', sec).forEach((b) => {
      const tag = b.dataset.tag;
      ['pointerenter', 'focus'].forEach((ev) => b.addEventListener(ev, () => ring(tag)));
      ['pointerleave', 'blur'].forEach((ev) => b.addEventListener(ev, () => ring('')));
      b.addEventListener('click', () => {
        const hits = vis.filter((i) => has(i, tag));
        if (hits.length < 2) return;
        go(vis.indexOf(hits.find((i) => vis.indexOf(i) > at()) ?? hits[0]));
      });
    });
    $$('.tok--act', sec).forEach((b) => b.addEventListener('click', () => state.actTo?.(Number(b.dataset.act))));

    // filters: a year and a topic; a choice that would leave nothing is switched off
    const fits = (m, year, cat) => (year === '*' || m.years.includes(year)) && (cat === '*' || m.cat === cat);
    const apply = () => {
      vis = meta.map((m, i) => (fits(m, filt.year, filt.cat) ? i : -1)).filter((i) => i >= 0);
      [pieces, thumbs].forEach((els) => els.forEach((el, i) => { el.hidden = !vis.includes(i); }));
      chips.forEach((c) => {
        const n = meta.filter((m) => fits(m, c.dataset.year, filt.cat)).length;
        const on = filt.year === c.dataset.year;
        $('sup', c).textContent = n;
        c.setAttribute('aria-pressed', String(on));
        c.disabled = !n && !on;
      });
      if (topic) {
        topic.value = filt.cat;
        [...topic.options].forEach((o) => { o.disabled = o.value !== filt.cat && !meta.some((m) => fits(m, filt.year, o.value)); });
      }
      sec.style.setProperty('--n', vis.length);
      const top = sec.getBoundingClientRect().top;
      cur = -1;
      if (pinned() && top < 0) {
        state.lenis?.resize();
        if (state.lenis) state.lenis.scrollTo(top + scrollY, { immediate: true }); else scrollTo(0, top + scrollY);
      }
      works.scrollLeft = 0;
      mark(vis[0]);
      lay();
    };
    chips.forEach((c) => c.addEventListener('click', () => { filt.year = c.dataset.year; apply(); }));
    topic?.addEventListener('change', () => { filt.cat = topic.value; apply(); });

    // from elsewhere on the page (a ticket in Activities): walk to project i, clearing a filter that hides it
    state.cueTo = (i) => {
      if (!vis.includes(i)) { filt.year = '*'; filt.cat = '*'; apply(); }
      const j = vis.indexOf(i);
      if (j < 0) return;
      const done = () => thumbs[i].focus({ preventScroll: true });
      if (pinned()) glide(yOf(j), done);
      else { go(j); glide(hall.getBoundingClientRect().top + scrollY - 90, done); }
    };

    // each frame takes its picture's own shape, so the whole picture shows, never cropped
    frames.forEach((f, i) => {
      const im = $('img', f);
      if (!im) return;
      const fit = () => {
        if (!im.naturalWidth) return;
        const r = clamp(im.naturalWidth / im.naturalHeight, 0.8, 2.4);
        pieces[i].dataset.ar = r;
        f.parentNode.style.setProperty('--ar', r.toFixed(4));
        if (pinned()) { measure(); walk(); }
      };
      if (im.complete) fit(); else im.addEventListener('load', fit);
    });
    apply();
    mq.addEventListener('change', lay);
    let rz = 0;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(lay, 120); });
    doc.fonts?.ready.then(lay);
    state.onScroll.push(() => {
      if (!pinned()) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) walk(); else room.rest();
    });
  }

  /* Experience: on a wide screen the section holds still and scrolling cuts from scene to scene, hard,
     each cut called on its clapperboard: the sticks snap shut, the board jolts, the shot cuts in with a
     flash and pushes in slowly while it holds. Elsewhere each scene is slated as it scrolls into view.
     The round buttons jump straight to a scene, a cut rather than a glide. */
  function initExperiences() {
    const sec = $('#experiences');
    if (!sec) return;
    const items = $$('.exp__item', sec);
    const pics = items.map((it) => $('.exp__pic', it));
    const dots = $$('.exp__dot', sec);
    const stage = $('.exp__stage', sec);
    const n = items.length;
    const mq = matchMedia('(min-width: 64rem) and (min-height: 640px)');
    const pinned = () => sec.classList.contains('is-pinned');
    const setPin = () => sec.classList.toggle('is-pinned', MOTION && mq.matches && n > 1);
    setPin();
    mq.addEventListener('change', setPin);
    let cur = 0;
    let live = false; // the slate claps only once the frame is in view
    // on each cut the title decodes out of 0s and 1s, left to right, while the slate is up
    const decode = (el) => {
      if (!el || !MOTION) return;
      const txt = el.dataset.text || '';
      cancelAnimationFrame(el._raf);
      const t0 = performance.now();
      const D = 300 + Math.min(420, txt.length * 9);
      const step = (now) => {
        const k = clamp((now - t0) / D, 0, 1);
        const n = Math.floor(k * txt.length);
        let rest = '';
        for (let i = n; i < txt.length; i++) rest += txt[i] === ' ' ? ' ' : Math.random() < 0.5 ? '0' : '1';
        el.innerHTML = esc(txt.slice(0, n)) + (rest ? `<span class="exp__bits">${rest}</span>` : '');
        if (k < 1) el._raf = requestAnimationFrame(step);
      };
      el._raf = requestAnimationFrame(step);
    };
    const clap = (it) => {
      it.classList.remove('is-clap'); void it.offsetWidth; it.classList.add('is-clap');
      decode($('.exp__decode', it));
    };
    // the bulbs nearest the pointer burn brighter
    $$('.exp__text', sec).forEach((t) => t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`);
      t.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
    const cut = (k) => {
      if (k === cur) return;
      items[cur].classList.remove('is-clap');
      cur = k;
      items.forEach((it, j) => it.classList.toggle('is-on', j === k));
      dots.forEach((d, j) => { d.classList.toggle('is-on', j === k); d.setAttribute('aria-current', String(j === k)); });
      if (live) clap(items[k]);
    };
    dots.forEach((d, k) => d.addEventListener('click', () => {
      if (!pinned()) { items[k].scrollIntoView({ behavior: 'auto', block: 'center' }); return; }
      const top = sec.getBoundingClientRect().top + scrollY;
      const run = sec.offsetHeight - innerHeight;
      const y = top + run * Math.min(0.999, (k + 0.08) / n);
      if (state.lenis) state.lenis.scrollTo(y, { immediate: true }); else scrollTo({ top: y, behavior: 'instant' });
    }));
    if (!MOTION) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const isStage = e.target === stage;
      if (pinned() !== isStage) return;
      const it = isStage ? items[cur] : e.target.closest('.exp__item');
      if (e.intersectionRatio >= 0.55) {
        if (isStage) { if (!live) { live = true; clap(it); } }
        else if (!it.classList.contains('is-clap')) clap(it);
      } else if (!e.isIntersecting) {
        if (isStage) { live = false; items.forEach((x) => x.classList.remove('is-clap')); }
        else it.classList.remove('is-clap');
      }
    }), { threshold: [0, 0.55] });
    io.observe(stage);
    pics.forEach((p) => io.observe(p));
    state.onScroll.push(() => {
      if (!pinned()) return;
      const r = sec.getBoundingClientRect();
      const run = sec.offsetHeight - innerHeight;
      const s = clamp(-r.top / Math.max(1, run), 0, 0.9999) * n;
      const k = Math.floor(s);
      cut(k);
      items[k].style.setProperty('--z', (s - k).toFixed(4));
    });
  }

  /* About: the words light up as the paragraph scrolls through the screen */
  function initAbout() {
    const box = $('#about-text');
    if (!box) return;
    const words = $$('.w', box);
    if (!MOTION) { words.forEach((w) => w.classList.add('is-lit')); return; }
    let lit = -1;
    state.onScroll.push(() => {
      const r = box.getBoundingClientRect();
      const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
      const k = Math.round(p * words.length);
      if (k === lit) return;
      words.forEach((w, i) => w.classList.toggle('is-lit', i < k));
      lit = k;
    });
  }

  /* Education: behind the prompt book runs a circuit board, for the field: a processor near the right
     edge with its pins fanned out into traces, a few parts wired in, vias where traces end, and bits,
     0s and 1s, running along the traces as signals. A pointer warms the traces near it. Still under
     reduced motion. */
  function initCircuit() {
    const cv = $('#pcb');
    if (!cv || !cv.getContext) return;
    const box = cv.parentElement;
    const ctx = cv.getContext('2d');
    // the chip carries the nickname, the part in brackets of profile.name, e.g. "Chatrphol (Nine)"
    const nick = (plain(obj(state.data.profile).name).match(/\(([^)]+)\)/) || [])[1] || '';
    const base = doc.createElement('canvas');
    const bx = base.getContext('2d');
    const G = 16;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let traces = [];
    let parts = [];
    let chip = null;
    let pulses = [];
    let col = {};
    let ptr = null;
    let on = false;
    let raf = 0;
    let last = 0;
    let spawnAt = 0;
    let mono = 'monospace';
    const read = () => {
      col = { line: colour('--term-dim') || '#8a857c', hot: colour('--accent') || '#f5ae72', bg: colour('--term-bg') || '#0a0908' };
      mono = colour('--font-mono') || 'monospace';
    };
    const rng = (a) => () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const layout = () => {
      W = box.clientWidth;
      H = box.clientHeight;
      if (W < 60 || H < 60) return false;
      const R = rng(11);
      const C = Math.floor(W / G);
      const Rw = Math.floor(H / G);
      const used = new Uint8Array((C + 1) * (Rw + 1));
      const id = (x, y) => y * (C + 1) + x;
      const free = (x, y) => x >= 1 && y >= 1 && x < C && y < Rw && !used[id(x, y)];
      const take = (x, y) => { used[id(x, y)] = 1; };
      const edge = (x, y) => x <= 1 || y <= 1 || x >= C - 1 || y >= Rw - 1;
      traces = [];
      parts = [];
      const walk = (x, y, steps, viaStart) => {
        const pts = [[x, y]];
        for (const [dx, dy, len] of steps) {
          let k = 0;
          while (k < len) {
            const nx = x + dx;
            const ny = y + dy;
            if (!free(nx, ny)) break;
            if (dx && dy && used[id(nx, y)] && used[id(x, ny)]) break; // would cross a diagonal
            x = nx; y = ny; take(x, y); k++;
          }
          if (k) pts.push([x, y]);
          if (k < len) break;
        }
        if (pts.length < 2) return;
        const px = pts.map(([a, b]) => [a * G, b * G]);
        const segs = [];
        let total = 0;
        for (let i = 1; i < px.length; i++) { const l = Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1]); segs.push(l); total += l; }
        const vias = [];
        if (viaStart) vias.push(px[0]);
        if (!edge(x, y)) vias.push(px[px.length - 1]);
        traces.push({ px, segs, total, vias, glow: 0, flash: -1e9 });
      };

      // the processor and its fan-out
      const S = C > 46 ? 8 : 6;
      const cx = Math.max(2, C - S - Math.max(3, Math.round(C * 0.07)));
      const cy = Math.max(2, Math.round(Rw / 2 - S / 2));
      chip = { x: cx * G, y: cy * G, s: S * G, n: S };
      for (let x = cx; x <= cx + S; x++) for (let y = cy; y <= cy + S; y++) if (x <= C && y <= Rw) take(x, y);
      for (const [dx, dy] of [[-1, 0], [0, -1], [0, 1], [1, 0]]) {
        for (let j = 1; j < S; j++) {
          const o = j - S / 2;
          const px = dx ? (dx < 0 ? cx : cx + S) : cx + j;
          const py = dy ? (dy < 0 ? cy : cy + S) : cy + j;
          const sx = dx ? 0 : Math.sign(o);
          const sy = dy ? 0 : Math.sign(o);
          const steps = [[dx, dy, 2], [dx + sx, dy + sy, Math.abs(o) * 2], [dx, dy, 3 + Math.round(R() * C * 0.55)]];
          if (R() < 0.55) {
            const s2 = R() < 0.5 ? 1 : -1;
            steps.push([dx + (dx ? 0 : s2), dy + (dy ? 0 : s2), 2 + Math.round(R() * 4)], [dx, dy, 4 + Math.round(R() * C * 0.3)]);
          }
          walk(px, py, steps, false);
        }
      }
      // a few parts, wired in
      for (let a = 0; a < 60 && parts.length < Math.max(3, Math.round(C / 9)); a++) {
        const x = 3 + Math.floor(R() * (C - 7));
        const y = 2 + Math.floor(R() * (Rw - 4));
        if (![-1, 0, 1, 2, 3].every((k) => free(x + k, y) && free(x + k, y - 1) && free(x + k, y + 1))) continue;
        [0, 1, 2].forEach((k) => take(x + k, y));
        parts.push({ x: x * G, y: y * G, label: (R() < 0.6 ? 'r' : 'c') + (1 + Math.floor(R() * 32)) });
        const s = R() < 0.5 ? 1 : -1;
        walk(x, y, [[-1, 0, 2 + Math.round(R() * 5)], [-1, s, 1 + Math.round(R() * 3)], [-1, 0, 2 + Math.round(R() * 10)]], false);
        walk(x + 2, y, [[1, 0, 2 + Math.round(R() * 5)], [1, -s, 1 + Math.round(R() * 3)], [1, 0, 2 + Math.round(R() * 10)]], false);
      }
      // loose traces in the gaps
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let a = 0; a < Math.round(C * 1.2); a++) {
        const x = 1 + Math.floor(R() * (C - 1));
        const y = 1 + Math.floor(R() * (Rw - 1));
        if (!free(x, y)) continue;
        take(x, y);
        const [dx, dy] = dirs[Math.floor(R() * 4)];
        const s = R() < 0.5 ? 1 : -1;
        walk(x, y, [[dx, dy, 3 + Math.round(R() * 9)], [dx + (dx ? 0 : s), dy + (dy ? 0 : s), 1 + Math.round(R() * 3)], [dx, dy, 3 + Math.round(R() * 12)]], true);
      }
      return true;
    };

    const path = (c, t) => { c.beginPath(); t.px.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
    const drawBase = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = base.width = Math.round(W * dpr);
      cv.height = base.height = Math.round(H * dpr);
      const c = bx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.strokeStyle = col.line;
      c.lineWidth = 1.2;
      c.globalAlpha = 0.34;
      traces.forEach((t) => { path(c, t); c.stroke(); });
      c.globalAlpha = 0.5;
      traces.forEach((t) => t.vias.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fillStyle = col.bg; c.fill(); c.stroke(); }));
      // parts: two pads and a body
      parts.forEach((p) => {
        c.globalAlpha = 0.5;
        c.fillStyle = col.line;
        c.fillRect(p.x - 3, p.y - 4, 6, 8);
        c.fillRect(p.x + 2 * G - 3, p.y - 4, 6, 8);
        c.strokeRect(p.x + 6, p.y - 5, 2 * G - 12, 10);
        c.globalAlpha = 0.4;
        c.font = `10px ${mono}`;
        c.textAlign = 'center';
        c.fillText(p.label, p.x + G, p.y - 10);
      });
      // the processor
      if (chip) {
        const { x, y, s, n } = chip;
        c.globalAlpha = 0.55;
        c.fillStyle = col.line;
        for (let j = 1; j < n; j++) {
          c.fillRect(x - 5, y + j * G - 1.5, 10, 3);
          c.fillRect(x + s - 5, y + j * G - 1.5, 10, 3);
          c.fillRect(x + j * G - 1.5, y - 5, 3, 10);
          c.fillRect(x + j * G - 1.5, y + s - 5, 3, 10);
        }
        c.fillStyle = col.bg;
        c.beginPath();
        c.roundRect ? c.roundRect(x + 4, y + 4, s - 8, s - 8, 6) : c.rect(x + 4, y + 4, s - 8, s - 8);
        c.fill();
        c.stroke();
        c.strokeRect(x + 14, y + 14, s - 28, s - 28);
        c.beginPath();
        c.arc(x + 12, y + 12, 2.4, 0, Math.PI * 2);
        c.fillStyle = col.line;
        c.fill();
        c.globalAlpha = 0.6;
        c.font = `500 ${Math.round(s * 0.15)}px ${mono}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        if (nick) c.fillText(nick.trim(), x + s / 2, y + s / 2 - s * 0.05);
        c.globalAlpha = 0.4;
        c.font = `${Math.max(9, Math.round(s * 0.08))}px ${mono}`;
        c.fillText('u1', x + s / 2, y + s / 2 + s * 0.14);
        c.textBaseline = 'alphabetic';
      }
      c.globalAlpha = 1;
    };

    const pointAt = (t, d) => {
      d = clamp(d, 0, t.total);
      for (let i = 0; i < t.segs.length; i++) {
        const l = t.segs[i];
        if (d <= l || i === t.segs.length - 1) {
          const k = l ? d / l : 0;
          const [x0, y0] = t.px[i];
          const [x1, y1] = t.px[i + 1];
          return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
        }
        d -= l;
      }
      return t.px[0];
    };
    const spawn = (t = traces[Math.floor(Math.random() * traces.length)], d = 0) => {
      if (!t || t.total < G * 3) return;
      pulses.push({ t, d, v: 70 + Math.random() * 90, rev: Math.random() < 0.4, bit: Math.random() < 0.5 ? '0' : '1' });
    };
    const near = (x, y, t) => {
      let best = 1e9;
      for (let i = 1; i < t.px.length; i++) {
        const [ax, ay] = t.px[i - 1];
        const [bx2, by] = t.px[i];
        const vx = bx2 - ax;
        const vy = by - ay;
        const k = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
        best = Math.min(best, Math.hypot(x - ax - vx * k, y - ay - vy * k));
      }
      return best;
    };

    const frame = (now) => {
      raf = 0;
      if (!on) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0, W, H);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // traces warmed by the pointer
      ctx.strokeStyle = col.hot;
      ctx.lineWidth = 1.4;
      traces.forEach((t) => {
        const want = ptr ? clamp(1 - near(ptr[0], ptr[1], t) / 70, 0, 1) : 0;
        t.glow += (want - t.glow) * 0.12;
        if (t.glow < 0.02) return;
        ctx.globalAlpha = t.glow * 0.55;
        path(ctx, t);
        ctx.stroke();
        if (want > 0.6 && Math.random() < 0.02 && pulses.length < 16) spawn(t);
      });
      // signals
      if (now > spawnAt && pulses.length < 9) { spawn(); spawnAt = now + 240 + Math.random() * 520; }
      ctx.font = `500 11px ${mono}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      pulses = pulses.filter((p) => {
        p.d += p.v * dt;
        if (p.d >= p.t.total) { p.t.flash = now; return false; }
        const at = (d) => pointAt(p.t, p.rev ? p.t.total - d : d);
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) { const [x, y] = at(p.d - 34 + (34 * k) / 6); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        const [x, y] = at(p.d);
        ctx.globalAlpha = 1;
        ctx.fillStyle = col.bg;
        ctx.fillRect(x - 5, y - 7, 10, 14);
        ctx.fillStyle = col.hot;
        ctx.shadowColor = col.hot;
        ctx.shadowBlur = 8;
        ctx.fillText(p.bit, x, y + 0.5);
        ctx.shadowBlur = 0;
        return true;
      });
      // a via blinks when a signal lands on it
      traces.forEach((t) => {
        const a = 1 - (now - t.flash) / 500;
        if (a <= 0 || !t.vias.length) return;
        const [x, y] = t.vias[t.vias.length - 1];
        ctx.globalAlpha = a * 0.9;
        ctx.beginPath();
        ctx.arc(x, y, 3.2 + (1 - a) * 4, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    const still = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0, W, H);
    };
    const start = () => { if (MOTION && on && !raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const rebuild = () => {
      read();
      if (!layout()) return;
      pulses = [];
      drawBase();
      if (MOTION) start(); else still();
    };

    rebuild();
    let rt = 0;
    new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(rebuild, 160); }).observe(box);
    addEventListener('themechange', () => { read(); drawBase(); if (!MOTION) still(); });
    if (!MOTION) return;
    let first = true;
    new IntersectionObserver((es) => es.forEach((e) => {
      on = e.isIntersecting;
      if (on && first) { first = false; for (let i = 0; i < 6; i++) spawn(undefined, Math.random() * 60); }
      start();
    })).observe(box);
    doc.addEventListener('visibilitychange', () => { on = !doc.hidden && box.getBoundingClientRect().bottom > 0 && box.getBoundingClientRect().top < innerHeight; start(); });
    box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; });
    box.addEventListener('pointerleave', () => { ptr = null; });
  }

  /* Things rise once as they arrive; the prompt book types its lines */
  function initReveal() {
    if (!MOTION) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-rise], .term, .credits').forEach((el) => io.observe(el));
    $$('.term').forEach((t) => $$('.t-l', t).forEach((l, i) => l.style.setProperty('--i', i)));
    // footlights: one step per bulb, so they come up one after another
    const lights = $$('.lights');
    const count = () => lights.forEach((l) => l.style.setProperty('--steps', Math.max(1, Math.ceil(l.offsetWidth / (innerWidth <= 600 ? 56 : 84)))));
    count();
    addEventListener('resize', count);
    const lio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-on');
      lio.unobserve(e.target);
    }), { rootMargin: '0px 0px -18% 0px' });
    lights.forEach((l) => lio.observe(l));
    $$('.credits li').forEach((l, i) => l.style.setProperty('--i', i));
  }

  /* Activities: the stage on the left shows one activity at a time. Pick one from the strip under the
     stage or from the running order, step with prev / next, or press play and the show runs itself.
     Scrolling still works: the row that crosses the middle of the screen takes the stage. Every change
     is a scene change: the curtain closes, the set is swapped, the curtain opens. */
  function initActivities() {
    const list = $('#acts');
    if (!list) return;
    const sec = $('#activities');
    const rows = $$('.act-row', list);
    const picks = rows.map((r) => $('.act-row__pick', r));
    const stage = $('#stage');
    const pics = $$('.stage__pic', stage);
    const chips = $$('.desk__chip');
    const strip = $('.desk__strip');
    const text = $('#stage-text');
    const count = $('#act-count');
    const live = $('#act-live');
    const playBtn = $('#act-play');
    const bar = $('#stage-run');
    const HOLD = 4200;
    const mq = matchMedia('(min-width: 56.25rem)');
    let vis = rows.map((_, i) => i);
    let want = 0;
    let shown = 0;
    let busy = false;
    let playing = false;
    let timer = 0;
    let line = 0;

    const show = (i) => {
      shown = i;
      pics.forEach((p) => p.classList.toggle('is-on', Number(p.dataset.i) === i));
      text.innerHTML = stageText(i);
      text.classList.remove('is-swap'); void text.offsetWidth; text.classList.add('is-swap');
    };
    const change = async () => {
      if (busy) return;
      busy = true;
      stage.classList.add('is-shut');
      await wait(260);
      show(want);
      stage.classList.remove('is-shut');
      await wait(380);
      busy = false;
      if (want !== shown) change();
    };
    const set = (i, force = false) => {
      if (i === undefined || (i === want && !force)) return;
      want = i;
      rows.forEach((r, k) => r.classList.toggle('is-on', k === i));
      picks.forEach((b, k) => b && b.setAttribute('aria-pressed', String(k === i)));
      chips.forEach((c, k) => c.classList.toggle('is-on', k === i));
      count.textContent = `${pad2(vis.indexOf(i) + 1)} / ${pad2(vis.length)}`;
      if (want === shown) return;
      if (MOTION) change(); else show(i);
    };
    // step through the activities that pass the filter
    const step = (d) => { const j = Math.max(0, vis.indexOf(want)); set(vis[(j + d + vis.length) % vis.length]); };
    const say = () => { live.textContent = `On stage: ${picks[want]?.textContent || ''}`; };

    const run = () => {
      bar.classList.remove('is-go'); void bar.offsetWidth; bar.classList.add('is-go');
      clearTimeout(timer);
      timer = setTimeout(() => { step(1); run(); }, HOLD);
    };
    const play = (on) => {
      playing = on;
      playBtn.setAttribute('aria-pressed', String(on));
      playBtn.textContent = on ? 'stop the show' : 'play the show';
      stage.classList.toggle('is-running', on);
      clearTimeout(timer);
      bar.classList.remove('is-go');
      if (on) run();
    };
    bar.style.setProperty('--hold', `${HOLD}ms`);
    const pick = (i) => { if (playing) play(false); set(i); say(); };
    const move = (d) => { if (playing) play(false); step(d); say(); };

    // the whole ticket is the button; its link still opens on its own
    rows.forEach((r, k) => r.addEventListener('click', (e) => { if (!e.target.closest('a, .act-row__cue')) pick(k); }));
    $$('.act-row__cue', list).forEach((b) => b.addEventListener('click', () => state.cueTo?.(Number(b.dataset.cue))));
    chips.forEach((c, k) => c.addEventListener('click', () => pick(k)));
    $('#act-prev').addEventListener('click', () => move(-1));
    $('#act-next').addEventListener('click', () => move(1));
    playBtn.addEventListener('click', () => { if (playing) play(false); else { play(true); step(1); say(); } });
    rows.forEach((r, k) => r.addEventListener('focusin', () => { if (!playing) set(k); }));

    // the type filter: tickets, the strip and the count keep to the chosen type
    const types = $$('.afilter .chip', sec);
    types.forEach((c) => c.addEventListener('click', () => {
      const cat = c.dataset.acat;
      types.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      vis = rows.map((r, i) => (cat === '*' || r.dataset.cat === cat ? i : -1)).filter((i) => i >= 0);
      rows.forEach((r, i) => { r.hidden = !vis.includes(i); });
      chips.forEach((ch, i) => { ch.hidden = !vis.includes(i); });
      strip.style.setProperty('--n', vis.length);
      if (playing) play(false);
      line = vis[0];
      set(vis[0], true);
      const top = $('.act', sec).getBoundingClientRect().top;
      if (top < 0) {
        const y = top + scrollY - 96;
        if (state.lenis) state.lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y);
      }
    }));

    // from a project card: put activity i on stage and bring its ticket to the reading line
    let hold = false;
    state.actTo = (i) => {
      if (!rows[i]) return;
      if (!vis.includes(i)) types.find((c) => c.dataset.acat === '*')?.click();
      if (playing) play(false);
      hold = true;
      line = i;
      set(i);
      say();
      const y = rows[i].getBoundingClientRect().top + scrollY - (mq.matches ? innerHeight * 0.55 - 28 : 96);
      glide(y, () => { hold = false; picks[i]?.focus({ preventScroll: true }); });
    };

    // the show stops when it leaves the screen
    new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting && playing) play(false); })).observe(sec);

    // scrolling: only a new ticket under the middle line takes the stage, so a pick holds until you scroll on
    state.onScroll.push(() => {
      if (!mq.matches || hold) return;
      const y = innerHeight * 0.55;
      let best = vis[0];
      vis.forEach((k) => { if (rows[k].getBoundingClientRect().top < y) best = k; });
      if (best === line) return;
      line = best;
      if (playing) play(false);
      set(best);
    });
  }

  /* The header: a soft follow spot glides to the link under the pointer and rests on the section you
     are in, and along its bottom edge the show's running time fills, a bulb for each section lit once
     you reach it. */
  function initNav() {
    const nav = $('.nav');
    const box = $('#nav-links');
    const links = $$('a', box);
    const secs = links.map((a) => doc.getElementById(a.getAttribute('href').slice(1)));
    const spot = doc.createElement('span');
    spot.className = 'nav__spot';
    spot.setAttribute('aria-hidden', 'true');
    box.prepend(spot);
    const time = doc.createElement('div');
    time.className = 'nav__time';
    time.setAttribute('aria-hidden', 'true');
    time.innerHTML = `<i></i>${links.map(() => '<b></b>').join('')}`;
    nav.appendChild(time);
    const fill = $('i', time);
    const bulbs = $$('b', time);
    let active = -1;
    let hover = -1;
    const place = () => {
      const k = hover >= 0 ? hover : active;
      if (k < 0 || !links[k].offsetWidth) { spot.style.opacity = '0'; return; }
      const a = links[k];
      spot.style.opacity = '1';
      spot.style.transform = `translateX(${a.offsetLeft - 18}px) scaleX(${(a.offsetWidth + 36) / 100})`;
    };
    links.forEach((a, k) => {
      a.addEventListener('pointerenter', () => { hover = k; place(); });
      a.addEventListener('focus', () => { hover = k; place(); });
      a.addEventListener('blur', () => { hover = -1; place(); });
    });
    box.addEventListener('pointerleave', () => { hover = -1; place(); });
    addEventListener('resize', place);
    const marks = secs.map(() => 0);
    state.onScroll.push(() => {
      const H = Math.max(1, doc.documentElement.scrollHeight - innerHeight);
      const y = scrollY;
      fill.style.transform = `scaleX(${clamp(y / H, 0, 1).toFixed(4)})`;
      let k = -1;
      secs.forEach((sct, j) => {
        if (!sct) return;
        const at = sct.getBoundingClientRect().top + y - innerHeight * 0.4;
        const m = clamp(at / H, 0, 1);
        if (Math.abs(m - marks[j]) > 0.0005) { marks[j] = m; bulbs[j].style.left = `${(m * 100).toFixed(2)}%`; }
        const past = y >= at;
        bulbs[j].classList.toggle('is-lit', past);
        if (past) k = j;
      });
      if (k === active) return;
      active = k;
      links.forEach((a, j) => (j === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      place();
    });
  }

  function initTheme() {
    const b = $('#theme');
    const sync = () => {
      const light = root.classList.contains('light');
      b.setAttribute('aria-pressed', String(light));
      b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      $('meta[name="theme-color"]').setAttribute('content', light ? '#f1ede6' : '#0e0d0c');
    };
    sync();
    b.addEventListener('click', () => {
      root.classList.toggle('light');
      try { localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark'); } catch (e) {}
      sync();
      dispatchEvent(new Event('themechange'));
    });
  }

  function initScroll() {
    const run = () => state.onScroll.forEach((f) => f());
    if (MOTION && window.Lenis) {
      const lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
      state.lenis = lenis;
      lenis.on('scroll', run);
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      // in-page links glide
      doc.addEventListener('click', (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute('href').slice(1);
        const t = id ? doc.getElementById(id) : null;
        if (!t && id !== 'top') return;
        e.preventDefault();
        // a pinned section keeps its own room under the bar, so it is met right at its top
        const off = id === 'top' || t.classList.contains('is-pinned') ? 0 : -72;
        lenis.scrollTo(id === 'top' ? 0 : t, { offset: off, duration: 1.2 });
        history.replaceState(null, '', `#${id}`);
      });
    } else {
      let q = false;
      addEventListener('scroll', () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; run(); }); }, { passive: true });
    }
    addEventListener('resize', run);
    run();
  }

  /* First visit: the house is dark behind a closed curtain that counts the load, then parts */
  async function countIn(ready) {
    const el = $('#loader');
    if (!root.classList.contains('intro')) { el.remove(); return ready; }
    const n = $('#loader-n');
    const t0 = performance.now();
    let done = false;
    ready.then(() => { done = true; }, () => { done = true; });
    await new Promise((res) => {
      const step = (now) => {
        const k = clamp((now - t0) / 1300, 0, done ? 1 : 0.86);
        n.textContent = String(Math.round(k * 100));
        if (k >= 1) res(); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    return ready;
  }
  async function openCurtain() {
    const el = $('#loader');
    if (!el) { requestAnimationFrame(() => root.classList.add('is-ready')); return; }
    el.classList.add('is-up');
    await wait(260);
    root.classList.add('is-ready');
    await wait(1000);
    el.remove();
  }

  async function initGithubStats() {
    const els = $$('[data-github]');
    if (!els.length) return;
    const m = arr(state.data.socials).map((s) => str(obj(s).url).match(/github\.com\/([^/?#]+)/i)).find(Boolean);
    if (!m) return;
    const user = encodeURIComponent(m[1]);
    const getJSON = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))));
    const sources = {
      repos: () => getJSON(`https://api.github.com/users/${user}`).then((d) => d.public_repos),
      contributions: () => getJSON(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`).then((d) => Number(obj(d.total).lastYear)),
    };
    await Promise.all(Object.keys(sources).map(async (k) => {
      const t = els.filter((el) => el.dataset.github === k);
      if (!t.length) return;
      try { const v = await sources[k](); if (Number.isFinite(v)) t.forEach((el) => (el.textContent = v.toLocaleString('en-US'))); } catch (e) { /* the number from content.yml stays */ }
    }));
  }

  async function boot() {
    state.onScroll = [];
    let data;
    try {
      data = await countIn(loadContent());
    } catch (err) {
      $('#loader')?.remove();
      showError(err);
      return;
    }
    render(data);
    initTheme();
    initAscii();
    initClock();
    initMarquee();
    initWork();
    initPasses();
    initExperiences();
    initAbout();
    initCircuit();
    initActivities();
    initReveal();
    initNav();
    initScroll();
    initGithubStats();
    openCurtain();
    if (location.hash.length > 1) {
      const t = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(() => (state.lenis ? state.lenis.scrollTo(t, { immediate: true, offset: -72 }) : t.scrollIntoView()), 50);
    }
  }

  boot();
})();
