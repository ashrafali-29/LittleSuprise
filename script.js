/* =========================================================
   SCRIPT.JS — all interactions for the surprise site
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- AOS init ---------- */
  if (window.AOS) {
    AOS.init({ duration: 800, once: true, easing: 'ease-out-cubic', offset: 60 });
  }

  /* ---------- Hero reveal sequence (GSAP if available, else CSS fallback) ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (window.gsap) {
    gsap.to(revealEls, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.18, delay: 0.3 });
    gsap.set(revealEls, { y: 20 });
  } else {
    revealEls.forEach((el, i) => setTimeout(() => el.classList.add('is-visible'), 300 + i * 180));
  }

  /* ---------- Hero sparkle field ---------- */
  const heroSparkles = document.getElementById('heroSparkles');
  function spawnHeroSparkles(n) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 2.6) + 's';
      heroSparkles.appendChild(s);
    }
  }
  spawnHeroSparkles(28);

  /* ---------- Ambient floating hearts (whole page, gentle) ---------- */
  const ambient = document.getElementById('ambientLayer');
  const heartGlyphs = ['❤️', '💕', '✨', '💖'];
  function spawnAmbientHeart() {
    const el = document.createElement('span');
    el.className = 'floaty';
    el.textContent = heartGlyphs[Math.floor(Math.random() * heartGlyphs.length)];
    el.style.left = Math.random() * 100 + '%';
    const duration = 9 + Math.random() * 7;
    el.style.animationDuration = duration + 's';
    el.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    el.style.fontSize = (14 + Math.random() * 14) + 'px';
    ambient.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 500);
  }
  setInterval(spawnAmbientHeart, 1400);
  spawnAmbientHeart();

  /* ---------- Ending section sparkle/heart burst ---------- */
  const endingSparkles = document.getElementById('endingSparkles');
  const endingSection = document.getElementById('ending');
  let endingTriggered = false;
  const endingObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !endingTriggered) {
        endingTriggered = true;
        for (let i = 0; i < 22; i++) {
          setTimeout(() => {
            const el = document.createElement('span');
            el.className = 'floaty';
            el.textContent = ['❤️', '✨', '💫'][Math.floor(Math.random() * 3)];
            el.style.left = Math.random() * 100 + '%';
            el.style.bottom = '-20px';
            el.style.fontSize = (14 + Math.random() * 16) + 'px';
            el.style.animationDuration = (6 + Math.random() * 5) + 's';
            el.style.setProperty('--drift', (Math.random() * 100 - 50) + 'px');
            endingSparkles.appendChild(el);
            setTimeout(() => el.remove(), 11000);
          }, i * 180);
        }
      }
    });
  }, { threshold: 0.4 });
  endingObserver.observe(endingSection);

  /* ---------- Smooth scroll: Begin button ---------- */
  const beginBtn = document.getElementById('beginBtn');
  const memoriesSection = document.getElementById('memories');
  beginBtn.addEventListener('click', () => {
    memoriesSection.scrollIntoView({ behavior: 'smooth' });
    startBackgroundMusic();
  });

  /* ---------- shared time formatter (mm:ss), used by every audio player ---------- */
  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  /* =========================================================
     BACKGROUND MUSIC PLAYER
     ========================================================= */
  const bgAudio = document.getElementById('bgAudio');
  const musicPlayer = document.getElementById('musicPlayer');
  const musicToggle = document.getElementById('musicToggle');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const volumeSlider = document.getElementById('volumeSlider');

  bgAudio.volume = 0.55;

  /* ---------- Audio Coordinator ----------
     Guarantees only ONE audio source ever plays at a time across the whole
     site (background music, the letter's voice recording, and the featured
     song). When something else needs to play, background music is paused
     and its position remembered so it can resume from the exact same
     timestamp once that "something else" is finished/closed. */
  const AudioCoordinator = (() => {
    let savedBg = { playing: false, time: 0 };
    function pauseOthers(activeEl) {
      [bgAudio, document.getElementById('voiceAudio'), document.getElementById('featuredSongAudio')]
        .forEach(a => { if (a && a !== activeEl && !a.paused) a.pause(); });
    }
    function suspendBgFor(activeEl) {
      savedBg.playing = !bgAudio.paused;
      savedBg.time = bgAudio.currentTime;
      pauseOthers(activeEl);
    }
    function resumeBg() {
      if (savedBg.playing) {
        bgAudio.currentTime = savedBg.time;
        bgAudio.play().then(() => musicPlayer.classList.add('playing')).catch(() => {});
      }
      savedBg.playing = false;
    }
    return { pauseOthers, suspendBgFor, resumeBg };
  })();

  function startBackgroundMusic() {
    if (bgAudio.paused) {
      AudioCoordinator.pauseOthers(bgAudio);
      bgAudio.play().then(() => {
        musicPlayer.classList.add('playing');
      }).catch(() => { /* Autoplay might be blocked; user can tap play manually */ });
    }
  }

  musicToggle.addEventListener('click', () => {
    if (bgAudio.paused) {
      AudioCoordinator.pauseOthers(bgAudio);
      bgAudio.play();
      musicPlayer.classList.add('playing');
    } else {
      bgAudio.pause();
      musicPlayer.classList.remove('playing');
    }
  });

  bgAudio.addEventListener('timeupdate', () => {
    if (bgAudio.duration) {
      progressFill.style.width = (bgAudio.currentTime / bgAudio.duration * 100) + '%';
    }
  });

  progressTrack.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    if (bgAudio.duration) bgAudio.currentTime = ratio * bgAudio.duration;
  });

  volumeSlider.addEventListener('input', () => {
    bgAudio.volume = volumeSlider.value / 100;
  });

  /* =========================================================
     GALLERY LIGHTBOX
     ========================================================= */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  document.querySelectorAll('.m-item img, .carousel-item img').forEach(img => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    setTimeout(() => { lightboxImg.src = ''; }, 300);
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  /* ---------- bind a duration display to an <audio>, handling the case
     where metadata already loaded before we attached our listener ---------- */
  function bindDurationDisplay(audioEl, displayEl) {
    if (!audioEl || !displayEl) return;
    const update = () => { displayEl.textContent = formatTime(audioEl.duration); };
    if (audioEl.readyState >= 1 && isFinite(audioEl.duration)) update();
    audioEl.addEventListener('loadedmetadata', update);
    audioEl.addEventListener('durationchange', update);
  }

  /* =========================================================
     HIDDEN SURPRISE — LETTER MODAL
     ========================================================= */
  const surpriseBtn = document.getElementById('surpriseBtn');
  const letterModal = document.getElementById('letterModal');
  const letterBackdrop = document.getElementById('letterBackdrop');
  const letterClose = document.getElementById('letterClose');
  const letterHearts = document.getElementById('letterHearts');
  const letterText = document.getElementById('letterText');
  const letterCaret = document.getElementById('letterCaret');
  const letterSkip = document.getElementById('letterSkip');
  const voiceAudio = document.getElementById('voiceAudio');
  const voiceToggle = document.getElementById('voiceToggle');
  const voiceReplay = document.getElementById('voiceReplay');
  const voiceProgressTrack = document.getElementById('voiceProgressTrack');
  const voiceProgressFill = document.getElementById('voiceProgressFill');
  const voiceProgressHandle = document.getElementById('voiceProgressHandle');
  const voiceCurrentTimeEl = document.getElementById('voiceCurrentTime');
  const voiceDurationEl = document.getElementById('voiceDuration');
  const voiceVolume = document.getElementById('voiceVolume');
  const voiceAutoplayFallback = document.getElementById('voiceAutoplayFallback');
  const bigPlayBtn = document.getElementById('bigPlayBtn');

  // Guard: if any required element is missing, log a clear warning instead of
  // silently failing, and skip wiring up this feature.
  const required = { surpriseBtn, letterModal, letterBackdrop, letterClose, letterText, letterCaret, letterSkip, voiceAudio, voiceToggle };
  const missing = Object.keys(required).filter(k => !required[k]);
  if (missing.length) {
    console.error('[Hidden Surprise] Missing element(s), feature disabled:', missing.join(', '));
  } else {

    let typewriterTimer = null;
    let typewriterIndex = 0;
    let letterHeartInterval = null;
    const TYPE_CHARS_PER_TICK = 3;
    const TYPE_TICK_MS = 12;

    function spawnLetterHeart() {
      const el = document.createElement('span');
      el.className = 'floaty';
      el.textContent = ['❤️', '💕', '✨', '💖'][Math.floor(Math.random() * 4)];
      el.style.left = Math.random() * 100 + '%';
      el.style.bottom = '-20px';
      el.style.fontSize = (14 + Math.random() * 16) + 'px';
      el.style.animationDuration = (7 + Math.random() * 5) + 's';
      el.style.setProperty('--drift', (Math.random() * 90 - 45) + 'px');
      letterHearts.appendChild(el);
      setTimeout(() => el.remove(), 12500);
    }

    function typeStep() {
      if (typewriterIndex >= LETTER_TEXT.length) {
        finishTypewriter();
        return;
      }
      letterText.textContent += LETTER_TEXT.slice(typewriterIndex, typewriterIndex + TYPE_CHARS_PER_TICK);
      typewriterIndex += TYPE_CHARS_PER_TICK;
      typewriterTimer = setTimeout(typeStep, TYPE_TICK_MS);
    }

    function finishTypewriter() {
      clearTimeout(typewriterTimer);
      letterText.textContent = LETTER_TEXT;
      typewriterIndex = LETTER_TEXT.length;
      letterCaret.classList.add('done');
      letterSkip.classList.add('hide');
    }

    function resetTypewriter() {
      clearTimeout(typewriterTimer);
      letterText.textContent = '';
      typewriterIndex = 0;
      letterCaret.classList.remove('done');
      letterSkip.classList.remove('hide');
    }

    function updateVoiceProgress() {
      if (voiceAudio.duration) {
        const pct = (voiceAudio.currentTime / voiceAudio.duration) * 100;
        voiceProgressFill.style.width = pct + '%';
        if (voiceProgressHandle) voiceProgressHandle.style.left = pct + '%';
        voiceCurrentTimeEl.textContent = formatTime(voiceAudio.currentTime);
      }
    }

    function resetVoicePlayer() {
      voiceAudio.pause();
      voiceAudio.currentTime = 0;
      voiceToggle.classList.remove('playing');
      voiceProgressFill.style.width = '0%';
      if (voiceProgressHandle) voiceProgressHandle.style.left = '0%';
      voiceCurrentTimeEl.textContent = '0:00';
      if (voiceAutoplayFallback) voiceAutoplayFallback.classList.remove('show');
    }

    function attemptVoiceAutoplay() {
      voiceAudio.currentTime = 0;
      AudioCoordinator.suspendBgFor(voiceAudio);
      const playPromise = voiceAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          voiceToggle.classList.add('playing');
          if (voiceAutoplayFallback) voiceAutoplayFallback.classList.remove('show');
        }).catch(() => {
          // Autoplay blocked by the browser — show a big, obvious play button instead.
          voiceToggle.classList.remove('playing');
          if (voiceAutoplayFallback) voiceAutoplayFallback.classList.add('show');
        });
      }
    }

    function openLetter() {
      if (letterModal.classList.contains('open')) return; // already open — ignore duplicate triggers
      letterModal.classList.add('open');
      letterModal.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';

      resetTypewriter();
      typeStep();

      clearInterval(letterHeartInterval);
      letterHeartInterval = setInterval(spawnLetterHeart, 500);
      for (let i = 0; i < 6; i++) setTimeout(spawnLetterHeart, i * 120);

      attemptVoiceAutoplay();
    }

    function closeLetter() {
      letterModal.classList.remove('open');
      letterModal.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';

      clearInterval(letterHeartInterval);
      resetTypewriter();
      resetVoicePlayer();
      AudioCoordinator.resumeBg();
    }

    // Expose globally so the inline onclick fallback on the button always works,
    // even if this script were somehow re-ordered relative to the HTML.
    window.openLetterSurprise = openLetter;
    window.closeLetterSurprise = closeLetter;

    surpriseBtn.addEventListener('click', openLetter);
    letterClose.addEventListener('click', closeLetter);
    letterBackdrop.addEventListener('click', closeLetter);
    letterSkip.addEventListener('click', finishTypewriter);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && letterModal.classList.contains('open')) closeLetter();
    });

    // stop clicks inside the card from bubbling to the backdrop close-handler
    const letterBoxEl = letterModal.querySelector('.letter-box');
    if (letterBoxEl) letterBoxEl.addEventListener('click', (e) => e.stopPropagation());

    voiceToggle.addEventListener('click', () => {
      if (voiceAudio.paused) {
        voiceAudio.play().then(() => {
          voiceToggle.classList.add('playing');
          if (voiceAutoplayFallback) voiceAutoplayFallback.classList.remove('show');
        }).catch(() => {});
      } else {
        voiceAudio.pause();
        voiceToggle.classList.remove('playing');
      }
    });

    if (bigPlayBtn) {
      bigPlayBtn.addEventListener('click', () => {
        voiceAudio.play().then(() => {
          voiceToggle.classList.add('playing');
          voiceAutoplayFallback.classList.remove('show');
        }).catch(() => {});
      });
    }

    if (voiceReplay) {
      voiceReplay.addEventListener('click', () => {
        voiceAudio.currentTime = 0;
        voiceAudio.play().then(() => {
          voiceToggle.classList.add('playing');
          if (voiceAutoplayFallback) voiceAutoplayFallback.classList.remove('show');
        }).catch(() => {});
      });
    }

    if (voiceVolume) {
      voiceAudio.volume = voiceVolume.value / 100;
      voiceVolume.addEventListener('input', () => {
        voiceAudio.volume = voiceVolume.value / 100;
      });
    }

    if (voiceProgressTrack) {
      voiceProgressTrack.addEventListener('click', (e) => {
        const rect = voiceProgressTrack.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        if (voiceAudio.duration) voiceAudio.currentTime = ratio * voiceAudio.duration;
      });
    }

    voiceAudio.addEventListener('timeupdate', updateVoiceProgress);
    bindDurationDisplay(voiceAudio, voiceDurationEl);
    voiceAudio.addEventListener('ended', () => {
      voiceToggle.classList.remove('playing');
    });
    voiceAudio.addEventListener('error', () => {
      console.error('[Hidden Surprise] Voice recording failed to load. Check that audio/annas-voice.m4a exists.');
    });
  }

  /* =========================================================
     NEW PHOTO ROW — infinite horizontal carousel
     (independent of the masonry gallery above it)
     ========================================================= */
  const carouselViewport = document.getElementById('carouselViewport');
  const carouselTrack = document.getElementById('carouselTrack');

  if (carouselViewport && carouselTrack) {
    let carouselPaused = false;
    let resumeTimer = null;
    // Track our own precise (fractional) scroll position. Browsers round
    // element.scrollLeft to whole pixels on write, so repeatedly adding a
    // sub-pixel amount directly to scrollLeft never accumulates. Keeping
    // our own float counter and writing it out each frame avoids that.
    let scrollPos = carouselViewport.scrollLeft || 0;
    const CAROUSEL_SPEED = 0.6; // px per frame — slow & smooth

    function stepCarousel() {
      if (!carouselPaused) {
        const half = carouselTrack.scrollWidth / 2;
        scrollPos += CAROUSEL_SPEED;
        if (half > 0 && scrollPos >= half) {
          scrollPos -= half; // seamless loop — set B is identical to set A
        }
        carouselViewport.scrollLeft = scrollPos;
      } else {
        // stay in sync with any manual/native scrolling that happened while paused
        scrollPos = carouselViewport.scrollLeft;
      }
      requestAnimationFrame(stepCarousel);
    }
    requestAnimationFrame(stepCarousel);

    carouselViewport.addEventListener('mouseenter', () => { carouselPaused = true; });
    carouselViewport.addEventListener('mouseleave', () => { carouselPaused = false; });

    // mobile / touch: pause while the user is actively swiping, resume shortly after
    carouselViewport.addEventListener('touchstart', () => {
      carouselPaused = true;
      clearTimeout(resumeTimer);
    }, { passive: true });
    carouselViewport.addEventListener('touchend', () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { carouselPaused = false; }, 2500);
    }, { passive: true });

    // also pause during manual mouse-drag scroll (desktop trackpads etc.)
    carouselViewport.addEventListener('scroll', () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { carouselPaused = false; }, 1800);
    });
  }

  /* =========================================================
     FEATURED SONG CARD — "touch the photo" surprise song
     ========================================================= */
  const featuredSongCard = document.getElementById('featuredSongCard');
  const songOverlay = document.getElementById('songOverlay');
  const songOverlayBackdrop = document.getElementById('songOverlayBackdrop');
  const songOverlayClose = document.getElementById('songOverlayClose');
  const songHearts = document.getElementById('songHearts');
  const featuredSongAudio = document.getElementById('featuredSongAudio');
  const songToggle = document.getElementById('songToggle');
  const songProgressTrack = document.getElementById('songProgressTrack');
  const songProgressFill = document.getElementById('songProgressFill');
  const songCurrentTimeEl = document.getElementById('songCurrentTime');
  const songDurationEl = document.getElementById('songDuration');

  if (featuredSongCard && songOverlay && featuredSongAudio) {

    let songHeartInterval = null;
    function spawnSongHeart() {
      const el = document.createElement('span');
      el.className = 'floaty';
      el.textContent = ['❤️', '💕', '✨', '💖'][Math.floor(Math.random() * 4)];
      el.style.left = Math.random() * 100 + '%';
      el.style.bottom = '-20px';
      el.style.fontSize = (14 + Math.random() * 16) + 'px';
      el.style.animationDuration = (7 + Math.random() * 5) + 's';
      el.style.setProperty('--drift', (Math.random() * 90 - 45) + 'px');
      songHearts.appendChild(el);
      setTimeout(() => el.remove(), 12500);
    }

    function openSongOverlay() {
      if (songOverlay.classList.contains('open')) return;
      songOverlay.classList.add('open');
      songOverlay.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      featuredSongCard.classList.add('playing');

      clearInterval(songHeartInterval);
      songHeartInterval = setInterval(spawnSongHeart, 500);
      for (let i = 0; i < 6; i++) setTimeout(spawnSongHeart, i * 120);
    }

    function closeSongOverlay() {
      songOverlay.classList.remove('open');
      songOverlay.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      featuredSongCard.classList.remove('playing');

      clearInterval(songHeartInterval);
      featuredSongAudio.pause();
      featuredSongAudio.currentTime = 0;
      songToggle.classList.remove('playing');
      songProgressFill.style.width = '0%';
      songCurrentTimeEl.textContent = '0:00';

      AudioCoordinator.resumeBg();
    }

    featuredSongCard.addEventListener('click', () => {
      AudioCoordinator.suspendBgFor(featuredSongAudio);
      featuredSongAudio.currentTime = 0;
      featuredSongAudio.play().then(() => {
        songToggle.classList.add('playing');
      }).catch(() => { /* user can tap the mini play button */ });
      openSongOverlay();
    });

    songOverlayClose.addEventListener('click', closeSongOverlay);
    songOverlayBackdrop.addEventListener('click', closeSongOverlay);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && songOverlay.classList.contains('open')) closeSongOverlay();
    });
    const songBoxEl = songOverlay.querySelector('.song-overlay-box');
    if (songBoxEl) songBoxEl.addEventListener('click', (e) => e.stopPropagation());

    songToggle.addEventListener('click', () => {
      if (featuredSongAudio.paused) {
        featuredSongAudio.play().then(() => songToggle.classList.add('playing')).catch(() => {});
      } else {
        featuredSongAudio.pause();
        songToggle.classList.remove('playing');
      }
    });

    songProgressTrack.addEventListener('click', (e) => {
      const rect = songProgressTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      if (featuredSongAudio.duration) featuredSongAudio.currentTime = ratio * featuredSongAudio.duration;
    });

    featuredSongAudio.addEventListener('timeupdate', () => {
      if (featuredSongAudio.duration) {
        const pct = (featuredSongAudio.currentTime / featuredSongAudio.duration) * 100;
        songProgressFill.style.width = pct + '%';
        songCurrentTimeEl.textContent = formatTime(featuredSongAudio.currentTime);
      }
    });
    bindDurationDisplay(featuredSongAudio, songDurationEl);
    // song finishes on its own -> close overlay, which resumes background music
    featuredSongAudio.addEventListener('ended', closeSongOverlay);
    featuredSongAudio.addEventListener('error', () => {
      console.error('[Featured Song] Failed to load. Check that audio/chinna-thaayaval.mp3 exists.');
    });
  }

});
