/* ==========================================================================
   Chatrphol's portfolio: the console, on a stage
   Warm near-black, light grotesk heads with a serif-italic turn, a stage manager's
   cues for labels, and motion: a curtain that parts on the first visit, smooth
   scroll, a portrait under a follow spot, a pinned cue stack of projects, a
   word-by-word about, a prompt book that types, activities that take the stage.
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
      if (el.dataset.full && el.getAttribute('src') !== el.dataset.full) { el.src = el.dataset.full; return; }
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

  /* a project as a file: a slug of its title, the extension of its main language */
  const EXT = [[/python|pandas|streamlit|scikit|pytorch|langchain/i, 'py'], [/java\b|javafx/i, 'java'], [/sql/i, 'sql'], [/javascript|html|css/i, 'js'], [/matlab/i, 'm'], [/\br\b/i, 'r']];
  const asFile = (p) => {
    const words = plain(p.title).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w && !/^(with|for|of|the|and|a|an|in|on|to)$/.test(w));
    const slug = words.slice(0, 3).join('-') || 'project';
    const hay = p.tags.join(' ');
    const hit = EXT.find(([re]) => re.test(hay));
    return `${slug}.${hit ? hit[1] : 'md'}`;
  };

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
        tags: arr(p.tags).map(plain).filter(Boolean),
        featured: truthy(p.featured),
      }))
      .filter((p) => p.title);

  const state = { data: {}, lenis: null };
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

  function renderNav(sections, profile) {
    const name = plain(profile.name);
    const m = name.match(/^(.*?)\s*(\(.*\))$/);
    $('#nav-mark').innerHTML = m ? `${esc(m[1])} <em>${esc(m[2])}</em>` : esc(name || 'Portfolio');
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

  function renderWork(d) {
    d = obj(d);
    const items = normItems(d.items);
    if (!items.length) return '';
    const files = items.map(asFile);
    state.work = items.map((p) => ({ years: p.years.map(String), cat: p.category }));
    const years = [...new Set(items.flatMap((p) => p.years))].sort((a, b) => a - b);
    const cats = [...new Set([...arr(d.categories).map(str), ...items.map((p) => p.category)].filter(Boolean))];
    const chip = (attr, v, label, n) => `<button class="chip" type="button" ${attr}="${esc(v)}" aria-pressed="${v === '*'}">${esc(label)}<sup>${n}</sup></button>`;
    const filters = `
      <div class="pfilter" id="pfilter">
        ${years.length > 1 ? `<div class="pfilter__row" role="group" aria-label="Filter projects by year"><span class="mono label">year</span>${chip('data-year', '*', L('all', 'All'), items.length)}${years.map((y) => chip('data-year', String(y), String(y), items.filter((p) => p.years.includes(y)).length)).join('')}</div>` : ''}
        ${cats.length > 1 ? `<div class="pfilter__row" role="group" aria-label="Filter projects by type"><span class="mono label">type</span>${chip('data-cat', '*', L('all', 'All'), items.length)}${cats.map((c) => chip('data-cat', c, c, items.filter((p) => p.category === c).length)).join('')}</div>` : ''}
      </div>`;
    const tabs = items
      .map((p, i) => `<button class="tab" type="button" role="tab" id="tab-${i}" aria-controls="file-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${i}"><span class="tab__q">${pad2(i + 1)}</span><span class="tab__file">${esc(files[i])}</span><span class="tab__go" aria-hidden="true">go</span></button>`)
      .join('');
    const panes = items
      .map((p, i) => {
        const rows = [
          ['type', p.team.join(', ')],
          ['category', p.category],
          ['when', p.year],
          ['stack', p.tags.join(', ')],
        ].filter(([, v]) => v);
        // the live project and its repository: a github.com link in `link` counts as the repository
        const live = p.link && !isGitHub(p.link) ? p.link : '';
        const repo = p.github || (isGitHub(p.link) ? p.link : '');
        const acts = [
          live ? `<a class="pill pill--fill pill--sm" href="${esc(live)}"${ext(live)}>${esc(p.link_text || L('visit_project', 'View live project'))} ${OUT}</a>` : '',
          repo ? `<a class="pill pill--line pill--sm" href="${esc(repo)}"${ext(repo)}>${GH} ${esc(L('github_repo', 'GitHub'))}</a>` : '',
        ].filter(Boolean);
        let n = 1;
        const ln = () => `<span class="ln">${n++}</span>`;
        return `
      <article class="file" role="tabpanel" id="file-${i}" aria-labelledby="tab-${i}"${i === 0 ? '' : ' hidden'}>
        <div class="file__code">
          <p class="mono cm">${ln()}// cue ${pad2(i + 1)}</p>
          <div class="file__row">${ln()}<h3 class="file__title">${esc(p.title)}</h3></div>
          ${plain(p.description) ? `<div class="file__row">${ln()}<div class="file__desc">${paragraphs(p.description)}</div></div>` : ''}
          <dl class="file__meta mono">${rows.map(([k, v]) => `<div>${ln()}<dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          ${acts.length ? `<div class="file__row">${ln()}<p class="file__acts">${acts.join('')}</p></div>` : ''}
        </div>
        <div class="file__preview">
          <p class="mono cm">// on stage</p>
          <div class="file__shot" data-media>${p.image ? img(p.image, 'lg', p.title, 'loading="lazy"') : ''}<span class="file__type" aria-hidden="true">${esc(files[i])}</span></div>
        </div>
      </article>`;
      })
      .join('');
    return `
<section class="work" id="work" aria-labelledby="work-h" style="--n:${items.length}">
  <div class="work__pin">
    <div class="wrap">
      <div class="head">
        <div>
          ${cue((plain(d.menu) || 'projects').toLowerCase())}
          <h2 class="h2" id="work-h" data-rise>${turn(d.title || 'Projects')}</h2>
        </div>
        ${plain(d.subtitle) ? `<p class="head__aside">${esc(plain(d.subtitle))}</p>` : ''}
      </div>
      ${filters}
      <div class="ide">
        <div class="ide__side">
          <p class="ide__side-h mono"><span>cue stack</span><span id="ide-total">${pad2(items.length)} cues</span></p>
          <div class="ide__tabs" role="tablist" aria-label="Projects">${tabs}</div>
        </div>
        <div class="ide__body">${panes}</div>
        <div class="ide__status mono">
          <span id="ide-branch">standby · ${esc(files[0])}</span>
          <span class="ide__progress">
            <button class="ide__step" type="button" id="ide-prev" aria-label="Previous project" disabled>← prev</button>
            <span id="ide-count" aria-live="polite">01 / ${pad2(items.length)}</span>
            <button class="ide__step" type="button" id="ide-next" aria-label="Next project">next →</button>
            <span class="ide__bar"><span id="ide-fill"></span></span>
            <span class="ide__hint">or scroll</span>
            <a href="#experiences" class="ide__skip">skip</a>
          </span>
        </div>
      </div>
    </div>
  </div>
</section>`;
  }

  /* Experience: scenes that open through an iris, the way a silent-film scene does, one after another */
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
            <div class="exp__pic" data-media style="--o:1">
              <span class="exp__glyph" aria-hidden="true">${esc(firstGlyph(p.title))}</span>
              ${img(p.image, 'lg', p.title, 'loading="lazy"')}
            </div>
            <div class="exp__text">
              <p class="exp__cap mono"><span>scene ${pad2(i + 1)}</span>${p.category ? `<span>${esc(p.category.toLowerCase())}</span>` : ''}</p>
              <h3 class="exp__title">${esc(p.title)}</h3>
              <p class="exp__when mono">${esc(p.year)}</p>
              ${plain(p.description) ? `<div class="exp__desc">${paragraphs(p.description)}</div>` : ''}
              ${p.link ? `<a class="exp__link" href="${esc(p.link)}"${ext(p.link)}>${esc(p.link_text || L('open_project', 'View'))} ${OUT}</a>` : ''}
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
      if (plain(x.detail)) lines.push(`  <span class="cm"># ${esc(plain(x.detail))}</span>`);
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
    <pre class="term__body mono" id="term"><span class="t-l"><span class="t-p">$</span> cat education.log</span>
${lines.map((l) => `<span class="t-l">${l}</span>`).join('\n')}<span class="t-l"><span class="t-p">$</span> <span class="caret" aria-hidden="true"></span></span></pre>
  </div>
</section>`;
  }

  /* Activities: the list scrolls on the right; the stage on the left shows the one in the light */
  const stageText = (i) => {
    const a = (state.acts || [])[i];
    if (!a) return '';
    return `<p class="stage__head mono">${a.head}</p><h3 class="stage__title">${a.title}</h3>${a.meta ? `<p class="stage__meta mono">${a.meta}</p>` : ''}<div class="stage__words">${a.words}</div>`;
  };

  function renderActivities(d) {
    d = obj(d);
    const items = normItems(d.items);
    if (!items.length) return '';
    const n = items.length;
    const words = (p) => paragraphs(p.details || p.description);
    const tags = (p) => (p.tags.length ? `<p class="mono act-tags">${p.tags.map((t) => `<span>#${esc(t.toLowerCase().replace(/\s+/g, '-'))}</span>`).join(' ')}</p>` : '');
    state.acts = items.map((p, i) => ({
      head: `${pad2(i + 1)} / ${pad2(n)}${p.category ? ` · ${esc(p.category.toLowerCase())}` : ''}`,
      title: esc(p.title),
      meta: [p.year, p.team.join(', ')].filter(Boolean).map(esc).join(' · '),
      words: words(p) + tags(p),
    }));
    return `
<section class="wrap sec" id="activities" aria-labelledby="act-h">
  <div class="head">
    <div>
      ${cue((plain(d.menu) || 'activities').toLowerCase())}
      <h2 class="h2" id="act-h" data-rise>${turn(d.title || 'Activities')}</h2>
    </div>
    ${plain(d.subtitle) ? `<p class="head__aside">${esc(plain(d.subtitle))}</p>` : ''}
  </div>
  <div class="act">
    <div class="act__stage" aria-hidden="true">
      <div class="stage">
        <div class="stage__pics">
          ${items
            .map(
              (p, i) => `<div class="stage__pic${i === 0 ? ' is-on' : ''}" data-i="${i}"${p.image ? ' data-media' : ''}><span class="stage__glyph">${esc(firstGlyph(p.title))}</span>${p.image ? img(p.image, 'lg', '', 'loading="lazy"') : ''}</div>`
            )
            .join('')}
        </div>
        <div class="stage__valance"></div>
        <div class="stage__spot"></div>
      </div>
      <div class="stage__text" id="stage-text">${stageText(0)}</div>
    </div>
    <ol class="acts" id="acts">
      ${items
        .map(
          (p, i) => `
      <li class="act-row${i === 0 ? ' is-on' : ''}" data-i="${i}">
        <span class="act-row__n mono" aria-hidden="true">${pad2(i + 1)}</span>
        <div class="act-row__main">
          <p class="act-row__when mono">${esc(p.year)}${p.category ? ` · ${esc(p.category.toLowerCase())}` : ''}</p>
          <h3 class="act-row__title">${esc(p.title)}</h3>
          ${p.team.length ? `<p class="act-row__team">${esc(p.team.join(', '))}</p>` : ''}
          <div class="act-row__more">
            ${p.image ? `<div class="act-row__pic" data-media>${img(p.image, 'sm', p.title, 'loading="lazy"')}</div>` : ''}
            <div class="act-row__words">${words(p)}${tags(p)}</div>
          </div>
          ${p.link ? `<a class="act-row__link" href="${esc(p.link)}"${ext(p.link)}>${esc(p.link_text || L('open_project', 'View'))} ${OUT}</a>` : ''}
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
      ['work', renderWork(data.projects), data.projects],
      ['experiences', renderExperiences(data.experiences), data.experiences],
      ['about', renderAbout(data.about, profile, socials), data.about],
      ['education', renderEducation(data.education), data.education],
      ['activities', renderActivities(data.activities), data.activities],
      ['', renderContact(profile, data.footer, socials)],
    ].filter(([, html]) => html);
    $('#main').innerHTML = parts.map(([, html]) => html).join('');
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

  /* The projects as a cue stack: filter by year and type, step with prev and next, click or use the
     arrow keys; on a wide screen the section holds still while scrolling calls one cue after the next */
  function initWork() {
    const sec = $('#work');
    if (!sec) return;
    const tabs = $$('.tab', sec);
    const panes = $$('.file', sec);
    const list = $('.ide__tabs', sec);
    const prev = $('#ide-prev');
    const next = $('#ide-next');
    const meta = state.work || [];
    const files = tabs.map((t) => $('.tab__file', t).textContent);
    const filt = { year: '*', cat: '*' };
    let vis = tabs.map((_, i) => i);
    let cur = 0;
    const at = () => Math.max(0, vis.indexOf(cur));
    const show = (i, { focus = false, force = false } = {}) => {
      if (!vis.includes(i)) i = vis[0];
      if (i === cur && !focus && !force) return;
      cur = i;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      panes.forEach((p, k) => { p.hidden = k !== i; });
      panes[i].classList.remove('is-in'); void panes[i].offsetWidth; panes[i].classList.add('is-in');
      const j = at();
      $('#ide-count').textContent = `${pad2(j + 1)} / ${pad2(vis.length)}`;
      $('#ide-branch').textContent = `standby · ${files[i]}`;
      $('#ide-fill').style.transform = `scaleX(${(j + 1) / vis.length})`;
      prev.disabled = j === 0;
      next.disabled = j === vis.length - 1;
      if (focus) tabs[i].focus({ preventScroll: true });
      if (list.scrollWidth > list.clientWidth + 2) list.scrollTo({ left: tabs[i].offsetLeft - 16, behavior: MOTION ? 'smooth' : 'auto' });
    };
    const pinned = () => MOTION && sec.classList.contains('is-pinned');
    const scrollToCue = (j, immediate = false) => {
      const top = sec.getBoundingClientRect().top + scrollY;
      const run = sec.offsetHeight - innerHeight;
      const y = top + run * ((j + 0.5) / vis.length);
      if (state.lenis) state.lenis.scrollTo(y, immediate ? { immediate: true } : { duration: 0.9 });
      else scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
    };
    // go to the j-th visible cue
    const go = (j, focus = false) => {
      j = clamp(j, 0, vis.length - 1);
      if (pinned()) scrollToCue(j);
      show(vis[j], { focus });
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => go(vis.indexOf(i))));
    prev.addEventListener('click', () => go(at() - 1));
    next.addEventListener('click', () => go(at() + 1));
    list.addEventListener('keydown', (e) => {
      const k = tabs.indexOf(doc.activeElement);
      const from = k >= 0 && vis.includes(k) ? vis.indexOf(k) : at();
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(from + 1, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(from - 1, true); }
      if (e.key === 'Home') { e.preventDefault(); go(0, true); }
      if (e.key === 'End') { e.preventDefault(); go(vis.length - 1, true); }
    });

    // filters: a year and a type; a chip that would leave nothing is switched off
    const chips = $$('.chip', sec);
    const fits = (m, year, cat) => (year === '*' || m.years.includes(year)) && (cat === '*' || m.cat === cat);
    const apply = () => {
      vis = meta.map((m, i) => (fits(m, filt.year, filt.cat) ? i : -1)).filter((i) => i >= 0);
      tabs.forEach((t, i) => { t.hidden = !vis.includes(i); });
      chips.forEach((c) => {
        const year = c.dataset.year, cat = c.dataset.cat;
        const n = year !== undefined ? meta.filter((m) => fits(m, year, filt.cat)).length : meta.filter((m) => fits(m, filt.year, cat)).length;
        const on = year !== undefined ? filt.year === year : filt.cat === cat;
        $('sup', c).textContent = n;
        c.setAttribute('aria-pressed', String(on));
        c.disabled = !n && !on;
      });
      sec.style.setProperty('--n', vis.length);
      $('#ide-total').textContent = `${pad2(vis.length)} cues`;
      show(vis[0], { force: true });
      if (pinned() && sec.getBoundingClientRect().top < 0) {
        const top = sec.getBoundingClientRect().top + scrollY;
        state.lenis ? state.lenis.scrollTo(top, { immediate: true }) : scrollTo(0, top);
      }
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      if (c.dataset.year !== undefined) filt.year = c.dataset.year;
      else filt.cat = c.dataset.cat;
      apply();
    }));
    if (chips.length) apply();
    else show(0, { force: true });

    const mq = matchMedia('(min-width: 64rem) and (min-height: 640px)');
    const setPin = () => sec.classList.toggle('is-pinned', MOTION && mq.matches && tabs.length > 1);
    setPin();
    mq.addEventListener('change', setPin);
    state.onScroll.push(() => {
      if (!pinned() || vis.length < 2) return;
      const r = sec.getBoundingClientRect();
      const run = sec.offsetHeight - innerHeight;
      const p = clamp(-r.top / Math.max(1, run), 0, 0.9999);
      show(vis[Math.floor(p * vis.length)]);
    });
  }

  /* Experience: on a wide screen the section holds still and each next scene opens through a circle
     over the last one, zooming out as it opens, while the one behind it pushes in. Elsewhere every
     picture opens from a circle as it scrolls into view. The round buttons jump to a scene. */
  function initExperiences() {
    const sec = $('#experiences');
    if (!sec) return;
    const items = $$('.exp__item', sec);
    const pics = items.map((it) => $('.exp__pic', it));
    const dots = $$('.exp__dot', sec);
    const n = items.length;
    const mq = matchMedia('(min-width: 64rem) and (min-height: 640px)');
    const setPin = () => sec.classList.toggle('is-pinned', MOTION && mq.matches && n > 1);
    setPin();
    mq.addEventListener('change', setPin);
    let cur = 0;
    const setOn = (k) => {
      if (k === cur) return;
      cur = k;
      items.forEach((it, j) => it.classList.toggle('is-on', j === k));
      dots.forEach((d, j) => { d.classList.toggle('is-on', j === k); d.setAttribute('aria-current', String(j === k)); });
    };
    dots.forEach((d, k) => d.addEventListener('click', () => {
      if (!sec.classList.contains('is-pinned')) { items[k].scrollIntoView({ behavior: MOTION ? 'smooth' : 'auto', block: 'center' }); return; }
      const top = sec.getBoundingClientRect().top + scrollY;
      const run = sec.offsetHeight - innerHeight;
      const y = top + run * Math.min(0.999, k / n + 0.02);
      state.lenis ? state.lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' });
    }));
    if (!MOTION) return;
    state.onScroll.push(() => {
      if (sec.classList.contains('is-pinned')) {
        const r = sec.getBoundingClientRect();
        const run = sec.offsetHeight - innerHeight;
        const s = clamp(-r.top / Math.max(1, run), 0, 1) * n;
        let on = 0;
        pics.forEach((pic, k) => {
          const o = k === 0 ? 1 : smooth(k - 0.6, k - 0.05, s);
          const z = k < n - 1 ? smooth(k + 0.4, k + 0.95, s) : 0;
          pic.style.setProperty('--o', o.toFixed(4));
          pic.style.setProperty('--z', z.toFixed(4));
          if (o > 0.5) on = k;
        });
        setOn(on);
      } else {
        pics.forEach((pic) => {
          const r = pic.getBoundingClientRect();
          const o = clamp((innerHeight - r.top) / (innerHeight * 0.7), 0, 1);
          pic.style.setProperty('--o', o.toFixed(4));
          pic.style.setProperty('--z', '0');
        });
      }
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

  /* Things rise once as they arrive; the prompt book types its lines */
  function initReveal() {
    if (!MOTION) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-rise], .term, .file, .credits').forEach((el) => io.observe(el));
    $$('.term').forEach((t) => $$('.t-l', t).forEach((l, i) => l.style.setProperty('--i', i)));
    $$('.credits li').forEach((l, i) => l.style.setProperty('--i', i));
  }

  /* Activities: the row that crosses the middle of the screen takes the stage on the left */
  function initActivities() {
    const list = $('#acts');
    if (!list) return;
    const rows = $$('.act-row', list);
    const pics = $$('.stage__pic');
    const text = $('#stage-text');
    const mq = matchMedia('(min-width: 56.25rem)');
    let cur = 0;
    const set = (i) => {
      if (i === cur) return;
      cur = i;
      rows.forEach((r, k) => r.classList.toggle('is-on', k === i));
      pics.forEach((p) => p.classList.toggle('is-on', Number(p.dataset.i) === i));
      text.innerHTML = stageText(i);
      text.classList.remove('is-swap'); void text.offsetWidth; text.classList.add('is-swap');
    };
    state.onScroll.push(() => {
      if (!mq.matches) return;
      const line = innerHeight * 0.55;
      let best = 0;
      rows.forEach((r, k) => { if (r.getBoundingClientRect().top < line) best = k; });
      set(best);
    });
    rows.forEach((r, k) => r.addEventListener('focusin', () => set(k)));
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
        lenis.scrollTo(id === 'top' ? 0 : t, { offset: id === 'top' ? 0 : -72, duration: 1.2 });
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
    initExperiences();
    initAbout();
    initActivities();
    initReveal();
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
