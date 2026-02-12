document.addEventListener('DOMContentLoaded', function() {
  const reveals = document.querySelectorAll('.reveal');

  window.addEventListener('scroll', () => {
    reveals.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top < window.innerHeight - 100) {
        section.classList.add('active');
      }
    });
  });

  // Smooth scroll + start effects
  const startBtn = document.getElementById('startBtn');
  startBtn.addEventListener('click', (e) => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    startTypewriter();
    // spawn confetti center of viewport
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    spawnConfetti(cx, cy, 120);
  });

  // --- Animated Hearts ---
  function initHearts(count = 30) {
    const container = document.querySelector('.hearts');
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = 'heart';
      const size = Math.floor(Math.random() * 28) + 14; // font-size px
      h.style.fontSize = size + 'px';
      h.textContent = '❤';
      h.style.left = Math.random() * 100 + 'vw';
      // start slightly below viewport so they float up into view
      h.style.bottom = (-8 - Math.random() * 12) + 'vh';
      const duration = (Math.random() * 10) + 7;
      const delay = -Math.random() * duration;
      h.style.animation = `floatUp ${duration}s linear ${delay}s infinite`;
      h.style.opacity = (Math.random() * 0.6 + 0.5).toString();
      container.appendChild(h);
    }
  }

  // --- Typewriter ---
  const message = "Happy Valentine's Day — Zama Zargiya ."
  function startTypewriter() {
    const el = document.getElementById('typewriter');
    if (!el) return;
    el.textContent = '';
    el.parentElement.style.borderRight = '2px solid rgba(139,15,75,0.8)';
    let i = 0;
    const speed = 60;
    const iv = setInterval(() => {
      el.textContent += message.charAt(i);
      i++;
      if (i >= message.length) {
        clearInterval(iv);
        el.parentElement.style.borderRight = 'none';
      }
    }, speed);
  }

  // --- Confetti ---
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext && canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function randomRange(a, b) { return Math.random() * (b - a) + a; }

  function spawnConfetti(x, y, count = 80) {
    if (!ctx) return;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x,
        y: y,
        vx: randomRange(-7, 7),
        vy: randomRange(-12, -4),
        size: randomRange(4, 10),
        color: `hsl(${Math.floor(Math.random()*360)},70%,50%)`,
        rot: randomRange(0, Math.PI*2),
        life: randomRange(60, 120)
      });
    }
  }

  function updateConfetti() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 0.35; // gravity
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 0.1;
      p.life -= 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
      ctx.restore();
      if (p.y > canvas.height + 50 || p.life <= 0) particles.splice(i, 1);
    }
    requestAnimationFrame(updateConfetti);
  }
  updateConfetti();

  // spawn confetti on click anywhere (for fun)
  window.addEventListener('click', (ev) => {
    spawnConfetti(ev.clientX, ev.clientY, 30);
  });

  // --- Playful interactions: music control + hearts toggle + cursor trail + click messages ---
  const music = document.getElementById('bgMusic');
  const musicBtn = document.getElementById('musicBtn');
  const muteBtn = document.getElementById('muteBtn');
  const toggleHeartsBtn = document.getElementById('toggleHeartsBtn');
  let heartsPaused = false;

  // small click/chime sound for playful feedback
  let clickAudioCtx = null;
  function playClickSound() {
    try {
      if (!clickAudioCtx) clickAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = clickAudioCtx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 660;
      g.gain.value = 0.0001;
      o.connect(g);
      g.connect(ctx.destination);
      const now = ctx.currentTime;
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      o.start(now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      o.stop(now + 0.28);
    } catch (e) {
      // ignore if WebAudio is not available
    }
  }

  // helper to animate button pop
  function popButton(btn) {
    if (!btn) return;
    btn.classList.remove('btn-pop');
    // force reflow to restart animation
    void btn.offsetWidth;
    btn.classList.add('btn-pop');
    setTimeout(() => btn.classList.remove('btn-pop'), 450);
    playClickSound();
  }

  // WebAudio synth fallback (ambient pad) when no audio file available
  let audioCtx = null;
  let masterGain = null;
  let synthNodes = [];
  let synthInterval = null;
  let synthRunning = false;

  function createSynth() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001; // start nearly silent
    masterGain.connect(audioCtx.destination);
  }

  function startSynth() {
    createSynth();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    // simple pad chord sequence
    const now = audioCtx.currentTime;
    const baseFreq = 220; // A3-ish
    const chord = [0, 3, 7]; // minor triad intervals
    // create 3 oscillators with slow detune and attack
    synthNodes = chord.map((interval, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = idx === 1 ? 'sine' : 'triangle';
      osc.frequency.value = baseFreq * Math.pow(2, interval/12);
      g.gain.value = 0.0;
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + 0.02);
      // ramp up
      g.gain.linearRampToValueAtTime(0.06 / (idx+1), now + 1.5);
      return {osc, g};
    });
    // gentle LFO on master gain
    masterGain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    // breathe effect
    let t = 0;
    synthInterval = setInterval(() => {
      t += 0.03;
      masterGain.gain.setValueAtTime(0.045 + Math.sin(t) * 0.015, audioCtx.currentTime);
    }, 60);
    synthRunning = true;
  }

  function stopSynth() {
    if (!audioCtx) return;
    // ramp down then stop
    masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
    setTimeout(() => {
      synthNodes.forEach(n => { try { n.osc.stop(); } catch(e){} });
      synthNodes = [];
      if (synthInterval) { clearInterval(synthInterval); synthInterval = null; }
      try { audioCtx.suspend(); } catch(e){}
      synthRunning = false;
    }, 700);
  }

  musicBtn.addEventListener('click', async () => {
    // prefer native audio element if present
    if (music && music.src) {
      try {
        if (music.paused) {
          await music.play();
          musicBtn.textContent = 'Pause Music';
          musicBtn.setAttribute('aria-pressed', 'true');
        } else {
          music.pause();
          musicBtn.textContent = 'Play Music';
          musicBtn.setAttribute('aria-pressed', 'false');
        }
        return;
      } catch (err) {
        // fallback to synth if play is blocked or file missing
        console.warn('Audio element play failed, falling back to synth:', err);
      }
    }
    // toggle synth
    if (!synthRunning) {
      startSynth();
      musicBtn.textContent = 'Pause Music';
      musicBtn.setAttribute('aria-pressed', 'true');
    } else {
      stopSynth();
      musicBtn.textContent = 'Play Music';
      musicBtn.setAttribute('aria-pressed', 'false');
    }
  });

  // playful feedback for control buttons
  if (musicBtn) musicBtn.addEventListener('pointerdown', () => popButton(musicBtn));
  if (muteBtn) muteBtn.addEventListener('pointerdown', () => popButton(muteBtn));
  if (toggleHeartsBtn) toggleHeartsBtn.addEventListener('pointerdown', () => popButton(toggleHeartsBtn));

  muteBtn.addEventListener('click', () => {
    // mute native audio
    if (music && music.src) {
      music.muted = !music.muted;
      muteBtn.textContent = music.muted ? 'Unmute' : 'Mute';
      muteBtn.setAttribute('aria-pressed', music.muted ? 'true' : 'false');
      return;
    }
    // mute synth
    if (audioCtx && masterGain) {
      if (!synthRunning) return;
      if (masterGain.gain.value > 0.001) {
        masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        muteBtn.textContent = 'Unmute';
        muteBtn.setAttribute('aria-pressed', 'true');
      } else {
        masterGain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        muteBtn.textContent = 'Mute';
        muteBtn.setAttribute('aria-pressed', 'false');
      }
    }
  });

  toggleHeartsBtn.addEventListener('click', () => {
    const container = document.querySelector('.hearts');
    heartsPaused = !heartsPaused;
    if (container) container.style.animationPlayState = heartsPaused ? 'paused' : 'running';
    toggleHeartsBtn.textContent = heartsPaused ? 'Resume Hearts' : 'Pause Hearts';
    toggleHeartsBtn.setAttribute('aria-pressed', heartsPaused ? 'true' : 'false');
  });

  // cursor trail
  let trailTimeout;
  window.addEventListener('mousemove', (e) => {
    clearTimeout(trailTimeout);
    const th = document.createElement('div');
    th.className = 'trail-heart';
    th.style.left = e.clientX + 'px';
    th.style.top = e.clientY + 'px';
    th.textContent = '❤';
    document.body.appendChild(th);
    requestAnimationFrame(() => {
      th.style.transform = 'translate(-50%,-50%) scale(1.6)';
      th.style.opacity = '0';
    });
    setTimeout(() => th.remove(), 700);
    trailTimeout = setTimeout(() => {}, 50);
  });

  // click messages
  const messages = ['I love you', 'Miss you', 'Always yours', 'Be mine ❤️', 'Forever'];
  window.addEventListener('click', (e) => {
    const m = document.createElement('div');
    m.className = 'float-msg';
    m.textContent = messages[Math.floor(Math.random() * messages.length)];
    m.style.left = e.clientX + 'px';
    m.style.top = e.clientY + 'px';
    document.body.appendChild(m);
    setTimeout(() => m.remove(), 1000);
  });

    // Initialize hearts when DOM ready
    initHearts(36);

  // Enhance timeline: click to toggle details
  const timelineItems = document.querySelectorAll('.timeline-item');
  timelineItems.forEach(item => {
    item.addEventListener('click', (ev) => {
      // don't trigger on clicks to controls inside (if any)
      item.classList.toggle('open');
      const pressed = item.classList.contains('open');
      item.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      // playful feedback
      popButton(item);
      ev.stopPropagation();
    });
    item.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        item.click();
      }
    });
  });

  // Hero image lightbox
  const hero = document.getElementById('heroPhoto');
  let lightbox = document.getElementById('lightbox');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.innerHTML = `<button class="close-btn" aria-label="Close">✕</button><img alt="Hero photo" />`;
    document.body.appendChild(lightbox);
  }
  const lbImg = lightbox.querySelector('img');
  const lbClose = lightbox.querySelector('.close-btn');

  function openLightbox(src) {
    lbImg.src = src;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    // small confetti burst for celebration
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    spawnConfetti(cx, cy, 40);
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  if (hero) {
    hero.addEventListener('click', (e) => {
      openLightbox(hero.src || hero.getAttribute('src'));
    });
  }
  lightbox.addEventListener('click', (e) => {
    // close when background or close button clicked
    if (e.target === lightbox || e.target === lbClose) closeLightbox();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
  });
