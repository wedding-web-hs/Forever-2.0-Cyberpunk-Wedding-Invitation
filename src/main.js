import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_DATA, buildIcsContent } from './data/weddingData.js';
import { WeddingSceneController } from './scene/weddingScene.js';
import { InteractiveCardController } from './scene/interactiveCard.js';
import { WeddingMusicEngine } from './audio/musicEngine.js';

gsap.registerPlugin(ScrollTrigger);

const RSVP_STORAGE_KEY = 'forever20_wedding_rsvp_v1';

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  gsap.killTweensOf(toast);
  gsap.fromTo(
    toast,
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }
  );
  gsap.to(toast, {
    opacity: 0,
    y: 8,
    delay: 2.6,
    duration: 0.35,
    onComplete: () => {
      toast.hidden = true;
    },
  });
}

function renderLoveStory() {
  const container = document.getElementById('story-timeline');
  if (!container) return;
  container.innerHTML = WEDDING_DATA.loveStory
    .map(
      (item) => `
      <article class="story-card holo-surface reveal-up">
        <div class="story-meta">
          <span class="panel-tag">${item.chapter}</span>
          <span class="story-location">${item.location}</span>
        </div>
        <div class="story-year">${item.year}</div>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </article>
    `
    )
    .join('');
}

function renderScheduleDay(dayId) {
  const day =
    WEDDING_DATA.scheduleDays.find((d) => d.id === dayId) || WEDDING_DATA.scheduleDays[0];
  const heading = document.getElementById('schedule-date-heading');
  const badge = document.querySelector('#schedule-day-banner .day-badge');
  const grid = document.getElementById('schedule-grid');
  if (!grid || !day) return;

  if (heading) heading.textContent = day.dateLabel;
  if (badge) {
    badge.textContent =
      day.id === 'saturday'
        ? 'MAIN CEREMONY & RECEPTION'
        : day.id === 'friday'
          ? 'WEEKEND KICKOFF'
          : 'SUNDAY FAREWELL';
  }

  grid.innerHTML = day.events
    .map(
      (ev) => `
      <article class="schedule-card holo-surface">
        <div class="schedule-card-top">
          <span class="schedule-time">${ev.time}</span>
          <span class="schedule-tag">${ev.tag}</span>
        </div>
        <h4>${ev.title}</h4>
        <div class="schedule-loc">${ev.location}</div>
        <p>${ev.description}</p>
      </article>
    `
    )
    .join('');

  gsap.fromTo(
    grid.children,
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: 'power2.out' }
  );
}

function setupScheduleTabs() {
  const tabs = document.querySelectorAll('.schedule-tab');
  renderScheduleDay('saturday');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderScheduleDay(tab.dataset.day);
    });
  });
}

function setupGalleryAndLightbox() {
  const grid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTag = document.getElementById('lb-tag');
  const lbTitle = document.getElementById('lb-title');
  const lbCaption = document.getElementById('lb-caption');
  const closeBtn = document.getElementById('lb-close');
  const prevBtn = document.getElementById('lb-prev');
  const nextBtn = document.getElementById('lb-next');

  if (!grid || !lightbox) return;

  let currentIdx = 0;

  grid.innerHTML = WEDDING_DATA.photos
    .map(
      (photo, idx) => `
      <article class="photo-card tilt-card reveal-up" tabindex="0" data-index="${idx}" role="button" aria-label="View ${photo.title}">
        <div class="photo-frame">
          <img src="${photo.src}" alt="${photo.title} — ${photo.caption}" loading="lazy" />
          <div class="photo-holo-sheen" aria-hidden="true"></div>
        </div>
        <div class="photo-caption">
          <span class="panel-tag">${photo.frameTag}</span>
          <h3>${photo.title}</h3>
          <p>${photo.caption}</p>
        </div>
      </article>
    `
    )
    .join('');

  const showPhoto = (index) => {
    currentIdx = (index + WEDDING_DATA.photos.length) % WEDDING_DATA.photos.length;
    const p = WEDDING_DATA.photos[currentIdx];
    lbImg.src = p.src;
    lbImg.alt = `${p.title} — ${p.caption}`;
    lbTag.textContent = p.frameTag;
    lbTitle.textContent = p.title;
    lbCaption.textContent = p.caption;
  };

  const openLightbox = (index) => {
    showPhoto(index);
    lightbox.hidden = false;
    gsap.fromTo(
      lightbox.querySelector('.lb-figure'),
      { opacity: 0, scale: 0.94 },
      { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }
    );
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
  };

  grid.querySelectorAll('.photo-card').forEach((card) => {
    const idx = Number(card.dataset.index);
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  closeBtn?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => showPhoto(currentIdx - 1));
  nextBtn?.addEventListener('click', () => showPhoto(currentIdx + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentIdx - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIdx + 1);
  });
}

function setupCountdown() {
  const targetMs = new Date(WEDDING_DATA.date.iso).getTime();
  const circumference = 2 * Math.PI * 52; // r=52 in SVG viewBox

  const els = {
    days: document.getElementById('cd-days'),
    hours: document.getElementById('cd-hours'),
    minutes: document.getElementById('cd-minutes'),
    seconds: document.getElementById('cd-seconds'),
    ringDays: document.getElementById('ring-days'),
    ringHours: document.getElementById('ring-hours'),
    ringMinutes: document.getElementById('ring-minutes'),
    ringSeconds: document.getElementById('ring-seconds'),
  };

  const setRing = (el, ratio) => {
    if (!el) return;
    const clamped = Math.max(0.02, Math.min(1, ratio));
    el.style.strokeDashoffset = `${circumference * (1 - clamped)}`;
  };

  let lastSec = -1;

  const tick = () => {
    const now = Date.now();
    const diff = Math.max(0, targetMs - now);

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (els.days) els.days.textContent = String(days).padStart(3, '0');
    if (els.hours) els.hours.textContent = String(hours).padStart(2, '0');
    if (els.minutes) els.minutes.textContent = String(minutes).padStart(2, '0');
    if (els.seconds) els.seconds.textContent = String(seconds).padStart(2, '0');

    setRing(els.ringDays, Math.min(1, days / 365));
    setRing(els.ringHours, hours / 24);
    setRing(els.ringMinutes, minutes / 60);
    setRing(els.ringSeconds, seconds / 60);

    if (seconds !== lastSec && els.seconds) {
      lastSec = seconds;
      gsap.fromTo(
        els.seconds,
        { scale: 1.12, color: '#FF4FCB' },
        { scale: 1, color: '#F4F6FC', duration: 0.4, ease: 'power2.out' }
      );
    }
  };

  tick();
  setInterval(tick, 1000);
}

function setupInteractiveTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function setupVenueUtilities() {
  const copyBtn = document.getElementById('copy-address-btn');
  copyBtn?.addEventListener('click', async () => {
    const addr = `${WEDDING_DATA.venue.name}, ${WEDDING_DATA.venue.fullAddress}`;
    try {
      await navigator.clipboard.writeText(addr);
      showToast('Venue address copied to clipboard');
    } catch {
      showToast(WEDDING_DATA.venue.fullAddress);
    }
  });

  const icsBtn = document.getElementById('download-ics-btn');
  icsBtn?.addEventListener('click', () => {
    const blob = new Blob([buildIcsContent()], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Aria-and-Julian-Forever-2.0.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Wedding calendar invitation downloaded');
  });
}

function setupRSVP(sceneCtrl) {
  const form = document.getElementById('rsvp-form');
  const mealSelect = document.getElementById('rsvp-meal');
  const attendingBox = document.getElementById('attending-details');
  const guestsField = document.getElementById('guests-count-field');
  const errEl = document.getElementById('rsvp-error');
  const confBox = document.getElementById('rsvp-confirmation');
  const confHeading = document.getElementById('conf-heading');
  const confSummary = document.getElementById('conf-summary');
  const confPass = document.getElementById('conf-pass-card');
  const editBtn = document.getElementById('edit-rsvp-btn');
  const burstBtn = document.getElementById('burst-celebrate-btn');

  if (!form) return;

  if (mealSelect) {
    mealSelect.innerHTML = WEDDING_DATA.meals
      .map((meal) => `<option value="${meal}">${meal}</option>`)
      .join('');
  }

  const syncAttendanceVisibility = () => {
    const val = form.querySelector('input[name="attendance"]:checked')?.value;
    const isAttending = val === 'accepts';
    if (attendingBox) attendingBox.hidden = !isAttending;
    if (guestsField) guestsField.style.display = isAttending ? 'flex' : 'none';
  };

  form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
    radio.addEventListener('change', syncAttendanceVisibility);
  });

  const renderConfirmation = (data) => {
    form.hidden = true;
    confBox.hidden = false;

    const accepted = data.attendance === 'accepts';
    confHeading.textContent = accepted
      ? `See you under the glass canopy, ${data.name}!`
      : `We will miss you dearly, ${data.name}`;

    confSummary.textContent = accepted
      ? `Your holographic guest pass is locked for Saturday, June 19, 2027. Confirmation code: ${data.code}.`
      : 'Thank you for letting Aria & Julian know. Your warm wishes mean the world to us.';

    confPass.innerHTML = accepted
      ? `
        <div class="pass-row"><span>GUEST(S)</span><strong>${data.name} (${data.guests} ${Number(data.guests) === 1 ? 'Guest' : 'Guests'})</strong></div>
        <div class="pass-row"><span>PASS ID</span><strong>${data.code}</strong></div>
        <div class="pass-row"><span>EVENTS</span><strong>${data.events.length ? data.events.join(', ') : 'Saturday Ceremony & Reception'}</strong></div>
        <div class="pass-row"><span>ENTRÉE SELECTION</span><strong>${data.meal}</strong></div>
        <div class="pass-row"><span>DIETARY NOTES</span><strong>${data.dietary || 'None noted'}</strong></div>
        <div class="pass-row"><span>DANCE FLOOR REQUEST</span><strong>${data.song || 'Surprise us!'}</strong></div>
      `
      : `
        <div class="pass-row"><span>GUEST(S)</span><strong>${data.name}</strong></div>
        <div class="pass-row"><span>STATUS</span><strong>Regretfully Declines</strong></div>
        <div class="pass-row"><span>EMAIL</span><strong>${data.email}</strong></div>
        <div class="pass-row"><span>MESSAGE</span><strong>${data.note || 'Sent with love'}</strong></div>
      `;

    gsap.fromTo(
      confBox,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
    );
  };

  // Restore saved RSVP if returning guest
  try {
    const saved = localStorage.getItem(RSVP_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.name) {
        renderConfirmation(parsed);
      }
    }
  } catch {
    // Ignore storage issues
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errEl.hidden = true;

    const name = document.getElementById('rsvp-name').value.trim();
    const email = document.getElementById('rsvp-email').value.trim();
    const attendance = form.querySelector('input[name="attendance"]:checked')?.value || 'accepts';
    const guests = document.getElementById('rsvp-guests').value;
    const events = Array.from(form.querySelectorAll('input[name="events"]:checked')).map(
      (c) => c.value
    );
    const meal = mealSelect?.value || WEDDING_DATA.meals[0];
    const dietary = document.getElementById('rsvp-dietary').value.trim();
    const song = document.getElementById('rsvp-song').value.trim();
    const note = document.getElementById('rsvp-note').value.trim();

    if (!name || !email || !email.includes('@')) {
      errEl.textContent = 'Please provide your full name and a valid email address.';
      errEl.hidden = false;
      return;
    }

    const payload = {
      name,
      email,
      attendance,
      guests,
      events,
      meal,
      dietary,
      song,
      note,
      code: `AJ-${Math.random().toString(36).substring(2, 6).toUpperCase()}-27`,
      submittedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage failure
    }

    renderConfirmation(payload);
    sceneCtrl.triggerCelebrationBurst();
    showToast('RSVP confirmed — Guest Pass generated');
  });

  editBtn?.addEventListener('click', () => {
    confBox.hidden = true;
    form.hidden = false;
    try {
      const saved = JSON.parse(localStorage.getItem(RSVP_STORAGE_KEY) || '{}');
      if (saved.name) document.getElementById('rsvp-name').value = saved.name;
      if (saved.email) document.getElementById('rsvp-email').value = saved.email;
      if (saved.guests) document.getElementById('rsvp-guests').value = saved.guests;
      if (saved.dietary) document.getElementById('rsvp-dietary').value = saved.dietary;
      if (saved.song) document.getElementById('rsvp-song').value = saved.song;
      if (saved.note) document.getElementById('rsvp-note').value = saved.note;
      if (saved.meal && mealSelect) mealSelect.value = saved.meal;
      const radio = form.querySelector(`input[name="attendance"][value="${saved.attendance}"]`);
      if (radio) radio.checked = true;
      syncAttendanceVisibility();
    } catch {
      // Ignore
    }
  });

  burstBtn?.addEventListener('click', () => {
    sceneCtrl.triggerCelebrationBurst();
  });
}

function setupMusicUI(music) {
  const playBtn = document.getElementById('music-play-btn');
  const playIcon = document.getElementById('music-play-icon');
  const trackName = document.getElementById('music-track-name');
  const trackSub = document.getElementById('music-track-sub');
  const nextBtn = document.getElementById('music-next-btn');
  const muteBtn = document.getElementById('music-mute-btn');
  const volumeSlider = document.getElementById('music-volume');
  const bars = Array.from(document.querySelectorAll('#music-visualizer span'));

  const syncUI = (state) => {
    if (playIcon) playIcon.textContent = state.isPlaying ? '❚❚' : '▶';
    if (trackName) trackName.textContent = state.track.name;
    if (trackSub) {
      trackSub.textContent = state.isPlaying
        ? state.isMuted
          ? 'Muted • Click speaker to unmute'
          : state.track.subtitle
        : 'Click play for ambient synth';
    }
    if (muteBtn) muteBtn.textContent = state.isMuted || state.volume === 0 ? '🔇' : '🔊';
  };

  music.onStateChange = syncUI;
  syncUI({
    isPlaying: music.isPlaying,
    isMuted: music.isMuted,
    volume: music.volume,
    track: music.currentTrack,
  });

  playBtn?.addEventListener('click', () => music.togglePlay());
  nextBtn?.addEventListener('click', () => music.nextTrack());
  muteBtn?.addEventListener('click', () => music.toggleMute());
  volumeSlider?.addEventListener('input', (e) => music.setVolume(e.target.value));

  const updateBars = () => {
    const levels = music.getVisualizerLevels(bars.length);
    bars.forEach((bar, i) => {
      const h = Math.round(3 + levels[i] * 12);
      bar.style.height = `${h}px`;
    });
    requestAnimationFrame(updateBars);
  };
  updateBars();
}

function setupScrollAnimations(sceneCtrl) {
  ScrollTrigger.create({
    trigger: '#invitation-main',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.4,
    onUpdate: (self) => {
      sceneCtrl.setScrollProgress(self.progress);
    },
  });

  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      }
    );
  });

  // Periodic subtle glitch shimmer on section eyebrows
  const glitchNodes = Array.from(document.querySelectorAll('.glitch-subtle'));
  setInterval(() => {
    if (!glitchNodes.length || document.hidden) return;
    const pick = glitchNodes[Math.floor(Math.random() * glitchNodes.length)];
    pick.classList.add('is-glitching');
    setTimeout(() => pick.classList.remove('is-glitching'), 340);
  }, 3800);
}

function setupNavigation() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');

  menuBtn?.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.hidden = true;
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });
}

function initApp() {
  renderLoveStory();
  setupScheduleTabs();
  setupGalleryAndLightbox();
  setupCountdown();
  setupInteractiveTiltCards();
  setupVenueUtilities();
  setupNavigation();

  const openingOverlay = document.getElementById('opening-overlay');
  const openingCtaStage = document.getElementById('opening-cta-stage');
  const enterBtn = document.getElementById('enter-invitation-btn');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');
  const closingReplayBtn = document.getElementById('closing-replay-btn');
  const introAudioToggle = document.getElementById('intro-audio-toggle');

  const music = new WeddingMusicEngine();
  setupMusicUI(music);

  const sceneCtrl = new WeddingSceneController(document.getElementById('bg-webgl'), {
    onOpeningReady: () => {
      openingCtaStage?.classList.add('is-visible');
      openingCtaStage?.setAttribute('aria-hidden', 'false');
    },
  });

  const cardCanvas = document.getElementById('interactive-card-canvas');
  const sideBadge = document.getElementById('card-side-badge');
  const cardCtrl = new InteractiveCardController(cardCanvas, (flipped) => {
    if (sideBadge) sideBadge.textContent = flipped ? 'CEREMONY PASS' : 'FRONT CREST';
  });

  document.getElementById('flip-card-btn')?.addEventListener('click', () => cardCtrl.flip());
  document.getElementById('reset-card-btn')?.addEventListener('click', () => cardCtrl.resetView());

  setupRSVP(sceneCtrl);
  setupScrollAnimations(sceneCtrl);

  const unlockMainInvitation = (withTransition = true) => {
    if (introAudioToggle?.checked && !music.isPlaying) {
      music.play().catch(() => {});
    }
    openingOverlay?.classList.add('is-hidden');
    document.body.classList.remove('intro-locked');

    if (withTransition) {
      sceneCtrl.enterInvitation(() => {
        ScrollTrigger.refresh();
      });
    } else {
      sceneCtrl.skipToMain();
      ScrollTrigger.refresh();
    }

    gsap.fromTo(
      '.hero-content > *',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, delay: 0.25, ease: 'power2.out' }
    );
  };

  enterBtn?.addEventListener('click', () => unlockMainInvitation(true));
  skipBtn?.addEventListener('click', () => unlockMainInvitation(false));

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.classList.add('intro-locked');
    openingCtaStage?.classList.remove('is-visible');
    openingCtaStage?.setAttribute('aria-hidden', 'true');
    openingOverlay?.classList.remove('is-hidden');
    sceneCtrl.playOpeningSequence();
  };

  replayBtn?.addEventListener('click', handleReplay);
  closingReplayBtn?.addEventListener('click', handleReplay);

  // Launch the 3D Opening choreography on load
  sceneCtrl.playOpeningSequence();
}

window.addEventListener('DOMContentLoaded', initApp);
