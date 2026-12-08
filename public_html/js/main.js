(function () {
  // Ελληνικός συλλαβισμός: βάζει κρυφές παύλες (­) στα σημεία που επιτρέπεται να κοπεί η λέξη.
  // Το αν θα κοπεί πραγματικά το ορίζει το CSS (μόνο σε κινητό).
  (function () {
    var SHY = '­';
    var VOWELS = 'αεηιουωάέήίόύώϊϋΐΰ';
    // συμπλέγματα συμφώνων που μπορούν να ξεκινούν ελληνική λέξη (μένουν μαζί)
    var ONSETS = ('βγ βδ βλ βρ γδ γκ γλ γν γρ δρ θλ θν θρ κλ κν κρ κτ μν μπ ντ πλ πν πρ πτ ' +
      'σβ σγ σθ σκ σλ σμ σν σπ στ σφ σχ τζ τμ τρ τσ φθ φλ φν φρ χθ χλ χν χρ ' +
      'σκλ σκρ σπλ σπρ στρ σφρ σχρ μπρ μπλ ντρ γκρ γκλ').split(' ');
    var isVowel = function (c) { return VOWELS.indexOf(c) !== -1; };
    var isGreek = function (c) { return /[α-ωάέήίόύώϊϋΐΰς]/.test(c); };

    var hyphenateWord = function (word) {
      var w = word.toLowerCase();
      if (w.length < 5) return word;
      var breaks = [];
      var i = 0;
      while (i < w.length) {
        if (!isVowel(w[i])) { i++; continue; }
        var j = i; while (j < w.length && isVowel(w[j])) j++;      // τέλος ομάδας φωνηέντων
        var k = j; while (k < w.length && !isVowel(w[k]) && isGreek(w[k])) k++; // σύμφωνα
        if (k >= w.length || !isVowel(w[k])) break;                  // δεν ακολουθεί φωνήεν
        var cluster = w.slice(j, k);
        var pos;
        if (cluster.length === 0) { i = j; continue; }               // δεν χωρίζουμε φωνήεντα
        if (cluster.length === 1) pos = j;
        else {
          pos = k - 1;                                                // προεπιλογή: πριν το τελευταίο σύμφωνο
          for (var s = 0; s < cluster.length - 1; s++) {
            if (ONSETS.indexOf(cluster.slice(s)) !== -1) { pos = j + s; break; }
          }
        }
        if (pos >= 2 && w.length - pos >= 2) breaks.push(pos);
        i = k;
      }
      if (!breaks.length) return word;
      var out = '', last = 0;
      breaks.forEach(function (b) { out += word.slice(last, b) + SHY; last = b; });
      return out + word.slice(last);
    };

    var SELECTOR = '.panel p, .notice, .acc__body li, .person p, .lead-person p, ' +
      '.cycle__note, .footer p, .card__text, .hero__lead, .section-sub';
    Array.prototype.forEach.call(document.querySelectorAll(SELECTOR), function (el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        node.nodeValue = node.nodeValue.replace(/[Α-Ωα-ωΆ-Ώά-ώϊϋΐΰς]+/g, hyphenateWord);
      }
    });
  })();

  // Μπάρα ανακοίνωσης
  var bar = document.querySelector('.announce');
  var close = document.querySelector('.announce__close');
  if (bar && close) {
    close.addEventListener('click', function () { bar.classList.add('is-hidden'); });
  }

  // Αρχική: διάφανο μενού πάνω στη φωτογραφία, γίνεται λευκό όταν κυλάμε
  var overlay = document.querySelector('.header--overlay');
  if (overlay) {
    var onScroll = function () { overlay.classList.toggle('is-scrolled', overlay.getBoundingClientRect().top <= 0 && window.scrollY > 60); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Αρχική: κίνηση με το scroll — η φωτογραφία κινείται πιο αργά από τα γράμματα (βάθος)
  // και το κείμενο ξεθωριάζει σιγά-σιγά. Όχι για όσους έχουν «λιγότερη κίνηση».
  var heroPhoto = document.querySelector('.hero--photo');
  if (heroPhoto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var heroSlides = heroPhoto.querySelector('.hero__slides');
    var heroInner = heroPhoto.querySelector('.hero__inner');
    var ticking = false;
    var parallax = function () {
      ticking = false;
      var h = heroPhoto.offsetHeight;
      var y = Math.min(Math.max(window.scrollY, 0), h);
      if (heroSlides) heroSlides.style.transform = y ? 'translate3d(0,' + (y * 0.35).toFixed(1) + 'px,0)' : '';
      if (heroInner) {
        heroInner.style.transform = y ? 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)' : '';
        // το ξεθώριασμα ξεκινά μετά το 1/3 του hero και είναι πιο αργό (δεν σβήνει ποτέ τελείως μέσα στο hero)
        var fade = Math.max(0, y - h * 0.33) / (h * 1.1);
        heroInner.style.opacity = fade ? Math.max(0.25, 1 - fade).toFixed(3) : '';
      }
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  }

  // Αρχική & σελίδες προγραμμάτων: τα στοιχεία εμφανίζονται σιγά-σιγά καθώς κάνεις scroll
  // (+ οι αριθμοί στη μπλε λωρίδα «μετράνε» μέχρι την τιμή τους)
  var isHome = document.body.classList.contains('home');
  var isProgram = document.body.classList.contains('p1') || document.body.classList.contains('p2');
  if ((isHome || isProgram) && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var groups = isHome ? [
      '.section-title', '.section-sub',
      '.cards > .card', '.features > .feature',
      '.cycle__head', '.cycle__row', '.cycle__note',
      '.director', '.cta-band__box'
    ] : [
      // σελίδες προγραμμάτων: κάθε καρτέλα εμφανίζεται ολόκληρη μαζί (όχι παράγραφο-παράγραφο)
      '.panel'
    ];
    var items = [];
    groups.forEach(function (sel) {
      // ίδιο είδος στοιχείων στην ίδια ομάδα -> μικρή καθυστέρηση το ένα μετά το άλλο
      var byParent = new Map();
      document.querySelectorAll(sel).forEach(function (el) {
        if (el.closest('.hero') || el.closest('.phero') || el.classList.contains('reveal')) return;
        var list = byParent.get(el.parentNode) || [];
        list.push(el); byParent.set(el.parentNode, list);
      });
      byParent.forEach(function (list) {
        list.forEach(function (el, i) {
          el.classList.add('reveal');
          el.style.transitionDelay = sel === '.panel' ? '0s' : (i * 0.12).toFixed(2) + 's';   // οι καρτέλες χωρίς καθυστέρηση
          items.push(el);
        });
      });
    });

    var countUp = function (el) {
      var m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
      if (!m) return;
      var target = parseInt(m[2], 10), start = null, dur = 1400;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = m[1] + Math.round(target * eased) + m[3];
        if (p < 1) window.requestAnimationFrame(step);
      };
      el.textContent = m[1] + '0' + m[3];
      window.requestAnimationFrame(step);
    };

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        var num = el.querySelector('.feature__num');
        if (num) setTimeout(function () { countUp(num); }, parseFloat(el.style.transitionDelay || 0) * 1000);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Mobile menu
  var toggle = document.querySelector('.nav__toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
    });
  }

  // Dropdown μενού (κλικ για κινητά/πληκτρολόγιο, hover σε desktop μέσω CSS)
  var dds = Array.prototype.slice.call(document.querySelectorAll('.dd'));
  dds.forEach(function (dd) {
    var btn = dd.querySelector('.dd__toggle');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !dd.classList.contains('is-open');
      dds.forEach(function (o) { o.classList.remove('is-open'); o.querySelector('.dd__toggle').setAttribute('aria-expanded', false); });
      dd.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function (e) {
    dds.forEach(function (dd) {
      if (!dd.contains(e.target)) { dd.classList.remove('is-open'); dd.querySelector('.dd__toggle').setAttribute('aria-expanded', false); }
    });
  });

  // Tabs (με υποστήριξη #hash, π.χ. programma-1.html#kostos)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  // γραμμή/φόντο της ενεργής καρτέλας που «γλιστράει» στη νέα θέση
  var tabBar = document.querySelector('.tabs');
  var ink = null;
  if (tabBar && tabs.length) {
    ink = document.createElement('span');
    ink.className = 'tabs__ink';
    ink.setAttribute('aria-hidden', 'true');
    tabBar.appendChild(ink);
    tabBar.classList.add('has-ink');
  }
  function moveInk() {
    if (!ink) return;
    var cur = tabBar.querySelector('.tab[aria-selected="true"]');
    if (!cur) return;
    ink.style.left = cur.offsetLeft + 'px';
    ink.style.width = cur.offsetWidth + 'px';
  }
  if (ink) {
    window.addEventListener('resize', moveInk);
    window.addEventListener('load', function () { moveInk(); tabBar.classList.add('ink-ready'); });
  }
  function showTab(id, scroll) {
    var found = false;
    tabs.forEach(function (t) {
      var on = t.dataset.tab === id;
      if (on) found = true;
      t.setAttribute('aria-selected', on);
      document.getElementById(t.dataset.tab).hidden = !on;
    });
    moveInk();
    if (found && scroll) {
      var main = document.querySelector('.main');
      window.scrollTo({ top: main.getBoundingClientRect().top + window.scrollY - 68, behavior: 'smooth' });
    }
    return found;
  }
  if (tabs.length) {
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        showTab(t.dataset.tab, false);
        history.replaceState(null, '', '#' + t.dataset.tab);
      });
    });
    var initial = location.hash.slice(1);
    if (!initial || !showTab(initial, true)) showTab(tabs[0].dataset.tab, false);

    // Links μέσα στη σελίδα που δείχνουν σε tab
    document.querySelectorAll('a[data-goto]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        showTab(a.dataset.goto, true);
        history.replaceState(null, '', '#' + a.dataset.goto);
      });
    });
  }

  // Αναζήτηση προγραμμάτων (στην αρχική)
  var form = document.querySelector('.search');
  if (form) {
    var input = form.querySelector('.search__input');
    var list = form.querySelector('.search__results');
    var norm = function (s) {
      return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ς/g, 'σ');
    };
    var PROGRAMS = [
      {
        title: 'Η Τέχνη της Διαπροσωπικής Επικοινωνίας: Οικογένεια, Προσωπικές και Κοινωνικές Σχέσεις',
        url: 'programma-1.html',
        topics: [
          'Θεμέλια της Διαπροσωπικής Επικοινωνίας', 'Επικοινωνία στην Οικογένεια',
          'Επικοινωνία στις Προσωπικές, Συντροφικές, Φιλικές και Κοινωνικές Σχέσεις',
          'Όρια, Συγκρούσεις και Δύσκολες Συζητήσεις στις Σχέσεις',
          'Communication Lab: Εργαστήριο Εφαρμογής στις Ανθρώπινες Σχέσεις',
          'Ενεργητική ακρόαση', 'Ενσυναίσθηση', 'Συναισθηματική νοημοσύνη', 'Γονείς και παιδιά',
          'Έφηβοι', 'Συντροφική σχέση', 'Φιλικές σχέσεις', 'Δραματικό Τρίγωνο του Karpman',
          'Διεκδικητική επικοινωνία', 'Διαχείριση θυμού', 'Όρια'
        ]
      },
      {
        title: 'Η Τέχνη της Διαπροσωπικής Επαγγελματικής Επικοινωνίας: Εργασία, Υγεία και Εκπαίδευση',
        url: 'programma-2.html',
        topics: [
          'Θεμέλια της Διαπροσωπικής Επικοινωνίας στον Επαγγελματικό Χώρο',
          'Επικοινωνία στον Εργασιακό Χώρο και στις Επαγγελματικές Σχέσεις',
          'Επικοινωνία στον Χώρο της Υγείας',
          'Επικοινωνία στην Εκπαίδευση και στην Παιδαγωγική Σχέση',
          'Professional Communication Lab: Δύσκολες Επαγγελματικές Καταστάσεις',
          'Ενεργητική ακρόαση', 'Ενσυναίσθηση', 'Carl Jung', 'Διεκδικητική επικοινωνία',
          'Ηγεσία', 'Ομάδες', 'Ανατροφοδότηση', 'Ασθενείς', 'Εκπαιδευτικοί', 'Τάξη',
          'Διαχείριση συγκρούσεων', 'Διαχείριση χρόνου', 'Ψηφιακή επικοινωνία'
        ]
      }
    ];
    var results = [];
    var active = -1;
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    var render = function () {
      var q = norm(input.value.trim());
      results = [];
      active = -1;
      if (!q) { list.hidden = true; list.innerHTML = ''; return; }
      PROGRAMS.forEach(function (p) {
        if (norm(p.title).indexOf(q) !== -1) {
          results.push({ url: p.url, label: p.title, sub: '' });
          return;
        }
        var t = p.topics.filter(function (x) { return norm(x).indexOf(q) !== -1; })[0];
        if (t) results.push({ url: p.url + '#enotites', label: p.title, sub: 'Θεματική: ' + t });
      });
      list.innerHTML = results.length
        ? results.map(function (r) {
            return '<li><a href="' + r.url + '">' + esc(r.label) + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</a></li>';
          }).join('')
        : '<li class="search__empty">Δεν βρέθηκε πρόγραμμα. Δείτε <a href="#programmata" style="display:inline;padding:0;text-decoration:underline">όλα τα προγράμματα</a>.</li>';
      list.hidden = false;
    };
    var highlight = function () {
      Array.prototype.forEach.call(list.querySelectorAll('li > a'), function (a, i) {
        a.classList.toggle('is-active', i === active);
      });
    };

    input.addEventListener('input', render);
    input.addEventListener('focus', function () { if (input.value.trim()) render(); });
    input.addEventListener('keydown', function (e) {
      if (!results.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % results.length; highlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + results.length) % results.length; highlight(); }
      else if (e.key === 'Escape') { list.hidden = true; }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!input.value.trim()) { location.hash = 'programmata'; return; }
      render();
      if (results.length) location.href = results[active >= 0 ? active : 0].url;
    });
    document.addEventListener('click', function (e) {
      if (!form.contains(e.target)) list.hidden = true;
    });
  }

  // Accordion
  var accs = Array.prototype.slice.call(document.querySelectorAll('.acc'));
  accs.forEach(function (acc) {
    var head = acc.querySelector('.acc__head');
    head.addEventListener('click', function () {
      var open = acc.classList.toggle('is-open');
      head.setAttribute('aria-expanded', open);
    });
  });
  var allBtn = document.querySelector('[data-acc-all]');
  if (allBtn) {
    allBtn.addEventListener('click', function () {
      var openAll = !accs.every(function (a) { return a.classList.contains('is-open'); });
      accs.forEach(function (a) {
        a.classList.toggle('is-open', openAll);
        a.querySelector('.acc__head').setAttribute('aria-expanded', openAll);
      });
      allBtn.textContent = openAll ? 'Κλείσιμο όλων' : 'Άνοιγμα όλων';
    });
  }
})();
