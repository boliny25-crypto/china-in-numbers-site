// 本站全部数据集中于此（数值与英文原版一致，仅展示单位改为中国习惯）。
// 来源：国家统计局《2024年国民经济和社会发展统计公报》（2025年2月）及历年公报。
// 数字按官方发布口径四舍五入，分项合计可能与总数略有出入。历史 GDP 为现价并含官方修订。

export const SOURCE_NOTE =
  '数据来源：国家统计局《2024年国民经济和社会发展统计公报》（及历年公报）。数字经四舍五入。';

// 本站全部时间序列覆盖的十年。
export const years = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

// 年末总人口，单位：百万人（展示时换算为亿人）。
export const populationMillions = [1375, 1383, 1390, 1395, 1400, 1412, 1413, 1412, 1410, 1408];

// 国内生产总值，单位：万亿元（现价）。
export const gdpTrillion = [68.9, 74.6, 83.2, 91.9, 98.7, 101.4, 114.9, 120.5, 126.1, 134.9];

// GDP 实际增速，同比百分比。
export const gdpGrowthPct = [6.9, 6.7, 6.9, 6.7, 6.1, 2.2, 8.4, 3.0, 5.2, 5.0];

// 城镇人口占总人口比重，百分比。2023 年的台阶来自第七次人口普查修订与 2023 年人口变动抽样调查。
export const urbanisationPct = [56.1, 57.4, 58.5, 59.6, 60.6, 61.9, 62.5, 63.6, 66.2, 67.0];

// 居民人均可支配收入，单位：元/年，2020–2024。
export const incomeYears = [2020, 2021, 2022, 2023, 2024];
export const urbanIncome = [43834, 47412, 49283, 51821, 54188];
export const ruralIncome = [17131, 18931, 20133, 21691, 23119];

// 2024 年头条指标，总览页卡片。
export const headline2024 = [
  { label: '人口（年末）', value: '14.0828亿人', note: '2024年减少139万人' },
  { label: '国内生产总值', value: '134.91万亿元', note: '实际增长5.0%' },
  { label: '人均国内生产总值', value: '95,749元', note: '实际增长5.1%' },
  { label: '城镇化率', value: '67.00%', note: '城镇常住人口9.4350亿人' },
  { label: '人均可支配收入', value: '41,314元', note: '名义增长5.3%，实际增长5.1%' },
  { label: '居民消费价格（CPI）', value: '+0.2%', note: '2024年平均涨幅' },
  { label: '城镇调查失业率', value: '5.1%', note: '2024年平均值' },
  { label: '社会消费品零售总额', value: '48.79万亿元', note: '比2023年增长3.5%' },
];

// 2024 年人口明细（原始单位：百万人，展示时换算）。
export const population2024 = {
  births: 9.54,
  deaths: 10.93,
  naturalChange: -1.39,
  age60plus: { people: 310.31, share: 22.0 },
  age65plus: { people: 220.23, share: 15.6 },
  urban: 943.5,
  rural: 464.78,
};

// 2024 年三次产业占 GDP 比重，百分比。
export const sectors2024 = [
  { name: '第一产业（农业）', share: 6.8 },
  { name: '第二产业（工业与建筑业）', share: 36.5 },
  { name: '第三产业（服务业）', share: 56.7 },
];

export const economy2024 = {
  retailSalesTrillion: 48.79,
  retailGrowthPct: 3.5,
  fixedAssetGrowthPct: 3.1,
};

// 2024 年生活水平明细。
export const living2024 = {
  disposableIncome: 41314,
  urbanDisposable: 54188,
  ruralDisposable: 23119,
  engelPct: 29.8, // 食品支出占消费支出比重
};

// 2024 年各省 GDP，单位：万亿元（现价），从大到小。
export const provinces2024 = [
  { name: '广东', gdp: 14.16 },
  { name: '江苏', gdp: 13.7 },
  { name: '山东', gdp: 9.86 },
  { name: '浙江', gdp: 9.01 },
  { name: '四川', gdp: 6.47 },
  { name: '河南', gdp: 6.36 },
  { name: '湖北', gdp: 6.0 },
  { name: '福建', gdp: 5.78 },
  { name: '上海', gdp: 5.39 },
  { name: '湖南', gdp: 5.3 },
  { name: '安徽', gdp: 5.06 },
  { name: '北京', gdp: 4.98 },
  { name: '河北', gdp: 4.75 },
];

export const nationalGdp2024 = 134.91; // 万亿元，区域占比的分母
