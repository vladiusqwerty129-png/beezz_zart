(function () {
  var META_PIXEL_ID = '974705331864130';
  var SCROLL_MARKS = [25, 50, 75, 100];

  function loadMicrosoftClarity() {
    var projectId = (window.BEEZZ_CLARITY_PROJECT_ID || '').trim();
    if (!projectId) return;

    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', projectId);
  }

  function loadMetaPixel() {
    if (!META_PIXEL_ID) return;

    if (!window.fbq) {
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      if (window.BEEZZ_PIXEL_AUTOCONFIG === false) {
        window.fbq('set', 'autoConfig', false, META_PIXEL_ID);
      }
      window.fbq('init', META_PIXEL_ID);
    }
    window.fbq('track', 'PageView');
  }

  window.beezzTrackCustom = function (name, params) {
    if (!window.fbq || !name) return;
    window.fbq('trackCustom', name, params || {});
  };

  window.beezzTrackLead = function () {
    window.beezzTrackCustom('Lead');
  };

  function pageFile() {
    var path = window.location.pathname || '';
    return path.split('/').pop() || 'index.html';
  }

  function isFlashesPage(file) {
    if (!file || file === 'flash-quote.html') return false;
    if (file === 'flashes.html') return true;
    return /^flashes-.+\.html$/i.test(file);
  }

  function trackPageContext() {
    var file = pageFile();
    if (file === 'flashes-gallery.html') {
      window.beezzTrackCustom('Gallery');
      return;
    }
    if (isFlashesPage(file)) {
      window.beezzTrackCustom('Flashes');
    }
  }

  function linkTargetFile(href) {
    if (!href || href.charAt(0) === '#') return '';
    try {
      return new URL(href, window.location.href).pathname.split('/').pop() || '';
    } catch (err) {
      return '';
    }
  }

  function initClickTracking() {
    document.addEventListener(
      'click',
      function (e) {
        var link = e.target.closest('a[href]');
        if (!link) return;

        var href = link.getAttribute('href') || '';
        if (/instagram\.com\/beezz_zart/i.test(href)) {
          window.beezzTrackCustom('Instagram');
          return;
        }

        var file = linkTargetFile(href);
        if (file === 'flashes-gallery.html') {
          window.beezzTrackCustom('Gallery');
          return;
        }
        if (isFlashesPage(file)) {
          window.beezzTrackCustom('Flashes');
        }
      },
      true
    );
  }

  function initScrollTracking() {
    var fired = {};
    function onScroll() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      var pct = Math.round(((window.scrollY || doc.scrollTop) / max) * 100);
      SCROLL_MARKS.forEach(function (mark) {
        if (pct >= mark && !fired[mark]) {
          fired[mark] = true;
          window.beezzTrackCustom('Scroll', { depth: mark });
        }
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function init() {
    loadMicrosoftClarity();
    loadMetaPixel();
    trackPageContext();
    initClickTracking();
    initScrollTracking();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
