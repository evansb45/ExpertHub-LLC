const exploreMenu = document.querySelector('.explore-menu');
const exploreTrigger = document.querySelector('.explore-trigger');
const explorePanel = document.querySelector('#explore-dropdown');
const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');
const mobileNavigation = window.matchMedia('(max-width: 960px)');
const backToTop = document.querySelector('.back-to-top');
const protectedPreviews = [...document.querySelectorAll('.business-illustration, #social')];
const getStartedSection = document.querySelector('#get-started');
const signupPulseTarget = document.querySelector('.signup-pulse-target');
const faqItems = document.querySelectorAll('.faq-list details');

function setExplore(open) {
  explorePanel.hidden = !open;
  exploreTrigger.setAttribute('aria-expanded', String(open));
}

function setMobileNavigation(open) {
  primaryNav.classList.toggle('mobile-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (!open) setExplore(false);
}

exploreTrigger.addEventListener('click', () => {
  setExplore(explorePanel.hidden);
});

menuToggle.addEventListener('click', () => {
  setMobileNavigation(!primaryNav.classList.contains('mobile-open'));
});

function dismissNavigation(event) {
  const target = event.target;
  if (primaryNav.classList.contains('mobile-open') && !primaryNav.contains(target) && !menuToggle.contains(target)) {
    const focusInside = primaryNav.contains(document.activeElement);
    setMobileNavigation(false);
    if (focusInside) menuToggle.focus({ preventScroll: true });
  } else if (!explorePanel.hidden && !exploreMenu.contains(target)) {
    const focusInside = explorePanel.contains(document.activeElement);
    setExplore(false);
    if (focusInside) exploreTrigger.focus({ preventScroll: true });
  }
}

document.addEventListener('click', dismissNavigation);
document.addEventListener('focusin', dismissNavigation);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || event.defaultPrevented) return;

  if (!explorePanel.hidden) {
    setExplore(false);
    exploreTrigger.focus();
  } else if (primaryNav.classList.contains('mobile-open')) {
    setMobileNavigation(false);
    menuToggle.focus();
  } else {
    return;
  }
  event.preventDefault();
});

mobileNavigation.addEventListener('change', () => setMobileNavigation(false));

primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (link.target === '_blank' && document.activeElement === link) {
      const returnTo = primaryNav.classList.contains('mobile-open') ? menuToggle : exploreTrigger;
      returnTo.focus({ preventScroll: true });
    }
    setMobileNavigation(false);
  });
});

function updateBackToTop() {
  const buttonStyle = getComputedStyle(backToTop);
  const buttonBottom = window.innerHeight - parseFloat(buttonStyle.bottom);
  const buttonRight = document.documentElement.clientWidth - parseFloat(buttonStyle.right);
  const buttonTop = buttonBottom - backToTop.offsetHeight;
  const buttonLeft = buttonRight - backToTop.offsetWidth;
  const previewBehindButton = protectedPreviews.some((preview) => {
    const bounds = preview.getBoundingClientRect();
    return bounds.top < buttonBottom && bounds.bottom > buttonTop && bounds.left < buttonRight && bounds.right > buttonLeft;
  });
  backToTop.classList.toggle('visible', window.scrollY > 500 && !previewBehindButton);
}

window.addEventListener('scroll', updateBackToTop, { passive: true });
window.addEventListener('resize', updateBackToTop);
updateBackToTop();

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

let signupSpotlightRequested = false;
let signupSpotlightTimer;

function spotlightSignupButton() {
  clearTimeout(signupSpotlightTimer);
  signupPulseTarget.classList.remove('spotlight');
  void signupPulseTarget.offsetWidth;
  signupPulseTarget.classList.add('spotlight');
  signupSpotlightTimer = setTimeout(() => {
    signupPulseTarget.classList.remove('spotlight');
  }, 5500);
}

document.querySelectorAll('a[href="#get-started"]').forEach((link) => {
  link.addEventListener('click', () => {
    signupSpotlightRequested = true;
  });
});

if (window.location.hash === '#get-started') {
  signupSpotlightRequested = true;
}

const getStartedObserver = new IntersectionObserver((entries) => {
  if (signupSpotlightRequested && entries[0].isIntersecting) {
    signupSpotlightRequested = false;
    spotlightSignupButton();
  }
}, { threshold: 0.3 });

getStartedObserver.observe(getStartedSection);

window.addEventListener('hashchange', () => {
  if (window.location.hash === '#get-started') {
    signupSpotlightRequested = true;
    if (getStartedSection.getBoundingClientRect().top < window.innerHeight) spotlightSignupButton();
  }
});

faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;

    faqItems.forEach((otherItem) => {
      if (otherItem !== item) otherItem.open = false;
    });
  });
});

function initTypewriter(element, { interval = 90, onlyInView = false } = {}) {
  if (!element) return;

  const message = element.textContent.replace(/\s+/g, ' ').trim();
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const accessibleCopy = document.createElement('span');
  accessibleCopy.className = 'typewriter-accessible';
  accessibleCopy.textContent = message;
  const animatedCopy = document.createElement('span');
  animatedCopy.setAttribute('aria-hidden', 'true');
  const typed = document.createTextNode('');
  const pending = document.createElement('span');
  pending.className = 'typewriter-pending';
  animatedCopy.append(typed, pending);
  element.classList.add('typewriter');
  element.replaceChildren(accessibleCopy, animatedCopy);

  let inView = !onlyInView;
  let timer;

  function render(length) {
    typed.data = message.slice(0, length);
    pending.textContent = message.slice(length);
  }

  function type(length) {
    render(length);
    const complete = length === message.length;
    timer = window.setTimeout(() => type(complete ? 0 : length + 1), complete ? 3000 : interval);
  }

  function syncMotion() {
    window.clearTimeout(timer);
    if (!inView || motionPreference.matches) render(message.length);
    else type(0);
  }

  if (onlyInView) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(element);
  }

  motionPreference.addEventListener('change', syncMotion);
  syncMotion();
}

initTypewriter(document.querySelector('.hero-tagline'));
initTypewriter(document.querySelector('#ai-productivity .ai-message > span'), { interval: 60, onlyInView: true });
