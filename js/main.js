const init = () => {
  const prefersReducedMotion = Boolean(window.prefersReducedMotion);
  const body = document.body;
  body.style.opacity = '0';
  body.style.transition = 'opacity 0.6s ease-in-out';

  const reveal = () => {
    body.style.opacity = '1';
  };

  const safeTrack = (payload = {}) => {
    if (window.trackEvent) {
      window.trackEvent(payload);
    }
  };
  const initReveal = (selectors) => {
    const items = document.querySelectorAll(selectors);
    items.forEach((item) => item.classList.add('reveal-on-scroll'));
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    items.forEach((item) => observer.observe(item));
  };

  const createLoader = () => {
    const loader = document.createElement('div');
    loader.id = 'loader';
    loader.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100vh;
      background: linear-gradient(45deg, #333, #555); display: flex;
      justify-content: center; align-items: center; z-index: 9999;
      opacity: 1; transition: opacity 0.6s ease-out;
    `;
    loader.innerHTML = '<div style="border: 8px solid #f3f3f3; border-top: 8px solid #3498db; border-radius: 50%; width: 60px; height: 60px; animation: spin 2s linear infinite;"></div><style>@keyframes spin {0% {transform: rotate(0deg);} 100% {transform: rotate(360deg);}}</style>';
    return loader;
  };

  if (prefersReducedMotion) {
    reveal();
  } else {
    const loader = createLoader();
    body.prepend(loader);
    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.style.opacity = '0';
        reveal();
        setTimeout(() => loader.remove(), 600);
      }, 1200);
    });
  }

  const toggleMenu = document.querySelector('.toggle-menu');
  const navUl = document.querySelector('nav ul');
  if (toggleMenu && navUl) {
    const closeMenu = () => {
      navUl.classList.remove('open');
      toggleMenu.setAttribute('aria-expanded', 'false');
    };
    toggleMenu.setAttribute('role', 'button');
    toggleMenu.setAttribute('aria-expanded', 'false');
    toggleMenu.setAttribute('aria-label', 'Toggle navigation');
    toggleMenu.addEventListener('click', () => {
      const expanded = toggleMenu.getAttribute('aria-expanded') === 'true';
      navUl.classList.toggle('open');
      toggleMenu.setAttribute('aria-expanded', String(!expanded));
      safeTrack({
        category: 'navigation',
        action: 'menu-toggle',
        label: expanded ? 'close' : 'open',
      });
    });
    document.addEventListener('click', (event) => {
      if (!navUl.contains(event.target) && !toggleMenu.contains(event.target)) {
        closeMenu();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  }

  const smoothLinks = document.querySelectorAll('a[href^="#"]');
  smoothLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') {
        return;
      }
      const target = document.querySelector(href);
      if (!target) {
        return;
      }
      event.preventDefault();
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        navUl?.classList.remove('open');
        toggleMenu?.setAttribute('aria-expanded', 'false');
      }
    });
  });

  const homeLanding = document.querySelector('.landing');
  const bullets = document.querySelectorAll('.landing .bullets li');
  const arrows = document.querySelectorAll('.change-background');
  let currentSlide = 1;
  arrows.forEach((arrow) => {
    arrow.setAttribute('role', 'button');
    arrow.setAttribute('tabindex', '0');
  });
  bullets.forEach((bullet) => {
    bullet.setAttribute('role', 'button');
    bullet.setAttribute('tabindex', '0');
  });
  const formatSlideIndex = (index) => String(index).padStart(2, '0');

  const slideBackground = (index) => {
    if (!homeLanding) return;
    homeLanding.style.backgroundImage = `url('images/shuffle-${formatSlideIndex(index)}.jpg')`;
    bullets.forEach((bullet, idx) => bullet.classList.toggle('active', idx === index - 1));
  };

  arrows.forEach((arrow, idx) => {
    const moveSlide = () => {
      const direction = idx === 0 ? 'prev' : 'next';
      currentSlide += idx === 0 ? -1 : 1;
      if (currentSlide > 3) currentSlide = 1;
      if (currentSlide < 1) currentSlide = 3;
      slideBackground(currentSlide);
      safeTrack({ category: 'hero', action: 'slider-arrow', label: direction });
    };
    arrow.addEventListener('click', moveSlide);
    arrow.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        moveSlide();
      }
    });
  });

  bullets.forEach((bullet, idx) => {
    const selectSlide = () => {
      currentSlide = idx + 1;
      slideBackground(currentSlide);
      safeTrack({ category: 'hero', action: 'slider-bullet', label: `Bullet ${idx + 1}` });
    };
    bullet.addEventListener('click', selectSlide);
    bullet.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectSlide();
      }
    });
  });

  slideBackground(currentSlide);
  if (!prefersReducedMotion) {
    setInterval(() => {
      currentSlide++;
      if (currentSlide > 3) currentSlide = 1;
      slideBackground(currentSlide);
    }, 5000);
  }

  const shuffleLis = document.querySelectorAll('.shuffle li');
  const imgsBoxes = document.querySelectorAll('.imgs-container .box');
  shuffleLis.forEach((li) => {
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    const applyFilter = () => {
      shuffleLis.forEach((item) => item.classList.remove('active'));
      li.classList.add('active');
      const filter = li.textContent.toLowerCase();
      imgsBoxes.forEach((box) => {
        const tag = box.querySelector('.caption p')?.textContent.toLowerCase() || 'all';
        box.style.display = !filter || filter === 'all' || tag.includes(filter) ? 'block' : 'none';
      });
    };
    li.addEventListener('click', applyFilter);
    li.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        applyFilter();
      }
    });
  });

  const statsNumbers = document.querySelectorAll('.stats .number');
  const progressSpans = document.querySelectorAll('.our-skills .prog span');
  const skillsSection = document.querySelector('.our-skills');
  const statsSection = document.querySelector('.stats');
  const animateStats = () => {
    statsNumbers.forEach((num) => {
      const goal = parseInt(num.dataset.goal || num.textContent.replace(/[^\d]/g, ''), 10);
      let count = 0;
      const step = Math.max(1, Math.round(goal / 40));
      const timer = setInterval(() => {
        count += step;
        if (count >= goal) {
          num.textContent = goal.toLocaleString('en-US');
          clearInterval(timer);
        } else {
          num.textContent = count.toLocaleString('en-US');
        }
      }, 25);
    });
  };
  const animateSkills = () => {
    progressSpans.forEach((span) => {
      span.style.width = span.dataset.progress;
    });
  };

  if ('IntersectionObserver' in window) {
    if (statsSection) {
      const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStats();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      statsObserver.observe(statsSection);
    }
    if (skillsSection) {
      const skillsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateSkills();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      skillsObserver.observe(skillsSection);
    }
  } else {
    animateStats();
    animateSkills();
  }

  initReveal('.srv-box, .portfolio .box, .pricing .plan, .our-skills .content, .stats .box');
};

document.addEventListener('DOMContentLoaded', init);
