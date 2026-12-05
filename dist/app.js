const el = id => document.getElementById(id);
function node(tag, value, cls) {
  const n = document.createElement(tag);
  if (value) n.textContent = value;
  if (cls) n.className = cls;
  return n;
}
function link(label, href) {
  const a = node('a', label);
  a.href = href;
  return a;
}
function render(data) {
  document.querySelectorAll('[data-name]').forEach(n => n.textContent = data.name);
  document.querySelectorAll('[data-location]').forEach(n => n.textContent = data.location);
  const h1 = document.querySelector('h1');
  h1.setAttribute('aria-label', data.name);
  h1.replaceChildren(...data.name.toUpperCase().split(/\s+/).map(word => {
    const line = node('span'); line.append(node('em',word)); return line;
  }));
  for (const key of ['bio','intro','university','degree','learning']) el(key).textContent = data[key];
  const birth = new Date(data.birthDate + 'T00:00:00Z');
  const today = new Date();
  const birthdayAhead = today.getMonth() < birth.getUTCMonth() ||
    (today.getMonth() === birth.getUTCMonth() && today.getDate() < birth.getUTCDate());
  const age = today.getFullYear() - birth.getUTCFullYear() - Number(birthdayAhead);
  const details = [
    ['Date of birth', birth.toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'})],
    ['Age', String(age)], ['City', data.city], ['Degree', data.degreeLabel],
    ['Phone', link(data.phone, 'tel:+91' + data.phone)],
    ['Email', link(data.email, 'mailto:' + data.email)], ['Ready to work', data.availability]
  ];
  for (const [label, value] of details) {
    const row = node('div'), definition = node('dd');
    definition.append(value);
    row.append(node('dt',label), definition);
    el('personal-details').append(row);
  }
  if (data.portrait) {
    const img = node('img'); img.src = data.portrait; img.alt = data.name;
    el('portrait').replaceChildren(img);
  }
  data.skills.forEach(([name, detail]) => {
    const row = node('div', '', 'skill');
    row.append(node('h3',name),node('p',detail)); el('skills').append(row);
  });
  for (const key of ['certifications','achievements']) {
    if (!data[key].length) continue;
    const group = node('section'); group.append(node('h3',key));
    data[key].forEach(item => group.append(node('p',item))); el('credentials').append(group);
  }
  if (data.email) {
    el('contact-title').textContent = 'Get in touch.';
    el('contact-links').append(link(data.email,'mailto:'+data.email));
  }
  const download = link(data.resume ? 'Download résumé' : 'Download profile (PDF)', data.resume || 'assets/profile.pdf');
  download.download = '';
  el('contact-links').append(link('View résumé','resume/'),download);
  data.links.forEach(item => el('contact-links').append(link(item.label,item.url)));
  let opener;
  const dialog = el('case');
  function closeCase() {
    if (history.state?.caseNav) history.back();
    else { history.replaceState(null,'','#work'); sync(); }
  }
  el('close').onclick = closeCase;
  dialog.addEventListener('cancel',e => {e.preventDefault(); closeCase();});
  data.projects.forEach(p => {
    const a = link('', '#project/'+p.id); a.className = 'under'; a.textContent = 'View case study';
    a.setAttribute('aria-label','View '+p.title+' case study');
    const item = node('article','','project'); item.dataset.project=p.id;
    a.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); opener = a;
      history.pushState({caseNav:true},'',a.hash); sync();
    };
    const frame = p.url ? link('',p.url) : node('div');
    frame.className = 'frame';
    if (p.url) frame.setAttribute('aria-label','Visit '+p.title+' website');
    const img = node('img');
    img.src = p.image; img.alt = p.alt; img.loading = 'lazy'; frame.append(img);
    const info = node('div','','project-info');
    const heading = node('h3');
    heading.append(p.url ? link(p.title,p.url) : p.title);
    const actions = node('div','','project-actions');
    if (p.url) actions.append(link('Visit website',p.url));
    actions.append(a);
    info.append(node('p',p.discipline,'eyebrow'),heading,node('p',p.summary),actions);
    item.append(frame,info); el('projects').append(item);
  });
  function sync() {
    const p = data.projects.find(item => location.hash === '#project/'+item.id);
    if (!p) {
      if (dialog.open) {dialog.close(); document.body.classList.remove('locked'); opener?.focus({preventScroll:true});}
      return;
    }
    const body = el('case-body'), title = node('h2',p.title);
    title.id = 'case-heading'; dialog.setAttribute('aria-labelledby',title.id);
    const img = node('img'); img.src=p.image; img.alt=p.alt;
    body.replaceChildren(node('p',p.discipline,'eyebrow'),title,node('p',p.summary,'deck'),img);
    if (p.url) body.append(link('Visit '+p.title+' website',p.url));
    p.sections.forEach(([heading,copy]) => {
      const section=node('section'); section.append(node('h3',heading),node('p',copy)); body.append(section);
    });
    const diagram=node('section'), stages=node('div','','actions'), note=node('p',p.flow[0]);
    note.setAttribute('aria-live','polite');
    ['Interface','API','Data & services'].forEach((label,i)=>{
      const b=node('button',label); b.setAttribute('aria-pressed',String(i===0));
      b.onclick=()=>{note.textContent=p.flow[i];for(const c of stages.children)c.setAttribute('aria-pressed',String(c===b));};stages.append(b);
    });
    diagram.append(node('h3','System architecture'),stages,note,node('p',p.stack.join(' · ')));body.append(diagram);
    if(p.repository)body.append(link('Source repository',p.repository));
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('locked'); dialog.scrollTop=0; el('close').focus({preventScroll:true});
  }
  window.addEventListener('hashchange',sync); window.addEventListener('popstate',sync); sync();
  import('./studio.js').then(m=>m.init(data));
  const initialSection = document.getElementById(location.hash.slice(1));
  if (initialSection) initialSection.scrollIntoView({behavior:'instant'});
}
fetch('content.json').then(r=>{if(!r.ok) throw Error('Portfolio data unavailable'); return r.json();}).then(render);
