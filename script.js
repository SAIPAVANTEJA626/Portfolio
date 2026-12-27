'use strict';
const find = selector => document.querySelector(selector);
const main = find('main');
const nav = find('nav');
const menu = find('#menu');
const theme = find('#theme');
const clean = value => typeof value === 'string' ? value.trim() : '';
const list = value => Array.isArray(value) ? value : [];
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const strings = value => list(value).map(clean).filter(Boolean);

// Only text nodes receive data from the JSON file.
function add(parent, tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = clean(text);
  node.className = className;
  parent.append(node);
  return node;
}
function external(value) {
  try {
    const url = new URL(clean(value));
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch { /* Leave incomplete links hidden. */ }
  return '';
}
function asset(path, folder, type = 'png|jpe?g|webp|avif|svg') {
  const pattern = new RegExp('^assets/' + folder + '/[a-z0-9_-][a-z0-9_ .-]*[.](' + type + ')$', 'i');
  return pattern.test(clean(path)) ? clean(path) : '';
}
function link(parent, label, href, style = '') {
  if (!href) return;
  const a = add(parent, 'a', label, style);
  a.href = href;
  return a;
}
function picture(parent, src, alt, fallback = '') {
  if (!src && !fallback) return;
  const img = add(parent, 'img');
  img.loading = 'lazy';
  img.alt = alt;
  img.onerror = () => {
    if (fallback && img.getAttribute('src') !== fallback) {
      img.alt = 'Profile photo placeholder';
      img.src = fallback;
    } else img.remove();
  };
  img.src = src || fallback;
}
const icons = {
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M5 19 19 5',
  arrow:'M4 12h16m-7-7 7 7-7 7', download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  mail:'M2 5h20v14H2zM2 5l10 8L22 5',
  GitHub:'M9 22v-4c-4 1-4-2-6-2m12 6v-4c0-1-.3-1.5-1-2 4-.5 7-2 7-7 0-1.5-.5-2.5-1.5-3.5.4-1 .4-2.3 0-3.5-1.4 0-3 .8-4 1.5a14 14 0 0 0-7 0C7.5 2.8 6 2 4.5 2c-.4 1.2-.4 2.5 0 3.5C3.5 6.5 3 7.5 3 9c0 5 3 6.5 7 7-.7.5-1 1-1 2',
  LinkedIn:'M3 3h18v18H3zM7 10v7M7 7h.1M11 17v-7m0 3a3 3 0 0 1 6 0v4'
};
function icon(node, name, end = false) {
  if (!Object.hasOwn(icons, name)) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',icons[name]);
  svg.append(path);
  if (end) node.append(svg);
  else node.prepend(svg);
}
function setTheme(light) {
  document.body.classList.toggle('light', light);
  theme.replaceChildren();
  icon(theme,light ? 'moon' : 'sun');
  theme.setAttribute('aria-pressed',String(light));
}
setTheme(false);
try { setTheme(localStorage.getItem('theme') === 'light'); } catch {}
theme.onclick = () => {
  const light = !document.body.classList.contains('light');
  setTheme(light);
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
};
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.replaceChildren();
  icon(menu,open ? 'close' : 'menu');
}
toggleMenu(false);
menu.onclick = () => {
  toggleMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a')?.focus();
};
document.addEventListener('click', e => {
  if (nav.classList.contains('open') && !e.composedPath().includes(menu)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const sections = [];
function section(id, title, label = title) {
  const block = add(main,'section');
  block.id = id;
  block.tabIndex = -1;
  const inner = add(block,'div','','wrap');
  if (title) add(inner,'h2',title);
  const anchor = link(nav,label,'#'+id);
  sections.push({block,anchor});
  return inner;
}
function updateScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  find('#progress').style.transform = 'scaleX(' + (max > 0 ? scrollY/max : 0) + ')';
  find('#top').classList.toggle('visible',scrollY > 450);
  let current = sections[0];
  for (const entry of sections) {
    if (entry.block.getBoundingClientRect().top < 125 || scrollY >= max-2) current = entry;
  }
  for (const entry of sections) {
    if (entry === current) entry.anchor.setAttribute('aria-current','location');
    else entry.anchor.removeAttribute('aria-current');
  }
}
function socials(parent, links) {
  const row = add(parent,'div','','socials');
  for (const [name,url] of links) {
    const a = link(row,name,url);
    icon(a,name);
  }
}
async function resumeButton(row,path) {
  const button = add(row,'button','Resume unavailable','btn');
  button.disabled = true;
  button.title = 'Download Resume is unavailable';
  icon(button,'download');
  const src = asset(path,'resume','pdf');
  if (!src) return;
  try {
    const response = await fetch(src,{method:'HEAD'});
    if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) return;
    const a = link(row,'Download Resume',src,'btn');
    a.download = '';
    icon(a,'download');
    button.replaceWith(a);
  } catch { /* Keep unavailable state. */ }
}
function chips(parent,values) {
  const row = add(parent,'div','','chips');
  strings(values).forEach(value => add(row,'span',value));
}
function projects(items) {
  const area = section('projects','Projects');
  const filters = add(area,'div','','filters');
  const grid = add(area,'div','','grid projects');
  const cards = items.map(item => {
    const card = add(grid,'article','','card');
    picture(card,asset(item.image,'projects'),clean(item.alt) || item.name);
    const meta = add(card,'div','','meta');
    add(meta,'span',item.category);
    if (item.featured === true) add(meta,'span','★ Featured');
    add(card,'h3',item.name);
    add(card,'p',item.description);
    chips(card,item.technologies);
    add(card,'small',[clean(item.status),clean(item.completed)].filter(Boolean).join(' · '));
    const actions = add(card,'div','','actions');
    for (const [label,url] of [['GitHub',item.github],['Live demo',item.demo]]) {
      const a = link(actions,label + ' ↗',external(url));
      if (a) a.setAttribute('aria-label',label + ' for ' + item.name);
    }
    return card;
  });
  for (const category of ['',...new Set(items.map(i => clean(i.category)).filter(Boolean))]) {
    const button = add(filters,'button',category || 'All');
    button.setAttribute('aria-pressed',String(!category));
    button.onclick = () => {
      for (const b of filters.children) b.setAttribute('aria-pressed',String(b === button));
      cards.forEach((card,i) => card.hidden = !!category && clean(items[i].category) !== category);
      updateScroll();
    };
  }
}
function historyCards(id,title,items,field) {
  if (!items.length) return;
  const grid = add(section(id,title),'div','','grid');
  for (const item of items) {
    const card = add(grid,'article','','card');
    if (id === 'certifications') picture(card,asset(item.image,'certificates'),item.name);
    add(card,'h3',item[field]);
    const details = [item.company,item.college,item.location,item.specialization,item.semester,item.issuer,item.category,item.date,
      [clean(item.start),clean(item.end)].filter(Boolean).join(' – ')];
    if (clean(item.startYear) && clean(item.graduationYear)) {
      details.push(item.startYear + '–' + item.graduationYear);
    } else if (clean(item.graduationYear)) {
      details.push('Graduation ' + item.graduationYear);
    }
    for (const [key,label] of Object.entries({cgpa:'CGPA',issued:'Issued',expires:'Expires',credentialId:'Credential ID'})) {
      if (clean(item[key])) details.push(label+' '+clean(item[key]));
    }
    add(card,'p',strings(details).join(' · '));
    add(card,'p',item.description);
    const duties = strings(item.responsibilities);
    if (duties.length) {
      const ul = add(card,'ul');
      duties.forEach(d => add(ul,'li',d));
    }
    chips(card,item.technologies);
    link(card,'Verify '+item[field]+' ↗',external(item.url));
  }
}
function render(data) {
  const rows = (key,field='name') => list(data[key]).filter(i => record(i) && clean(i[field]));
  const work = rows('projects');
  const links = Object.entries(record(data.socials) ? data.socials : {})
    .map(([name,url]) => [clean(name),external(url)]).filter(([name,url]) => name && url);
  const email = /^[^\s?&#%<>@]+@[^\s?&#%<>@]+[.][a-z]+$/i.test(clean(data.email)) ? clean(data.email) : '';
  const contact = email || links.length;
  const name = clean(data.name) || 'Your Name';
  document.title = name + ' | ' + (clean(data.focus) || 'Portfolio');
  find('[property="og:title"]').content = document.title;
  if (clean(data.objective)) {
    find('[name="description"]').content = find('[property="og:description"]').content = clean(data.objective);
  }
  main.replaceChildren();
  const home = section('home','','Home');
  const intro = add(home,'div','','intro');
  if (clean(data.availability)) add(intro,'span',data.availability,'badge');
  const h1 = add(intro,'h1','Hi, I’m ');
  h1.append(' ');
  add(h1,'span',name);
  const role = add(intro,'div',data.intro,'role');
  if (clean(data.focus)) add(role,'span',data.focus);
  add(intro,'p',data.objective);
  const buttons = add(intro,'div','','actions');
  if (work.length) icon(link(buttons,'View Projects','#projects','btn primary'),'arrow',true);
  resumeButton(buttons,data.resume);
  if (contact) icon(link(buttons,'Contact Me','#contact','btn'),'mail');
  socials(intro,links);
  const art = add(home,'img','','art');
  art.alt = '';
  art.src = 'assets/images/stack.svg';
  art.onerror = () => art.remove();

  if (strings(data.about).length || asset(data.photo,'images')) {
    const area = section('about','About Me','About');
    const bio = add(area,'div','','bio');
    const photo = asset(data.photo,'images');
    picture(bio,photo,photo ? name : 'Profile photo placeholder','assets/images/profile.svg');
    const copy = add(bio,'div');
    strings(data.about).forEach(p => add(copy,'p',p));
  }
  const skills = rows('skills','category').filter(s => record(s.items) && Object.keys(s.items).some(clean));
  if (skills.length) {
    const grid = add(section('skills','Technical Skills','Skills'),'div','','grid');
    for (const skill of skills) {
      const card = add(grid,'article','','card');
      add(card,'h3',skill.category);
      const tags = add(card,'div','','chips');
      for (const [key,level] of Object.entries(skill.items)) {
        if (!clean(key)) continue;
        const label = data.showSkillLevels === true && clean(level) ? key + ' · ' + level : key;
        add(tags,'span',label,'skill');
      }
    }
  }
  if (work.length) projects(work);
  historyCards('experience','Experience',rows('experience','position'),'position');
  historyCards('education','Education',rows('education','degree'),'degree');
  historyCards('certifications','Certifications',rows('certifications'),'name');
  historyCards('achievements','Achievements',rows('achievements').filter(i => i.verified === true),'name');
  if (contact) {
    const area = section('contact','Contact Me','Contact');
    if (email) link(area,email,'mailto:'+email);
    socials(area,links);
  }
  const footer = find('footer');
  add(footer,'span','© '+new Date().getFullYear()+' '+name);
  socials(footer,links);
  link(footer,'Back to top ↑','#home');
  document.body.classList.toggle('many',sections.length > 7);
  window.addEventListener('scroll',updateScroll,{passive:true});
  window.addEventListener('resize',updateScroll);
  sections.find(e => '#'+e.block.id === location.hash)?.block.scrollIntoView();
  updateScroll();
}
async function load() {
  try {
    const response = await fetch('data.json',{cache:'no-cache'});
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!record(data) || !Object.keys(data).length) throw Error();
    render(data);
  } catch {
    main.replaceChildren();
    const box = add(main,'div','','wrap error');
    add(box,'h1','Portfolio unavailable');
    add(box,'p','Check that data.json is valid and open this page through a web server.');
    add(box,'button','Try again','btn').onclick = () => location.reload();
  }
}
load();

// Draw the background locally. Pause when the tab is hidden or motion is disabled.
function animateSky() {
  const canvas = find('#sky');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const control = add(find('footer'),'button');
  control.id = 'motion';
  let width, height, colors, frame, previous = 0, time = 0;
  let paused = false;
  try { paused = localStorage.getItem('paused') === 'true'; } catch {}
  const stars = Array.from({length:180}, () => ({
    x:Math.random(), y:Math.random(), phase:Math.random()*6.28, size:.4+Math.random()**3*1.25
  }));

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio,1.5);
    canvas.width = width*scale;
    canvas.height = height*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    colors = ctx.createLinearGradient(0,0,width,0);
    ['#497cff','#9975ff','#d578ff','#804aff','#529aff','#50eaff']
      .forEach((color,i) => colors.addColorStop(i/5,color));
    draw();
  }

  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = '#b3caff';
    for (const star of stars) {
      ctx.globalAlpha = .4 + .32*Math.sin(star.phase+time*.8);
      ctx.beginPath();
      ctx.arc(star.x*width,star.y*height+6*Math.sin(time*.25+star.phase),star.size,0,Math.PI*2);
      ctx.fill();
    }
    // A family of curves fans out and crosses like a ribbon of light.
    ctx.strokeStyle = colors;
    const mobile = width < 760;
    const count = mobile ? 24 : 42;
    for (let i=0; i<=count; i++) {
      const v = i/count;
      const sway = Math.sin(time*.42 + v*2);
      const lift = Math.cos(time*.33 - v*2);
      ctx.beginPath();
      ctx.moveTo(-5,height*(.68 + .21*v + .05*sway));
      ctx.bezierCurveTo(width*.23,height*(1.13-.34*v),
        width*.42,height*(.57+.55*v+.09*lift),
        width*.64,height*(.8-.09*v+.05*sway));
      ctx.bezierCurveTo(width*.81,height*(.66-.34*v+.12*lift),
        width*.88,height*(.16+.58*v+.06*sway),
        width+5,height*(.24+.31*v+.1*lift));
      ctx.globalAlpha = .09+.26*(1-v)**3;
      ctx.lineWidth = i===0 ? 1.5 : .8;
      ctx.stroke();
      if (i%4===0) {
        ctx.globalAlpha = .035;
        ctx.lineWidth = mobile ? 15 : 35;
        ctx.stroke();
      }
    }
  }
  function tick(now) {
    if (now-previous >= 40) {
      time += Math.min(now-previous,80)/1000;
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    document.body.classList.toggle('paused',paused);
    control.hidden = motion.matches;
    control.textContent = paused ? 'Resume animation' : 'Pause animation';
    if (!paused && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  control.onclick = () => {
    paused = !paused;
    try { localStorage.setItem('paused',String(paused)); } catch {}
    syncMotion();
  };
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',syncMotion);
  motion.addEventListener('change',syncMotion);
  resize();
  syncMotion();
}
animateSky();
