/* Namma Chennai Kitchen — Interactive UI & Order Logic */
(() => {
  const { MENU, FEATURED_IDS, CAT_META } = window.NCK_DATA;

  const numFmt = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const state = {
    cat: 'all',
    diet: 'all',
    query: '',
    mode: 'pickup',
    bag: new Map()
  };

  const els = {
    nav: document.getElementById('site-nav'),
    mobileToggle: document.getElementById('mobile-toggle'),
    mobileNav: document.getElementById('mobile-nav'),
    openBagBtn: document.getElementById('open-bag-btn'),
    closeBagBtn: document.getElementById('close-bag-btn'),
    bagOverlay: document.getElementById('bag-overlay'),
    bagBackdrop: document.getElementById('bag-backdrop'),
    navBagCount: document.getElementById('nav-bag-count'),
    navBagTotal: document.getElementById('nav-bag-total'),
    specialsGrid: document.getElementById('specials-grid'),
    tabsWrap: document.getElementById('category-tabs'),
    tabIndicator: document.getElementById('tab-indicator'),
    dietGroup: document.getElementById('diet-group'),
    searchInput: document.getElementById('menu-search'),
    searchClear: document.getElementById('search-clear'),
    menuOutput: document.getElementById('menu-output'),
    bagItems: document.getElementById('bag-items'),
    bagSubtotal: document.getElementById('bag-subtotal'),
    bagPackRow: document.getElementById('bag-pack-row'),
    bagPack: document.getElementById('bag-pack'),
    bagTotal: document.getElementById('bag-total'),
    bagOutlet: document.getElementById('bag-outlet'),
    modeSwitch: document.getElementById('mode-switch'),
    waOrderBtn: document.getElementById('wa-order-btn'),
    copyOrderBtn: document.getElementById('copy-order-btn'),
    waReturnNote: document.getElementById('wa-return-note'),
    clearBagBtn: document.getElementById('clear-bag-btn'),
    toast: document.getElementById('toast'),
    bulkForm: document.getElementById('bulk-form'),
    bulkError: document.getElementById('bulk-error'),
    bulkConfirm: document.getElementById('bulk-confirm'),
    bulkRef: document.getElementById('bulk-ref'),
    bulkSummary: document.getElementById('bulk-summary'),
    bulkReset: document.getElementById('bulk-reset')
  };
const STORAGE_KEY = 'nck_order_state_v1';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        bag: Array.from(state.bag.entries()),
        mode: state.mode,
        outlet: els.bagOutlet.value
      }));
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.bag)) {
        saved.bag.forEach(([id, qty]) => {
          if (MENU.some(m => m.id === Number(id)) && Number(qty) > 0) {
            state.bag.set(Number(id), Number(qty));
          }
        });
      }
      if (saved.mode === 'pickup' || saved.mode === 'delivery') {
        state.mode = saved.mode;
        els.modeSwitch.querySelectorAll('button').forEach(b => {
          b.classList.toggle('is-active', b.dataset.mode === state.mode);
        });
      }
      if (saved.outlet) {
        els.bagOutlet.value = saved.outlet;
      }
    } catch (_) {}
  }
  let toastTimer = null;

  function fmtPrice(n) {
    return numFmt.format(n);
  }

  function fssaiMarkup(veg, small = true) {
    return `<span class="fssai ${veg ? '' : 'fssai--nonveg'} ${small ? 'fssai--sm' : ''}" title="${veg ? 'Vegetarian' : 'Non-Vegetarian'}"></span>`;
  }

  function actionControl(id) {
    const qty = state.bag.get(id) || 0;
    if (!qty) {
      return `<button type="button" class="add-btn" data-action="add" data-id="${id}">+ Add</button>`;
    }
    return `
      <div class="stepper" role="group" aria-label="Quantity">
        <button type="button" data-action="dec" data-id="${id}" aria-label="Decrease">&minus;</button>
        <span>${qty}</span>
        <button type="button" data-action="inc" data-id="${id}" aria-label="Increase">+</button>
      </div>
    `;
  }
  function hideToast() {
    clearTimeout(toastTimer);
    els.toast.classList.remove('is-shown');
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-shown'), 1900);
  }

  function bumpBagCount() {
    els.navBagCount.classList.remove('is-bumped');
    void els.navBagCount.offsetWidth;
    els.navBagCount.classList.add('is-bumped');
    setTimeout(() => els.navBagCount.classList.remove('is-bumped'), 240);
  }

  function updateItem(id, delta) {
    const item = MENU.find(m => m.id === id);
    if (!item) return;
    const next = (state.bag.get(id) || 0) + delta;
    if (next <= 0) {
      state.bag.delete(id);
      hideToast();
    } else {
      state.bag.set(id, next);
      if (delta > 0) {
        bumpBagCount();
        showToast(`Added ${item.name}`);
      } else {
        hideToast();
      }
    }
    saveState();
    renderAll();
  }
  
  function computeTotals() {
    let count = 0;
    let subtotal = 0;
    state.bag.forEach((qty, id) => {
      const item = MENU.find(m => m.id === id);
      if (item) {
        count += qty;
        subtotal += item.price * qty;
      }
    });
    const pack = count > 0 ? (state.mode === 'delivery' ? 30 : 20) : 0;
    return { count, subtotal, pack, total: subtotal + pack };
  }

  function renderSpecials() {
    els.specialsGrid.innerHTML = FEATURED_IDS.map(id => {
      const item = MENU.find(m => m.id === id);
      return `
        <article class="special-card">
          <div>
            <div class="special-card__top">
              <span class="special-card__tag">${CAT_META[item.cat].label}</span>
              ${fssaiMarkup(item.veg)}
            </div>
            <h3 class="special-card__name">${item.name}</h3>
            <p class="special-card__desc">${item.specialDesc || ''}</p>
          </div>
          <div class="special-card__foot">
            <span class="price-num special-card__price">₹${fmtPrice(item.price)}</span>
            ${actionControl(item.id)}
          </div>
        </article>
      `;
    }).join('');
  }

  function renderMenu() {
    const q = state.query.trim().toLowerCase();
    const filtered = MENU.filter(item => {
      if (state.cat !== 'all' && item.cat !== state.cat) return false;
      if (state.diet === 'veg' && !item.veg) return false;
      if (state.diet === 'nonveg' && item.veg) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      els.menuOutput.innerHTML = `
        <div style="background:var(--white); border:2px solid var(--charcoal); padding:2rem; text-align:center;">
          <strong style="font-family:var(--font-display); font-size:1.35rem; text-transform:uppercase;">No dishes match your filter</strong>
          <p style="margin:0.4rem 0 1rem; font-size:0.9rem;">Try clearing your search or switching back to All items.</p>
          <button type="button" class="btn btn--chilli" data-action="reset-filters" style="padding:0.55rem 1.1rem; font-size:0.92rem;">Show All 37 Items</button>
        </div>
      `;
      return;
    }

    const keys = state.cat === 'all' ? ['breakfast', 'gravies', 'combos'] : [state.cat];
    els.menuOutput.innerHTML = keys.map(key => {
      const items = filtered.filter(i => i.cat === key);
      if (!items.length) return '';
      const meta = CAT_META[key];
      return `
        <div class="menu-section" data-section="${key}">
          <div class="ribbon-header">
            <h3 class="ribbon-bar will-wipe">${meta.label}</h3>
            <div class="ribbon-badges">
              ${fssaiMarkup(true, false)}
              ${fssaiMarkup(false, false)}
            </div>
          </div>
          ${meta.timing ? `<div class="section-timing">${meta.timing}</div>` : ''}
          <div class="menu-ledger">
            ${items.map(item => `
              <div class="ledger-row">
                <div class="ledger-row__left">
                  ${fssaiMarkup(item.veg)}
                  <span class="ledger-row__name">${item.name}</span>
                </div>
                <span class="ledger-row__leader" aria-hidden="true"></span>
                <div class="ledger-row__right">
                  <span class="price-num ledger-row__price">${fmtPrice(item.price)}</span>
                  ${actionControl(item.id)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    observeRibbons();
  }

  function buildOrderText() {
    const { subtotal, pack, total } = computeTotals();
    const lines = [
      'NAMMA CHENNAI KITCHEN — ORDER',
      `Outlet: ${els.bagOutlet.value}`,
      `Type: ${state.mode === 'pickup' ? 'Counter Pickup' : 'Local Delivery'}`,
      '------------------------------'
    ];
    state.bag.forEach((qty, id) => {
      const item = MENU.find(m => m.id === id);
      if (item) lines.push(`${qty} x ${item.name} — ₹${fmtPrice(item.price * qty)}`);
    });
    lines.push('------------------------------');
    lines.push(`Subtotal: ₹${fmtPrice(subtotal)}`);
    lines.push(`Packing: ₹${fmtPrice(pack)}`);
    lines.push(`GRAND TOTAL: ₹${fmtPrice(total)}`);
    return lines.join('\n');
  }

  function renderBag() {
    const { count, subtotal, pack, total } = computeTotals();
    els.navBagCount.textContent = count;
    els.navBagTotal.textContent = `₹${fmtPrice(total)}`;

    if (!count) {
      els.bagItems.innerHTML = `
        <div style="padding:3rem 1rem; text-align:center;">
          <strong style="font-family:var(--font-display); font-size:1.3rem; text-transform:uppercase;">Your Bag Is Empty</strong>
          <p style="margin:0.4rem 0 0; font-size:0.88rem; color:var(--ink-muted);">Add dishes from Break Fast, Gravies, or Spl Combo to start an order.</p>
        </div>
      `;
      els.copyOrderBtn.disabled = true;
      els.clearBagBtn.classList.remove('is-shown');
      els.waReturnNote.classList.remove('is-shown');
      els.bagPackRow.style.display = 'none';
      els.waOrderBtn.style.pointerEvents = 'none';
      els.waOrderBtn.style.opacity = '0.45';
      els.copyOrderBtn.disabled = true;
    } else {
      // Inside else block (around line 262):
      els.copyOrderBtn.disabled = false;
      els.clearBagBtn.classList.add('is-shown');
      const rows = [];
      state.bag.forEach((qty, id) => {
        const item = MENU.find(m => m.id === id);
        if (!item) return;
        rows.push(`
          <div class="bag-item">
            <div style="min-width:0;">
              <div style="display:flex; align-items:center; gap:0.45rem;">
                ${fssaiMarkup(item.veg)}
                <strong style="font-size:0.9rem;">${item.name}</strong>
              </div>
              <div class="price-num" style="font-size:0.86rem; color:var(--ink-muted); margin-top:0.2rem;">
                ₹${fmtPrice(item.price)} &times; ${qty} = ₹${fmtPrice(item.price * qty)}
              </div>
            </div>
            ${actionControl(item.id)}
          </div>
        `);
      });
      els.bagItems.innerHTML = rows.join('');
      els.bagPackRow.style.display = 'flex';
      els.bagPack.textContent = `₹${fmtPrice(pack)}`;
      els.waOrderBtn.style.pointerEvents = 'auto';
      els.waOrderBtn.style.opacity = '1';
      els.waOrderBtn.href = `https://wa.me/919840000000?text=${encodeURIComponent(buildOrderText())}`;
      els.copyOrderBtn.disabled = false;
    }

    els.bagSubtotal.textContent = `₹${fmtPrice(subtotal)}`;
    els.bagTotal.textContent = `₹${fmtPrice(total)}`;
  }

  function renderAll() {
    renderSpecials();
    renderMenu();
    renderBag();
  }

  /* Sliding crimson ink underline under active filter tab */
  function positionTabIndicator() {
    const active = els.tabsWrap.querySelector('.tab-btn.is-active');
    if (!active) return;
    const wrapRect = els.tabsWrap.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    const x = btnRect.left - wrapRect.left;
    els.tabIndicator.style.width = `${btnRect.width}px`;
    els.tabIndicator.style.transform = `translateX(${x}px)`;
  }

  /* Scroll-triggered reveals */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed', 'is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  function observeRibbons() {
    document.querySelectorAll('.ribbon-bar.will-wipe').forEach(el => revealObserver.observe(el));
  }

  document.querySelectorAll('.plate-card').forEach(el => revealObserver.observe(el));

  /* Drawer controls */
  function setBagOpen(open) {
    els.bagOverlay.classList.toggle('is-open', open);
    els.bagOverlay.setAttribute('aria-hidden', String(!open));
    els.openBagBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  /* Global event delegation for Add / Stepper / Reset */
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = Number(btn.dataset.id);
    if (action === 'add' || action === 'inc') updateItem(id, 1);
    else if (action === 'dec') updateItem(id, -1);
    else if (action === 'reset-filters') {
      state.cat = 'all';
      state.diet = 'all';
      state.query = '';
      els.searchInput.value = '';
      els.searchClear.classList.remove('is-shown');
      els.tabsWrap.querySelectorAll('.tab-btn').forEach(b => {
        const on = b.dataset.cat === 'all';
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      els.dietGroup.querySelectorAll('.diet-btn').forEach(b => b.classList.toggle('is-active', b.dataset.diet === 'all'));
      positionTabIndicator();
      renderMenu();
    }
  });

  els.tabsWrap.addEventListener('click', e => {
    const tab = e.target.closest('.tab-btn');
    if (!tab) return;
    state.cat = tab.dataset.cat;
    els.tabsWrap.querySelectorAll('.tab-btn').forEach(b => {
      const on = b === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    positionTabIndicator();
    renderMenu();
  });

  els.dietGroup.addEventListener('click', e => {
    const btn = e.target.closest('.diet-btn');
    if (!btn) return;
    state.diet = btn.dataset.diet;
    els.dietGroup.querySelectorAll('.diet-btn').forEach(b => b.classList.toggle('is-active', b === btn));
    renderMenu();
  });

  els.searchInput.addEventListener('input', e => {
    state.query = e.target.value;
    els.searchClear.classList.toggle('is-shown', state.query.length > 0);
    renderMenu();
  });

  els.searchClear.addEventListener('click', () => {
    state.query = '';
    els.searchInput.value = '';
    els.searchClear.classList.remove('is-shown');
    renderMenu();
    els.searchInput.focus();
  });

  els.openBagBtn.addEventListener('click', () => setBagOpen(true));
  els.closeBagBtn.addEventListener('click', () => setBagOpen(false));
  els.bagBackdrop.addEventListener('click', () => setBagOpen(false));

  els.modeSwitch.addEventListener('click', e => {
    const btn = e.target.closest('button[data-mode]');
    if (!btn) return;
    state.mode = btn.dataset.mode;
    els.modeSwitch.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b === btn));
    saveState();
    renderBag();
  });

  els.bagOutlet.addEventListener('change', () => {
    saveState();
    renderBag();
  });

  els.waOrderBtn.addEventListener('click', () => {
    if (!state.bag.size) return;
    saveState();
    els.waReturnNote.classList.add('is-shown');
  });

  els.clearBagBtn.addEventListener('click', () => {
    state.bag.clear();
    hideToast();
    els.waReturnNote.classList.remove('is-shown');
    saveState();
    renderAll();
    showToast('Bag cleared');
  });

  els.mobileToggle.addEventListener('click', () => {
    const open = els.mobileNav.classList.toggle('is-open');
    els.mobileToggle.setAttribute('aria-expanded', String(open));
  });

  els.mobileNav.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      els.mobileNav.classList.remove('is-open');
      els.mobileToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* Bulk Inquiry Form */
  els.bulkForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('bulk-name').value.trim();
    const phone = document.getElementById('bulk-phone').value.trim();
    const outlet = document.getElementById('bulk-outlet').value;
    const count = document.getElementById('bulk-count').value;
    const date = document.getElementById('bulk-date').value;

    if (!name || !phone || !date) {
      els.bulkError.textContent = 'Please fill in your name, mobile number, and required date.';
      els.bulkError.classList.add('is-shown');
      return;
    }
    els.bulkError.classList.remove('is-shown');
    const ref = `NCK-${Math.floor(1000 + Math.random() * 9000)}`;
    els.bulkRef.textContent = ref;
    els.bulkSummary.textContent = `Thank you, ${name}. Your ${count} inquiry for ${outlet} on ${date} is logged. Our branch manager will call ${phone} shortly.`;
    els.bulkForm.style.display = 'none';
    els.bulkConfirm.classList.add('is-shown');
  });

  els.bulkReset.addEventListener('click', () => {
    els.bulkForm.reset();
    els.bulkForm.style.display = 'grid';
    els.bulkConfirm.classList.remove('is-shown');
  });

  /* Sticky compact header & Escape key */
  window.addEventListener('scroll', () => {
    els.nav.classList.toggle('is-compact', window.scrollY > 28);
  }, { passive: true });

  window.addEventListener('resize', positionTabIndicator);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && els.bagOverlay.classList.contains('is-open')) {
      setBagOpen(false);
    }
  });
loadState();
  renderAll();
  positionTabIndicator();
})();
