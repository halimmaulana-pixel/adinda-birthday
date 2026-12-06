(() => {
  const $ = (id) => document.getElementById(id);
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Personalization via URL ?to=
  const params = new URLSearchParams(location.search);
  const to = (params.get('to') || '').trim();
  if (to) {
    const safe = to.replace(/[<>]/g, '').slice(0, 40);
    const toName = $('toName');
    const toNameShort = $('toNameShort');
    if (toName) toName.textContent = safe;
    if (toNameShort) toNameShort.textContent = safe.endsWith('.') ? safe : safe + '.';
    document.title = 'Selamat Ulang Tahun, ' + safe;
  }

  // Age/countdown
  const agePill = $('agePill');
  const countdownPill = $('countdownPill');
  function updateAgeCountdown() {
    const now = new Date();
    const birthYear = 1993;
    const thisYearBday = new Date(now.getFullYear(), 11, 7); // Dec 7
    let age = now.getFullYear() - birthYear;
    if (now < thisYearBday) age -= 1;
    if (agePill) agePill.textContent = age + ' tahun menapaki buana';

    // next birthday countdown
    let next = new Date(now.getFullYear(), 11, 7);
    if (now.toDateString() === next.toDateString()) {
      if (countdownPill) countdownPill.textContent = 'Hari ini: perayaan binarmu';
      return;
    }
    if (now > next) next = new Date(now.getFullYear() + 1, 11, 7);
    const diff = next - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (countdownPill) countdownPill.textContent = days + ' hari menuju 7 Desember';
  }
  updateAgeCountdown();

  // Calm mode
  const calmBtn = $('calmBtn');
  let calm = localStorage.getItem('adinda-calm') === '1' || prefersReduced.matches;
  function applyCalm() {
    document.body.classList.toggle('calm', calm);
    if (calmBtn) calmBtn.setAttribute('aria-pressed', String(calm));
  }
  applyCalm();
  if (calmBtn) {
    calmBtn.addEventListener('click', () => {
      calm = !calm;
      localStorage.setItem('adinda-calm', calm ? '1' : '0');
      applyCalm();
    });
  }
  prefersReduced.addEventListener('change', (e) => {
    if (localStorage.getItem('adinda-calm') === null) { calm = e.matches; applyCalm(); }
  });

  // Starfield
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let W = 0, H = 0, dpr = 1, raf = null;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
  }

  function makeStars() {
    const count = Math.min(220, Math.floor((W * H) / 3500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.2,
      a: Math.random() * 0.7 + 0.2,
      tw: Math.random() * 0.02 + 0.005,
      ph: Math.random() * Math.PI * 2
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.75, H * 0.2, 0, W * 0.75, H * 0.2, Math.max(W, H) * 0.55);
    g.addColorStop(0, 'rgba(70, 90, 160, 0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const calmNow = document.body.classList.contains('calm');
    for (const s of stars) {
      const tw = calmNow ? 0.5 : (Math.sin(t * 0.001 * s.tw * 60 + s.ph) + 1) / 2;
      const alpha = s.a * (0.55 + tw * 0.45);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 248, 230, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame(draw);

  // Puzzle logic with persistence
  const STORAGE_KEY = 'adinda-birthday-progress-v1';
  const defaultState = { unlocked: {1:false,2:false,3:false}, wrong: {1:[],2:[],3:[]} };
  function loadState() {
    try { return Object.assign({}, defaultState, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); }
    catch { return JSON.parse(JSON.stringify(defaultState)); }
  }
  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  let state = loadState();
  // normalize
  state.unlocked = Object.assign({1:false,2:false,3:false}, state.unlocked || {});
  state.wrong = Object.assign({1:[],2:[],3:[]}, state.wrong || {});

  const progressFill = $('progressFill');
  const progressText = $('progressText');
  const badgeNote = $('badgeNote');

  function countUnlocked() { return [1,2,3].filter(n => state.unlocked[n]).length; }
  function updateProgress() {
    const count = countUnlocked();
    if (progressFill) progressFill.style.width = (count / 3 * 100) + '%';
    if (progressText) progressText.textContent = count + ' / 3 binar';
    if (count === 3 && badgeNote) {
      badgeNote.textContent = 'Semua pencapaian tersingkap. Termasuk yang paling hakiki: kamu masih di sini.';
    }
  }

  function unlockBadge(n) {
    const badge = document.querySelector('.badge[data-badge="' + n + '"]');
    if (badge) badge.classList.add('lit');
    if (state.unlocked[1] && state.unlocked[2] && state.unlocked[3]) {
      const special = document.querySelector('.badge[data-badge="special"]');
      if (special) special.classList.add('lit');
    }
  }

  function setCardState(cardNum, mode) {
    const card = $('card-' + cardNum);
    if (!card) return;
    card.classList.remove('locked', 'unlocked');
    if (mode === 'locked') card.classList.add('locked');
    if (mode === 'unlocked') card.classList.add('unlocked');
  }

  function markStar(n) {
    const star = $('star-' + n);
    if (star) { star.textContent = '★'; star.classList.add('lit'); }
  }

  function revealCard(n) {
    const reveal = $('reveal-' + n);
    const feedback = $('feedback-' + n);
    if (reveal) reveal.classList.add('show');
    if (feedback) { feedback.textContent = 'Tepat. Pikiran sapio-mu masih terang, meski hati lagi capek.'; feedback.className = 'feedback ok'; }
    markStar(n);
    setCardState(n, 'unlocked');
    unlockBadge(n);
  }

  function applyStateToUI() {
    [1,2,3].forEach(n => {
      const card = $('card-' + n);
      if (!card) return;
      const options = card.querySelectorAll('.opt');
      const feedback = $('feedback-' + n);

      // restore wrongs
      options.forEach((btn, idx) => {
        if ((state.wrong[n] || []).includes(idx)) {
          btn.classList.add('wrong');
          btn.disabled = true;
        }
      });

      if (state.unlocked[n]) {
        // mark correct
        options.forEach((btn) => {
          if (btn.dataset.answer === 'correct') btn.classList.add('correct');
          btn.disabled = true;
          if (btn.dataset.answer !== 'correct') btn.classList.add('dim');
        });
        revealCard(n);
      } else {
        const prevUnlocked = n === 1 ? true : !!state.unlocked[n-1];
        setCardState(n, prevUnlocked ? 'unlocked' : 'locked');
        // restore a wrong feedback message if any
        if ((state.wrong[n] || []).length > 0 && feedback) {
          feedback.textContent = 'Tadi ada yang meleset, tidak apa. Coba lagi pelan pelan.';
          feedback.className = 'feedback nope';
        }
      }
    });
    updateProgress();
    if (countUnlocked() === 3) {
      const special = document.querySelector('.badge[data-badge="special"]');
      if (special) special.classList.add('lit');
    }
  }

  document.querySelectorAll('.puzzle-card').forEach(card => {
    const cardNum = Number(card.dataset.card);
    const feedback = $('feedback-' + cardNum);
    const options = Array.from(card.querySelectorAll('.opt'));

    options.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        if (state.unlocked[cardNum]) return;
        if (cardNum > 1 && !state.unlocked[cardNum - 1]) {
          if (feedback) { feedback.textContent = 'Nyalakan binar sebelumnya dulu. Satu per satu. Seperti nulis skripsi, sabar dulu.'; feedback.className = 'feedback nope'; }
          return;
        }
        const isCorrect = btn.dataset.answer === 'correct';
        if (isCorrect) {
          state.unlocked[cardNum] = true;
          btn.classList.add('correct');
          options.forEach(o => { o.disabled = true; if (o !== btn) o.classList.add('dim'); });
          revealCard(cardNum);
          updateProgress();
          saveState();
          const next = cardNum + 1;
          if (next <= 3) {
            setCardState(next, 'unlocked');
            const nextCard = $('card-' + next);
            if (nextCard && !document.body.classList.contains('calm')) {
              setTimeout(() => nextCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350);
            }
          } else {
            saveState();
            if (!document.body.classList.contains('calm')) launchConfetti(70);
            const letter = $('letter');
            if (letter && !document.body.classList.contains('calm')) setTimeout(() => letter.scrollIntoView({ behavior: 'smooth', block: 'start' }), 700);
          }
        } else {
          btn.classList.add('wrong');
          btn.disabled = true;
          if (!state.wrong[cardNum]) state.wrong[cardNum] = [];
          if (!state.wrong[cardNum].includes(idx)) state.wrong[cardNum].push(idx);
          const msg = btn.dataset.msg || 'Belum tepat, tapi tidak apa. Tarik napas dulu, coba lagi.';
          if (feedback) { feedback.textContent = msg; feedback.className = 'feedback nope'; }
          saveState();
        }
      });
    });
  });

  applyStateToUI();
  // if loaded completed, make sure next cards are unlocked
  [1,2,3].forEach(n => { if (state.unlocked[n] && n < 3) setCardState(n+1, 'unlocked'); });

  // Reset
  const resetBtn = $('resetBtn');
  if (resetBtn) resetBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    state = JSON.parse(JSON.stringify(defaultState));
    // reset UI
    [1,2,3].forEach(n => {
      const card = $('card-' + n);
      const reveal = $('reveal-' + n);
      const feedback = $('feedback-' + n);
      const star = $('star-' + n);
      if (reveal) reveal.classList.remove('show');
      if (feedback) { feedback.textContent = ''; feedback.className = 'feedback'; }
      if (star) { star.textContent = '☆'; star.classList.remove('lit'); }
      if (card) card.querySelectorAll('.opt').forEach(o => { o.disabled=false; o.classList.remove('correct','wrong','dim'); });
      setCardState(n, n === 1 ? 'unlocked' : 'locked');
    });
    document.querySelectorAll('.badge').forEach(b => b.classList.remove('lit'));
    if (badgeNote) badgeNote.textContent = 'Nyalakan binar di atas untuk menyingkap pencapaian satu per satu.';
    updateProgress();
    window.scrollTo({ top: 0, behavior: document.body.classList.contains('calm') ? 'auto' : 'smooth' });
  });

  // Confetti
  const confettiLayer = $('confettiLayer');
  function launchConfetti(amount) {
    if (document.body.classList.contains('calm')) return;
    const colors = ['#f4c87a', '#f7e7b0', '#9fd3c7', '#f2a6a6', '#c9d6ff', '#ffffff'];
    for (let i = 0; i < amount; i++) {
      const el = document.createElement('span');
      el.className = 'confetti';
      const sizeW = 6 + Math.random() * 8;
      const sizeH = 10 + Math.random() * 12;
      el.style.left = Math.random() * 100 + 'vw';
      el.style.width = sizeW + 'px';
      el.style.height = sizeH + 'px';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDuration = (2.8 + Math.random() * 2.8) + 's';
      el.style.animationDelay = (Math.random() * 0.8) + 's';
      confettiLayer.appendChild(el);
      setTimeout(() => el.remove(), 6500);
    }
  }
  const confettiBtn = $('confettiBtn');
  if (confettiBtn) confettiBtn.addEventListener('click', () => launchConfetti(120));

  // Affirmations
  const affirmations = [
    'Lelahmu itu nyata. Itu tanda kamu sudah berjuang, bukan tanda kamu gagal.',
    'Kamu tidak harus selalu cemerlang untuk tetap layak dicintai.',
    'Kepala yang riuh itu sering dimiliki orang yang pikirannya dalam. Itu juga bagian dari pesonamu.',
    'Satu langkah kecil hari ini tetap langkah. Tidak perlu gempita untuk jadi berarti.',
    'Kalau hari ini kamu cuma bertahan, itu tetap pencapaian besar.',
    'Kamu boleh istirahat tanpa merasa bersalah. Bahkan laptop butuh ngecas.',
    'Nilaimu tidak diukur dari seberapa produktif kamu di hari yang berat.',
    'Ada orang yang merasa terbantu oleh hadirnya kamu, meski kamu tidak pernah dengar itu langsung.',
    'Tidak apa apa kalau belum punya semua jawaban. Hidup itu draf, bukan makalah final.',
    'Kamu bukan beban. Kamu manusia yang sedang belajar memikul hari dengan caramu sendiri.',
    'Pikiran yang gelap bisa bikin kesimpulan palsu. Kamu tetap berharga, itu fakta yang lebih kuat.',
    'Kalau hidupmu seperti naskah, bab yang sulit ini bukan akhir. Ini cuma bagian revisi.',
    'Cara kamu suka belajar itu manis sekali. Dunia butuh orang yang masih mau penasaran.',
    'Semoga kamu dicintai seperti temuan penting: nyata, langka, dan layak dijaga.'
  ];
  const affirmBtn = $('affirmBtn');
  const affirmationText = $('affirmationText');
  if (affirmBtn && affirmationText) {
    affirmBtn.addEventListener('click', () => {
      const pick = affirmations[Math.floor(Math.random() * affirmations.length)];
      affirmationText.textContent = '“' + pick + '”';
      affirmationText.classList.add('show');
    });
  }

  // Copy link
  const copyBtn = $('copyBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const url = location.href;
      try {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = 'Tautan tersalin ✓';
      } catch {
        const ta = document.createElement('textarea');
        ta.value = url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
        copyBtn.textContent = 'Tautan tersalin ✓';
      }
      setTimeout(() => { copyBtn.textContent = 'Salin tautan'; }, 1800);
    });
  }
})();
