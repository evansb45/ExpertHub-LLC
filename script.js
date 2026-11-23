const exploreMenu = document.querySelector('.explore-menu');
const exploreTrigger = document.querySelector('.explore-trigger');
const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');
const backToTop = document.querySelector('.back-to-top');
const getStartedSection = document.querySelector('#get-started');
const signupPulseTarget = document.querySelector('.signup-pulse-target');
const faqItems = document.querySelectorAll('.faq-list details');

function setExplore(open) {
  exploreMenu.classList.toggle('open', open);
  exploreTrigger.setAttribute('aria-expanded', String(open));
}

exploreTrigger.addEventListener('click', (event) => {
  event.stopPropagation();
  setExplore(!exploreMenu.classList.contains('open'));
});

document.addEventListener('click', (event) => {
  if (!exploreMenu.contains(event.target)) setExplore(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setExplore(false);
    exploreTrigger.focus();
  }
});

menuToggle.addEventListener('click', () => {
  const open = primaryNav.classList.toggle('mobile-open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});

primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    primaryNav.classList.remove('mobile-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    setExplore(false);
  });
});

function updateBackToTop() {
  backToTop.classList.toggle('visible', window.scrollY > 500);
}

window.addEventListener('scroll', updateBackToTop, { passive: true });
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
