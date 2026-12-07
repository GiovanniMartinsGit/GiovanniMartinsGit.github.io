(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cfg = window.SITE || {};
  const P = window.PROJECTS || [];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  $('#year').textContent = new Date().getFullYear();

  // Idade: nascido em 18/07/2003 (mês 6 = julho)
  const now = new Date(), b = { y: 2003, m: 6, d: 18 };
  let age = now.getFullYear() - b.y;
  if (now.getMonth() < b.m || (now.getMonth() === b.m && now.getDate() < b.d)) age--;
  $$('[data-age]').forEach((el) => { el.textContent = age; });
  $('[data-fact=projects]').textContent = P.length;

  // ---- Projetos: placas com imagem, filtro e busca ----
  const CATS = [['todos', 'Todos'], ['pessoal', 'Produtos pessoais'], ['dunnas', 'Dunnas'], ['prefeitura', 'Prefeitura de Mossoró']];
  const catLabel = { pessoal: 'Produto pessoal', dunnas: 'Dunnas', prefeitura: 'Prefeitura de Mossoró' };
  const plates = $('#plates');
  plates.innerHTML = P.map((p, i) => {
    const href = p.url || '';
    const name = href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name);
    const tag = p.note === 'ilustracao' ? '<span class="plate__tag">Ilustração</span>' : '';
    const search = (p.name + ' ' + p.desc + ' ' + p.stack.join(' ') + ' ' + catLabel[p.cat]).toLowerCase();
    return `<li class="plate reveal" id="${p.id}" data-cat="${p.cat}" data-search="${esc(search)}" style="--d:${(i % 3) * 0.06}s">
      <a class="plate__img" ${p.link ? `href="${p.link}"` : href ? `href="${esc(href)}" target="_blank" rel="noopener"` : 'tabindex="-1"'} aria-label="${esc(p.name)}">
        <img src="assets/img/projects/${p.img}.webp" alt="Tela de ${esc(p.name)}" loading="lazy" width="1200" height="750">${tag}
      </a>
      <div class="plate__head"><span class="plate__n mono">${String(i + 1).padStart(2, '0')}</span><h3>${name}</h3></div>
      <p class="plate__cat mono">${catLabel[p.cat]}</p>
      <p class="plate__desc">${esc(p.desc)}</p>
    </li>`;
  }).join('');

  const filters = $('#filters');
  filters.innerHTML = CATS.map(([k, label]) => {
    const n = k === 'todos' ? P.length : P.filter((p) => p.cat === k).length;
    return `<button role="tab" data-k="${k}" aria-selected="${k === 'todos'}" class="${k === 'todos' ? 'is-active' : ''}">${label}<sup>${n}</sup></button>`;
  }).join('');
  let cat = 'todos', q = '';
  const items = $$('.plate', plates);
  const apply = () => {
    let shown = 0;
    items.forEach((el) => {
      const ok = (cat === 'todos' || el.dataset.cat === cat) && (!q || el.dataset.search.includes(q));
      el.hidden = !ok; if (ok) shown++;
    });
    $('#empty').hidden = shown > 0;
  };
  const setCat = (k) => {
    cat = k;
    $$('button', filters).forEach((x) => { const on = x.dataset.k === k; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on); });
    apply();
  };
  filters.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setCat(b.dataset.k); });
  $('#q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); apply(); });
  // Links internos (ex.: da história) devem achar o projeto mesmo com filtro ativo
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = items.find((el) => '#' + el.id === a.getAttribute('href'));
    if (t && t.hidden) { q = ''; $('#q').value = ''; setCat('todos'); }
  });

  // ---- Redes ----
  const phone = (v) => v.replace(/^55(\d{2})(\d{5})(\d{4})$/, '+55 $1 $2-$3');
  const NETS = [
    ['github', 'GitHub', (v) => v, (v) => v.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')],
    ['linkedin', 'LinkedIn', (v) => v, (v) => v.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '').replace(/\/$/, '')],
    ['instagram', 'Instagram', (v) => v, (v) => '@' + v.replace(/\/$/, '').split('/').pop()],
    ['whatsapp', 'WhatsApp', (v) => `https://wa.me/${v}`, phone],
    ['email', 'E-mail', (v) => `mailto:${v}`, (v) => v],
    ['youtube', 'YouTube', (v) => v, (v) => v.replace(/^https?:\/\/(www\.)?/, '')]
  ];
  $('#social').innerHTML = NETS.filter(([k]) => cfg[k]).map(([k, label, href, text]) =>
    `<li><a href="${esc(href(cfg[k]))}" ${k === 'email' ? '' : 'target="_blank" rel="noopener"'}><b>${label}</b><span>${esc(text(cfg[k]))}</span></a></li>`).join('');

  // ---- Animações ao rolar ----
  // Grupos: cada item entra em sequência (cascata)
  [['.tech'], ['.social'], ['.notes'], ['.stats']].forEach(([sel]) => $$(sel).forEach((box) => {
    box.classList.remove('reveal');
    [...box.children].forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--d', (i * 0.09) + 's'); });
  }));
  $$('.tech li').forEach((li, i) => li.style.setProperty('--i', i % 5));

  // Contagem dos números (+10 mil, +1.500…)
  const counters = $$('.stats b').map((el) => {
    const m = el.textContent.trim().match(/^(\+?)([\d.]+)(.*)$/);
    return m ? { el, pre: m[1], n: parseInt(m[2].replace(/\./g, ''), 10), suf: m[3], full: el.textContent } : null;
  }).filter(Boolean);
  const countUp = (c) => {
    if (reduce) return;
    const t0 = performance.now(), dur = 1500;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      c.el.textContent = k < 1 ? c.pre + Math.round(c.n * e).toLocaleString('pt-BR') + c.suf : c.full;
      if (k < 1) requestAnimationFrame(step);
    };
    c.el.textContent = c.pre + '0' + c.suf;
    requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { countUp(counters.find((c) => c.el === e.target)); cio.unobserve(e.target); }
  }), { threshold: 0.8 });
  counters.forEach((c) => cio.observe(c.el));

  // Barra de progresso, parallax do herói e dispositivos que sobem com a rolagem
  if (!reduce) {
    const bar = document.createElement('div');
    bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
    const hero = $('.hero'), panels = $$('.panel');
    let queued = false;
    const update = () => {
      queued = false;
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      hero.style.setProperty('--hp', Math.min(1, Math.max(0, y / hero.offsetHeight)).toFixed(3));
      panels.forEach((p) => {
        const r = p.getBoundingClientRect();
        p.style.setProperty('--t', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75))).toFixed(3));
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    update();
  }

  // ---- Reveal discreto ----
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.06 });
  $$('.reveal').forEach((el) => io.observe(el));

  // ---- Link ativo no menu ----
  const links = $$('.top nav a');
  const secs = links.map((a) => $(a.getAttribute('href')));
  const spy = () => {
    const mid = scrollY + innerHeight * 0.35;
    secs.forEach((s, i) => s && links[i].classList.toggle('is-active', s.offsetTop <= mid && s.offsetTop + s.offsetHeight > mid));
  };
  addEventListener('scroll', spy, { passive: true }); spy();

  // ---- Troca de telas (MacBook e iPhone juntos) ----
  $$('[data-tabs]').forEach((tabs) => {
    const stage = $(`[data-stage="${tabs.dataset.tabs}"]`);
    const btns = $$('button', tabs);
    const mac = $$('.macbook .shot', stage);
    const phone = $$('.iphone .shot', stage);
    const show = (i) => {
      btns.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.setAttribute('aria-selected', k === i); });
      mac.forEach((im, k) => im.classList.toggle('is-active', k === i));
      phone.forEach((im, k) => im.classList.toggle('is-active', k === i));
    };
    btns.forEach((b, k) => b.addEventListener('click', () => show(k)));
  });
})();
