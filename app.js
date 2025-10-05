/* ExpenseTrac - Personal Expense Tracker (Vanilla JS SPA) */
(function () {
  'use strict';

  // ----------------------- Utilities -----------------------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const on = (el, ev, fn) => el.addEventListener(ev, fn);

  const uid = () => crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2);
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const parseDate = (s) => new Date(s + 'T00:00:00');
  const fmtDate = (d) => new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: '2-digit' }).format(new Date(d));

  // Number formatting with currency settings
  function formatMoney(amount, currency) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
    } catch {
      const symbol = currencySymbol(currency);
      return symbol + Number(amount).toFixed(2);
    }
  }
  function currencySymbol(code) {
    const map = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥' };
    return map[code] || '$';
  }

  function clampDateRange(start, end) {
    const a = start ? parseDate(start) : null;
    const b = end ? parseDate(end) : null;
    if (a && b && a > b) return [end, start];
    return [start, end];
  }

  // ----------------------- Storage -----------------------
  const STORAGE_KEYS = {
    expenses: 'et_expenses',
    settings: 'et_settings',
    seeded: 'et_seeded',
  };

  const defaultSettings = { currency: 'USD', theme: 'light' };

  const Storage = {
    getExpenses() {
      const raw = localStorage.getItem(STORAGE_KEYS.expenses);
      if (!raw) return [];
      try { return JSON.parse(raw); } catch { return []; }
    },
    saveExpenses(expenses) {
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
    },
    addExpense(expense) {
      const expenses = this.getExpenses();
      expenses.unshift(expense);
      this.saveExpenses(expenses);
    },
    deleteExpense(id) {
      const filtered = this.getExpenses().filter(e => e.id !== id);
      this.saveExpenses(filtered);
    },
    clearAll() {
      localStorage.removeItem(STORAGE_KEYS.expenses);
      localStorage.removeItem(STORAGE_KEYS.seeded);
    },
    getSettings() {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (!raw) return { ...defaultSettings };
      try { return { ...defaultSettings, ...JSON.parse(raw) }; } catch { return { ...defaultSettings }; }
    },
    saveSettings(s) {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(s));
    },
    ensureSeed() {
      if (localStorage.getItem(STORAGE_KEYS.seeded)) return;
      const categories = ['Food', 'Transport', 'Bills', 'Entertainment', 'Shopping', 'Health', 'Travel', 'Education'];
      const methods = ['Card', 'Cash', 'Bank', 'Wallet'];
      const now = new Date();
      const sample = [];
      for (let i = 0; i < 60; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - Math.floor(Math.random() * 90));
        sample.push({
          id: uid(),
          title: ['Coffee', 'Groceries', 'Taxi', 'Movie', 'Subscription', 'Pharmacy', 'Gym', 'Snacks'][Math.floor(Math.random() * 8)],
          amount: +(Math.random() * 80 + 5).toFixed(2),
          date: d.toISOString().slice(0, 10),
          category: categories[Math.floor(Math.random() * categories.length)],
          paymentMethod: methods[Math.floor(Math.random() * methods.length)],
          tags: ['food', 'work', 'home', 'out', 'budget'][Math.floor(Math.random() * 5)],
          notes: '',
          recurring: Math.random() > 0.92,
          monthly: Math.random() > 0.85,
        });
      }
      this.saveExpenses(sample.sort((a,b) => b.date.localeCompare(a.date)));
      localStorage.setItem(STORAGE_KEYS.seeded, '1');
    },
  };

  // ----------------------- Router -----------------------
  function setActiveTab(name) {
    $$('.tab').forEach(b => b.classList.toggle('is-active', b.dataset.nav === name));
  }
  function showView(name) {
    ['welcome','home','add','reports'].forEach(v => {
      const el = $('#view-' + v);
      if (!el) return;
      el.classList.toggle('is-hidden', v !== name);
    });
    setActiveTab(name);
  }

  function navigate(name) {
    if (!['welcome','home','add','reports'].includes(name)) name = 'home';
    location.hash = '#' + name;
  }

  function currentView() {
    const h = location.hash.replace('#','');
    if (!h) return 'welcome';
    return ['welcome','home','add','reports'].includes(h) ? h : 'home';
  }

  // ----------------------- Rendering Helpers -----------------------
  function groupBy(arr, key) {
    return arr.reduce((acc, item) => {
      const k = typeof key === 'function' ? key(item) : item[key];
      (acc[k] ||= []).push(item);
      return acc;
    }, {});
  }

  function withinRange(e, start, end) {
    if (start && e.date < start) return false;
    if (end && e.date > end) return false;
    return true;
  }

  function uniqueCategories(expenses) {
    return Array.from(new Set(expenses.map(x => x.category))).sort();
  }

  // ----------------------- Home / List -----------------------
  function renderSummary(expenses, settings) {
    const container = $('#summary-cards');
    const thisMonthStr = new Date().toISOString().slice(0,7);
    const monthTotal = expenses.filter(e => e.date.startsWith(thisMonthStr)).reduce((s,e) => s + Number(e.amount), 0);
    const total = expenses.reduce((s,e) => s + Number(e.amount), 0);

    const cards = [
      { label: 'This Month', value: formatMoney(monthTotal, settings.currency), icon: 'ri-calendar-2-line' },
      { label: 'All Time', value: formatMoney(total, settings.currency), icon: 'ri-bar-chart-2-line' },
      { label: 'Transactions', value: String(expenses.length), icon: 'ri-list-unordered' },
    ];

    container.innerHTML = cards.map(c => `
      <div class="summary-card">
        <div class="label">${c.label}</div>
        <div class="value">${c.value}</div>
      </div>
    `).join('');
  }

  function renderFilters(expenses) {
    // Populate categories
    const sel = $('#filter-category');
    const cats = uniqueCategories(expenses);
    sel.innerHTML = '<option value="">All categories</option>' + cats.map(c => `<option>${c}</option>`).join('');
  }

  function buildExpenseItem(e, settings) {
    const initials = e.category[0] || '•';
    const tags = (e.tags || '')
      .toString()
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 5)
      .map(t => `<span class="tag">${t}</span>`) 
      .join('');
    return `
      <div class="expense" data-id="${e.id}">
        <div class="avatar">${initials}</div>
        <div class="info">
          <div class="title">${escapeHtml(e.title)}</div>
          <div class="meta">${fmtDate(e.date)} · ${escapeHtml(e.category)} · ${escapeHtml(e.paymentMethod)}</div>
          ${tags ? `<div class="tags">${tags}</div>` : ''}
        </div>
        <div class="side">
          <div class="amount">${formatMoney(Number(e.amount), settings.currency)}</div>
          <div class="actions">
            <button class="icon-btn delete" title="Delete"><i class="ri-delete-bin-6-line"></i></button>
          </div>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]+/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
  }

  function renderList() {
    const settings = Storage.getSettings();
    const start = $('#filter-start').value || '';
    const end = $('#filter-end').value || '';
    const [s,e] = clampDateRange(start, end);
    if (s !== start) $('#filter-start').value = s || '';
    if (e !== end) $('#filter-end').value = e || '';

    const category = $('#filter-category').value || '';
    const term = ($('#filter-search').value || '').toLowerCase().trim();

    let expenses = Storage.getExpenses();
    expenses = expenses.filter(x => withinRange(x, s, e));
    if (category) expenses = expenses.filter(x => x.category === category);
    if (term) expenses = expenses.filter(x =>
      x.title.toLowerCase().includes(term) ||
      (x.notes || '').toLowerCase().includes(term) ||
      (x.tags || '').toLowerCase().includes(term)
    );

    const list = $('#expenses-list');
    if (expenses.length === 0) {
      list.innerHTML = `<div class="card" role="status">No expenses match your filters.</div>`;
      return;
    }
    list.innerHTML = expenses.map(e => buildExpenseItem(e, settings)).join('');

    // Hook delete buttons
    $$('#expenses-list .delete').forEach(btn => on(btn, 'click', (ev) => {
      const id = ev.currentTarget.closest('.expense').dataset.id;
      Storage.deleteExpense(id);
      renderSummary(Storage.getExpenses(), settings);
      renderFilters(Storage.getExpenses());
      renderList();
      refreshCharts();
    }));
  }

  // ----------------------- Add / Form -----------------------
  function initAddForm() {
    const f = $('#expense-form');
    $('#date').value = todayISO();

    on(f, 'submit', (e) => {
      e.preventDefault();
      const expense = collectFormExpense();
      if (!expense) return;
      Storage.addExpense(expense);
      f.reset();
      $('#date').value = todayISO();
      // Refresh UI
      renderSummary(Storage.getExpenses(), Storage.getSettings());
      renderFilters(Storage.getExpenses());
      renderList();
      refreshCharts();
      navigate('home');
    });

    on($('#tags'), 'input', populateTagSuggestions);
  }

  function populateTagSuggestions() {
    const input = $('#tags');
    const wrap = $('#tag-suggestions');
    const allTags = Array.from(new Set(Storage.getExpenses().flatMap(e => (e.tags || '').split(',').map(t => t.trim()).filter(Boolean))));
    const value = input.value.toLowerCase();
    const sugg = allTags.filter(t => t.toLowerCase().includes(value)).slice(0,8);
    wrap.innerHTML = sugg.map(t => `<span class="tag" data-tag="${t}">${t}</span>`).join('');
    $$('#tag-suggestions .tag').forEach(tag => on(tag, 'click', () => {
      const parts = input.value.split(',').map(x => x.trim()).filter(Boolean);
      if (!parts.includes(tag.dataset.tag)) parts.push(tag.dataset.tag);
      input.value = parts.join(',');
      wrap.innerHTML = '';
      input.focus();
    }));
  }

  function collectFormExpense() {
    const title = $('#title').value.trim();
    const amount = parseFloat($('#amount').value);
    const date = $('#date').value;
    const category = $('#category').value;
    const paymentMethod = $('#paymentMethod').value;
    const recurring = $('#recurring').checked;
    const monthly = $('#monthly').checked;
    const tags = $('#tags').value.trim();
    const notes = $('#notes').value.trim();

    if (!title || !(amount >= 0) || !date) {
      alert('Please enter a valid title, amount, and date.');
      return null;
    }

    return { id: uid(), title, amount: +amount.toFixed(2), date, category, paymentMethod, recurring, monthly, tags, notes };
  }

  // ----------------------- Reports / Charts -----------------------
  let charts = { trend: null, pie: null, bar: null };

  function computeReportData() {
    const start = $('#report-start').value || '';
    const end = $('#report-end').value || '';
    const [s,e] = clampDateRange(start, end);
    if (s !== start) $('#report-start').value = s || '';
    if (e !== end) $('#report-end').value = e || '';

    let items = Storage.getExpenses().filter(x => withinRange(x, s, e));
    // Trend by day (last N days in range, default this month)
    let startDate = s ? parseDate(s) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    let endDate = e ? parseDate(e) : new Date();
    if (startDate > endDate) [startDate, endDate] = [endDate, startDate];

    const byDay = new Map();
    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const key = cursor.toISOString().slice(0,10);
      byDay.set(key, 0);
      cursor.setDate(cursor.getDate() + 1);
    }
    for (const it of items) {
      if (byDay.has(it.date)) byDay.set(it.date, byDay.get(it.date) + Number(it.amount));
    }

    // By category
    const byCat = groupBy(items, 'category');
    const cats = Object.keys(byCat).sort();
    const catSums = cats.map(c => byCat[c].reduce((s,e) => s + Number(e.amount), 0));

    return {
      trendLabels: Array.from(byDay.keys()),
      trendValues: Array.from(byDay.values()),
      catLabels: cats,
      catValues: catSums,
    };
  }

  function refreshCharts() {
    const ctxTrend = $('#chart-trend');
    const ctxPie = $('#chart-pie');
    const ctxBar = $('#chart-bar');
    if (!ctxTrend || !ctxPie || !ctxBar || !window.Chart) return;

    const data = computeReportData();

    const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#ff3b30';
    const primary100 = getComputedStyle(document.documentElement).getPropertyValue('--primary-100').trim() || '#ffe4e2';

    const gridColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#eee';
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#111';

    // Trend
    charts.trend?.destroy();
    charts.trend = new Chart(ctxTrend, {
      type: 'line',
      data: {
        labels: data.trendLabels,
        datasets: [
          { label: 'Spending', data: data.trendValues, borderColor: primary, backgroundColor: primary100, tension: .35, fill: true, pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: textColor, maxTicksLimit: 8 } },
          y: { grid: { color: gridColor }, ticks: { color: textColor } },
        }
      }
    });

    // Pie
    charts.pie?.destroy();
    charts.pie = new Chart(ctxPie, {
      type: 'doughnut',
      data: {
        labels: data.catLabels,
        datasets: [{
          data: data.catValues,
          backgroundColor: data.catLabels.map((_, i) => `hsl(${(i*36)%360} 85% 56%)`),
        }]
      },
      options: {
        plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
      }
    });

    // Bar
    charts.bar?.destroy();
    charts.bar = new Chart(ctxBar, {
      type: 'bar',
      data: { labels: data.catLabels, datasets: [{ label: 'Amount', data: data.catValues, backgroundColor: primary }] },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { grid: { color: gridColor }, ticks: { color: textColor } },
        }
      }
    });
  }

  // ----------------------- Settings / Import Export -----------------------
  function initSettings() {
    const btn = $('#open-settings');
    const modal = $('#settings-modal');

    on(btn, 'click', () => {
      const s = Storage.getSettings();
      $('#currency').value = s.currency;
      $('#themeToggle').checked = s.theme === 'dark';
      modal.showModal();
    });

    on($('#save-settings'), 'click', (e) => {
      e.preventDefault();
      const s = Storage.getSettings();
      s.currency = $('#currency').value;
      s.theme = $('#themeToggle').checked ? 'dark' : 'light';
      Storage.saveSettings(s);
      applyTheme(s.theme);
      modal.close();
      renderSummary(Storage.getExpenses(), s);
      renderList();
      refreshCharts();
    });

    on($('#export-json'), 'click', () => {
      const data = {
        settings: Storage.getSettings(),
        expenses: Storage.getExpenses(),
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'expense-trac-data.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });

    on($('#import-file'), 'change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        if (Array.isArray(json)) {
          // legacy: just expenses array
          Storage.saveExpenses(json);
        } else {
          if (Array.isArray(json.expenses)) Storage.saveExpenses(json.expenses);
          if (json.settings) Storage.saveSettings({ ...defaultSettings, ...json.settings });
        }
        renderSummary(Storage.getExpenses(), Storage.getSettings());
        renderFilters(Storage.getExpenses());
        renderList();
        refreshCharts();
        alert('Import successful');
      } catch (err) {
        alert('Import failed: ' + err.message);
      } finally {
        e.target.value = '';
      }
    });

    on($('#clear-data'), 'click', () => {
      if (!confirm('Clear all expense data? This cannot be undone.')) return;
      Storage.clearAll();
      renderSummary([], Storage.getSettings());
      renderFilters([]);
      renderList();
      refreshCharts();
      navigate('add');
    });
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
    }
  }

  // ----------------------- App Init -----------------------
  function initNavigation() {
    $$('.tab').forEach(b => on(b, 'click', () => navigate(b.dataset.nav)));
    on($('#get-started'), 'click', () => navigate('add'));

    on(window, 'hashchange', () => {
      const view = currentView();
      showView(view);
      if (view === 'home') {
        renderSummary(Storage.getExpenses(), Storage.getSettings());
        renderFilters(Storage.getExpenses());
        renderList();
      } else if (view === 'reports') {
        refreshCharts();
      }
    });
  }

  function initReportsControls() {
    on($('#reports-date-today'), 'click', () => {
      const now = new Date();
      $('#report-start').value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0,10);
      $('#report-end').value = todayISO();
      refreshCharts();
    });

    ['report-start','report-end'].forEach(id => on($('#' + id), 'change', refreshCharts));
  }

  function initFilterControls() {
    ['filter-start','filter-end','filter-category'].forEach(id => on($('#' + id), 'change', renderList));

    let timer = null;
    on($('#filter-search'), 'input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => renderList(), 150);
    });
  }

  function boot() {
    // Seed demo data for first-time users
    Storage.ensureSeed();

    // Apply theme and settings
    const settings = Storage.getSettings();
    applyTheme(settings.theme);

    // Decide initial view
    const initial = Storage.getExpenses().length ? 'home' : 'welcome';
    navigate(initial);
    showView(initial);

    // Render base
    renderSummary(Storage.getExpenses(), settings);
    renderFilters(Storage.getExpenses());
    renderList();

    // Init modules
    initAddForm();
    initFilterControls();
    initSettings();
    initNavigation();
    initReportsControls();

    // Prepare reports with default range (this month)
    $('#reports-date-today').click();
  }

  // Start app once DOM is ready
  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
