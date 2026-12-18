(() => {
  'use strict';

  const STORAGE_KEY = 'orna_budget_state_v1';

  const CATEGORIES = [
    { id: 'coffee', name: 'Coffee & Cafes', icon: '☕' },
    { id: 'campus_food', name: 'Campus Food', icon: '🥪' },
    { id: 'groceries', name: 'Groceries', icon: '🛒' },
    { id: 'transport', name: 'Transport', icon: '🚌' },
    { id: 'treats', name: 'Little Treats', icon: '🧋' },
    { id: 'social', name: 'Social & Nights Out', icon: '🎉' },
    { id: 'uni', name: 'Uni & Textbooks', icon: '📚' },
    { id: 'other', name: 'Other', icon: '✨' }
  ];

  const EXPENSE_PRESETS = [
    { title: 'Iced Coffee', amount: 5.5, category: 'coffee', icon: '☕' },
    { title: 'Bubble Tea', amount: 8.0, category: 'treats', icon: '🧋' },
    { title: 'Opal / Myki Tap', amount: 4.5, category: 'transport', icon: '🚌' },
    { title: 'Campus Lunch', amount: 14.0, category: 'campus_food', icon: '🥪' },
    { title: 'Woolies / Coles Snack', amount: 8.5, category: 'groceries', icon: '🛒' },
    { title: 'Rideshare / Uber', amount: 16.0, category: 'transport', icon: '🚕' }
  ];

  const INCOME_SOURCES = [
    { id: 'casual', name: 'Casual Shift', icon: '💼' },
    { id: 'centrelink', name: 'Centrelink', icon: '🏛️' },
    { id: 'family', name: 'Family Support', icon: '💛' },
    { id: 'scholarship', name: 'Scholarship', icon: '🎓' },
    { id: 'side', name: 'Side Hustle', icon: '🛍️' }
  ];

  const RESIST_PRESETS = [
    { title: 'Skipped campus coffee', amount: 5.5, icon: '☕' },
    { title: 'Skipped bubble tea', amount: 8.0, icon: '🧋' },
    { title: 'Packed lunch from home', amount: 14.0, icon: '🥪' },
    { title: 'Walked / bus instead of Uber', amount: 16.0, icon: '🚶' },
    { title: 'Skipped late-night snack run', amount: 9.5, icon: '🍫' }
  ];

  const FLOWER_TYPES = ['daisy', 'cosmos', 'tulip', 'buttercup', 'clover'];

  // Helpers
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function daysAgoISO(days, hoursOffset = 2) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(Math.max(8, d.getHours() - hoursOffset), 15, 0, 0);
    return d.toISOString();
  }

  function formatAUD(val) {
    const num = Number(val) || 0;
    const sign = num < 0 ? '-' : '';
    return `${sign}$${Math.abs(num).toLocaleString('en-AU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategory(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
  }

  function getIncomeSource(id) {
    return INCOME_SOURCES.find((s) => s.id === id) || INCOME_SOURCES[0];
  }

  function getDayKey(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatRelativeDay(iso) {
    const target = getDayKey(iso);
    const today = getDayKey(new Date().toISOString());
    const yestDate = new Date();
    yestDate.setDate(yestDate.getDate() - 1);
    const yesterday = getDayKey(yestDate.toISOString());
    if (target === today) return 'Today';
    if (target === yesterday) return 'Yesterday';
    return new Date(iso).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function formatTime(iso) {
    return new Date(iso).toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
  }

  function buildDemoState() {
    const goal1Id = 'goal_byron';
    const goal2Id = 'goal_buffer';
    return {
      isDemo: true,
      bannerDismissed: false,
      cashPillMode: 'safe', // 'safe' | 'saved'
      settings: {
        cycle: 'weekly', // 'weekly' | 'fortnightly'
        chunkThreshold: 20,
        chunkCap: 65,
        hourlyRate: 29.5
      },
      expenses: [
        { id: uid(), title: 'Iced Oat Latte', amount: 6.2, category: 'coffee', date: daysAgoISO(0, 1) },
        { id: uid(), title: 'Woolies Snack Run', amount: 8.9, category: 'groceries', date: daysAgoISO(0, 3) },
        { id: uid(), title: 'Opal Tap-on to Uni', amount: 4.5, category: 'transport', date: daysAgoISO(1, 1) },
        { id: uid(), title: 'Uni Food Court Sushi', amount: 13.5, category: 'campus_food', date: daysAgoISO(1, 2) },
        { id: uid(), title: 'Matcha Bubble Tea', amount: 8.2, category: 'treats', date: daysAgoISO(1, 4) },
        { id: uid(), title: 'Campus Flat White', amount: 5.5, category: 'coffee', date: daysAgoISO(3, 1) },
        { id: uid(), title: 'Late Night Uber Home', amount: 17.4, category: 'transport', date: daysAgoISO(3, 3) },
        { id: uid(), title: 'Boost Juice', amount: 9.2, category: 'treats', date: daysAgoISO(4, 2) },
        { id: uid(), title: 'Coles Weekly Groceries', amount: 38.5, category: 'groceries', date: daysAgoISO(4, 5) }
      ],
      incomes: [
        { id: uid(), title: 'Sunday Casual Retail Shift', amount: 340, source: 'casual', date: daysAgoISO(2, 2) },
        { id: uid(), title: 'Youth Allowance (Weekly Share)', amount: 165, source: 'centrelink', date: daysAgoISO(5, 1) }
      ],
      fixedBills: [
        { id: uid(), title: 'Sharehouse Rent', amount: 245, icon: '🏠' },
        { id: uid(), title: 'Transport Weekly Budget', amount: 28, icon: '🚆' },
        { id: uid(), title: 'Phone & Spotify Student', amount: 14, icon: '📱' }
      ],
      goals: [
        { id: goal1Id, name: 'End-of-Sem Trip', saved: 185, target: 500, emoji: '🏖️' },
        { id: goal2Id, name: 'Emergency Rent Buffer', saved: 120, target: 300, emoji: '🛡️' }
      ],
      blooms: [
        { id: uid(), type: 'daisy', title: 'Skipped $8.50 Bubble Tea', amount: 8.5, goalId: goal1Id, date: daysAgoISO(0, 2) },
        { id: uid(), type: 'cosmos', title: 'Packed lunch from home', amount: 14.0, goalId: goal1Id, date: daysAgoISO(1, 3) },
        { id: uid(), type: 'tulip', title: 'Bus instead of Uber', amount: 16.0, goalId: goal2Id, date: daysAgoISO(2, 1) },
        { id: uid(), type: 'buttercup', title: 'No-Spend Day Bonus!', amount: 0, goalId: goal1Id, date: daysAgoISO(2, 4) }
      ],
      challenges: [
        { id: 'ch_lunch', title: 'Pack lunch 3 days this week', done: false, reward: 'Clover Bloom' },
        { id: 'ch_coffee', title: 'Keep cafe & treats under $30', done: false, reward: 'Daisy Bloom' },
        { id: 'ch_nospend', title: 'Complete 2 No-Spend Days', done: true, reward: 'Buttercup Bloom' }
      ]
    };
  }

  function buildFreshState() {
    return {
      isDemo: false,
      bannerDismissed: true,
      cashPillMode: 'safe',
      settings: {
        cycle: 'weekly',
        chunkThreshold: 20,
        chunkCap: 60,
        hourlyRate: 29.5
      },
      expenses: [],
      incomes: [],
      fixedBills: [],
      goals: [
        { id: uid(), name: 'My Savings Goal', saved: 0, target: 300, emoji: '🌼' }
      ],
      blooms: [],
      challenges: [
        { id: 'ch_lunch', title: 'Pack lunch 3 days this week', done: false, reward: 'Clover Bloom' },
        { id: 'ch_coffee', title: 'Keep cafe & treats under $30', done: false, reward: 'Daisy Bloom' },
        { id: 'ch_nospend', title: 'Complete 2 No-Spend Days', done: false, reward: 'Buttercup Bloom' }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDemoState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.settings) {
        return buildDemoState();
      }
      return parsed;
    } catch {
      return buildDemoState();
    }
  }

  let state = loadState();
  let activeView = 'expenses'; // 'expenses' | 'income' | 'chunks' | 'garden'
  let expenseFilter = 'all'; // 'all' | 'chunks' | categoryId
  let expenseSearch = '';
  let incomeTab = 'income'; // 'income' | 'bills'
  let selectedBloomId = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota failures
    }
  }

  // Derived Metrics for Active Cycle
  function getCycleDays() {
    return state.settings.cycle === 'fortnightly' ? 14 : 7;
  }

  function isInCycle(iso) {
    const days = getCycleDays();
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - (days - 1));
    return new Date(iso) >= cutoff;
  }

  function computeMetrics() {
    const cycleExpenses = state.expenses.filter((e) => isInCycle(e.date));
    const cycleIncomes = state.incomes.filter((i) => isInCycle(i.date));
    const totalIncome = cycleIncomes.reduce((s, i) => s + Number(i.amount || 0), 0);
    const totalFixed = state.fixedBills.reduce((s, b) => s + Number(b.amount || 0), 0);
    const totalSpent = cycleExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);

    const flexibleBudget = Math.max(0, totalIncome - totalFixed);
    const safeRemaining = totalIncome - totalFixed - totalSpent;

    const threshold = Number(state.settings.chunkThreshold) || 20;
    const chunks = cycleExpenses.filter((e) => Number(e.amount) <= threshold);
    const chunksTotal = chunks.reduce((s, e) => s + Number(e.amount || 0), 0);
    const chunkCap = Math.max(1, Number(state.settings.chunkCap) || 60);
    const chunkPct = Math.min(100, Math.round((chunksTotal / chunkCap) * 100));

    const hourlyRate = Math.max(1, Number(state.settings.hourlyRate) || 29.5);
    const workHours = chunksTotal / hourlyRate;

    const weeksInCycle = getCycleDays() / 7;
    const semesterProjection = (chunksTotal / weeksInCycle) * 12;

    const totalSavedGoals = state.goals.reduce((s, g) => s + Number(g.saved || 0), 0);
    const totalResisted = state.blooms.reduce((s, b) => s + Number(b.amount || 0), 0);

    // 7-day breakdown for daily rhythm & no-spend days
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getDayKey(d.toISOString());
      const dayExpenses = state.expenses.filter((e) => getDayKey(e.date) === key);
      const dayTotal = dayExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
      const dayChunks = dayExpenses
        .filter((e) => Number(e.amount) <= threshold)
        .reduce((s, e) => s + Number(e.amount || 0), 0);
      last7.push({
        key,
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-AU', { weekday: 'short' }),
        total: dayTotal,
        chunks: dayChunks,
        count: dayExpenses.length,
        isNoSpend: dayExpenses.length === 0
      });
    }

    const noSpendDays = last7.filter((d) => d.isNoSpend).length;

    return {
      cycleExpenses,
      cycleIncomes,
      totalIncome,
      totalFixed,
      totalSpent,
      flexibleBudget,
      safeRemaining,
      threshold,
      chunks,
      chunksTotal,
      chunkCap,
      chunkPct,
      workHours,
      semesterProjection,
      totalSavedGoals,
      totalResisted,
      last7,
      noSpendDays
    };
  }

  // DOM References
  const viewHeading = document.getElementById('viewHeading');
  const viewSubtitle = document.getElementById('viewSubtitle');
  const cycleBadge = document.getElementById('cycleBadge');
  const viewContainer = document.getElementById('viewContainer');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const toastStack = document.getElementById('toastStack');
  const bloomBurstLayer = document.getElementById('bloomBurstLayer');

  // Toast with optional Undo
  function showToast(message, undoFn = null) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${escapeHtml(message)}</span>`;
    if (undoFn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast__undo';
      btn.textContent = 'Undo';
      btn.addEventListener('click', () => {
        undoFn();
        el.remove();
      });
      el.appendChild(btn);
    }
    toastStack.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  function pulseCashPills() {
    ['desktopCashPill', 'mobileCashPill'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('is-pulsing');
      void el.offsetWidth;
      el.classList.add('is-pulsing');
    });
  }

  function triggerBloomCelebration() {
    ['leftFlower', 'rightFlower'].forEach((id) => {
      const fl = document.getElementById(id);
      if (!fl) return;
      fl.classList.remove('is-blooming');
      void fl.offsetWidth;
      fl.classList.add('is-blooming');
    });

    const icons = ['🌸', '🌼', '✿', '🌿', '💚'];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('span');
      p.className = 'burst-petal';
      p.textContent = icons[i % icons.length];
      p.style.left = `${35 + Math.random() * 30}%`;
      p.style.top = `${45 + Math.random() * 20}%`;
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 320}px`);
      p.style.setProperty('--dy', `${-120 - Math.random() * 220}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 360}deg`);
      bloomBurstLayer.appendChild(p);
      setTimeout(() => p.remove(), 1250);
    }
  }

  // SVG Flower Generator for the Orna Garden
  function renderFlowerSVG(type) {
    switch (type) {
      case 'cosmos':
        return `<svg viewBox="0 0 80 96">
          <path d="M40 48 Q38 72 40 92" stroke="#58945D" stroke-width="4.5" stroke-linecap="round" fill="none"/>
          <path d="M40 74 Q26 68 23 60 Q32 62 40 70" fill="#7EA892"/>
          <g transform="translate(40 36)">
            <ellipse cx="0" cy="-16" rx="7" ry="13" fill="#F29CE8"/>
            <ellipse cx="0" cy="-16" rx="7" ry="13" fill="#F29CE8" transform="rotate(60)"/>
            <ellipse cx="0" cy="-16" rx="7" ry="13" fill="#F29CE8" transform="rotate(120)"/>
            <ellipse cx="0" cy="-16" rx="7" ry="13" fill="#F29CE8" transform="rotate(180)"/>
            <ellipse cx="0" cy="-16" rx="7" ry="13" fill="#F29CE8" transform="rotate(240)"/>
            <ellipse cx="0" cy="-16" rx="7" ry="13" fill="#F29CE8" transform="rotate(300)"/>
            <circle cx="0" cy="0" r="8" fill="#F9D66D"/>
          </g>
        </svg>`;
      case 'tulip':
        return `<svg viewBox="0 0 80 96">
          <path d="M40 48 Q42 72 40 92" stroke="#58945D" stroke-width="4.5" stroke-linecap="round" fill="none"/>
          <path d="M40 78 Q55 68 58 58 Q48 63 40 72" fill="#63A869"/>
          <path d="M23 30 C23 48 57 48 57 30 L52 16 L40 26 L28 16 Z" fill="#C493F0"/>
          <path d="M30 22 C33 38 47 38 50 22 L40 12 Z" fill="#D9B6F8"/>
        </svg>`;
      case 'buttercup':
        return `<svg viewBox="0 0 80 96">
          <path d="M40 48 Q39 72 40 92" stroke="#58945D" stroke-width="4.5" stroke-linecap="round" fill="none"/>
          <path d="M40 72 Q26 66 24 58 Q33 61 40 68" fill="#63A869"/>
          <g transform="translate(40 36)">
            <circle cx="0" cy="-13" r="10" fill="#FAD76B"/>
            <circle cx="12" cy="-4" r="10" fill="#FAD76B"/>
            <circle cx="8" cy="10" r="10" fill="#FAD76B"/>
            <circle cx="-8" cy="10" r="10" fill="#FAD76B"/>
            <circle cx="-12" cy="-4" r="10" fill="#FAD76B"/>
            <circle cx="0" cy="0" r="8" fill="#E89D3C"/>
          </g>
        </svg>`;
      case 'clover':
        return `<svg viewBox="0 0 80 96">
          <path d="M40 48 Q41 72 40 92" stroke="#4D8A54" stroke-width="4.5" stroke-linecap="round" fill="none"/>
          <g transform="translate(40 36)">
            <circle cx="0" cy="-12" r="11" fill="#7EA892"/>
            <circle cx="12" cy="0" r="11" fill="#63A869"/>
            <circle cx="0" cy="12" r="11" fill="#7EA892"/>
            <circle cx="-12" cy="0" r="11" fill="#63A869"/>
            <circle cx="0" cy="0" r="6" fill="#EBF4EE"/>
          </g>
        </svg>`;
      default:
        return `<svg viewBox="0 0 80 96">
          <path d="M40 48 Q38 72 40 92" stroke="#4E8D55" stroke-width="4.5" stroke-linecap="round" fill="none"/>
          <path d="M40 76 Q54 68 57 60 Q47 64 40 71" fill="#7EA892"/>
          <g transform="translate(40 36)">
            <ellipse cx="0" cy="-16" rx="7.5" ry="13" fill="#63A869"/>
            <ellipse cx="0" cy="-16" rx="7.5" ry="13" fill="#63A869" transform="rotate(60)"/>
            <ellipse cx="0" cy="-16" rx="7.5" ry="13" fill="#63A869" transform="rotate(120)"/>
            <ellipse cx="0" cy="-16" rx="7.5" ry="13" fill="#63A869" transform="rotate(180)"/>
            <ellipse cx="0" cy="-16" rx="7.5" ry="13" fill="#63A869" transform="rotate(240)"/>
            <ellipse cx="0" cy="-16" rx="7.5" ry="13" fill="#63A869" transform="rotate(300)"/>
            <circle cx="0" cy="0" r="7" fill="#F8D4FF"/>
          </g>
        </svg>`;
    }
  }

  // Update Persistent Chrome (Cash Pills, Rail Widgets, Nav Badges)
  function renderChrome(m) {
    const cycleLabel = state.settings.cycle === 'fortnightly' ? 'This Fortnight (14d)' : 'This Week (7d)';
    cycleBadge.textContent = cycleLabel;

    // Cash Pills
    const isSavedMode = state.cashPillMode === 'saved';
    let pillVal, pillLabel, fillPct, fillState = '';

    if (isSavedMode) {
      pillVal = formatAUD(m.totalSavedGoals);
      pillLabel = 'saved total';
      const totalTarget = state.goals.reduce((s, g) => s + Number(g.target || 0), 0) || 1;
      fillPct = Math.min(100, Math.round((m.totalSavedGoals / totalTarget) * 100));
    } else {
      pillVal = formatAUD(m.safeRemaining);
      pillLabel = m.safeRemaining < 0 ? 'over budget' : 'safe left';
      if (m.flexibleBudget > 0) {
        fillPct = Math.max(0, Math.min(100, Math.round((m.safeRemaining / m.flexibleBudget) * 100)));
      } else {
        fillPct = m.safeRemaining > 0 ? 100 : 0;
      }
      if (fillPct <= 15 || m.safeRemaining < 0) fillState = 'is-danger';
      else if (fillPct <= 35) fillState = 'is-warn';
    }

    [
      ['desktopCashValue', 'desktopCashLabel', 'desktopCashFill'],
      ['mobileCashValue', 'mobileCashLabel', 'mobileCashFill']
    ].forEach(([valId, lblId, fillId]) => {
      const v = document.getElementById(valId);
      const l = document.getElementById(lblId);
      const f = document.getElementById(fillId);
      if (v) v.textContent = pillVal;
      if (l) l.textContent = pillLabel;
      if (f) {
        f.style.width = `${fillPct}%`;
        f.className = `cash-pill__fill ${fillState}`.trim();
      }
    });

    // Nav Badges & Active States
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === activeView);
    });
    const navChunksBadge = document.getElementById('navChunksBadge');
    const navBloomsBadge = document.getElementById('navBloomsBadge');
    if (navChunksBadge) navChunksBadge.textContent = String(m.chunks.length);
    if (navBloomsBadge) navBloomsBadge.textContent = String(state.blooms.length);

    // Side Rail Little Chunks Widget
    const railChunkRule = document.getElementById('railChunkRule');
    const railChunkTotal = document.getElementById('railChunkTotal');
    const railChunkMeta = document.getElementById('railChunkMeta');
    const railChunkBar = document.getElementById('railChunkBar');
    const railChunkCapLabel = document.getElementById('railChunkCapLabel');
    const railWorkHours = document.getElementById('railWorkHours');

    if (railChunkRule) railChunkRule.textContent = `≤$${m.threshold} buys`;
    if (railChunkTotal) railChunkTotal.textContent = formatAUD(m.chunksTotal);
    if (railChunkMeta) {
      railChunkMeta.textContent = `${m.chunks.length} small ${m.chunks.length === 1 ? 'spend' : 'spends'} ${
        state.settings.cycle === 'fortnightly' ? 'this fortnight' : 'this week'
      }`;
    }
    if (railChunkBar) {
      railChunkBar.style.width = `${m.chunkPct}%`;
      let barCls = 'progress-fill';
      if (m.chunkPct >= 95) barCls += ' is-danger';
      else if (m.chunkPct >= 70) barCls += ' is-warn';
      railChunkBar.className = barCls;
    }
    if (railChunkCapLabel) railChunkCapLabel.textContent = `Cap: $${m.chunkCap}`;
    if (railWorkHours) railWorkHours.textContent = `≈ ${m.workHours.toFixed(1)} hrs work`;

    // Side Rail Top Goal Snapshot
    const topGoal = state.goals[0];
    const railGoalName = document.getElementById('railGoalName');
    const railGoalPct = document.getElementById('railGoalPct');
    const railGoalBar = document.getElementById('railGoalBar');
    const railGoalProgress = document.getElementById('railGoalProgress');
    const railStreak = document.getElementById('railStreak');

    if (topGoal && railGoalName) {
      const pct = Math.min(100, Math.round((topGoal.saved / Math.max(1, topGoal.target)) * 100));
      railGoalName.textContent = `${topGoal.emoji || '🌼'} ${topGoal.name}`;
      railGoalPct.textContent = `${pct}%`;
      railGoalBar.style.width = `${pct}%`;
      railGoalProgress.textContent = `${formatAUD(topGoal.saved)} / ${formatAUD(topGoal.target)}`;
    } else if (railGoalName) {
      railGoalName.textContent = 'Add a Savings Goal';
      railGoalPct.textContent = '0%';
      railGoalBar.style.width = '0%';
      railGoalProgress.textContent = '$0 / $0';
    }
    if (railStreak) {
      railStreak.textContent = `🌸 ${state.blooms.length} ${state.blooms.length === 1 ? 'bloom' : 'blooms'}`;
    }
  }

  // =========================================================
  // VIEW 1: EXPENSES
  // =========================================================
  function renderExpensesView(m) {
    viewHeading.textContent = 'Expenses';
    viewSubtitle.textContent = 'Log little purchases in 3 seconds so nothing sneaks up on you';

    let html = '';

    // Demo welcome strip (dismissible)
    if (state.isDemo && !state.bannerDismissed) {
      html += `
        <div class="welcome-banner">
          <div class="welcome-banner__text">
            <strong>Welcome to Orna!</strong> You're exploring a sample Aussie uni week. Start with a clean slate or customise your weekly budget anytime.
          </div>
          <div class="welcome-banner__actions">
            <button type="button" class="btn btn--primary btn--sm" id="bannerSetupBtn">Customise Setup</button>
            <button type="button" class="btn btn--soft btn--sm" id="bannerFreshBtn">Start Fresh</button>
            <button type="button" class="btn btn--ghost btn--sm" id="bannerDismissBtn">Got it</button>
          </div>
        </div>
      `;
    }

    // Little Chunks Accumulation Nudge
    if (m.chunks.length > 0) {
      let nudgeClass = 'nudge-banner';
      let icon = '🫧';
      let headline = `${m.chunks.length} little chunks (≤$${m.threshold}) have stacked up to ${formatAUD(m.chunksTotal)}`;
      if (m.chunkPct >= 100) {
        nudgeClass += ' is-danger';
        icon = '🚨';
        headline = `Little chunks hit ${formatAUD(m.chunksTotal)} — over your $${m.chunkCap} cap (${m.workHours.toFixed(1)} hrs of work)`;
      } else if (m.chunkPct >= 70) {
        nudgeClass += ' is-warn';
        icon = '⚡';
        headline = `Careful! ${m.chunks.length} small buys quietly hit ${formatAUD(m.chunksTotal)} (${m.chunkPct}% of your $${m.chunkCap} cap)`;
      }
      html += `
        <div class="${nudgeClass}">
          <div class="nudge-banner__left">
            <span>${icon}</span>
            <span>${escapeHtml(headline)}</span>
          </div>
          <button type="button" class="nudge-banner__link" data-jump="chunks">See breakdown →</button>
        </div>
      `;
    }

    // 3-Second Quick-Tap Aussie Uni Chips
    html += `
      <div>
        <div class="section-label">
          <span>⚡ 1-Tap Aussie Uni Quick Spends</span>
          <span>Tap to log instantly</span>
        </div>
        <div class="quick-chips">
          ${EXPENSE_PRESETS.map(
            (p, idx) => `
            <button type="button" class="quick-chip" data-preset-expense="${idx}">
              <span>${p.icon}</span>
              <span>${escapeHtml(p.title)}</span>
              <span class="quick-chip__price">$${p.amount.toFixed(2)}</span>
            </button>
          `
          ).join('')}
        </div>
      </div>
    `;

    // Custom Fast Entry Form
    html += `
      <form class="entry-form" id="addExpenseForm">
        <div class="input-wrap">
          <span class="input-prefix">$</span>
          <input type="number" step="0.01" min="0.01" required placeholder="0.00" class="field field--money" id="expAmount" aria-label="Amount in AUD" />
        </div>
        <input type="text" maxlength="60" required placeholder="What did you buy? (e.g. Matcha)" class="field" id="expTitle" aria-label="Expense description" />
        <select class="field" id="expCategory" aria-label="Category">
          ${CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join('')}
        </select>
        <button type="submit" class="btn btn--primary">+ Add</button>
      </form>
    `;

    // Filter Row
    html += `
      <div class="filter-row">
        <div class="filter-pills">
          <button type="button" class="filter-pill ${expenseFilter === 'all' ? 'is-active' : ''}" data-exp-filter="all">All (${m.cycleExpenses.length})</button>
          <button type="button" class="filter-pill ${expenseFilter === 'chunks' ? 'is-active' : ''}" data-exp-filter="chunks">🫧 Little Chunks (${m.chunks.length})</button>
          <button type="button" class="filter-pill ${expenseFilter === 'coffee' ? 'is-active' : ''}" data-exp-filter="coffee">☕ Cafes</button>
          <button type="button" class="filter-pill ${expenseFilter === 'treats' ? 'is-active' : ''}" data-exp-filter="treats">🧋 Treats</button>
          <button type="button" class="filter-pill ${expenseFilter === 'transport' ? 'is-active' : ''}" data-exp-filter="transport">🚌 Transport</button>
        </div>
        <input type="search" class="field search-input" id="expSearch" placeholder="Search spends..." value="${escapeHtml(expenseSearch)}" />
      </div>
    `;

    // Filtered List Grouped by Day
    const filtered = m.cycleExpenses
      .filter((e) => {
        if (expenseFilter === 'chunks') return Number(e.amount) <= m.threshold;
        if (expenseFilter !== 'all') return e.category === expenseFilter;
        return true;
      })
      .filter((e) => {
        if (!expenseSearch.trim()) return true;
        const q = expenseSearch.toLowerCase();
        return e.title.toLowerCase().includes(q) || getCategory(e.category).name.toLowerCase().includes(q);
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-state__emoji">🌼</div>
          <strong>No expenses here yet!</strong>
          <p>Tap a quick chip above to log a spend — or celebrate a No-Spend Day in your Orna Garden.</p>
        </div>
      `;
    } else {
      const groups = new Map();
      filtered.forEach((e) => {
        const label = formatRelativeDay(e.date);
        if (!groups.has(label)) groups.set(label, []);
        groups.get(label).push(e);
      });

      html += `<div class="tx-groups">`;
      groups.forEach((items, dayLabel) => {
        const daySum = items.reduce((s, x) => s + Number(x.amount), 0);
        html += `
          <div>
            <div class="tx-group__title">${escapeHtml(dayLabel)} · ${formatAUD(daySum)}</div>
            <div class="tx-list">
              ${items
                .map((e) => {
                  const cat = getCategory(e.category);
                  const isChunk = Number(e.amount) <= m.threshold;
                  return `
                    <div class="tx-item">
                      <div class="tx-item__icon">${cat.icon}</div>
                      <div class="tx-item__main">
                        <div class="tx-item__title-row">
                          <span class="tx-item__title">${escapeHtml(e.title)}</span>
                          ${isChunk ? `<span class="chunk-badge">Little Chunk</span>` : ''}
                        </div>
                        <div class="tx-item__meta">${escapeHtml(cat.name)} · ${formatTime(e.date)}</div>
                      </div>
                      <div class="tx-item__right">
                        <span class="tx-item__amount">-${formatAUD(e.amount)}</span>
                        <button type="button" class="tx-del" data-del-expense="${e.id}" title="Delete expense" aria-label="Delete ${escapeHtml(e.title)}">✕</button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      });
      html += `</div>`;
    }

    viewContainer.innerHTML = html;

    // Bind Events
    document.getElementById('bannerSetupBtn')?.addEventListener('click', openSettingsModal);
    document.getElementById('bannerFreshBtn')?.addEventListener('click', () => {
      state = buildFreshState();
      saveState();
      render();
      showToast('Started fresh! Add your income and start tracking.');
    });
    document.getElementById('bannerDismissBtn')?.addEventListener('click', () => {
      state.bannerDismissed = true;
      saveState();
      render();
    });

    viewContainer.querySelector('[data-jump="chunks"]')?.addEventListener('click', () => {
      activeView = 'chunks';
      render();
    });

    viewContainer.querySelectorAll('[data-preset-expense]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = EXPENSE_PRESETS[Number(btn.dataset.presetExpense)];
        if (!preset) return;
        addExpense({ title: preset.title, amount: preset.amount, category: preset.category });
      });
    });

    document.getElementById('addExpenseForm')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = parseFloat(document.getElementById('expAmount').value);
      const title = document.getElementById('expTitle').value.trim();
      const category = document.getElementById('expCategory').value;
      if (!amount || amount <= 0 || !title) return;
      addExpense({ title, amount, category });
    });

    viewContainer.querySelectorAll('[data-exp-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        expenseFilter = btn.dataset.expFilter;
        render();
      });
    });

    document.getElementById('expSearch')?.addEventListener('input', (ev) => {
      expenseSearch = ev.target.value;
      const cursor = ev.target.selectionStart;
      render();
      const nextInput = document.getElementById('expSearch');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(cursor, cursor);
      }
    });

    viewContainer.querySelectorAll('[data-del-expense]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delExpense;
        const idx = state.expenses.findIndex((x) => x.id === id);
        if (idx === -1) return;
        const [removed] = state.expenses.splice(idx, 1);
        saveState();
        render();
        showToast(`Removed ${removed.title}`, () => {
          state.expenses.splice(idx, 0, removed);
          saveState();
          render();
        });
      });
    });
  }

  function addExpense({ title, amount, category }) {
    const entry = {
      id: uid(),
      title,
      amount: Math.round(amount * 100) / 100,
      category,
      date: new Date().toISOString()
    };
    state.expenses.unshift(entry);
    saveState();
    render();
    pulseCashPills();
    const isChunk = entry.amount <= (Number(state.settings.chunkThreshold) || 20);
    showToast(
      `Logged ${entry.title} (${formatAUD(entry.amount)})${isChunk ? ' · Little Chunk 🫧' : ''}`,
      () => {
        state.expenses = state.expenses.filter((x) => x.id !== entry.id);
        saveState();
        render();
      }
    );
  }

  // =========================================================
  // VIEW 2: INCOME & FIXED ESSENTIALS
  // =========================================================
  function renderIncomeView(m) {
    viewHeading.textContent = 'Income';
    const perCycleText = state.settings.cycle === 'fortnightly' ? 'per fortnight' : 'per week';
    viewSubtitle.textContent = `Track shifts & Centrelink, then subtract fixed bills for true Safe-to-Spend (${perCycleText})`;

    let html = `
      <div class="stat-grid">
        <div class="stat-card stat-card--green">
          <div class="stat-card__label">Income In</div>
          <div class="stat-card__value">${formatAUD(m.totalIncome)}</div>
          <div class="stat-card__sub">${m.cycleIncomes.length} deposits ${perCycleText}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label">Fixed Essentials</div>
          <div class="stat-card__value">${formatAUD(m.totalFixed)}</div>
          <div class="stat-card__sub">${state.fixedBills.length} recurring bills</div>
        </div>
        <div class="stat-card stat-card--pink">
          <div class="stat-card__label">Safe to Spend</div>
          <div class="stat-card__value">${formatAUD(m.safeRemaining)}</div>
          <div class="stat-card__sub">After ${formatAUD(m.totalSpent)} spent</div>
        </div>
      </div>

      <div class="segmented" role="tablist">
        <button type="button" class="segmented__btn ${incomeTab === 'income' ? 'is-active' : ''}" data-income-tab="income">💵 Income (${m.cycleIncomes.length})</button>
        <button type="button" class="segmented__btn ${incomeTab === 'bills' ? 'is-active' : ''}" data-income-tab="bills">🏠 Fixed Essentials (${state.fixedBills.length})</button>
      </div>
    `;

    if (incomeTab === 'income') {
      html += `
        <div>
          <div class="section-label">
            <span>💼 Quick Aussie Uni Income</span>
            <span>Pre-fill or add custom</span>
          </div>
          <div class="quick-chips">
            <button type="button" class="quick-chip" data-inc-preset="Casual Shift|180|casual">💼 Casual Shift ($180)</button>
            <button type="button" class="quick-chip" data-inc-preset="Sunday Penalty Shift|280|casual">☀️ Sunday Shift ($280)</button>
            <button type="button" class="quick-chip" data-inc-preset="Youth Allowance|165|centrelink">🏛️ Youth Allowance ($165)</button>
            <button type="button" class="quick-chip" data-inc-preset="Depop / Marketplace Sale|45|side">🛍️ Side Hustle ($45)</button>
          </div>
        </div>

        <form class="entry-form entry-form--income" id="addIncomeForm">
          <div class="input-wrap">
            <span class="input-prefix">$</span>
            <input type="number" step="0.01" min="0.01" required placeholder="0.00" class="field field--money" id="incAmount" aria-label="Income amount" />
          </div>
          <input type="text" maxlength="60" required placeholder="e.g. Saturday Cafe Shift" class="field" id="incTitle" aria-label="Income description" />
          <select class="field" id="incSource" aria-label="Income source">
            ${INCOME_SOURCES.map((s) => `<option value="${s.id}">${s.icon} ${escapeHtml(s.name)}</option>`).join('')}
          </select>
          <button type="submit" class="btn btn--green">+ Add</button>
        </form>
      `;

      const sortedInc = [...m.cycleIncomes].sort((a, b) => new Date(b.date) - new Date(a.date));
      if (sortedInc.length === 0) {
        html += `
          <div class="empty-state">
            <div class="empty-state__emoji">💵</div>
            <strong>No income logged for this cycle</strong>
            <p>Add your casual shift, Youth Allowance, or allowance to unlock your live Safe-to-Spend meter.</p>
          </div>
        `;
      } else {
        html += `<div class="tx-list">`;
        sortedInc.forEach((inc) => {
          const src = getIncomeSource(inc.source);
          html += `
            <div class="tx-item">
              <div class="tx-item__icon tx-item__icon--income">${src.icon}</div>
              <div class="tx-item__main">
                <div class="tx-item__title">${escapeHtml(inc.title)}</div>
                <div class="tx-item__meta">${escapeHtml(src.name)} · ${formatRelativeDay(inc.date)}</div>
              </div>
              <div class="tx-item__right">
                <span class="tx-item__amount tx-item__amount--positive">+${formatAUD(inc.amount)}</span>
                <button type="button" class="tx-del" data-del-income="${inc.id}" aria-label="Delete income">✕</button>
              </div>
            </div>
          `;
        });
        html += `</div>`;
      }
    } else {
      // Fixed Essentials Tab
      html += `
        <form class="entry-form" id="addBillForm">
          <div class="input-wrap">
            <span class="input-prefix">$</span>
            <input type="number" step="0.01" min="0.01" required placeholder="0.00" class="field field--money" id="billAmount" aria-label="Bill amount" />
          </div>
          <input type="text" maxlength="60" required placeholder="e.g. Weekly Rent, Phone, Gym" class="field" id="billTitle" aria-label="Bill name" />
          <select class="field" id="billIcon" aria-label="Bill icon">
            <option value="🏠">🏠 Rent</option>
            <option value="🚆">🚆 Transport Pass</option>
            <option value="📱">📱 Phone / Internet</option>
            <option value="🎵">🎵 Subscriptions</option>
            <option value="🏋️">🏋️ Gym / Health</option>
            <option value="⚡">⚡ Utilities</option>
          </select>
          <button type="submit" class="btn btn--primary">+ Add Bill</button>
        </form>
      `;

      if (state.fixedBills.length === 0) {
        html += `
          <div class="empty-state">
            <div class="empty-state__emoji">🏠</div>
            <strong>No fixed bills set yet</strong>
            <p>Add weekly rent, Opal/Myki, and subscriptions so you never accidentally spend rent money on iced lattes.</p>
          </div>
        `;
      } else {
        html += `<div class="tx-list">`;
        state.fixedBills.forEach((b) => {
          html += `
            <div class="tx-item">
              <div class="tx-item__icon">${b.icon || '🏠'}</div>
              <div class="tx-item__main">
                <div class="tx-item__title-row">
                  <span class="tx-item__title">${escapeHtml(b.title)}</span>
                  <span class="fixed-badge">Fixed ${perCycleText}</span>
                </div>
                <div class="tx-item__meta">Protected automatically from Safe-to-Spend</div>
              </div>
              <div class="tx-item__right">
                <span class="tx-item__amount">${formatAUD(b.amount)}</span>
                <button type="button" class="tx-del" data-del-bill="${b.id}" aria-label="Delete bill">✕</button>
              </div>
            </div>
          `;
        });
        html += `</div>`;
      }
    }

    viewContainer.innerHTML = html;

    // Bind Income Events
    viewContainer.querySelectorAll('[data-income-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        incomeTab = btn.dataset.incomeTab;
        render();
      });
    });

    viewContainer.querySelectorAll('[data-inc-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [title, amountStr, source] = btn.dataset.incPreset.split('|');
        state.incomes.unshift({
          id: uid(),
          title,
          amount: parseFloat(amountStr),
          source,
          date: new Date().toISOString()
        });
        saveState();
        render();
        pulseCashPills();
        showToast(`Added +${formatAUD(amountStr)} (${title})`);
      });
    });

    document.getElementById('addIncomeForm')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = parseFloat(document.getElementById('incAmount').value);
      const title = document.getElementById('incTitle').value.trim();
      const source = document.getElementById('incSource').value;
      if (!amount || amount <= 0 || !title) return;
      state.incomes.unshift({
        id: uid(),
        title,
        amount: Math.round(amount * 100) / 100,
        source,
        date: new Date().toISOString()
      });
      saveState();
      render();
      pulseCashPills();
      showToast(`Income added: +${formatAUD(amount)}`);
    });

    document.getElementById('addBillForm')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = parseFloat(document.getElementById('billAmount').value);
      const title = document.getElementById('billTitle').value.trim();
      const icon = document.getElementById('billIcon').value;
      if (!amount || amount <= 0 || !title) return;
      state.fixedBills.push({ id: uid(), title, amount: Math.round(amount * 100) / 100, icon });
      saveState();
      render();
      pulseCashPills();
      showToast(`Protected fixed bill: ${title} (${formatAUD(amount)})`);
    });

    viewContainer.querySelectorAll('[data-del-income]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.incomes = state.incomes.filter((x) => x.id !== btn.dataset.delIncome);
        saveState();
        render();
        showToast('Income removed');
      });
    });

    viewContainer.querySelectorAll('[data-del-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fixedBills = state.fixedBills.filter((x) => x.id !== btn.dataset.delBill);
        saveState();
        render();
        showToast('Fixed bill removed');
      });
    });
  }

  // =========================================================
  // VIEW 3: LITTLE CHUNKS RADAR (The Core Differentiator)
  // =========================================================
  function renderChunksView(m) {
    viewHeading.textContent = 'Little Chunks';
    viewSubtitle.textContent = `Spot how small purchases (≤$${m.threshold}) quietly add up over a uni semester`;

    // Group chunks by category
    const byCat = new Map();
    m.chunks.forEach((e) => {
      if (!byCat.has(e.category)) byCat.set(e.category, []);
      byCat.get(e.category).push(e);
    });

    const catBreakdown = Array.from(byCat.entries())
      .map(([catId, items]) => ({
        cat: getCategory(catId),
        items,
        total: items.reduce((s, x) => s + Number(x.amount), 0)
      }))
      .sort((a, b) => b.total - a.total);

    const maxDay = Math.max(20, ...m.last7.map((d) => d.chunks));
    const topLeak = catBreakdown[0];
    const topGoal = state.goals[0];

    let swapTip = 'Log a few small purchases to unlock personalised uni swap tips!';
    if (topLeak) {
      const halfSemesterSave = ((topLeak.total / (getCycleDays() / 7)) * 12) * 0.5;
      const goalNote = topGoal
        ? ` — that's ${Math.min(100, Math.round((halfSemesterSave / Math.max(1, topGoal.target)) * 100))}% of your "${topGoal.name}" goal!`
        : '!';
      swapTip = `Your biggest sneaky pile-up is ${topLeak.cat.icon} ${topLeak.cat.name} (${topLeak.items.length} small buys = ${formatAUD(topLeak.total)}). Cutting just half of those would save ~${formatAUD(halfSemesterSave)} over a 12-week semester${goalNote}`;
    }

    let html = `
      <div class="radar-hero">
        <div>
          <div class="stat-card__label">Accumulated Small Spends (≤$${m.threshold})</div>
          <div class="radar-hero__big">${formatAUD(m.chunksTotal)}</div>
          <p class="radar-hero__lead">
            ${m.chunks.length} little ${m.chunks.length === 1 ? 'chunk' : 'chunks'} ·
            ≈ <strong>${m.workHours.toFixed(1)} hrs</strong> of casual work ($${state.settings.hourlyRate}/hr)
          </p>
        </div>
        <div class="radar-hero__pill">
          <strong>~${formatAUD(m.semesterProjection)}</strong>
          <span>12-week semester pace</span>
        </div>
      </div>

      <div class="tip-card">
        <span style="font-size:1.3rem;">💡</span>
        <span>${escapeHtml(swapTip)}</span>
      </div>

      <div>
        <div class="section-label">
          <span>📅 7-Day Little Chunks Rhythm</span>
          <span>🌼 ${m.noSpendDays} No-Spend ${m.noSpendDays === 1 ? 'Day' : 'Days'}</span>
        </div>
        <div class="week-chart">
          ${m.last7
            .map((d) => {
              const h = d.chunks > 0 ? Math.max(12, Math.round((d.chunks / maxDay) * 76)) : 0;
              return `
                <div class="day-col">
                  <div class="day-col__bar-wrap">
                    ${
                      d.isNoSpend
                        ? `<div class="day-col__nospend" title="No-Spend Day!">🌼</div>`
                        : `<div class="day-col__bar" style="height:${h}px" title="${formatAUD(d.chunks)} in little chunks"></div>`
                    }
                  </div>
                  <div class="day-col__val">${d.isNoSpend ? 'Free!' : `$${Math.round(d.chunks)}`}</div>
                  <div class="day-col__lbl">${escapeHtml(d.label)}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    html += `<div>
      <div class="section-label">
        <span>🫧 Where Your Little Chunks Pile Up</span>
        <span>Cap: ${formatAUD(m.chunkCap)} (${m.chunkPct}%)</span>
      </div>`;

    if (catBreakdown.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-state__emoji">✨</div>
          <strong>Zero little chunks this cycle!</strong>
          <p>You're crushing it. Every small purchase under $${m.threshold} will appear here as a visual stack.</p>
        </div>
      `;
    } else {
      html += `<div class="pileup-list">`;
      catBreakdown.forEach((row) => {
        const pct = Math.round((row.total / Math.max(1, m.chunksTotal)) * 100);
        html += `
          <div class="pileup-row">
            <div class="pileup-row__top">
              <span class="pileup-row__name">${row.cat.icon} ${escapeHtml(row.cat.name)}</span>
              <span class="pileup-row__meta">${row.items.length}× = ${formatAUD(row.total)} (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="pileup-dots">
              ${row.items
                .map((it) => `<span class="pileup-dot">${escapeHtml(it.title)} · $${Number(it.amount).toFixed(2)}</span>`)
                .join('')}
            </div>
          </div>
        `;
      });
      html += `</div>`;
    }
    html += `</div>`;

    viewContainer.innerHTML = html;
  }

  // =========================================================
  // VIEW 4: ORNA GARDEN (Incentives, Resisted Wins, Goals)
  // =========================================================
  function renderGardenView(m) {
    viewHeading.textContent = 'Orna Garden';
    viewSubtitle.textContent = 'Every impulse you resist & challenge you finish blooms a flower in your garden';

    const selectedBloom = state.blooms.find((b) => b.id === selectedBloomId) || state.blooms[0];

    let html = `
      <div class="garden-meadow">
        <div class="garden-meadow__header">
          <div class="garden-meadow__title">🌿 Your Blooming Savings Meadow</div>
          <div class="garden-meadow__stats">🌸 ${state.blooms.length} blooms · ${formatAUD(m.totalResisted)} resisted</div>
        </div>
        <div class="flower-bed">
          ${
            state.blooms.length === 0
              ? `<p style="color:var(--ink-muted);font-weight:700;margin:16px 0;">Tap <strong>"I Resisted!"</strong> below to plant your very first flower!</p>`
              : state.blooms
                  .map(
                    (b) => `
                  <button type="button" class="garden-flower" data-bloom-id="${b.id}" title="${escapeHtml(b.title)}">
                    ${renderFlowerSVG(b.type)}
                  </button>
                `
                  )
                  .join('')
          }
        </div>
        ${
          selectedBloom
            ? `<div class="garden-caption">✿ <strong>${escapeHtml(selectedBloom.title)}</strong>${
                selectedBloom.amount > 0 ? ` (+${formatAUD(selectedBloom.amount)} banked)` : ''
              } · ${formatRelativeDay(selectedBloom.date)}</div>`
            : ''
        }
      </div>

      <div>
        <div class="section-label">
          <span>🌸 I Resisted! — Quick Skip &amp; Bank It</span>
          <span>Tap what you skipped to bloom a flower</span>
        </div>
        <div class="quick-chips">
          ${RESIST_PRESETS.map(
            (p, idx) => `
            <button type="button" class="quick-chip quick-chip--pink" data-resist-preset="${idx}">
              <span>${p.icon}</span>
              <span>${escapeHtml(p.title)}</span>
              <span class="quick-chip__price">+${formatAUD(p.amount)}</span>
            </button>
          `
          ).join('')}
          <button type="button" class="btn btn--green btn--sm" id="gardenCustomResistBtn">+ Custom Skip</button>
        </div>
      </div>

      <div>
        <div class="section-label">
          <span>🎯 Uni Savings Goals</span>
          <button type="button" class="btn btn--soft btn--sm" id="addGoalBtn">+ New Goal</button>
        </div>
        <div class="goals-grid">
          ${state.goals
            .map((g) => {
              const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
              return `
                <div class="goal-card">
                  <div class="goal-card__top">
                    <span class="goal-card__name">${g.emoji || '🌼'} ${escapeHtml(g.name)}</span>
                    <span class="goal-card__amounts">${pct}%</span>
                  </div>
                  <div class="progress-track progress-track--sage">
                    <div class="progress-fill progress-fill--sage" style="width:${pct}%"></div>
                  </div>
                  <div class="rail-widget__footer" style="margin-top:2px;">
                    <span>${formatAUD(g.saved)} saved</span>
                    <span>Goal: ${formatAUD(g.target)}</span>
                  </div>
                  <div class="goal-card__actions">
                    <button type="button" class="btn btn--soft btn--sm" data-boost-goal="${g.id}" data-amt="10">+$10</button>
                    <button type="button" class="btn btn--soft btn--sm" data-boost-goal="${g.id}" data-amt="25">+$25</button>
                    ${
                      state.goals.length > 1
                        ? `<button type="button" class="btn btn--ghost btn--sm" data-del-goal="${g.id}" style="margin-left:auto;">Delete</button>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div>
        <div class="section-label">
          <span>🏆 Weekly Uni Mini-Challenges</span>
          <span>Tick off to earn bonus flowers</span>
        </div>
        <div class="challenges-list">
          ${state.challenges
            .map(
              (ch) => `
              <div class="challenge-item ${ch.done ? 'is-done' : ''}">
                <div class="challenge-item__left">
                  <button type="button" class="challenge-check" data-toggle-ch="${ch.id}" aria-label="Toggle challenge">
                    ${ch.done ? '✓' : ''}
                  </button>
                  <span>${escapeHtml(ch.title)}</span>
                </div>
                <span class="fixed-badge">+ ${escapeHtml(ch.reward)}</span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `;

    viewContainer.innerHTML = html;

    // Bind Garden Events
    viewContainer.querySelectorAll('[data-bloom-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedBloomId = btn.dataset.bloomId;
        render();
      });
    });

    viewContainer.querySelectorAll('[data-resist-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = RESIST_PRESETS[Number(btn.dataset.resistPreset)];
        if (!preset) return;
        logResistance({
          title: preset.title,
          amount: preset.amount,
          goalId: state.goals[0]?.id || null
        });
      });
    });

    document.getElementById('gardenCustomResistBtn')?.addEventListener('click', openResistModal);
    document.getElementById('addGoalBtn')?.addEventListener('click', openAddGoalModal);

    viewContainer.querySelectorAll('[data-boost-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const goal = state.goals.find((g) => g.id === btn.dataset.boostGoal);
        const amt = Number(btn.dataset.amt);
        if (!goal || !amt) return;
        goal.saved = Math.round((goal.saved + amt) * 100) / 100;
        const type = FLOWER_TYPES[state.blooms.length % FLOWER_TYPES.length];
        const bloom = {
          id: uid(),
          type,
          title: `Topped up ${goal.name}`,
          amount: amt,
          goalId: goal.id,
          date: new Date().toISOString()
        };
        state.blooms.unshift(bloom);
        selectedBloomId = bloom.id;
        saveState();
        render();
        triggerBloomCelebration();
        showToast(`+${formatAUD(amt)} saved to ${goal.name}! 🌸`);
      });
    });

    viewContainer.querySelectorAll('[data-del-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.goals = state.goals.filter((g) => g.id !== btn.dataset.delGoal);
        saveState();
        render();
      });
    });

    viewContainer.querySelectorAll('[data-toggle-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = state.challenges.find((c) => c.id === btn.dataset.toggleCh);
        if (!ch) return;
        ch.done = !ch.done;
        if (ch.done) {
          const bloom = {
            id: uid(),
            type: FLOWER_TYPES[state.blooms.length % FLOWER_TYPES.length],
            title: `Challenge: ${ch.title}`,
            amount: 0,
            goalId: null,
            date: new Date().toISOString()
          };
          state.blooms.unshift(bloom);
          selectedBloomId = bloom.id;
          triggerBloomCelebration();
          showToast(`Challenge complete! Earned a ${ch.reward} 🌼`);
        }
        saveState();
        render();
      });
    });
  }

  function logResistance({ title, amount, goalId }) {
    const cleanAmt = Math.round(Number(amount) * 100) / 100;
    const goal = state.goals.find((g) => g.id === goalId) || state.goals[0];
    if (goal && cleanAmt > 0) {
      goal.saved = Math.round((goal.saved + cleanAmt) * 100) / 100;
    }
    const bloom = {
      id: uid(),
      type: FLOWER_TYPES[state.blooms.length % FLOWER_TYPES.length],
      title,
      amount: cleanAmt,
      goalId: goal ? goal.id : null,
      date: new Date().toISOString()
    };
    state.blooms.unshift(bloom);
    selectedBloomId = bloom.id;
    saveState();
    render();
    triggerBloomCelebration();
    pulseCashPills();
    showToast(`🌸 Resisted! Banked +${formatAUD(cleanAmt)}${goal ? ` toward ${goal.name}` : ''}`);
  }

  // =========================================================
  // MODALS ("I Resisted!", New Goal, Budget Settings)
  // =========================================================
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.hidden = false;
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBody.innerHTML = '';
  }

  function openResistModal() {
    openModal(
      '🌸 I Resisted an Impulse Buy!',
      `
        <p style="margin:0;color:var(--ink-muted);font-weight:700;font-size:0.9rem;">
          Tempted by a little treat and said no? Bank what you would've spent and grow a flower in your Orna Garden!
        </p>
        <div class="quick-chips">
          ${RESIST_PRESETS.map(
            (p, idx) => `
            <button type="button" class="quick-chip quick-chip--pink" data-modal-resist="${idx}">
              ${p.icon} ${escapeHtml(p.title)} (+$${p.amount.toFixed(2)})
            </button>
          `
          ).join('')}
        </div>
        <form class="form-stack" id="resistForm">
          <div class="form-row-2">
            <div class="form-group">
              <label for="resAmount">Amount Saved ($ AUD)</label>
              <input type="number" step="0.01" min="0.50" required class="field" id="resAmount" placeholder="8.50" />
            </div>
            <div class="form-group">
              <label for="resGoal">Add to Goal</label>
              <select class="field" id="resGoal">
                ${state.goals.map((g) => `<option value="${g.id}">${g.emoji || '🌼'} ${escapeHtml(g.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="resTitle">What did you resist?</label>
            <input type="text" maxlength="60" required class="field" id="resTitle" placeholder="e.g. Uber Eats midnight cravings" />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn--ghost" id="cancelResistBtn">Cancel</button>
            <button type="submit" class="btn btn--green">🌸 Bank It &amp; Bloom</button>
          </div>
        </form>
      `
    );

    modalBody.querySelectorAll('[data-modal-resist]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = RESIST_PRESETS[Number(btn.dataset.modalResist)];
        document.getElementById('resAmount').value = p.amount.toFixed(2);
        document.getElementById('resTitle').value = p.title;
      });
    });

    document.getElementById('cancelResistBtn')?.addEventListener('click', closeModal);
    document.getElementById('resistForm')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = parseFloat(document.getElementById('resAmount').value);
      const title = document.getElementById('resTitle').value.trim();
      const goalId = document.getElementById('resGoal').value;
      if (!amount || amount <= 0 || !title) return;
      closeModal();
      logResistance({ title, amount, goalId });
    });
  }

  function openAddGoalModal() {
    openModal(
      '🎯 New Savings Goal',
      `
        <form class="form-stack" id="goalForm">
          <div class="form-row-2">
            <div class="form-group">
              <label for="goalEmoji">Icon</label>
              <select class="field" id="goalEmoji">
                <option value="🏖️">🏖️ Holiday / Trip</option>
                <option value="💻">💻 Laptop / iPad</option>
                <option value="🎟️">🎟️ Concert / Festival</option>
                <option value="🛡️">🛡️ Emergency Buffer</option>
                <option value="🚗">🚗 Car / Rego</option>
                <option value="🌼">🌼 General Savings</option>
              </select>
            </div>
            <div class="form-group">
              <label for="goalTarget">Target ($ AUD)</label>
              <input type="number" step="1" min="10" required class="field" id="goalTarget" placeholder="400" />
            </div>
          </div>
          <div class="form-group">
            <label for="goalName">Goal Name</label>
            <input type="text" maxlength="45" required class="field" id="goalName" placeholder="e.g. Bali Post-Exams Trip" />
          </div>
          <div class="form-group">
            <label for="goalSaved">Already Saved ($ AUD)</label>
            <input type="number" step="1" min="0" value="0" class="field" id="goalSaved" />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn--ghost" id="cancelGoalBtn">Cancel</button>
            <button type="submit" class="btn btn--green">Create Goal</button>
          </div>
        </form>
      `
    );

    document.getElementById('cancelGoalBtn')?.addEventListener('click', closeModal);
    document.getElementById('goalForm')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = document.getElementById('goalName').value.trim();
      const target = parseFloat(document.getElementById('goalTarget').value);
      const saved = parseFloat(document.getElementById('goalSaved').value) || 0;
      const emoji = document.getElementById('goalEmoji').value;
      if (!name || !target || target <= 0) return;
      state.goals.push({ id: uid(), name, target, saved, emoji });
      saveState();
      closeModal();
      render();
      showToast(`Created goal: ${emoji} ${name}`);
    });
  }

  function openSettingsModal() {
    openModal(
      '⚙️ Orna Budget Setup',
      `
        <form class="form-stack" id="settingsForm">
          <div class="form-group">
            <label for="setCycle">Pay &amp; Budget Cycle (Australia)</label>
            <select class="field" id="setCycle">
              <option value="weekly" ${state.settings.cycle === 'weekly' ? 'selected' : ''}>Weekly (7 days — great for weekly rent &amp; casual pay)</option>
              <option value="fortnightly" ${state.settings.cycle === 'fortnightly' ? 'selected' : ''}>Fortnightly (14 days — matches Youth Allowance / fortnightly pay)</option>
            </select>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="setThreshold">Little Chunk Threshold ($)</label>
              <input type="number" min="5" max="100" step="1" required class="field" id="setThreshold" value="${state.settings.chunkThreshold}" />
            </div>
            <div class="form-group">
              <label for="setCap">Little Chunks Cap / Cycle ($)</label>
              <input type="number" min="10" max="1000" step="5" required class="field" id="setCap" value="${state.settings.chunkCap}" />
            </div>
          </div>
          <div class="form-group">
            <label for="setRate">Casual Hourly Rate ($ AUD/hr — for work-hours view)</label>
            <input type="number" min="10" max="150" step="0.5" required class="field" id="setRate" value="${state.settings.hourlyRate}" />
          </div>
          <div class="modal-footer">
            <button type="submit" class="btn btn--primary">Save Setup</button>
          </div>
        </form>
        <hr style="border:none;border-top:1.5px solid #EDF4EF;margin:4px 0;"/>
        <div class="section-label"><span>Data &amp; Demo Options</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn--soft btn--sm" id="exportJsonBtn">⬇ Export Backup</button>
          <button type="button" class="btn btn--soft btn--sm" id="loadDemoBtn">✨ Load Sample Week</button>
          <button type="button" class="btn btn--danger btn--sm" id="resetFreshBtn">🧹 Start Fresh</button>
        </div>
      `
    );

    document.getElementById('settingsForm')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      state.settings.cycle = document.getElementById('setCycle').value;
      state.settings.chunkThreshold = Math.max(5, Number(document.getElementById('setThreshold').value) || 20);
      state.settings.chunkCap = Math.max(10, Number(document.getElementById('setCap').value) || 60);
      state.settings.hourlyRate = Math.max(10, Number(document.getElementById('setRate').value) || 29.5);
      saveState();
      closeModal();
      render();
      showToast('Budget setup updated!');
    });

    document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orna-backup-${getDayKey(new Date().toISOString())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported Orna JSON backup!');
    });

    document.getElementById('loadDemoBtn')?.addEventListener('click', () => {
      state = buildDemoState();
      saveState();
      closeModal();
      render();
      showToast('Loaded sample Aussie uni student week!');
    });

    document.getElementById('resetFreshBtn')?.addEventListener('click', () => {
      state = buildFreshState();
      saveState();
      closeModal();
      render();
      showToast('Cleared data — ready for your own budget!');
    });
  }

  // Main Render Loop
  function render() {
    const metrics = computeMetrics();
    renderChrome(metrics);
    if (activeView === 'expenses') renderExpensesView(metrics);
    else if (activeView === 'income') renderIncomeView(metrics);
    else if (activeView === 'chunks') renderChunksView(metrics);
    else if (activeView === 'garden') renderGardenView(metrics);
  }

  // Wire Persistent UI Controls
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeView = btn.dataset.view;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  ['desktopCashPill', 'mobileCashPill'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      state.cashPillMode = state.cashPillMode === 'safe' ? 'saved' : 'safe';
      saveState();
      render();
      pulseCashPills();
    });
  });

  document.getElementById('quickResistBtn')?.addEventListener('click', openResistModal);
  document.getElementById('mobileResistBtn')?.addEventListener('click', openResistModal);
  document.getElementById('openSettingsBtn')?.addEventListener('click', openSettingsModal);
  document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (ev) => {
    if (ev.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !modalBackdrop.hidden) closeModal();
  });

  // Initial Render
  render();
})();
