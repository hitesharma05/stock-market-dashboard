// Stock Market Dashboard - Main Application Logic
const CSV_PATH = '../datasets/stock_market_data.csv';
let allData = [];
let filteredData = [];
let charts = {};

// --- CSV Parser ---
function parseCSV(text) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',');
  return lines.slice(1).map(line => {
    const vals = line.split(',');
    return {
      stock_symbol: vals[0], company_name: vals[1], sector: vals[2],
      open_price: parseFloat(vals[3]), close_price: parseFloat(vals[4]),
      high: parseFloat(vals[5]), low: parseFloat(vals[6]),
      volume: parseInt(vals[7]), market_cap: parseInt(vals[8]),
      trade_date: vals[9],
      get return_pct() { return ((this.close_price - this.open_price) / this.open_price) * 100; },
      get month() { return this.trade_date.substring(0, 7); }
    };
  });
}

// --- Helpers ---
const fmt = (n, d = 2) => n.toFixed(d);
const fmtVol = n => n >= 1e9 ? fmt(n/1e9,1)+'B' : n >= 1e6 ? fmt(n/1e6,1)+'M' : n >= 1e3 ? fmt(n/1e3,1)+'K' : n;
const fmtCap = n => n >= 1e12 ? fmt(n/1e12,2)+'T' : n >= 1e9 ? fmt(n/1e9,1)+'B' : fmt(n/1e6,0)+'M';
const unique = (arr, key) => [...new Set(arr.map(d => d[key]))];
const groupBy = (arr, key) => arr.reduce((r, d) => { (r[d[key]] = r[d[key]] || []).push(d); return r; }, {});

const SECTOR_COLORS = {
  Technology: '#6366f1', Banking: '#3b82f6', Pharma: '#10b981',
  Energy: '#f59e0b', FMCG: '#ec4899'
};

const CHART_DEFAULTS = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#8b8fad', font: { family: 'Inter', size: 12 }, padding: 16, usePointStyle: true, pointStyle: 'circle' } },
    tooltip: { backgroundColor: '#1a1b3d', titleColor: '#e8eaf6', bodyColor: '#8b8fad', borderColor: 'rgba(99,102,241,0.2)', borderWidth: 1, padding: 12, cornerRadius: 8, titleFont: { family: 'Inter', weight: '600' }, bodyFont: { family: 'JetBrains Mono', size: 12 } }
  },
  scales: {
    x: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#5a5e80', font: { family: 'Inter', size: 11 } } },
    y: { grid: { color: 'rgba(99,102,241,0.06)' }, ticks: { color: '#5a5e80', font: { family: 'Inter', size: 11 } } }
  }
};

function makeChartOpts(type, data, extra = {}) {
  const opts = JSON.parse(JSON.stringify(CHART_DEFAULTS));
  if (type === 'doughnut' || type === 'pie') { delete opts.scales; }
  return { type, data, options: { ...opts, ...extra } };
}

// --- Init ---
async function init() {
  try {
    const res = await fetch(CSV_PATH);
    const text = await res.text();
    allData = parseCSV(text);
    filteredData = [...allData];
    setupFilters();
    setupNavigation();
    render();
  } catch (e) {
    console.error('Failed to load data:', e);
    document.getElementById('kpiTotalStocks').textContent = 'Error loading data';
  }
}

function setupFilters() {
  document.getElementById('sectorFilter').addEventListener('change', applyFilters);
  document.getElementById('monthFilter').addEventListener('change', applyFilters);
  const searchInput = document.getElementById('stockSearchInput');
  if (searchInput) searchInput.addEventListener('input', renderStocksTable);
}

function applyFilters() {
  const sector = document.getElementById('sectorFilter').value;
  const month = document.getElementById('monthFilter').value;
  filteredData = allData.filter(d =>
    (sector === 'all' || d.sector === sector) &&
    (month === 'all' || d.month === month)
  );
  render();
}

function setupNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const page = btn.dataset.page;
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.getElementById('page-' + page).classList.add('active');
      const titles = { overview: 'Market Overview', sectors: 'Sector Analysis', trends: 'Stock Trends', stocks: 'All Stocks Data' };
      document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';
      // Close mobile sidebar
      document.getElementById('sidebar').classList.remove('open');
    });
  });
  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

// --- Render All ---
function render() {
  renderKPIs();
  renderGainersLosersChart();
  renderVolumeDistChart();
  renderLeaderboard();
  renderSectorReturnsChart();
  renderSectorVolumeChart();
  renderSectorMonthlyChart();
  renderSectorCards();
  renderTrendControls();
  renderPriceTrendChart();
  renderVolumeTrendChart();
  renderVolatilityChart();
  renderStocksTable();
}

// --- KPIs ---
function renderKPIs() {
  const data = filteredData;
  if (!data.length) return;
  document.getElementById('kpiTotalStocks').textContent = unique(data, 'stock_symbol').length;

  const avgRet = data.reduce((s, d) => s + d.return_pct, 0) / data.length;
  const el = document.getElementById('kpiAvgReturn');
  el.textContent = fmt(avgRet) + '%';
  el.style.color = avgRet >= 0 ? '#10b981' : '#ef4444';

  const sorted = [...data].sort((a, b) => b.return_pct - a.return_pct);
  const top = sorted[0], bot = sorted[sorted.length - 1];

  document.getElementById('kpiTopGainer').textContent = top.stock_symbol;
  const gPct = document.getElementById('kpiTopGainerPct');
  gPct.textContent = '+' + fmt(top.return_pct) + '%';
  gPct.className = 'kpi-sub gain';

  document.getElementById('kpiTopLoser').textContent = bot.stock_symbol;
  const lPct = document.getElementById('kpiTopLoserPct');
  lPct.textContent = fmt(bot.return_pct) + '%';
  lPct.className = 'kpi-sub loss';

  document.getElementById('kpiTotalVolume').textContent = fmtVol(data.reduce((s, d) => s + d.volume, 0));
}

// --- Charts ---
function destroyChart(id) { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }

function renderGainersLosersChart() {
  destroyChart('gl');
  const byStock = groupBy(filteredData, 'stock_symbol');
  const stockReturns = Object.entries(byStock).map(([sym, rows]) => ({
    sym, avg: rows.reduce((s, d) => s + d.return_pct, 0) / rows.length
  })).sort((a, b) => b.avg - a.avg);

  const labels = stockReturns.map(s => s.sym);
  const values = stockReturns.map(s => parseFloat(fmt(s.avg)));
  const colors = values.map(v => v >= 0 ? 'rgba(16,185,129,0.8)' : 'rgba(239,68,68,0.8)');

  charts.gl = new Chart(document.getElementById('chartGainersLosers'), makeChartOpts('bar', {
    labels, datasets: [{ label: 'Avg Return %', data: values, backgroundColor: colors, borderRadius: 6, borderSkipped: false }]
  }, { plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }));
}

function renderVolumeDistChart() {
  destroyChart('vd');
  const byStock = groupBy(filteredData, 'stock_symbol');
  const items = Object.entries(byStock).map(([sym, rows]) => ({
    sym, vol: rows.reduce((s, d) => s + d.volume, 0)
  })).sort((a, b) => b.vol - a.vol);

  const colors = ['#6366f1','#a855f7','#3b82f6','#10b981','#f59e0b','#ec4899','#8b5cf6','#06b6d4','#f97316','#84cc16'];
  charts.vd = new Chart(document.getElementById('chartVolumeDist'), makeChartOpts('doughnut', {
    labels: items.map(i => i.sym),
    datasets: [{ data: items.map(i => i.vol), backgroundColor: colors.slice(0, items.length), borderWidth: 0, hoverOffset: 8 }]
  }, { cutout: '65%' }));
}

function renderLeaderboard() {
  const sorted = [...filteredData].sort((a, b) => b.return_pct - a.return_pct).slice(0, 15);
  const tbody = document.getElementById('leaderboardBody');
  tbody.innerHTML = sorted.map((d, i) => {
    const ret = d.return_pct;
    const cls = ret >= 0 ? 'cell-gain' : 'cell-loss';
    const sign = ret >= 0 ? '+' : '';
    return `<tr>
      <td>${i + 1}</td>
      <td class="cell-symbol">${d.stock_symbol}</td>
      <td>${d.sector}</td>
      <td>${d.trade_date}</td>
      <td>$${fmt(d.open_price)}</td>
      <td>$${fmt(d.close_price)}</td>
      <td class="${cls}">${sign}${fmt(ret)}%</td>
      <td class="cell-volume">${fmtVol(d.volume)}</td>
    </tr>`;
  }).join('');
}

// --- Sector Charts ---
function renderSectorReturnsChart() {
  destroyChart('sr');
  const bySector = groupBy(filteredData, 'sector');
  const items = Object.entries(bySector).map(([sec, rows]) => ({
    sec, avg: rows.reduce((s, d) => s + d.return_pct, 0) / rows.length
  })).sort((a, b) => b.avg - a.avg);

  charts.sr = new Chart(document.getElementById('chartSectorReturns'), makeChartOpts('bar', {
    labels: items.map(i => i.sec),
    datasets: [{ label: 'Avg Return %', data: items.map(i => parseFloat(fmt(i.avg))),
      backgroundColor: items.map(i => SECTOR_COLORS[i.sec] || '#6366f1'), borderRadius: 8, borderSkipped: false }]
  }, { indexAxis: 'y', plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }));
}

function renderSectorVolumeChart() {
  destroyChart('sv');
  const bySector = groupBy(filteredData, 'sector');
  const items = Object.entries(bySector).map(([sec, rows]) => ({
    sec, vol: rows.reduce((s, d) => s + d.volume, 0)
  }));

  charts.sv = new Chart(document.getElementById('chartSectorVolume'), makeChartOpts('doughnut', {
    labels: items.map(i => i.sec),
    datasets: [{ data: items.map(i => i.vol), backgroundColor: items.map(i => SECTOR_COLORS[i.sec] || '#6366f1'), borderWidth: 0, hoverOffset: 8 }]
  }, { cutout: '60%' }));
}

function renderSectorMonthlyChart() {
  destroyChart('sm');
  const months = unique(filteredData, 'month').sort();
  const sectors = unique(filteredData, 'sector');
  const datasets = sectors.map(sec => {
    const data = months.map(m => {
      const rows = filteredData.filter(d => d.sector === sec && d.month === m);
      return rows.length ? parseFloat(fmt(rows.reduce((s, d) => s + d.return_pct, 0) / rows.length)) : 0;
    });
    return { label: sec, data, borderColor: SECTOR_COLORS[sec] || '#6366f1', backgroundColor: (SECTOR_COLORS[sec] || '#6366f1') + '20', fill: true, tension: 0.4, pointRadius: 4, pointHoverRadius: 7, borderWidth: 2 };
  });

  charts.sm = new Chart(document.getElementById('chartSectorMonthly'), makeChartOpts('line', { labels: months, datasets }));
}

function renderSectorCards() {
  const grid = document.getElementById('sectorCardsGrid');
  const bySector = groupBy(filteredData, 'sector');
  const accentColors = { Technology: '#6366f1', Banking: '#3b82f6', Pharma: '#10b981', Energy: '#f59e0b', FMCG: '#ec4899' };

  grid.innerHTML = Object.entries(bySector).map(([sec, rows]) => {
    const avgRet = rows.reduce((s, d) => s + d.return_pct, 0) / rows.length;
    const totalVol = rows.reduce((s, d) => s + d.volume, 0);
    const stocks = unique(rows, 'stock_symbol');
    const color = accentColors[sec] || '#6366f1';
    const retCls = avgRet >= 0 ? 'color:var(--color-gain)' : 'color:var(--color-loss)';

    return `<div class="sector-card">
      <div class="sector-accent" style="background:linear-gradient(90deg,${color},transparent)"></div>
      <div class="sector-card-name">${sec}</div>
      <div class="sector-card-stocks">${stocks.length} stocks · ${rows.length} records</div>
      <div class="sector-card-metric"><span class="sector-metric-label">Avg Return</span><span class="sector-metric-value" style="${retCls}">${avgRet >= 0 ? '+' : ''}${fmt(avgRet)}%</span></div>
      <div class="sector-card-metric"><span class="sector-metric-label">Total Volume</span><span class="sector-metric-value">${fmtVol(totalVol)}</span></div>
      <div class="sector-card-metric"><span class="sector-metric-label">Stocks</span><span class="sector-metric-value">${stocks.join(', ')}</span></div>
    </div>`;
  }).join('');
}

// --- Trend Charts ---
function renderTrendControls() {
  const select = document.getElementById('trendStockSelect');
  const current = select.value;
  const stocks = unique(filteredData, 'stock_symbol');
  select.innerHTML = stocks.map(s => `<option value="${s}" ${s === current ? 'selected' : ''}>${s}</option>`).join('');
  select.onchange = () => { renderPriceTrendChart(); renderVolumeTrendChart(); };
}

function renderPriceTrendChart() {
  destroyChart('pt');
  const sym = document.getElementById('trendStockSelect').value;
  const rows = filteredData.filter(d => d.stock_symbol === sym).sort((a, b) => a.trade_date.localeCompare(b.trade_date));
  if (!rows.length) return;

  charts.pt = new Chart(document.getElementById('chartPriceTrend'), makeChartOpts('line', {
    labels: rows.map(d => d.trade_date),
    datasets: [
      { label: 'Close', data: rows.map(d => d.close_price), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', fill: true, tension: 0.4, pointRadius: 5, pointHoverRadius: 8, borderWidth: 2.5 },
      { label: 'Open', data: rows.map(d => d.open_price), borderColor: '#a855f7', borderDash: [5, 5], tension: 0.4, pointRadius: 3, borderWidth: 1.5, fill: false },
      { label: 'High', data: rows.map(d => d.high), borderColor: 'rgba(16,185,129,0.5)', tension: 0.4, pointRadius: 0, borderWidth: 1, fill: false },
      { label: 'Low', data: rows.map(d => d.low), borderColor: 'rgba(239,68,68,0.5)', tension: 0.4, pointRadius: 0, borderWidth: 1, fill: false }
    ]
  }));
}

function renderVolumeTrendChart() {
  destroyChart('vt');
  const sym = document.getElementById('trendStockSelect').value;
  const rows = filteredData.filter(d => d.stock_symbol === sym).sort((a, b) => a.trade_date.localeCompare(b.trade_date));
  if (!rows.length) return;

  charts.vt = new Chart(document.getElementById('chartVolumeTrend'), makeChartOpts('bar', {
    labels: rows.map(d => d.trade_date),
    datasets: [{ label: 'Volume', data: rows.map(d => d.volume),
      backgroundColor: rows.map(d => d.return_pct >= 0 ? 'rgba(16,185,129,0.6)' : 'rgba(239,68,68,0.6)'),
      borderRadius: 4, borderSkipped: false }]
  }, { plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }));
}

function renderVolatilityChart() {
  destroyChart('vol');
  const byStock = groupBy(filteredData, 'stock_symbol');
  const items = Object.entries(byStock).map(([sym, rows]) => ({
    sym, volatility: rows.reduce((s, d) => s + ((d.high - d.low) / d.open_price) * 100, 0) / rows.length
  })).sort((a, b) => b.volatility - a.volatility);

  const colors = items.map((_, i) => `hsl(${250 + i * 25}, 70%, 60%)`);
  charts.vol = new Chart(document.getElementById('chartVolatility'), makeChartOpts('bar', {
    labels: items.map(i => i.sym),
    datasets: [{ label: 'Avg Volatility %', data: items.map(i => parseFloat(fmt(i.volatility))), backgroundColor: colors, borderRadius: 6, borderSkipped: false }]
  }, { plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }));
}

// --- Stocks Table ---
function renderStocksTable() {
  const search = (document.getElementById('stockSearchInput')?.value || '').toLowerCase();
  const data = filteredData.filter(d =>
    d.stock_symbol.toLowerCase().includes(search) ||
    d.company_name.toLowerCase().includes(search) ||
    d.sector.toLowerCase().includes(search)
  );

  document.getElementById('stocksTableBody').innerHTML = data.map(d => {
    const ret = d.return_pct;
    const cls = ret >= 0 ? 'cell-gain' : 'cell-loss';
    const sign = ret >= 0 ? '+' : '';
    return `<tr>
      <td class="cell-symbol">${d.stock_symbol}</td>
      <td>${d.company_name}</td>
      <td>${d.sector}</td>
      <td>${d.trade_date}</td>
      <td>$${fmt(d.open_price)}</td>
      <td>$${fmt(d.close_price)}</td>
      <td>$${fmt(d.high)}</td>
      <td>$${fmt(d.low)}</td>
      <td class="cell-volume">${fmtVol(d.volume)}</td>
      <td class="${cls}">${sign}${fmt(ret)}%</td>
    </tr>`;
  }).join('');
}

// --- Start ---
document.addEventListener('DOMContentLoaded', init);
