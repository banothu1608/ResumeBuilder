const KEY = 'cvbuilder-iitkgp';
const BASICS = [['name','Name'],['tagline','Tagline'],['department','Department'],['email','Email'],['phone','Phone'],['github','GitHub Username'],['linkedin','LinkedIn Username']];
const LISTS = [
  ['education','Education',[['year','Year'],['degree','Degree/Certificate'],['school','Institute/School'],['score','CGPA/%']]],
  ['achievements','Scholastic Achievements',[['text','Achievement (use **bold**)']]],
  ['projects','Key Projects',[['title','Title'],['org','Organisation / Guide'],['date','Duration'],['points','Points (one per line)']]],
  ['skills','Technical Skills',[['label','Category'],['text','Skills']]],
];
const sample = () => ({
  name:'Your Name', tagline:'Third Year Undergraduate, IIT Kharagpur', department:'Department of Computer Science and Engineering',
  email:'you@example.com', phone:'+91 00000 00000', github:'banothu1608', linkedin:'your-linkedin',
  education:[{year:'2024 - Present',degree:'B.Tech',school:'Indian Institute of Technology Kharagpur',score:'0.0/10'},{year:'2024',degree:'Class XII',school:'Your College',score:'00%'}],
  achievements:[{text:'Secured **All India Rank XXX** in **your entrance exam**.'}],
  projects:[{title:'CV Builder',org:'Personal Project',date:"Dec'26",points:'Built a **web-based CV editor** with live preview\nSaved data in the browser using **localStorage**'}],
  skills:[{label:'Programming Languages',text:'C, C++, Python, JavaScript'}],
});
let data;
try { data = JSON.parse(localStorage.getItem(KEY)) || sample(); } catch { data = sample(); }

const $ = id => document.getElementById(id);
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

function field(obj, [key, label]) {
  const wrap = document.createElement('label');
  const input = document.createElement(key === 'points' ? 'textarea' : 'input');
  if (key === 'points') input.rows = 4;
  input.value = obj[key] || '';
  input.oninput = () => { obj[key] = input.value; draw(); };
  wrap.append(label, input);
  return wrap;
}
function add(parent, tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls || '';
  node.textContent = text || '';
  parent.append(node);
  return node;
}
function button(parent, text, label, action) {
  const b = add(parent, 'button', '', text);
  b.type = 'button';
  b.ariaLabel = label;
  b.onclick = () => { action(); build(); draw(); };
}
function build() {
  const form = $('editor');
  form.replaceChildren();
  BASICS.slice(0, 3).forEach(f => form.append(field(data, f)));
  const two = add(form, 'div', 'two');
  BASICS.slice(3).forEach(f => two.append(field(data, f)));
  for (const [key, title, fields] of LISTS) {
    const h = add(form, 'h2', '', title);
    button(h, '+', 'Add to ' + title, () => data[key].push({}));
    data[key].forEach((item, i) => {
      const box = add(form, 'div', 'entry');
      fields.forEach(f => box.append(field(item, f)));
      button(box, '🗑 Remove', 'Remove from ' + title, () => data[key].splice(i, 1));
    });
  }
}
function draw() {
  const d = data;
  const icon = (cls, text, url) => !text ? '' : `<i class="${cls}"></i> ` + (url ? `<a href="${url}${encodeURIComponent(text)}">${esc(text)}</a>` : esc(text));
  const join = (...a) => a.filter(Boolean).join(' | ');
  const block = (title, html, list) => list.length ? `<h3>${title}</h3>${html}` : '';
  $('paper').innerHTML = `
  <div class="head">
    <div><div class="name">${esc(d.name)}</div>${esc(d.tagline)}<br>${esc(d.department)}</div>
    <div class="contact">${join(icon('fa-solid fa-envelope', d.email), icon('fa-solid fa-phone', d.phone))}<br>
    ${join(icon('fa-brands fa-github', d.github, 'https://github.com/'), icon('fa-brands fa-linkedin', d.linkedin, 'https://linkedin.com/in/'))}</div>
  </div>
  ${block('Academic Qualifications', `<table><tr><th>Year</th><th>Degree/Certificate</th><th>Institute/School</th><th>CGPA/%</th></tr>${d.education.map(e => `<tr><td>${esc(e.year)}</td><td>${esc(e.degree)}</td><td>${esc(e.school)}</td><td>${esc(e.score)}</td></tr>`).join('')}</table>`, d.education)}
  ${block('Scholastic Achievements', `<ul>${d.achievements.map(a => `<li>${rich(a.text)}</li>`).join('')}</ul>`, d.achievements)}
  ${block('Key Projects', `<ul>${d.projects.map(p => `<li><div class="row"><span>${join(`<b>${esc(p.title)}</b>`, esc(p.org))}</span><i>${esc(p.date)}</i></div><ul>${(p.points || '').split('\n').filter(Boolean).map(t => `<li>${rich(t)}</li>`).join('')}</ul></li>`).join('')}</ul>`, d.projects)}
  ${block('Technical Skills', `<ul>${d.skills.map(s => `<li><b>${esc(s.label)}:</b> ${rich(s.text)}</li>`).join('')}</ul>`, d.skills)}`;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  fit();
}
// Shrink the A4 page to the width of the preview panel
function fit() { $('paper').style.zoom = Math.min(1, $('view').clientWidth / 794); }

$('reset').onclick = () => { if (confirm('Reset all fields to the sample CV?')) { data = sample(); build(); draw(); } };
$('print').onclick = () => window.print();
window.onresize = fit;
build(); draw();
