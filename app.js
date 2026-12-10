/* ==========================================================================
   Sreelakshmy Prithviraj — Cow-Themed Portfolio Interactions
   ========================================================================== */

(function () {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     1. Pasture (Light) / Barn (Dark) Theme Toggle
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (theme === 'barn') {
      themeIcon.textContent = '☀️';
      themeLabel.textContent = 'Pasture Mode';
    } else {
      themeIcon.textContent = '🌙';
      themeLabel.textContent = 'Barn Mode';
    }
    try {
      localStorage.setItem('sree_cow_theme', theme);
    } catch (_) {
      // Ignore storage failures
    }
  }

  try {
    const savedTheme = localStorage.getItem('sree_cow_theme');
    if (savedTheme === 'barn' || savedTheme === 'pasture') {
      applyTheme(savedTheme);
    }
  } catch (_) {}

  themeToggle?.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'barn' ? 'barn' : 'pasture';
    const next = current === 'barn' ? 'pasture' : 'barn';
    applyTheme(next);
    showToast(next === 'barn' ? 'Cozy Night Barn mode enabled 🏮' : 'Sunny Pasture mode enabled 🌾');
  });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  mobileToggle?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      mobileToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ------------------------------------------------------------------------
     3. Interactive Cow Mascot & Floating Clovers
     ------------------------------------------------------------------------ */
  const mascotMessages = [
    'Mooo! 50+ PM Surya Ghar applications tracked from registration to disbursement!',
    'Data Analytics + Solar Energy = clean power & crystal-clear dashboards! ☀️📊',
    'Fun cow fact: Cows have best friends and get happier when they are together! 🐄💛',
    'Currently leveling up in SQL, Python, Excel & Power BI — graze-worthy insights ahead!',
    'Proudly rooted in Kerala, India — calm, steady, and detail-obsessed! 🌴',
    'Mooo-velous work ethic: from KSEB documentation to MCA studies at Amrita!'
  ];

  let cloverCount = 0;
  let messageIdx = 0;

  const mascotTrigger = document.getElementById('mascotTrigger');
  const feedCloverBtn = document.getElementById('feedCloverBtn');
  const mascotMessage = document.getElementById('mascotMessage');
  const mooCounter = document.getElementById('mooCounter');

  function spawnFloatingEmojis(originEl, emojis) {
    if (!originEl) return;
    const rect = originEl.getBoundingClientRect();
    const count = 4;
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.className = 'floating-emoji';
      span.textContent = emojis[i % emojis.length];
      const offsetX = (Math.random() - 0.5) * 90;
      const offsetY = (Math.random() - 0.5) * 30;
      span.style.left = `${rect.left + rect.width / 2 + offsetX}px`;
      span.style.top = `${rect.top + rect.height / 3 + offsetY}px`;
      document.body.appendChild(span);
      setTimeout(() => span.remove(), 1200);
    }
  }

  function triggerMoo(originEl) {
    cloverCount += 1;
    messageIdx = (messageIdx + 1) % mascotMessages.length;
    if (mascotMessage) {
      mascotMessage.textContent = mascotMessages[messageIdx];
    }
    if (mooCounter) {
      mooCounter.textContent = `Clovers fed: ${cloverCount} 🍀`;
    }
    playMooSound();
    spawnFloatingEmojis(originEl, ['🍀', '🐄', '✨', '💛']);
  }

  feedCloverBtn?.addEventListener('click', () => triggerMoo(feedCloverBtn));
  mascotTrigger?.addEventListener('click', () => triggerMoo(mascotTrigger));
  mascotTrigger?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerMoo(mascotTrigger);
    }
  });

  /* ------------------------------------------------------------------------
     4. Synthesized Cow "Moo" Sound (Web Audio API)
     ------------------------------------------------------------------------ */
  const mooBtn = document.getElementById('mooBtn');
  let audioCtx = null;

  function playMooSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;
      const duration = 0.95;

      // Vocal source: sawtooth + warm sub-octave sine
      const oscMain = audioCtx.createOscillator();
      const oscSub = audioCtx.createOscillator();
      oscMain.type = 'sawtooth';
      oscSub.type = 'triangle';

      // Natural cow pitch contour: gentle rise then warm fall
      oscMain.frequency.setValueAtTime(124, now);
      oscMain.frequency.linearRampToValueAtTime(148, now + 0.32);
      oscMain.frequency.exponentialRampToValueAtTime(112, now + duration);

      oscSub.frequency.setValueAtTime(62, now);
      oscSub.frequency.linearRampToValueAtTime(74, now + 0.32);
      oscSub.frequency.exponentialRampToValueAtTime(56, now + duration);

      // Subtle natural vocal vibrato
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.setValueAtTime(5.5, now);
      lfoGain.gain.setValueAtTime(2.6, now);
      lfo.connect(lfoGain);
      lfoGain.connect(oscMain.frequency);

      // Formant filter shaping "Mmm-ooo"
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.2, now);
      filter.frequency.setValueAtTime(240, now);
      filter.frequency.linearRampToValueAtTime(540, now + 0.28);
      filter.frequency.exponentialRampToValueAtTime(260, now + duration);

      // Volume envelope
      const masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.18, now + 0.14);
      masterGain.gain.setValueAtTime(0.16, now + 0.58);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      const subGain = audioCtx.createGain();
      subGain.gain.setValueAtTime(0.35, now);

      oscMain.connect(filter);
      oscSub.connect(subGain);
      subGain.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      oscMain.start(now);
      oscSub.start(now);
      lfo.start(now);

      oscMain.stop(now + duration + 0.02);
      oscSub.stop(now + duration + 0.02);
      lfo.stop(now + duration + 0.02);
    } catch (_) {
      // Audio playback blocked or unavailable
    }
  }

  mooBtn?.addEventListener('click', () => {
    mooBtn.classList.remove('mooing');
    void mooBtn.offsetWidth; // Force animation reflow
    mooBtn.classList.add('mooing');
    playMooSound();
    spawnFloatingEmojis(mooBtn, ['🐄', '🌾', '💛']);
    showToast('Moooo! 🐄✨');
  });

  /* ------------------------------------------------------------------------
     5. Cow Quotes & Fun Facts Rotator
     ------------------------------------------------------------------------ */
  const cowFacts = [
    '“Steady like a cow in a sunny Kerala meadow — calm under pressure, observant of every detail, and happiest when turning messy processes into clean, thriving systems.”',
    '“Cows have an almost 300-degree field of vision — just like thorough project coordination that keeps every stakeholder and approval milestone in sight.”',
    '“Just as cows thrive in harmonious herds, great analytics connects engineering, operations, and customers around shared, transparent KPIs.”',
    '“Cows love solving puzzles and feel genuine excitement when they crack one — the exact feeling of debugging a tricky SQL query or Excel dashboard!”'
  ];

  let factIdx = 0;
  const nextCowFactBtn = document.getElementById('nextCowFactBtn');
  const cowQuoteEl = document.querySelector('.cow-quote');

  nextCowFactBtn?.addEventListener('click', () => {
    factIdx = (factIdx + 1) % cowFacts.length;
    if (cowQuoteEl) {
      cowQuoteEl.textContent = cowFacts[factIdx];
    }
  });

  /* ------------------------------------------------------------------------
     6. Experience Timeline Filter Tabs
     ------------------------------------------------------------------------ */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const timelineItems = document.querySelectorAll('.timeline-item');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');
      filterTabs.forEach((btn) => btn.classList.remove('active'));
      tab.classList.add('active');

      timelineItems.forEach((item) => {
        const category = item.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Interactive Analytics Lens Toggle (Pipeline vs SQL)
     ------------------------------------------------------------------------ */
  const viewPills = document.querySelectorAll('.view-pill');
  const pipelineView = document.getElementById('pipelineView');
  const sqlView = document.getElementById('sqlView');

  viewPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const lens = pill.getAttribute('data-lens');
      viewPills.forEach((btn) => btn.classList.remove('active'));
      pill.classList.add('active');

      if (lens === 'sql') {
        pipelineView.hidden = true;
        sqlView.hidden = false;
      } else {
        pipelineView.hidden = false;
        sqlView.hidden = true;
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Copy-to-Clipboard Pills & Quick Note Mailto Composer
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied to clipboard: ${value}`);
      } catch (_) {
        showToast(`Ready to use: ${value}`);
      }
    });
  });

  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || 'Hello from your Portfolio';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    const fullBody = `Hi Sreelakshmy,\n\n${message}\n\nBest regards,\n${name}`;
    const mailtoUrl = `mailto:sreelakshmyprithviraj@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
    window.location.href = mailtoUrl;
    showToast('Opening your email app with a ready-to-send Moo-ssage! 💌');
  });

  /* ------------------------------------------------------------------------
     9. Scroll Reveal Animation & Active Nav Highlight
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  window.addEventListener(
    'scroll',
    () => {
      let currentId = '';
      sections.forEach((sec) => {
        const top = sec.offsetTop - 130;
        if (window.scrollY >= top) {
          currentId = sec.getAttribute('id') || '';
        }
      });
      navAnchors.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
      });
    },
    { passive: true }
  );
})();
