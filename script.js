const SPEED = {
  heroP1Seconds: 1.0,
  heroTitleSeconds: 1.0,
  heroP2Seconds: 1.2,
  pauseAfterP1: 120,
  pauseAfterTitle: 120,
  pauseBeforeButtons: 300,
  aboutCharDelay: 20
};


function toggleMenu(force) {
  const menu = document.getElementById("menu-links");
  const icon = document.getElementById("hamburger-btn");
  if (!menu || !icon) return;

  const willOpen = typeof force === "boolean" ? force : !menu.classList.contains("open");
  menu.classList.toggle("open", willOpen);
  icon.classList.toggle("open", willOpen);

  document.body.style.overflow = willOpen ? "hidden" : "";
  icon.setAttribute("aria-expanded", String(willOpen));
  icon.setAttribute("aria-label", willOpen ? "Close menu" : "Open menu");
}

function setupOutsideClickToClose() {
  const menu = document.getElementById("menu-links");
  const icon = document.getElementById("hamburger-btn");
  if (!menu || !icon) return;

  document.addEventListener("click", (e) => {
    const withinMenu = e.target.closest("#menu-links");
    const withinIcon  = e.target.closest("#hamburger-btn");
    if (!withinMenu && !withinIcon && menu.classList.contains("open")) {
      toggleMenu(false);
    }
  });
}

function setupEscToClose() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleMenu(false);
  });
}

function setupMenuLinkClicks() {
  const menu = document.getElementById("menu-links");
  if (!menu) return;
  menu.addEventListener("click", (e) => {
    const link = e.target.closest("a[href^='#']");
    if (link) toggleMenu(false);
  });
}

function setupActiveLinkOnScroll() {
  const headerLinks = Array.from(document.querySelectorAll("#desktop-nav .nav-links a"));
  const mobileLinks = Array.from(document.querySelectorAll("#hamburger-nav .menu-links a"));
  const allLinks = [...headerLinks, ...mobileLinks];
  if (!allLinks.length) return;

  const map = {};
  allLinks.forEach(a => {
    const id = (a.getAttribute("href") || "").replace(/^#/, "");
    if (!id) return;
    (map[id] ||= []).push(a);
  });

  const sections = Array.from(document.querySelectorAll("section[id]"));
  if (!sections.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      allLinks.forEach(a => a.classList.remove("active"));
      (map[id] || []).forEach(a => a.classList.add("active"));
    });
  }, { rootMargin: "-50% 0px -50% 0px", threshold: 0.01 });

  sections.forEach(sec => io.observe(sec));
}

const asciiArtElement    = document.getElementById('ascii-art');
const sectionTextElement = document.querySelector('#profile .section__text');
const sectionTextP1      = document.querySelector('#profile .section__text__p1');
const titleElement       = document.querySelector('#profile .title');
const sectionTextP2      = document.querySelector('#profile .section__text__p2');

function safeHideHeroTextInitially() {
  if (sectionTextElement) {
    sectionTextElement.style.visibility = 'hidden';
    sectionTextElement.style.opacity = '0';
  }
  [sectionTextP1, titleElement, sectionTextP2].forEach(el => {
    if (el) { el.style.visibility = 'hidden'; }
  });
}

function typeLine(element, text, seconds, hideCursorAfter = false, singleLine = false) {
  return new Promise((resolve) => {
    if (!element) return resolve();

    sectionTextElement.style.visibility = 'visible';
    sectionTextElement.style.opacity = '1';

    element.style.visibility = 'visible';
    element.innerHTML = `<span></span>`;
    const span = element.firstElementChild;
    span.textContent = text;

    const steps = Math.max(text.length, 1);

    if (singleLine) {
      span.style.whiteSpace = 'nowrap';
      span.style.overflow = 'hidden';
      span.style.width = '0ch';
      span.style.setProperty('--chars', `${text.length}ch`);
      span.style.animation = `
        typing-ch ${seconds}s steps(${steps}, end) forwards,
        cursor .8s step-end infinite alternate
      `;
    } else {
      span.style.maxWidth = '0';
      span.style.animation = `
        typing ${seconds}s steps(${steps}, end) forwards,
        cursor .8s step-end infinite alternate
      `;
    }

    span.addEventListener('animationend', () => {
      span.style.width = 'auto';
      span.style.maxWidth = 'none';
      span.style.borderRight = 'none';
      if (hideCursorAfter) span.classList.add('cursor-hidden');
      resolve();
    }, { once: true });
  });
}


function matrixReveal(canvas, data, onReveal) {
  const { rows, cls, grp, edge } = data;
  const H = rows.length, W = Math.max(...rows.map(r => r.length));
  const glyphs = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789';
  const randGlyph = () => glyphs[Math.floor(Math.random() * glyphs.length)];
  const ctx = canvas.getContext('2d');
  let cw, rh;
  function resize() {
    const dpr = window.devicePixelRatio || 1, width = canvas.clientWidth;
    cw = width / W; rh = cw * 2.1;
    canvas.style.height = `${rh * H}px`;
    canvas.width = width * dpr; canvas.height = rh * H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `bold ${rh * 0.95}px "VT323", monospace`; ctx.textBaseline = 'top';
  }
  resize(); window.addEventListener('resize', resize);
  const cols = Array.from({ length: W }, () => ({ delay: Math.random() * 900, speed: 0.035 + Math.random() * 0.03 }));
  const phase = {}; const trail = 6; const fadeRows = 12;
  const keep = rows.map((r, y) => { const d = Math.max(0, y - (H - fadeRows)) / fadeRows; return Array.from({ length: W }, () => Math.random() > d * d * 1.1 ? 1 - d * 0.8 : 0); });
  let start = null, typingStarted = false, rain = [];
  const petalGlyphs = '*+x';
  function draw(now) {
    if (start === null) start = now;
    const t = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let x = 0; x < W; x++) {
      const head = (t - cols[x].delay) * cols[x].speed;
      for (let y = 0; y < H; y++) {
        const ch = rows[y][x], k = cls[y][x];
        if (!ch || ch === ' ' || y > head) continue;
        const dist = head - y;
        if (k === 'p') {
          const a = keep[y][x]; if (!a) continue; ctx.globalAlpha = a;
          const drop = rain.find(r => r.x === x && r.y >= y && r.y - y < trail);
          if (dist < trail || drop) {
            const d = dist < trail ? dist : drop.y - y;
            ctx.fillStyle = d < 1 ? '#eaffea' : `rgba(0,255,65,${1 - d / trail * 0.5})`;
            ctx.fillText(randGlyph(), x * cw, y * rh);
          } else { ctx.fillStyle = '#00ff41'; ctx.fillText(ch, x * cw, y * rh); }
        } else {
          ctx.globalAlpha = Math.min(1, dist / 4) * (0.35 + 0.65 * edge[y][x]);
          const g = grp[y][x]; if (!(g in phase)) phase[g] = Math.random() * 6.28;
          const sway = Math.sin(t / 900 + phase[g]) * cw * 0.9;
          const bob = Math.sin(t / 1300 + phase[g]) * rh * 0.15;
          let c = ch;
          if (k === 'f' && edge[y][x] > 0.45 && Math.random() < 0.02) c = petalGlyphs[Math.floor(Math.random() * 3)];
          ctx.fillStyle = k === 'f' ? '#ffd400' : '#b34700';
          ctx.fillText(c, x * cw + sway, y * rh + bob);
        }
      }
    }
    ctx.globalAlpha = 1;
    if (!typingStarted && t > 700) { typingStarted = true; if (onReveal) onReveal(); }
    for (let i = 0; i < 2; i++) {
      const x = Math.floor(Math.random() * W);
      if (rain.length < W * 0.15 && (t - cols[x].delay) * cols[x].speed > H + trail) rain.push({ x, y: 0, speed: 0.45 + Math.random() * 0.45 });
    }
    rain.forEach(r => { r.y += r.speed; }); rain = rain.filter(r => r.y < H + trail);
    requestAnimationFrame(draw);
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cols.forEach(c => { c.delay = -1e6; });
  }
  requestAnimationFrame(draw);
}

const pause = (ms) => new Promise(res => setTimeout(res, ms));

async function triggerTypingEffect() {
  await typeLine(sectionTextP1, "Hello there,", SPEED.heroP1Seconds, true);
  await pause(SPEED.pauseAfterP1);

  await typeLine(titleElement, "I'm Anushcka", SPEED.heroTitleSeconds, true);
  await pause(SPEED.pauseAfterTitle);

  rotateRoles(sectionTextP2, [
    "Software Developer",
    "Computer Vision Researcher",
    "Interactive Media Designer"
  ]);
}

function showHeroButtons() {
  const btnContainer = document.querySelector('#profile .btn-container');
  if (btnContainer) {
    btnContainer.style.visibility = 'visible';
    btnContainer.style.opacity = '1';
  }
}

async function rotateRoles(el, roles) {
  if (!el) return;
  el.style.visibility = 'visible';
  el.innerHTML = '<span></span>';
  const span = el.firstElementChild;
  span.style.maxWidth = 'none';
  span.style.animation = 'cursor .8s step-end infinite alternate';
  const blank = '\u200b';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    span.textContent = roles[0];
    showHeroButtons();
    return;
  }

  let i = 0, first = true;
  while (true) {
    const r = roles[i];
    for (let k = 1; k <= r.length; k++) { span.textContent = r.slice(0, k); await pause(55); }
    if (first) { first = false; await pause(SPEED.pauseBeforeButtons); showHeroButtons(); }
    await pause(1800);
    for (let k = r.length - 1; k >= 0; k--) { span.textContent = r.slice(0, k) || blank; await pause(28); }
    await pause(350);
    i = (i + 1) % roles.length;
  }
}

function triggerAboutTypingEffect() {
  const aboutTypingElement = document.querySelector('#about-typing .about-line');
  if (!aboutTypingElement) return;

  const content = (aboutTypingElement.textContent || "").trim();
  aboutTypingElement.textContent = '';

  const cursor = document.createElement('span');
  cursor.classList.add('cursor');
  aboutTypingElement.appendChild(cursor);

  let i = 0;
  (function typeNext() {
    if (i < content.length) {
      const textNode = document.createTextNode(content[i]);
      aboutTypingElement.insertBefore(textNode, cursor);
      i++;
      setTimeout(typeNext, SPEED.aboutCharDelay);
    } else {
      cursor.classList.add('cursor-hidden');
    }
  })();
}

function observeAboutSection() {
  const aboutSection = document.querySelector('#about');
  if (!aboutSection) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        triggerAboutTypingEffect();
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  observer.observe(aboutSection);
}

/* Video Lightbox */
window.openVideo = function openVideo(src) {
  const old = document.getElementById('video-lightbox');
  if (old) old.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'video-lightbox';
  wrapper.innerHTML = `
    <div class="vlb-backdrop" data-close></div>
    <div class="vlb-dialog" role="dialog" aria-modal="true" aria-label="Video player">
      <video class="vlb-video" controls autoplay playsinline>
        <source src="${src}" type="video/mp4" />
        Your browser does not support HTML5 video.
      </video>
    </div>
    <button class="vlb-close" id="vlb-close" type="button" aria-label="Close">×</button>
  `;
  document.body.appendChild(wrapper);

  const close = () => {
    document.removeEventListener('keydown', onKey);
    wrapper.remove();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);

  document.getElementById('vlb-close').addEventListener('click', close);
  wrapper.querySelector('.vlb-backdrop').addEventListener('click', close, { capture: true });
};

/* Card previews: play on hover, or when scrolled into view on touch screens */
function autoPlayPreviews() {
  const canHover = window.matchMedia('(hover: hover)').matches;
  const boxes = document.querySelectorAll('.SeasonsOfChange-container');
  const start = (box, v) => {
    const p = v.play();
    if (p) p.then(() => box.classList.add('is-playing')).catch(() => {});
  };
  const stop = (box, v) => {
    box.classList.remove('is-playing');
    v.pause();
    v.currentTime = 0;
  };
  boxes.forEach(box => {
    const v = box.querySelector('video');
    if (!v) return;
    if (canHover) {
      const card = box.closest('.work-card') || box;
      card.addEventListener('mouseenter', () => start(box, v));
      card.addEventListener('mouseleave', () => stop(box, v));
      box.addEventListener('click', () => start(box, v));
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) start(box, v); else stop(box, v);
      }, { threshold: 0.6 }).observe(box);
    }
  });
}



document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu
  const btn = document.getElementById('hamburger-btn');
  if (btn) {
    btn.addEventListener('click', () => toggleMenu());
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') toggleMenu();
    });
  }
  setupOutsideClickToClose();
  setupEscToClose();
  setupMenuLinkClicks();
  setupActiveLinkOnScroll();

  safeHideHeroTextInitially();

  if (asciiArtElement) {
    fetch('portrait.json?v=20261223e')
      .then(res => res.ok ? res.json() : Promise.reject('Failed to load portrait'))
      .then(data => {
        matrixReveal(asciiArtElement, data, triggerTypingEffect);
      })
      .catch(() => {
        // Fallback if file missing
        triggerTypingEffect();
      });
  } else {
    triggerTypingEffect();
  }

  observeAboutSection();
  autoPlayPreviews();
});
