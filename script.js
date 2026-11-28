/* ============================================
   UNIQUE — Site Scripts
   anticheat.ac inspired interactions
   ============================================ */

// --- Scroll Progress Bar ---
function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  document.getElementById('scrollProgress').style.width = progress + '%';
}

// --- Navbar Scroll Effect ---
function updateNavbar() {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

// --- Mobile Nav Toggle ---
function setupMobileNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    links.classList.toggle('open');
  });

  // Close on link click
  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      links.classList.remove('open');
    });
  });
}

// --- Scroll Animations (Intersection Observer) ---
function setupScrollAnimations() {
  const elements = document.querySelectorAll('[data-animate]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Trigger underline on accent spans in headings
        const accents = entry.target.querySelectorAll('.accent');
        accents.forEach(a => a.classList.add('underline-visible'));

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));

  // Also observe section titles separately for underline
  document.querySelectorAll('.section-title').forEach(title => {
    const titleObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const accents = entry.target.querySelectorAll('.accent');
          accents.forEach(a => a.classList.add('underline-visible'));
          titleObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    titleObserver.observe(title);
  });
}

// --- Animated Stat Counters ---
function setupCounters() {
  const counters = document.querySelectorAll('[data-count]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.getAttribute('data-count'));
        animateCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
  const duration = 1500;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    if (target >= 1000) {
      el.textContent = current.toLocaleString() + '+';
    } else {
      el.textContent = current + (target === 99 ? '%' : '+');
    }

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

// --- ASCII Canvas Background ---
function setupCanvas() {
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  const chars = ['+', 'x', '0', '.', '-', '*', '#', '~'];
  const grid = [];
  const cellSize = 28;
  let mouse = { x: -1000, y: -1000 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    buildGrid();
  }

  function buildGrid() {
    grid.length = 0;
    const cols = Math.ceil(width / cellSize);
    const rows = Math.ceil(height / cellSize);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() > 0.85) {
          grid.push({
            x: c * cellSize + cellSize / 2,
            y: r * cellSize + cellSize / 2,
            char: chars[Math.floor(Math.random() * chars.length)],
            baseAlpha: 0.03 + Math.random() * 0.04,
            alpha: 0,
            targetAlpha: 0,
            phase: Math.random() * Math.PI * 2,
            speed: 0.3 + Math.random() * 0.5
          });
        }
      }
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const scrollY = window.scrollY;

    grid.forEach(cell => {
      const screenY = cell.y - scrollY;

      // Distance from mouse
      const dx = mouse.x - cell.x;
      const dy = mouse.y - screenY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Proximity glow
      const proximity = dist < 180 ? (1 - dist / 180) * 0.25 : 0;

      // Breathing
      const breathe = Math.sin(time * 0.001 * cell.speed + cell.phase) * 0.02;

      cell.targetAlpha = cell.baseAlpha + proximity + breathe;
      cell.alpha += (cell.targetAlpha - cell.alpha) * 0.08;

      if (screenY > -cellSize && screenY < height + cellSize) {
        const isNear = dist < 180;
        ctx.fillStyle = isNear
          ? `rgba(116, 154, 250, ${cell.alpha})`
          : `rgba(246, 247, 248, ${cell.alpha})`;
        ctx.fillText(cell.char, cell.x, screenY);
      }
    });

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  resize();
  requestAnimationFrame(draw);
}

// --- Hero Text Scramble Effect ---
function setupHeroScramble() {
  const accentEl = document.querySelector('.hero-accent');
  if (!accentEl) return;

  const originalText = accentEl.textContent;
  const scrambleChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let iteration = 0;

  const interval = setInterval(() => {
    accentEl.textContent = originalText
      .split('')
      .map((char, index) => {
        if (index < iteration) return originalText[index];
        return scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      })
      .join('');

    if (iteration >= originalText.length) {
      clearInterval(interval);
    }

    iteration += 1 / 3;
  }, 40);
}

// --- Smooth Scroll for Anchor Links ---
function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offset = 80; // navbar height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

// --- Collab Node Animation ---
function setupCollabAnimation() {
  const nodes = document.querySelectorAll('.collab-node');
  if (nodes.length === 0) return;

  let activeIndex = 0;
  setInterval(() => {
    nodes.forEach(n => {
      n.classList.remove('active');
    });
    nodes[activeIndex].classList.add('active');
    activeIndex = (activeIndex + 1) % nodes.length;
  }, 1200);
}

// --- Initialize Everything ---
document.addEventListener('DOMContentLoaded', () => {
  setupCanvas();
  setupMobileNav();
  setupScrollAnimations();
  setupCounters();
  setupHeroScramble();
  setupSmoothScroll();
  setupCollabAnimation();

  window.addEventListener('scroll', () => {
    updateScrollProgress();
    updateNavbar();
  }, { passive: true });

  // Initial state
  updateScrollProgress();
  updateNavbar();
});
