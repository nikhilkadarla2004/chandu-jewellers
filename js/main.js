(function () {
  'use strict';

  var store = window.STORE || {};
  var rates = window.RATES || {};
  var CATS = window.CATEGORIES || {};
  var data = (typeof JEWELERY_DATA !== 'undefined') ? JEWELERY_DATA : [];
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----- Language (English / Telugu) -----
  var TE = window.I18N_TE || {};
  var lang = 'en';
  try { lang = localStorage.getItem('cj-lang') || 'en'; } catch (e) { /* ignore */ }
  var qsLang = (location.search.match(/[?&]lang=(en|te)\b/) || [])[1];
  if (qsLang) lang = qsLang;
  function t(str) { return (lang === 'te' && TE[str]) || str; }
  function pf(item, field) { return (lang === 'te' && item[field + '_te']) || item[field] || ''; }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function waLink(text) {
    return 'https://wa.me/' + (store.phone || '917981233951') + '?text=' + encodeURIComponent(text);
  }

  function catLabel(key) {
    var te = lang === 'te' && window.CATEGORIES_TE && CATEGORIES_TE[key];
    return te || CATS[key] || (key ? key.charAt(0).toUpperCase() + key.slice(1) : '');
  }

  function inr(n) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }

  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  // ===== Page loader =====
  var pageLoader = $('#pageLoader');
  function hideLoader() { if (pageLoader) pageLoader.classList.add('hidden'); }
  if (document.readyState === 'complete') setTimeout(hideLoader, 300);
  else window.addEventListener('load', function () { setTimeout(hideLoader, 300); });
  setTimeout(hideLoader, 2000);

  // ===== Store details from data.js =====
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });
  if (store.phone) {
    $$('[data-tel]').forEach(function (a) { a.href = 'tel:+' + store.phone; });
  }
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  $$('[data-count-from]').forEach(function (el) {
    el.textContent = new Date().getFullYear() - Number(el.getAttribute('data-count-from'));
  });

  // ===== Hero carousel =====
  (function hero() {
    var heroEl = $('.hero-lux');
    var slides = $$('.hl-slide');
    var imgs = $$('.arch-img');
    var nowEl = $('#heroNow');
    var dotsWrap = $('.hero-dots');
    var progress = $('.hero-progress span');
    if (!slides.length) return;

    var small = window.matchMedia('(max-width: 960px)').matches;
    function loadBg(slide) {
      var base = slide.getAttribute('data-bg');
      if (!base || slide.dataset.loaded) return;
      slide.style.backgroundImage = "url('" + base + (small ? '-sm' : '') + ".webp')";
      slide.dataset.loaded = '1';
    }

    var dots = slides.map(function (_, i) {
      var b = document.createElement('button');
      b.className = 'hero-dot' + (i === 0 ? ' active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Slide ' + (i + 1));
      b.addEventListener('click', function () { go(i); start(); });
      dotsWrap.appendChild(b);
      return b;
    });

    var current = 0, timer = null, ms = 6500;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    $('#heroTotal').textContent = pad(slides.length);
    loadBg(imgs[0]);
    loadBg(imgs[1]);

    function go(index) {
      var next = (index + slides.length) % slides.length;
      if (next === current) return;
      loadBg(imgs[next]);
      loadBg(imgs[(next + 1) % imgs.length]);
      [slides, imgs, dots].forEach(function (set) {
        set[current].classList.remove('active');
        set[next].classList.add('active');
      });
      slides[current].setAttribute('aria-hidden', 'true');
      slides[next].setAttribute('aria-hidden', 'false');
      nowEl.textContent = pad(next + 1);
      current = next;
      restartProgress();
    }
    function restartProgress() {
      if (!progress) return;
      progress.style.animation = 'none';
      void progress.offsetWidth;
      progress.style.animation = timer ? 'heroProgress ' + ms + 'ms linear forwards' : 'none';
    }
    function start() {
      stop();
      if (reduceMotion) return;
      timer = setInterval(function () { go(current + 1); }, ms);
      restartProgress();
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      restartProgress();
    }

    $('.hero-arrow-prev').addEventListener('click', function () { go(current - 1); start(); });
    $('.hero-arrow-next').addEventListener('click', function () { go(current + 1); start(); });
    heroEl.addEventListener('mouseenter', stop);
    heroEl.addEventListener('mouseleave', start);
    heroEl.addEventListener('focusin', stop);

    var touchX = 0;
    heroEl.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { go(current + (dx < 0 ? 1 : -1)); start(); }
    });
    document.addEventListener('keydown', function (e) {
      if (document.activeElement && heroEl.contains(document.activeElement)) {
        if (e.key === 'ArrowRight') go(current + 1);
        if (e.key === 'ArrowLeft') go(current - 1);
      }
    });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

    // Gentle depth on desktop: the arch drifts with the pointer
    var visual = $('.hero-lux-visual');
    if (!reduceMotion && window.matchMedia('(hover: hover) and (min-width: 961px)').matches) {
      heroEl.addEventListener('mousemove', function (e) {
        var r = heroEl.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        visual.style.setProperty('--px', (x * 14).toFixed(1) + 'px');
        visual.style.setProperty('--py', (y * 10).toFixed(1) + 'px');
      });
    }

    // Only animate while the hero is on screen
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }).observe(heroEl);
  })();

  // ===== Nav: mobile toggle, shrink on scroll, active link =====
  var navToggle = $('.nav-toggle');
  var navLinks = $('.nav-links');
  var mainNav = $('.main-nav');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.classList.toggle('active', open);
      navToggle.setAttribute('aria-expanded', open);
    });
    $$('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var sections = $$('section[id], footer[id]');
  var navAnchors = $$('.nav-links a');
  var backToTop = $('#backToTop');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    // Hysteresis (on past 80px, off above 40px) so the state can't flicker at the boundary
    if (mainNav) {
      var on = mainNav.classList.contains('scrolled');
      if (!on && y > 80) mainNav.classList.add('scrolled');
      else if (on && y < 40) mainNav.classList.remove('scrolled');
    }
    if (backToTop && backToTop.classList.contains('visible') !== y > 600) backToTop.classList.toggle('visible', y > 600);
    var pos = y + 140;
    sections.forEach(function (s) {
      if (pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight) {
        navAnchors.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + s.id); });
      }
    });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  if (backToTop) backToTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // ===== Scroll reveal =====
  var revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveal(root) {
    $$('[data-reveal]:not(.revealed)', root).forEach(function (el) {
      revealObserver ? revealObserver.observe(el) : el.classList.add('revealed');
    });
  }

  // ===== Wishlist (saved in this browser) =====
  var WISH_KEY = 'cj-wishlist';
  var wish = [];
  try { wish = JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { wish = []; }
  wish = wish.filter(function (id) { return data.some(function (d) { return d.id === id; }); });

  function saveWish() {
    try { localStorage.setItem(WISH_KEY, JSON.stringify(wish)); } catch (e) { /* private mode */ }
    updateWishUi();
  }
  function isWished(id) { return wish.indexOf(id) !== -1; }
  function toggleWish(id) {
    var item = byId(id);
    if (isWished(id)) { wish.splice(wish.indexOf(id), 1); toast(t('Removed from wishlist')); }
    else { wish.push(id); toast('♥ ' + t('Saved') + ' “' + pf(item, 'name') + '”'); }
    saveWish();
  }
  function updateWishUi() {
    $$('#wishCount, .mobile-bar .badge').forEach(function (b) {
      b.textContent = wish.length;
      b.hidden = wish.length === 0;
    });
    $$('[data-wish]').forEach(function (btn) {
      var on = isWished(Number(btn.getAttribute('data-wish')));
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on);
      btn.setAttribute('aria-label', on ? 'Remove from wishlist' : 'Save to wishlist');
    });
    if (qvItem) $('#qvWish').textContent = isWished(qvItem.id) ? '♥ ' + t('Saved') : '♡ ' + t('Save');
    renderWishList();
  }
  function renderWishList() {
    var list = $('#wishList');
    if (!list) return;
    if (!wish.length) {
      list.innerHTML = '<li class="wish-empty">' + t('Nothing saved yet.') + '<br>' + t('Tap ♡ on any piece to add it here.') + '</li>';
      $('#wishSend').hidden = true;
      return;
    }
    $('#wishSend').hidden = false;
    list.innerHTML = wish.map(function (id) {
      var it = byId(id);
      return '<li><img src="' + escapeHtml(it.image) + '" alt="" loading="lazy">' +
        '<div><strong>' + escapeHtml(pf(it, 'name')) + '</strong><span>' + escapeHtml(catLabel(it.category)) + '</span></div>' +
        '<button data-remove="' + it.id + '" aria-label="Remove ' + escapeHtml(it.name) + '">&times;</button></li>';
    }).join('');
    var msg = 'Hi, I shortlisted these on your website:\n' + wish.map(function (id, i) {
      var it = byId(id);
      return (i + 1) + '. ' + it.name + ' (#' + it.id + ')';
    }).join('\n') + '\n\nCould you share today\'s prices?';
    $('#wishSend').href = waLink(msg);
  }

  // ===== Catalogue =====
  function byId(id) { for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i]; return null; }

  var heartSvg = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-8.6C1.2 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.7 3.8 6.9C19 15.6 12 20 12 20z"/></svg>';

  function cardHtml(item, i) {
    return '<article class="jewelery-card" data-id="' + item.id + '" data-reveal data-reveal-delay="' + (i % 4) + '">' +
      '<div class="jewelery-card-image">' +
        '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(pf(item, 'name')) + '" loading="lazy" decoding="async">' +
        '<button class="wish-btn" data-wish="' + item.id + '" aria-label="Save to wishlist">' + heartSvg + '</button>' +
        '<span class="quick-view-hint">' + t('Quick view') + '</span>' +
      '</div>' +
      '<div class="jewelery-card-body">' +
        '<span class="category-tag">' + escapeHtml(catLabel(item.category)) + '</span>' +
        '<h3><button class="card-link" data-open="' + item.id + '">' + escapeHtml(pf(item, 'name')) + '</button></h3>' +
        '<p>' + escapeHtml(pf(item, 'metal') || pf(item, 'desc')) + '</p>' +
        '<p class="price">' + t('Price on request') + '</p>' +
      '</div>' +
    '</article>';
  }

  var grid = $('#jeweleryGrid');
  var heading = $('#categoryViewHeading');
  var searchInput = $('#catalogSearch');
  var sortSelect = $('#catalogSort');
  var state = { filter: 'all', query: '', sort: 'featured' };
  var visible = data.slice();

  var catKeys = Object.keys(CATS);
  data.forEach(function (d) { if (catKeys.indexOf(d.category) === -1) catKeys.push(d.category); });
  function countIn(cat) { return data.filter(function (d) { return d.category === cat; }).length; }

  // Filter chips
  var filterTabs = $('#filterTabs');
  function renderChips() {
    filterTabs.innerHTML = '<button class="filter-btn" data-filter="all">' + t('All') + ' <small>' + data.length + '</small></button>' +
      catKeys.filter(countIn).map(function (k) {
        return '<button class="filter-btn" data-filter="' + k + '">' + escapeHtml(catLabel(k)) + ' <small>' + countIn(k) + '</small></button>';
      }).join('');
  }
  if (filterTabs) {
    renderChips();
    filterTabs.addEventListener('click', function (e) {
      var b = e.target.closest('.filter-btn');
      if (b) { state.filter = b.getAttribute('data-filter'); renderCatalog(); }
    });
  }

  function matches(item, q) {
    if (!q) return true;
    var hay = [item.name, item.name_te, item.category, CATS[item.category], catLabel(item.category), item.metal, item.metal_te, item.desc, item.desc_te].concat(item.tags || []).join(' ').toLowerCase();
    var syn = window.SEARCH_TE || {};
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1 || (syn[w] && hay.indexOf(syn[w]) !== -1); });
  }

  function renderCatalog() {
    var q = state.query.trim().toLowerCase();
    visible = data.filter(function (d) {
      return (state.filter === 'all' || d.category === state.filter) && matches(d, q);
    });
    if (state.sort === 'name') visible.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (state.sort === 'category') visible.sort(function (a, b) { return catKeys.indexOf(a.category) - catKeys.indexOf(b.category); });
    else visible.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });

    grid.innerHTML = visible.map(cardHtml).join('');
    observeReveal(grid);
    updateWishUi();

    $$('.filter-btn', filterTabs).forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-filter') === state.filter);
    });
    var label = state.filter === 'all' ? t('All pieces') : catLabel(state.filter);
    heading.textContent = label + (q ? ' · “' + state.query.trim() + '”' : '') + ' · ' + visible.length;

    var empty = $('#emptyState');
    empty.hidden = visible.length > 0;
    $('#emptyAsk').href = waLink('Hi, I\'m looking for ' + (q || label.toLowerCase()) + '. What do you have in store?');
  }

  function showCategory(cat) {
    state.filter = cat;
    state.query = '';
    if (searchInput) searchInput.value = '';
    renderCatalog();
    $('#explore').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  var searchTimer;
  if (searchInput) searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.query = searchInput.value; renderCatalog(); }, 120);
  });
  if (sortSelect) sortSelect.addEventListener('change', function () { state.sort = sortSelect.value; renderCatalog(); });

  $('#openSearch').addEventListener('click', function () {
    $('#explore').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(function () { searchInput.focus({ preventScroll: true }); }, reduceMotion ? 0 : 500);
  });

  // Category showcase
  var showcase = $('#categoryShowcase');
  function renderShowcase() {
    showcase.innerHTML = catKeys.map(function (k, i) {
      var first = data.filter(function (d) { return d.category === k; })[0];
      var inner = first
        ? '<img src="' + escapeHtml(first.image) + '" alt="" loading="lazy">'
        : '<span class="cat-card-empty"><em>' + escapeHtml(catLabel(k)) + '</em><small>' + t('See in store') + '</small></span>';
      return '<a href="#explore" class="cat-card' + (first ? '' : ' is-empty') + '" data-category="' + k + '" data-reveal data-reveal-delay="' + Math.min(i, 6) + '">' +
        '<div class="cat-card-img">' + inner + '</div>' +
        '<div class="cat-card-label"><strong>' + escapeHtml(catLabel(k)) + '</strong></div></a>';
    }).join('');
  }
  if (showcase) {
    renderShowcase();
    showcase.addEventListener('click', function (e) {
      var card = e.target.closest('.cat-card');
      if (!card) return;
      e.preventDefault();
      var cat = card.getAttribute('data-category');
      if (countIn(cat)) showCategory(cat);
      else window.open(waLink('Hi, could you show me your ' + (CATS[cat] || cat).toLowerCase() + ' collection?'), '_blank', 'noopener');
    });
  }

  // Featured carousel
  var featured = data.filter(function (d) { return d.featured; });
  var carousel = $('#featuredCarousel');
  function renderFeatured() {
    carousel.innerHTML = featured.map(function (item) {
      return '<button class="item-card" data-open="' + item.id + '">' +
        '<div class="item-card-img"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(pf(item, 'name')) + '" loading="lazy"></div>' +
        '<div class="item-card-label">' + escapeHtml(pf(item, 'name')) + '</div>' +
        '<div class="item-card-price">' + escapeHtml(catLabel(item.category)) + ' · ' + t('On request') + '</div>' +
      '</button>';
    }).join('');
  }
  if (carousel) {
    renderFeatured();
    $('.scroll-left').addEventListener('click', function () { carousel.scrollBy({ left: -carousel.clientWidth * 0.8, behavior: 'smooth' }); });
    $('.scroll-right').addEventListener('click', function () { carousel.scrollBy({ left: carousel.clientWidth * 0.8, behavior: 'smooth' }); });
  }

  // ===== Modals & drawer (shared open/close with focus handling) =====
  var lastFocus = null;
  function openLayer(el) {
    lastFocus = document.activeElement;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    var f = el.querySelector('button, a[href], input, select, textarea');
    if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function closeLayer(el) {
    if (!el.classList.contains('open')) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (!$('.modal-overlay.open, .drawer-overlay.open')) document.body.classList.remove('no-scroll');
    if (el.id === 'quickView') setHash('');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('.modal-overlay, .drawer-overlay').forEach(function (layer) {
    layer.addEventListener('click', function (e) {
      if (e.target === layer || e.target.closest('[data-close]')) closeLayer(layer);
    });
  });
  document.addEventListener('keydown', function (e) {
    var open = $$('.modal-overlay.open, .drawer-overlay.open');
    if (!open.length) return;
    var top = open[open.length - 1];
    if (e.key === 'Escape') closeLayer(top);
    if (top.id === 'quickView' && e.key === 'ArrowRight') stepQv(1);
    if (top.id === 'quickView' && e.key === 'ArrowLeft') stepQv(-1);
    if (e.key === 'Tab') { // keep focus inside the dialog
      var f = $$('button, a[href], input, select, textarea', top).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ===== Quick view =====
  var qv = $('#quickView');
  var qvItem = null;
  var qvList = data;

  function setHash(h) {
    if (history.replaceState) history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
  }

  function openQuickView(id, list) {
    var item = byId(id);
    if (!item) return;
    qvItem = item;
    if (list) qvList = list;
    $('#qvImg').src = item.image;
    $('#qvImg').alt = pf(item, 'name');
    $('#qvCat').textContent = catLabel(item.category);
    $('#qvTitle').textContent = pf(item, 'name');
    $('#qvMetal').textContent = pf(item, 'metal');
    $('#qvDesc').textContent = pf(item, 'desc');
    $('#qvEnquire').href = waLink('Hi, I\'m interested in the ' + item.name + ' (#' + item.id + ') from your website. Could you share today\'s price and weight options?');
    $('#qvWish').textContent = isWished(item.id) ? '♥ ' + t('Saved') : '♡ ' + t('Save');
    var multi = qvList.length > 1;
    $('#qvPrev').hidden = $('#qvNext').hidden = !multi;
    setHash('piece-' + item.id);
    if (!qv.classList.contains('open')) openLayer(qv);
  }
  function stepQv(dir) {
    if (!qvItem) return;
    var idx = qvList.indexOf(qvItem);
    if (idx === -1) idx = 0;
    openQuickView(qvList[(idx + dir + qvList.length) % qvList.length].id);
  }

  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wish]');
    if (w) { e.preventDefault(); e.stopPropagation(); toggleWish(Number(w.getAttribute('data-wish'))); return; }
    var r = e.target.closest('[data-remove]');
    if (r) { toggleWish(Number(r.getAttribute('data-remove'))); return; }
    var o = e.target.closest('[data-open]');
    if (o) { openQuickView(Number(o.getAttribute('data-open')), o.closest('#featuredCarousel') ? featured : visible); return; }
    var card = e.target.closest('.jewelery-card');
    if (card) openQuickView(Number(card.getAttribute('data-id')), visible);
    if (e.target.closest('[data-open-wishlist]')) openLayer($('#wishlistDrawer'));
  });

  $('#qvPrev').addEventListener('click', function () { stepQv(-1); });
  $('#qvNext').addEventListener('click', function () { stepQv(1); });
  $('#qvWish').addEventListener('click', function () { if (qvItem) toggleWish(qvItem.id); });
  $('#qvShare').addEventListener('click', function () {
    if (!qvItem) return;
    var url = location.href.split('#')[0] + '#piece-' + qvItem.id;
    var payload = { title: qvItem.name + ' · Chandu Jewellers', text: 'Look at this ' + qvItem.name + ' from Chandu Jewellers, Karimnagar', url: url };
    if (navigator.share) navigator.share(payload).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast(t('Link copied')); });
    else window.prompt('Copy this link', url);
  });

  // Hover / tap zoom
  var zoom = $('#qvZoom');
  zoom.addEventListener('mousemove', function (e) {
    var r = zoom.getBoundingClientRect();
    zoom.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
    zoom.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
    zoom.classList.add('zooming');
  });
  zoom.addEventListener('mouseleave', function () { zoom.classList.remove('zooming'); });
  zoom.addEventListener('click', function (e) {
    if (e.pointerType === 'mouse') return;
    var r = zoom.getBoundingClientRect();
    zoom.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
    zoom.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
    zoom.classList.toggle('zooming');
  });

  $('#openWishlist').addEventListener('click', function () { openLayer($('#wishlistDrawer')); });

  // ===== Rates & calculators =====
  var rateBoard = $('#rateBoard');
  var calcForm = $('#calcForm');
  var calcMode = 'buy';

  function rateFor(purity) {
    return { 24: rates.gold24, 22: rates.gold22, 18: rates.gold18 }[purity] || null;
  }

  var rateSource = 'store'; // 'store' (data.js / sheet) or 'live' (market feed)
  var liveTimer = null;

  function renderRates() {
    var have = rates.gold22 || rates.gold24 || rates.gold18;
    var cells = [
      ['24K', t('999 fine'), rates.gold24],
      ['22K', t('916 jewellery'), rates.gold22],
      ['18K', t('750 diamond'), rates.gold18],
      [t('Silver'), t('999 fine'), rates.silver]
    ].filter(function (c) { return c[2]; });
    var mini = $('#rateMini');
    if (have) {
      var live = rateSource === 'live';
      var note = live
        ? '<span class="live-dot" aria-hidden="true"></span>' + t('Live market rate') + ' · ' +
          escapeHtml(rates.updatedAt ? rates.updatedAt.toLocaleString(lang === 'te' ? 'te-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : rates.updated) +
          '<br><small>' + t('Indicative, before GST. The counter rate can differ slightly — WhatsApp us to confirm.') + '</small>'
        : t('Updated') + ' ' + escapeHtml(rates.updated || t('today')) + ' · ' + t('Karimnagar store rate');
      rateBoard.innerHTML = cells.map(function (c) {
        return '<div class="rate-cell"><span class="rate-k">' + c[0] + '</span><span class="rate-v">' + inr(c[2]) + '<small>/g</small></span><span class="rate-s">' + c[1] + '</span></div>';
      }).join('') + '<p class="rate-updated">' + note + '</p>';
      var heroRate = $('#heroRate');
      if (heroRate && rates.gold22) {
        heroRate.innerHTML = '<span class="fc-k">' + (live ? '<span class="live-dot" aria-hidden="true"></span>' + t('Live') : t('Today')) +
          ' · 22K</span><span class="fc-v">' + inr(rates.gold22) + '<small>/g</small></span>';
        heroRate.classList.add('has-rate');
      }
      if (mini && rates.gold22) {
        mini.classList.add('has-rate');
        mini.innerHTML = (live ? '<span class="live-dot" aria-hidden="true"></span>' + t('Live') : t('Today')) +
          ' · 22K <strong>' + inr(rates.gold22) + '/g</strong>' + (rates.gold24 ? ' · 24K <strong>' + inr(rates.gold24) + '/g</strong>' : '');
      }
    } else {
      rateBoard.innerHTML = '<div class="rate-ask"><span class="rate-ask-icon">✦</span><div><strong>' + t('Gold rates change every day.') + '</strong>' +
        '<p>' + t('Message us for today\'s exact rate — we reply fast.') + '</p></div>' +
        '<a class="btn btn-primary btn-wa" href="' + waLink('Hi, what is today\'s gold rate (22K and 24K)?') + '" target="_blank" rel="noopener">' + t('Get today\'s rate') + '</a></div>';
    }
    fillRate();
  }

  // Live market feed: international spot price in ₹ (gold-api.com, fallback: currency-api on jsDelivr),
  // converted to ₹/gram and grossed up by Indian import duty. Cached for 10 minutes per visitor.
  var OZ = 31.1034768;
  var LIVE_KEY = 'cj-live-rates';
  function getJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function fetchSpot() {
    return Promise.all([getJson('https://api.gold-api.com/price/XAU/INR'), getJson('https://api.gold-api.com/price/XAG/INR')])
      .then(function (r) { return { gold: r[0].price, silver: r[1].price, at: r[0].updatedAt }; })
      .catch(function () {
        var base = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/';
        return Promise.all([getJson(base + 'xau.json'), getJson(base + 'xag.json')])
          .then(function (r) { return { gold: r[0].xau.inr, silver: r[1].xag.inr, at: r[0].date }; });
      });
  }
  function applyLive(spot) {
    var duty = 1 + (rates.importDutyPercent == null ? 6 : rates.importDutyPercent) / 100;
    var g24 = spot.gold / OZ * duty;
    rates.gold24 = Math.round(g24);
    rates.gold22 = Math.round(g24 * 0.916);
    rates.gold18 = Math.round(g24 * 0.75);
    rates.silver = Math.round(spot.silver / OZ * duty);
    var d = new Date(spot.at);
    rates.updatedAt = isNaN(d) ? null : d;
    rates.updated = spot.at;
    rateSource = 'live';
    renderRates();
  }
  function loadLiveRates() {
    try {
      var c = JSON.parse(localStorage.getItem(LIVE_KEY));
      if (c && Date.now() - c.t < 10 * 60 * 1000) return applyLive(c.spot);
    } catch (e) { /* ignore */ }
    fetchSpot().then(function (spot) {
      if (!spot || !spot.gold) return;
      try { localStorage.setItem(LIVE_KEY, JSON.stringify({ t: Date.now(), spot: spot })); } catch (e) { /* ignore */ }
      applyLive(spot);
    }).catch(function () { /* offline: keep the "ask us" card */ });
  }
  function storeRatesSet() { return !!(rates.gold22 || rates.gold24 || rates.gold18); }

  function fillRate() {
    var r = rateFor(calcForm.purity.value);
    if (r && calcForm.rate.dataset.user !== '1') calcForm.rate.value = r;
    calc();
  }

  function calc() {
    var w = parseFloat(calcForm.weight.value) || 0;
    var rate = parseFloat(calcForm.rate.value) || 0;
    var out = $('#calcResult');
    if (!rate || !w) {
      out.innerHTML = '<p class="calc-empty">' + t('Enter the weight and today\'s rate to see the breakdown.') + '</p>';
      return;
    }
    var gst = (rates.gstPercent || 3) / 100;
    if (calcMode === 'buy') {
      var metal = w * rate;
      var making = metal * (parseFloat(calcForm.making.value) || 0) / 100;
      var tax = (metal + making) * gst;
      out.innerHTML =
        row(t('Gold value'), w + ' g × ' + inr(rate), metal) +
        row(t('Making charges'), calcForm.making.value + '%', making) +
        row('GST', (gst * 100) + '%', tax) +
        '<div class="calc-total"><span>' + t('Estimated price') + '</span><strong>' + inr(metal + making + tax) + '</strong></div>' +
        '<a class="text-link" target="_blank" rel="noopener" href="' + waLink('Hi, I\'m looking for a ' + calcForm.purity.value + 'K piece around ' + w + ' g. My estimate is ' + inr(metal + making + tax) + '. Can you help?') + '">' + t('Send this estimate to us →') + '</a>';
    } else {
      // Old gold: value = weight × tested purity × 24K-equivalent rate.
      var r24 = rates.gold24 || (rate / (Number(calcForm.purity.value) / 24));
      var pure = w * (parseFloat(calcForm.tested.value) || 0) / 100;
      var value = pure * r24;
      out.innerHTML =
        row(t('Pure gold content'), w + ' g × ' + calcForm.tested.value + '%', null, pure.toFixed(2) + ' g') +
        row(t('24K rate'), rates.gold24 ? t('today') : t('derived from your rate'), r24) +
        '<div class="calc-total"><span>' + t('Approx. value') + '</span><strong>' + inr(value) + '</strong></div>' +
        '<a class="text-link" target="_blank" rel="noopener" href="' + waLink('Hi, I have about ' + w + ' g of old gold to exchange. When can I bring it in for testing?') + '">' + t('Book an exchange visit →') + '</a>';
    }
  }
  function row(label, sub, amount, text) {
    return '<div class="calc-row"><span>' + label + '<small>' + sub + '</small></span><b>' + (text || inr(amount)) + '</b></div>';
  }

  $$('.calc-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      calcMode = t.getAttribute('data-calc');
      $$('.calc-tab').forEach(function (x) {
        x.classList.toggle('active', x === t);
        x.setAttribute('aria-selected', x === t);
      });
      $$('.calc-buy-only').forEach(function (el) { el.hidden = calcMode !== 'buy'; });
      $$('.calc-ex-only').forEach(function (el) { el.hidden = calcMode !== 'exchange'; });
      calc();
    });
  });
  calcForm.addEventListener('input', function (e) {
    // Don't overwrite a rate the visitor typed when the live feed refreshes
    if (e.target.name === 'rate') calcForm.rate.dataset.user = calcForm.rate.value ? '1' : '';
    if (e.target.name === 'purity') { calcForm.rate.dataset.user = ''; fillRate(); } else calc();
  });
  calcForm.making.value = rates.defaultMakingPercent || 12;

  function loadSheetRates() {
    var done = function () {
      if (storeRatesSet() || rates.live === false) return renderRates();
      renderRates();
      loadLiveRates();
      liveTimer = setInterval(function () { if (!document.hidden) loadLiveRates(); }, 5 * 60 * 1000);
    };
    if (!rates.sheetCsvUrl) return done();
    fetch(rates.sheetCsvUrl, { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (csv) {
        csv.split(/\r?\n/).forEach(function (line) {
          var parts = line.split(',');
          var key = (parts[0] || '').trim().toLowerCase();
          var val = parts.slice(1).join(',').trim().replace(/^"|"$/g, '');
          if (!key || !val) return;
          if (key === 'updated') rates.updated = val;
          else if (['gold24', 'gold22', 'gold18', 'silver'].indexOf(key) !== -1) rates[key] = parseFloat(val.replace(/[^\d.]/g, '')) || null;
        });
      })
      .catch(function () { /* fall back to data.js values */ })
      .then(done);
  }
  loadSheetRates();

  // ===== Appointment =====
  var appt = $('#appointmentForm');
  if (appt) {
    var today = new Date();
    appt.date.min = today.toISOString().slice(0, 10);
    appt.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', appt).filter(function (f) { return !f.value.trim(); });
      $$('.invalid', appt).forEach(function (f) { f.classList.remove('invalid'); });
      if (bad.length) { bad.forEach(function (f) { f.classList.add('invalid'); }); bad[0].focus(); toast(t('Please fill in the highlighted fields')); return; }
      var d = new Date(appt.date.value + 'T00:00');
      var dateTxt = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      var text = 'Hi Chandu Jewellers, I\'d like to book a visit.\n\n' +
        'Name: ' + appt.name.value.trim() + '\n' +
        'Phone: ' + appt.phone.value.trim() + '\n' +
        'When: ' + dateTxt + ', ' + appt.time.value + '\n' +
        'For: ' + appt.purpose.value +
        (appt.notes.value.trim() ? '\nNotes: ' + appt.notes.value.trim() : '') +
        (wish.length ? '\nSaved pieces: ' + wish.map(function (id) { return byId(id).name; }).join(', ') : '');
      window.open(waLink(text), '_blank', 'noopener');
      toast(t('Opening WhatsApp…'));
    });
  }

  // ===== Contact modal =====
  var contactModal = $('#contactModal');
  $('#openContactForm').addEventListener('click', function () { openLayer(contactModal); });
  var contactForm = $('#contactForm');
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = contactForm.elements.name.value.trim();
    var phone = contactForm.elements.phone.value.trim();
    var message = contactForm.elements.message.value.trim();
    if (!name || !phone) return;
    var text = 'Hi, I am ' + name + '.\nPhone: ' + phone + (message ? '\n\n' + message : '');
    window.open(waLink(text), '_blank', 'noopener');
    contactForm.reset();
    closeLayer(contactModal);
    toast(t('Opening WhatsApp…'));
  });

  // ===== Visit: address, hours, map =====
  if (store.address) $('#visitAddress').textContent = store.address;
  var hoursEl = $('#visitHours');
  function renderHours() {
    var hours = (lang === 'te' && store.hours_te && store.hours_te.length) ? store.hours_te : store.hours;
    hoursEl.innerHTML = (hours && hours.length ? hours : [t('Call us to confirm today\'s timings')])
      .map(function (h) { return '<li>' + escapeHtml(h) + '</li>'; }).join('');
  }
  renderHours();
  var q = encodeURIComponent(store.mapsQuery || 'Chandu Jewellers Karimnagar');
  $('#directionsBtn').href = 'https://www.google.com/maps/dir/?api=1&destination=' + q;
  if (store.googleReviews) { $('#reviewsBtn').href = store.googleReviews; $('#reviewsBtn').hidden = false; }
  var mapFrame = $('#mapFrame');
  // Load the map only when it scrolls near view (saves ~1 MB on first load)
  new IntersectionObserver(function (entries, obs) {
    if (entries[0].isIntersecting) {
      mapFrame.src = 'https://maps.google.com/maps?q=' + q + '&z=15&output=embed';
      obs.disconnect();
    }
  }, { rootMargin: '400px' }).observe(mapFrame);

  // ===== Language switch =====
  // Static text is translated by matching its English text (or inner HTML) against js/i18n-te.js;
  // dynamic parts are re-rendered through t().
  var originals = [];
  var SKIP = { SCRIPT: 1, STYLE: 1, SVG: 1, NOSCRIPT: 1, TEXTAREA: 1 };
  var DYNAMIC = '#jeweleryGrid, #filterTabs, #categoryShowcase, #featuredCarousel, #rateBoard, #calcResult, #wishList, ' +
    '#visitHours, #rateMini, #heroRate, #categoryViewHeading, #qvCat, #qvTitle, #qvMetal, #qvDesc, #qvWish, #toast, #year';
  function norm(x) { return x.replace(/\s+/g, ' ').trim(); }
  function translateTree(el) {
    if (el.nodeType === 3) {
      var k = norm(el.nodeValue);
      if (k && TE[k]) {
        originals.push([el, 'text', el.nodeValue]);
        el.nodeValue = el.nodeValue.replace(/\S[\s\S]*\S|\S/, function () { return TE[k]; });
      }
      return;
    }
    if (el.nodeType !== 1 || el.classList.contains('lang-btn')) return;
    ['placeholder', 'aria-label', 'title'].forEach(function (a) {
      var v = el.getAttribute(a);
      if (v && TE[norm(v)]) { originals.push([el, a, v]); el.setAttribute(a, TE[norm(v)]); }
    });
    if (SKIP[el.tagName.toUpperCase()] || el.matches(DYNAMIC)) return;
    if (el.children.length) {
      var h = norm(el.innerHTML);
      if (TE[h]) { originals.push([el, 'html', el.innerHTML]); el.innerHTML = TE[h]; return; }
    }
    Array.prototype.slice.call(el.childNodes).forEach(translateTree);
  }
  function restoreTree() {
    for (var i = originals.length - 1; i >= 0; i--) {
      var o = originals[i];
      if (o[1] === 'text') o[0].nodeValue = o[2];
      else if (o[1] === 'html') o[0].innerHTML = o[2];
      else o[0].setAttribute(o[1], o[2]);
    }
    originals = [];
  }
  var teFontLoaded = false;
  function setLang(next, initial) {
    lang = next;
    try { localStorage.setItem('cj-lang', lang); } catch (e) { /* ignore */ }
    document.documentElement.lang = lang;
    if (lang === 'te' && !teFontLoaded) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@300;400;500;600&family=Noto+Serif+Telugu:wght@400;600&display=swap';
      document.head.appendChild(l);
      teFontLoaded = true;
    }
    restoreTree();
    if (lang === 'te') translateTree(document.body);
    $$('.lang-btn').forEach(function (b) {
      b.textContent = lang === 'te' ? 'EN' : 'తెలుగు';
      b.setAttribute('aria-label', lang === 'te' ? 'Switch to English' : 'తెలుగులో చూడండి');
      b.setAttribute('lang', lang === 'te' ? 'en' : 'te');
    });
    if (initial) return;
    renderChips(); renderShowcase(); renderFeatured(); renderCatalog(); renderRates(); renderHours(); updateWishUi();
    if (qvItem && qv.classList.contains('open')) openQuickView(qvItem.id);
    observeReveal(document);
    toast(lang === 'te' ? 'తెలుగులో చూపిస్తున్నాం' : 'Showing English');
  }
  $$('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () { setLang(lang === 'te' ? 'en' : 'te'); });
  });

  // ===== Start =====
  setLang(lang, true);
  if (lang === 'te') { renderChips(); renderShowcase(); renderFeatured(); renderRates(); renderHours(); }
  renderCatalog();
  observeReveal(document);
  updateWishUi();

  // Deep link: #piece-7 opens that piece
  var m = location.hash.match(/^#piece-(\d+)$/);
  if (m) setTimeout(function () { openQuickView(Number(m[1]), data); }, 400);

  // Offline support / installable app
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
