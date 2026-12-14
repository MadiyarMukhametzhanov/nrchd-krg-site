/* Общая шапка, подвал и загрузка данных из папки data/.
   Меню меняется в массиве MENU, контакты — в data/settings.json (через админку). */
const MENU = [
  ['index.html', 'Главная'],
  ['rukovodstvo.html', 'Руководство'],
  ['struktura.html', 'Структура и отделы'],
  ['novosti.html', 'Новости'],
  ['statistika.html', 'Статистика'],
  ['dokumenty.html', 'Документы'],
  ['kontakty.html', 'Контакты']
];

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function paragraphs(text) {
  return String(text ?? '').split(/\n\s*\n|\n/).filter(s => s.trim()).map(s => '<p>' + esc(s) + '</p>').join('');
}
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(d) ? esc(iso) : d.toLocaleDateString('ru-RU', {day:'2-digit', month:'2-digit', year:'numeric'});
}
function safeUrl(u) {
  u = String(u ?? '').trim();
  return /^(https?:\/\/|uploads\/|\/uploads\/|assets\/)/i.test(u) ? esc(u.replace(/^\/(uploads\/)/, '$1')) : '';
}
async function loadData(name) {
  try {
    const r = await fetch('data/' + name + '.json', {cache: 'no-cache'});
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    console.warn('Не удалось загрузить data/' + name + '.json', e);
    return null;
  }
}

function renderHeader() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const el = document.getElementById('site-header');
  if (!el) return;
  el.className = 'site-header';
  el.innerHTML =
    '<a class="brand" href="index.html">' +
      '<img src="assets/img/logo.png" alt="Логотип ННЦРЗ">' +
      '<img src="assets/img/gerb.png" alt="Герб Карагандинской области">' +
      '<span class="brand-name">ННЦРЗ имени Салидат Каирбековой<small>Территориальный департамент по Карагандинской области</small></span>' +
    '</a>' +
    '<nav class="site-nav" aria-label="Основное меню">' +
      MENU.map(([href, label]) => '<a href="' + href + '"' + (href === here ? ' aria-current="page"' : '') + '>' + label + '</a>').join('') +
    '</nav>';
}

async function renderFooter() {
  const el = document.getElementById('site-footer');
  if (!el) return;
  const s = (await loadData('settings')) || {};
  const insta = s.instagram || 'https://www.instagram.com/nrchd_krg_kz/';
  const insta_el = document.getElementById('insta');
  if (insta_el) {
    insta_el.className = 'insta';
    insta_el.innerHTML =
      '<div><h2>Мы в Instagram</h2><p>Оперативные новости и события центра публикуем на странице @nrchd_krg_kz.</p></div>' +
      '<a class="btn" href="' + esc(insta) + '">Открыть Instagram</a>';
  }
  el.className = 'site-footer';
  el.innerHTML =
    '<div><strong>Национальный научный центр развития здравоохранения имени Салидат Каирбековой</strong>' +
    '<span>Территориальный департамент по Карагандинской области</span></div>' +
    '<div>' +
      '<span>Адрес: ' + esc(s.address || '[адрес]') + '</span>' +
      '<span>Телефон: ' + esc(s.phone || '[номер]') + '</span>' +
      '<span>Электронная почта: <a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></span>' +
      '<span>Режим работы: ' + esc(s.hours || '[часы работы]') + '</span>' +
    '</div>';
}

function newsCard(n) {
  const img = safeUrl(n.image);
  const f = parseInt(n.focus, 10);
  const pos = Number.isFinite(f) ? Math.min(100, Math.max(0, f)) : 50;
  return '<a class="news-card" href="novosti.html#' + esc(n.id) + '">' +
    (img ? '<img src="' + img + '" alt="" style="object-position:50% ' + pos + '%">' : '<div class="placeholder">Фото к новости</div>') +
    '<span class="date">' + fmtDate(n.date) + '</span>' +
    '<h3>' + esc(n.title) + '</h3>' +
    '<p>' + esc(n.summary || '') + '</p></a>';
}
function sortedNews(data) {
  return ((data && data.items) || []).slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .map((n, i) => Object.assign({}, n, {id: (n.id || '').trim() || ('news-' + String(n.date || '').slice(0, 10) + '-' + i)}));
}

/* Встраивание публикации Instagram (только публичные публикации, ссылка https://www.instagram.com/...) */
function igEmbed(url) {
  url = String(url ?? '').trim();
  if (!/^https:\/\/www\.instagram\.com\/(p|reel)\/[\w-]+\/?/.test(url)) return '';
  const block = '<blockquote class="instagram-media" data-instgrm-permalink="' + esc(url) +
    '" data-instgrm-version="14" style="max-width:540px;width:100%;margin:0"></blockquote>';
  const link = '<p><a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">Открыть публикацию в Instagram</a></p>';
  if (window.instgrm) {
    setTimeout(() => window.instgrm.Embeds.process(), 0);
  } else if (!document.querySelector('script[src="https://www.instagram.com/embed.js"]')) {
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = 'https://www.instagram.com/embed.js';
    sc.onload = () => window.instgrm && window.instgrm.Embeds.process();
    document.body.appendChild(sc);
  }
  return block + link;
}

document.addEventListener('DOMContentLoaded', () => { renderHeader(); renderFooter(); });
