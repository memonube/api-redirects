// URL Redirects docs — interactivity

(function () {
  'use strict';

  // ─── JSON syntax highlight ───
  function highlightJSON(text) {
    // escape HTML
    text = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // strings (with optional key)
    text = text.replace(/("(?:\\.|[^"\\])*")(\s*:)?/g, function (m, str, colon) {
      if (colon) return '<span class="j-key">' + str + '</span><span class="j-punct">' + colon + '</span>';
      return '<span class="j-str">' + str + '</span>';
    });
    // numbers
    text = text.replace(/\b(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g, '<span class="j-num">$1</span>');
    // booleans
    text = text.replace(/\b(true|false)\b/g, '<span class="j-bool">$1</span>');
    // null
    text = text.replace(/\bnull\b/g, '<span class="j-null">null</span>');
    // braces / brackets / commas
    text = text.replace(/([{}\[\],])/g, '<span class="j-punct">$1</span>');
    return text;
  }

  document.querySelectorAll('code[data-json]').forEach(function (el) {
    el.innerHTML = highlightJSON(el.textContent);
  });

  // ─── Copy buttons ───
  function showToast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg || 'Copied to clipboard';
    t.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { t.classList.remove('is-visible'); }, 1600);
  }

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      if (!text && btn.dataset.copyTarget) {
        var tgt = document.getElementById(btn.dataset.copyTarget);
        if (tgt) text = tgt.textContent;
      }
      if (!text) {
        // fallback: nearest pre
        var pre = btn.closest('.code') && btn.closest('.code').querySelector('pre.is-active, pre');
        if (pre) text = pre.textContent;
      }
      if (!text) return;
      navigator.clipboard.writeText(text).then(function () {
        btn.classList.add('is-copied');
        var orig = btn.innerHTML;
        if (btn.classList.contains('copy-btn--head')) {
          btn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Copied';
        }
        setTimeout(function () {
          btn.classList.remove('is-copied');
          if (btn.classList.contains('copy-btn--head')) btn.innerHTML = orig;
        }, 1400);
        showToast('Copied to clipboard');
      });
    });
  });

  // ─── Version selector menu ───
  var versionBtn  = document.getElementById('versionBtn');
  var versionMenu = document.getElementById('versionMenu');
  if (versionBtn && versionMenu) {
    versionBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = versionMenu.classList.toggle('is-open');
      versionBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function () {
      versionMenu.classList.remove('is-open');
      versionBtn.setAttribute('aria-expanded', 'false');
    });
    versionMenu.addEventListener('click', function (e) { e.stopPropagation(); });
    versionMenu.querySelectorAll('li').forEach(function (li) {
      li.addEventListener('click', function () {
        versionMenu.querySelectorAll('li').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
        li.setAttribute('aria-selected', 'true');
        var label = li.querySelector('strong').textContent;
        versionBtn.querySelector('.version__label').textContent = label;
        var dot = versionBtn.querySelector('.version__dot');
        dot.className = 'version__dot';
        if (li.dataset.version === '2025-03') dot.classList.add('version__dot--stable');
        else if (li.dataset.version === 'v1') dot.classList.add('version__dot--legacy');
        versionMenu.classList.remove('is-open');
        versionBtn.setAttribute('aria-expanded', 'false');
        if (li.dataset.version !== 'unstable') {
          showToast('Switched to ' + label + ' — (demo only)');
        }
      });
    });
  }

  // ─── Sidenav expandable group ───
  document.querySelectorAll('.sidenav__group-title--expandable').forEach(function (h) {
    h.addEventListener('click', function () {
      var target = document.getElementById(h.dataset.toggle);
      if (!target) return;
      var open = target.classList.toggle('sidenav__sublist--open');
      h.classList.toggle('collapsed', !open);
    });
  });

  // ─── Code tabs (workflow example) ───
  document.querySelectorAll('.code__tabs').forEach(function (tabs) {
    var code = tabs.closest('.code');
    tabs.querySelectorAll('.code__tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.querySelectorAll('.code__tab').forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        var key = tab.dataset.tab;
        code.querySelectorAll('[data-tab-body]').forEach(function (body) {
          body.classList.toggle('is-active', body.dataset.tabBody === key);
        });
        // update the copy-btn-head's target to the visible body
        var headCopy = code.querySelector('.code__head .copy-btn');
        var active = code.querySelector('[data-tab-body].is-active');
        if (headCopy && active && active.id) headCopy.dataset.copyTarget = active.id;
      });
    });
  });

  // ─── Right TOC active highlight ───
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var targets  = tocLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);

  function onScroll() {
    var y = window.scrollY + 100;
    var current = null;
    for (var i = 0; i < targets.length; i++) {
      if (targets[i].offsetTop <= y) current = targets[i];
    }
    tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
    if (current) {
      var link = document.querySelector('.toc a[href="#' + current.id + '"]');
      if (link) link.classList.add('is-active');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ─── Feedback buttons ───
  document.querySelectorAll('.toc__feedback-btns button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.toc__feedback-btns button').forEach(function (b) { b.classList.remove('is-selected'); });
      btn.classList.add('is-selected');
      showToast('Thanks for the feedback!');
    });
  });

  // ─── Search filter (left nav) ───
  var searchInput = document.querySelector('.search input');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      var q = searchInput.value.trim().toLowerCase();
      document.querySelectorAll('.sidenav li').forEach(function (li) {
        var a = li.querySelector('a');
        if (!a) return;
        var txt = a.textContent.toLowerCase();
        li.style.display = (!q || txt.indexOf(q) !== -1) ? '' : 'none';
      });
    });
  }
})();
