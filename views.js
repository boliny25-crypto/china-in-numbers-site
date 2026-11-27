// 页面模板与图表绘制（中文版：文案全中文，单位按中国习惯——人口用亿/万，GDP 用万亿元，金额用元）。
import {
  SOURCE_NOTE,
  years,
  populationMillions,
  gdpTrillion,
  gdpGrowthPct,
  urbanisationPct,
  incomeYears,
  urbanIncome,
  ruralIncome,
  headline2024,
  population2024,
  sectors2024,
  economy2024,
  living2024,
  provinces2024,
  nationalGdp2024,
} from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (n, digits = 0) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const ACCENT = '#0f5aa7';
export const ACCENT2 = '#c0392b';

// 折线图：一条或多条序列共用横轴，SVG 字符串绘制，无图表库、无图片文件。
export function lineChart(labels, series, opts = {}) {
  const W = 720;
  const H = opts.height ?? 300;
  const padL = 58, padR = 14, padT = 20, padB = 36;
  const iw = W - padL - padR, ih = H - padT - padB;
  const all = series.flatMap((s) => s.values);
  let lo = Math.min(...all), hi = Math.max(...all);
  if (opts.minZero) lo = Math.min(0, lo);
  const span = hi - lo || 1;
  lo -= span * 0.12; hi += span * 0.18;
  if (opts.minZero) lo = Math.min(0, lo);
  const x = (i) => padL + (i / (labels.length - 1)) * iw;
  const y = (v) => padT + ih - ((v - lo) / (hi - lo)) * ih;

  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = lo + ((hi - lo) * g) / 4;
    const gy = y(v);
    grid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" class="grid"/>` +
      `<text x="${padL - 8}" y="${gy + 4}" class="axis" text-anchor="end">${fmt(v, opts.yDigits ?? 0)}${opts.ySuffix ?? ''}</text>`;
  }
  const xlabels = labels.map((l, i) =>
    `<text x="${x(i)}" y="${H - 12}" class="axis" text-anchor="middle">${l}</text>`).join('');

  const lines = series.map((s) => {
    const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const dots = s.values.map((v, i) =>
      `<circle cx="${x(i)}" cy="${y(v)}" r="3.2" fill="${s.color}"><title>${labels[i]}年：${fmt(v, s.digits ?? 1)}${s.unit ?? ''}</title></circle>`).join('');
    const last = s.values.length - 1;
    const endLabel = `<text x="${x(last) - 2}" y="${y(s.values[last]) - 10}" class="endlabel" text-anchor="end" fill="${s.color}">${fmt(s.values[last], s.digits ?? 1)}${s.unit ?? ''}</text>`;
    return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round"/>${dots}${endLabel}`;
  }).join('');

  const legend = series.length > 1
    ? `<div class="legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>`
    : '';

  return `${legend}<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(opts.aria ?? '折线图')}">${grid}${xlabels}${lines}</svg>`;
}

// 城乡收入对比分组柱状图。
export function incomeChart() {
  const W = 720, H = 300;
  const padL = 58, padR = 14, padT = 20, padB = 36;
  const iw = W - padL - padR, ih = H - padT - padB;
  const max = 60000;
  const y = (v) => padT + ih - (v / max) * ih;
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = (max * g) / 4, gy = y(v);
    grid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" class="grid"/>` +
      `<text x="${padL - 8}" y="${gy + 4}" class="axis" text-anchor="end">${fmt(v)}</text>`;
  }
  const groupW = iw / incomeYears.length;
  const barW = Math.min(26, groupW / 3);
  let bars = '';
  incomeYears.forEach((yr, i) => {
    const cx = padL + groupW * i + groupW / 2;
    bars += `<rect x="${cx - barW - 3}" y="${y(urbanIncome[i])}" width="${barW}" height="${padT + ih - y(urbanIncome[i])}" fill="${ACCENT}"><title>${yr}年 城镇：${fmt(urbanIncome[i])}元</title></rect>`;
    bars += `<rect x="${cx + 3}" y="${y(ruralIncome[i])}" width="${barW}" height="${padT + ih - y(ruralIncome[i])}" fill="${ACCENT2}"><title>${yr}年 农村：${fmt(ruralIncome[i])}元</title></rect>`;
    bars += `<text x="${cx}" y="${H - 12}" class="axis" text-anchor="middle">${yr}</text>`;
    bars += `<text x="${cx - barW / 2 - 3}" y="${y(urbanIncome[i]) - 5}" class="barlabel" text-anchor="middle">${(urbanIncome[i] / 10000).toFixed(1)}万</text>`;
    bars += `<text x="${cx + barW / 2 + 3}" y="${y(ruralIncome[i]) - 5}" class="barlabel" text-anchor="middle">${(ruralIncome[i] / 10000).toFixed(1)}万</text>`;
  });
  return `<div class="legend"><span><i style="background:${ACCENT}"></i>城镇居民</span><span><i style="background:${ACCENT2}"></i>农村居民</span></div>` +
    `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="2020至2024年城乡居民可支配收入柱状图">${grid}${bars}</svg>`;
}

// 2024 年三次产业占比横条。
export function sectorBars() {
  return `<div class="sectorbars">${sectors2024.map((s) => `
    <div class="sectorrow">
      <span class="sectorname">${esc(s.name)}</span>
      <span class="sectorbar"><i style="width:${s.share}%"></i></span>
      <span class="sectorval">${s.share.toFixed(1)}%</span>
    </div>`).join('')}</div>`;
}

const sourceLine = `<p class="source">${esc(SOURCE_NOTE)}</p>`;

export function overviewPage() {
  const cards = headline2024.map((k) => `
    <article class="kpi">
      <h3>${esc(k.label)}</h3>
      <p class="kpivalue">${esc(k.value)}</p>
      <p class="kpinote">${esc(k.note)}</p>
    </article>`).join('');

  const teasers = [
    { href: '#/population', title: '人口', text: '14.13亿的峰值、连续两年的小幅回落，以及快速变化的年龄结构。' },
    { href: '#/economy', title: '经济', text: '2015年以来的 GDP 总量与增速，还有产业构成、消费与投资。' },
    { href: '#/living', title: '生活水平', text: '老百姓挣多少、花多少：城乡可支配收入与恩格尔系数。' },
    { href: '#/regions', title: '区域', text: '2024年各省 GDP 表格，可搜索、可排序——广东一省就超过14万亿元。' },
    { href: '#/explore', title: '探险家', text: '拖动年份滑杆，从2015年走到2024年，看人口、产出和城镇化怎么变。' },
  ].map((t) => `
    <a class="teaser" href="${t.href}">
      <h3>${esc(t.title)} <span aria-hidden="true">→</span></h3>
      <p>${esc(t.text)}</p>
    </a>`).join('');

  return `
  <section class="hero">
    <h1>中国数字</h1>
    <p class="lede">世界第二大经济体的头条统计数据，摘自中国官方年度发布：2015–2024年的人口、产出、收入和地区数据，2024年的完整图景如下。</p>
  </section>
  <section>
    <h2>2024年的中国——头条指标</h2>
    <div class="kpigrid">${cards}</div>
  </section>
  <section>
    <h2>国内生产总值，2015–2024</h2>
    <p>现价 GDP，单位万亿元。十年间产出接近翻番，2020年超过100万亿元。</p>
    ${lineChart(years, [{ name: '国内生产总值', values: gdpTrillion, color: ACCENT, digits: 1, unit: '万亿' }], { aria: '2015至2024年国内生产总值折线图（万亿元）', yDigits: 0 })}
  </section>
  <section>
    <h2>继续探索</h2>
    <div class="teasers">${teasers}</div>
  </section>
  ${sourceLine}`;
}

export function populationPage() {
  const p = population2024;
  const popYi = populationMillions.map((v) => v / 100);
  return `
  <h1>人口</h1>
  <p class="lede">中国人口在2021年末达到14.13亿人的峰值，此后小幅回落：出生人数已抵不过死亡人数，城镇化仍在继续。</p>
  <section>
    <h2>年末人口，2015–2024（亿人）</h2>
    ${lineChart(years, [{ name: '人口', values: popYi, color: ACCENT, digits: 2, unit: '亿' }], { aria: '2015至2024年年末人口折线图（亿人）', yDigits: 2 })}
  </section>
  <section>
    <h2>出生、死亡与自然增减，2024</h2>
    <div class="kpigrid">
      <article class="kpi"><h3>出生人口</h3><p class="kpivalue">${fmt(p.births * 100)}万人</p><p class="kpinote">出生率6.77‰</p></article>
      <article class="kpi"><h3>死亡人口</h3><p class="kpivalue">${fmt(p.deaths * 100)}万人</p><p class="kpinote">死亡率7.76‰</p></article>
      <article class="kpi"><h3>自然增减</h3><p class="kpivalue">${fmt(p.naturalChange * 100)}万人</p><p class="kpinote">自然增长率−0.99‰</p></article>
    </div>
  </section>
  <section>
    <h2>老龄化的人口</h2>
    <p>2024年末，60岁及以上人口<strong>${(p.age60plus.people / 100).toFixed(2)}亿人</strong>，
    占总人口的<strong>${p.age60plus.share.toFixed(1)}%</strong>；65岁及以上人口
    <strong>${(p.age65plus.people / 100).toFixed(2)}亿人</strong>，占<strong>${p.age65plus.share.toFixed(1)}%</strong>。
    劳动年龄人口（16–59岁）为8.58亿人，占60.9%。</p>
  </section>
  <section>
    <h2>城乡之间</h2>
    <p>城镇常住人口<strong>${(p.urban / 100).toFixed(4)}亿人</strong>（占67.00%），乡村常住人口
    <strong>${(p.rural / 100).toFixed(4)}亿人</strong>（占33.00%）。城镇占比逐年上升——去
    <a href="#/explore">探险家</a>可以逐年跟着看。</p>
  </section>
  ${sourceLine}`;
}

export function economyPage() {
  return `
  <h1>经济</h1>
  <p class="lede">2024年国内生产总值达到134.91万亿元。用上面的开关，可以在经济总量（现价）与实际增速之间切换。</p>
  <section>
    <h2>GDP 与增速，2015–2024</h2>
    <div class="toggle" role="group" aria-label="图表口径">
      <button type="button" id="btn-gdp" class="togglebtn active">GDP 总量（万亿元）</button>
      <button type="button" id="btn-growth" class="togglebtn">实际增速（%）</button>
    </div>
    <div id="economy-chart">
      ${lineChart(years, [{ name: '国内生产总值', values: gdpTrillion, color: ACCENT, digits: 1, unit: '万亿' }], { aria: '2015至2024年国内生产总值折线图（万亿元）', yDigits: 0 })}
    </div>
    <p class="chartnote" id="economy-note">现价口径。增速在2020年放缓至2.2%，2021年反弹至8.4%，2023年以来保持在5%左右。</p>
  </section>
  <section>
    <h2>经济产出构成，2024</h2>
    ${sectorBars()}
    <p>服务业已占产出一半以上，农业份额降至7%以下。</p>
  </section>
  <section>
    <h2>2024年的需求面</h2>
    <div class="kpigrid">
      <article class="kpi"><h3>社会消费品零售总额</h3><p class="kpivalue">${economy2024.retailSalesTrillion.toFixed(2)}万亿元</p><p class="kpinote">比2023年增长${economy2024.retailGrowthPct.toFixed(1)}%</p></article>
      <article class="kpi"><h3>固定资产投资</h3><p class="kpivalue">+${economy2024.fixedAssetGrowthPct.toFixed(1)}%</p><p class="kpinote">2024年增速（不含农户）</p></article>
      <article class="kpi"><h3>货物出口</h3><p class="kpivalue">25.45万亿元</p><p class="kpinote">比2023年增长7.1%</p></article>
    </div>
  </section>
  ${sourceLine}`;
}

// 经济页的两种图表，由 main.js 的开关切换。
export function economyChart(mode) {
  if (mode === 'growth') {
    return lineChart(years, [{ name: '实际增速', values: gdpGrowthPct, color: ACCENT2, digits: 1, unit: '%' }],
      { aria: '2015至2024年GDP实际增速折线图（百分比）', yDigits: 1, ySuffix: '%', minZero: true });
  }
  return lineChart(years, [{ name: '国内生产总值', values: gdpTrillion, color: ACCENT, digits: 1, unit: '万亿' }],
    { aria: '2015至2024年国内生产总值折线图（万亿元）', yDigits: 0 });
}

export function livingPage() {
  const l = living2024;
  const ratio = (l.urbanDisposable / l.ruralDisposable).toFixed(2);
  return `
  <h1>生活水平</h1>
  <p class="lede">城乡居民收入都在涨。城乡差距仍然不小，但每年都在收窄一点。</p>
  <section>
    <div class="kpigrid">
      <article class="kpi"><h3>人均可支配收入，2024</h3><p class="kpivalue">${fmt(l.disposableIncome)}元</p><p class="kpinote">名义增长5.3%，实际增长5.1%</p></article>
      <article class="kpi"><h3>城镇居民</h3><p class="kpivalue">${fmt(l.urbanDisposable)}元</p><p class="kpinote">人均可支配收入，2024</p></article>
      <article class="kpi"><h3>农村居民</h3><p class="kpivalue">${fmt(l.ruralDisposable)}元</p><p class="kpinote">人均可支配收入，2024</p></article>
      <article class="kpi"><h3>恩格尔系数</h3><p class="kpivalue">${l.engelPct.toFixed(1)}%</p><p class="kpinote">食品支出占消费支出比重，2024</p></article>
    </div>
    <p>城镇居民可支配收入是农村居民的<strong>${ratio}倍</strong>（${fmt(l.urbanDisposable)}元对
    ${fmt(l.ruralDisposable)}元），低于2020年的2.56倍。2024年全国居民人均消费支出为
    28,227元。恩格尔系数——花在吃上的钱占消费支出的比重——全国为${l.engelPct.toFixed(1)}%，
    城镇28.8%，农村32.3%。</p>
  </section>
  <section>
    <h2>城乡可支配收入对比，2020–2024（元/人）</h2>
    ${incomeChart()}
    <p>这几年农村收入每年都涨得更快：2024年农村居民可支配收入名义增长6.6%，城镇为4.6%。</p>
  </section>
  ${sourceLine}`;
}

// 区域表的一行；main.js 排序/筛选时也用它。
export function regionRow(p, rank) {
  const share = (p.gdp / nationalGdp2024) * 100;
  return `<tr><td class="num">${rank}</td><td>${esc(p.name)}</td><td class="num">${p.gdp.toFixed(2)}</td><td class="num">${share.toFixed(1)}%</td></tr>`;
}

export function regionsPage() {
  return `
  <h1>区域</h1>
  <p class="lede">2024年中国最大的几个省级经济体的 GDP（现价）。下面这十三个地区每个都超过4.7万亿元，合计约占全国产出的六成。</p>
  <section>
    <label class="searchlabel" for="region-search">搜索地区</label>
    <input id="region-search" type="search" placeholder="输入省份名，如：江苏" autocomplete="off">
    <div class="tablewrap">
      <table id="region-table">
        <thead>
          <tr>
            <th data-key="rank" class="sortable" scope="col">排名</th>
            <th data-key="name" class="sortable" scope="col">地区</th>
            <th data-key="gdp" class="sortable sorted-desc" scope="col">2024年GDP（万亿元）</th>
            <th data-key="share" class="sortable" scope="col">占全国比重</th>
          </tr>
        </thead>
        <tbody id="region-body">
          ${provinces2024.map((p, i) => regionRow(p, i + 1)).join('')}
        </tbody>
      </table>
    </div>
    <p class="chartnote" id="region-count">已显示${provinces2024.length}个地区。点击表头可排序，在上方输入可筛选。</p>
  </section>
  ${sourceLine}`;
}

export function explorePage() {
  const last = years.length - 1;
  return `
  <h1>探险家</h1>
  <p class="lede">一个滑杆，十年。拖动它，看中国的人口、产出和城镇化在2015到2024年间怎么变。人均 GDP 由两条四舍五入后的序列推算。</p>
  <section class="explorer">
    <label class="sliderlabel" for="year-slider">年份：<strong id="ex-year">${years[last]}</strong></label>
    <input id="year-slider" type="range" min="0" max="${last}" step="1" value="${last}" aria-describedby="ex-year">
    <div class="tickrow">${years.map((y) => `<span>${y}</span>`).join('')}</div>
    <div class="kpigrid">
      <article class="kpi"><h3>人口（年末）</h3><p class="kpivalue" id="ex-pop">—</p><p class="kpinote">年末总人口</p></article>
      <article class="kpi"><h3>国内生产总值</h3><p class="kpivalue" id="ex-gdp">—</p><p class="kpinote">现价口径</p></article>
      <article class="kpi"><h3>城镇化率</h3><p class="kpivalue" id="ex-urb">—</p><p class="kpinote">城镇人口占总人口比重</p></article>
      <article class="kpi"><h3>人均国内生产总值（推算）</h3><p class="kpivalue" id="ex-gdppc">—</p><p class="kpinote">国内生产总值除以年末人口</p></article>
    </div>
    <p class="chartnote">2023年的城镇化率出现台阶，是因为该数字按第七次人口普查修订后的口径发布。推算的人均 GDP 与官方数字略有差异，官方使用的是年平均人口而非年末人口。</p>
  </section>
  ${sourceLine}`;
}

export function missingPage() {
  return `<h1>页面不存在</h1>
  <p>这个地址没有页面。回到<a href="#/">一览</a>重新开始。</p>`;
}
