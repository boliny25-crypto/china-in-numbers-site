// 「中国数字」的路由与页面接线（中文版）。
import { years, populationMillions, gdpTrillion, urbanisationPct, provinces2024, nationalGdp2024 } from './data.js';
import { overviewPage, populationPage, economyPage, economyChart, livingPage, regionsPage, regionRow, explorePage, missingPage } from './views.js';

const app = document.getElementById('app');

const routes = {
  '/': { title: '中国数字 — 国家统计探险', key: 'overview', page: overviewPage },
  '/population': { title: '人口 | 中国数字', key: 'population', page: populationPage },
  '/economy': { title: '经济 | 中国数字', key: 'economy', page: economyPage, init: initEconomy },
  '/living': { title: '生活水平 | 中国数字', key: 'living', page: livingPage },
  '/regions': { title: '区域 | 中国数字', key: 'regions', page: regionsPage, init: initRegions },
  '/explore': { title: '探险家 | 中国数字', key: 'explore', page: explorePage, init: initExplorer },
};

function render() {
  window.__shotReady = false;
  const path = location.hash.replace(/^#/, '') || '/';
  const route = routes[path];
  document.title = route ? route.title : '页面不存在 | 中国数字';
  app.innerHTML = route ? route.page() : missingPage();

  document.querySelectorAll('.mainnav a').forEach((a) => {
    const active = route && a.dataset.route === route.key;
    a.classList.toggle('active', Boolean(active));
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  if (route && route.init) route.init();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// --- 经济页：GDP 总量 / 实际增速切换 ---------------------------------------
function initEconomy() {
  const chartBox = document.getElementById('economy-chart');
  const note = document.getElementById('economy-note');
  const btnGdp = document.getElementById('btn-gdp');
  const btnGrowth = document.getElementById('btn-growth');
  const notes = {
    gdp: '现价口径。增速在2020年放缓至2.2%，2021年反弹至8.4%，2023年以来保持在5%左右。',
    growth: '实际增速（扣除价格因素），同比百分比。2020年的低点与2021年的反弹，是疫情冲击与恢复的印记。',
  };
  const show = (mode) => {
    chartBox.innerHTML = economyChart(mode);
    note.textContent = notes[mode];
    btnGdp.classList.toggle('active', mode === 'gdp');
    btnGrowth.classList.toggle('active', mode === 'growth');
  };
  btnGdp.addEventListener('click', () => show('gdp'));
  btnGrowth.addEventListener('click', () => show('growth'));
}

// --- 区域页：实时搜索筛选与点表头排序 ---------------------------------------
function initRegions() {
  const search = document.getElementById('region-search');
  const body = document.getElementById('region-body');
  const count = document.getElementById('region-count');
  const headers = [...document.querySelectorAll('#region-table th')];
  let sortKey = 'gdp';
  let sortDir = -1;
  let query = '';

  const valueOf = (p, key) => {
    if (key === 'name') return p.name;
    if (key === 'share') return p.gdp / nationalGdp2024;
    return p.gdp;
  };

  const draw = () => {
    const rows = provinces2024
      .filter((p) => p.name.includes(query))
      .sort((a, b) => {
        const va = valueOf(a, sortKey), vb = valueOf(b, sortKey);
        return (va < vb ? -1 : va > vb ? 1 : 0) * sortDir;
      });
    body.innerHTML = rows.length
      ? rows.map((p) => regionRow(p, provinces2024.indexOf(p) + 1)).join('')
      : '<tr><td colspan="4" class="empty">没有符合搜索的地区。</td></tr>';
    count.textContent = `已显示${rows.length}个地区（共${provinces2024.length}个）。点击表头可排序，在上方输入可筛选。`;
    headers.forEach((th) => {
      const on = th.dataset.key === sortKey;
      th.classList.toggle('sorted-desc', on && sortDir === -1);
      th.classList.toggle('sorted-asc', on && sortDir === 1);
    });
  };

  search.addEventListener('input', () => { query = search.value.trim(); draw(); });
  headers.forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.key;
      if (key === sortKey) sortDir *= -1;
      else { sortKey = key; sortDir = key === 'name' ? 1 : -1; }
      draw();
    });
  });
  draw();
}

// --- 探险家：年份滑杆 ---------------------------------------------------------
function initExplorer() {
  const slider = document.getElementById('year-slider');
  const ticks = [...document.querySelectorAll('.tickrow span')];
  const set = (id, text) => { document.getElementById(id).textContent = text; };
  const update = () => {
    const i = Number(slider.value);
    const gdpPerCapita = (gdpTrillion[i] * 1e12) / (populationMillions[i] * 1e6);
    set('ex-year', String(years[i]));
    set('ex-pop', `${(populationMillions[i] / 100).toFixed(2)}亿人`);
    set('ex-gdp', `${gdpTrillion[i].toFixed(1)}万亿元`);
    set('ex-urb', `${urbanisationPct[i].toFixed(1)}%`);
    set('ex-gdppc', `${Math.round(gdpPerCapita).toLocaleString('en-US')}元`);
    ticks.forEach((t, j) => t.classList.toggle('tick-on', j === i));
  };
  slider.addEventListener('input', update);
  update();
}

window.addEventListener('hashchange', render);
render();
