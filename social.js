const stage = document.querySelector('.integration-stage');
const depthItems = stage.querySelectorAll('[data-depth]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const carouselInterval = 4000;

function startCarouselRotation(advanceSlide) {
  let timer = setInterval(advanceSlide, carouselInterval);
  return () => {
    clearInterval(timer);
    timer = setInterval(advanceSlide, carouselInterval);
  };
}

function moveGlassElements(event) {
  if (reduceMotion.matches || window.innerWidth < 901 || event.pointerType === 'touch') return;

  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;

  depthItems.forEach((item) => {
    const depth = Number(item.dataset.depth || 10);
    item.style.translate = `${x * depth}px ${y * depth}px`;
  });
}

function resetGlassElements() {
  depthItems.forEach((item) => item.style.removeProperty('translate'));
}

stage.addEventListener('pointermove', moveGlassElements);
stage.addEventListener('pointerleave', resetGlassElements);

const heroPreview = document.querySelector('.hero-preview');

if (heroPreview) {
  const slides = [...heroPreview.querySelectorAll('.hero-slide')];
  const controls = heroPreview.querySelector('.hero-controls');
  const slideButtons = [...controls.querySelectorAll('.hero-slide-button')];
  let activeSlide = 0;

  function clearFlip() {
    slides.forEach((slide) => slide.classList.remove('is-entering', 'is-leaving'));
  }

  function showSlide(index) {
    const nextSlide = (index + slides.length) % slides.length;
    if (nextSlide === activeSlide) return;

    clearFlip();
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === nextSlide;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.inert = !isActive;
      slideButtons[slideIndex].setAttribute('aria-pressed', String(isActive));
    });
    if (slides[activeSlide].contains(stage)) resetGlassElements();

    if (!reduceMotion.matches) {
      slides[activeSlide].classList.add('is-leaving');
      slides[nextSlide].classList.add('is-entering');
    }
    activeSlide = nextSlide;
  }

  const restartRotation = startCarouselRotation(() => showSlide(activeSlide + 1));
  slideButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      showSlide(index);
      restartRotation();
    });
  });

  heroPreview.addEventListener('animationend', (event) => {
    if (event.animationName === 'hero-flip-in') event.target.classList.remove('is-entering');
    if (event.animationName === 'hero-flip-out') event.target.classList.remove('is-leaving');
  });
  reduceMotion.addEventListener('change', clearFlip);
  controls.hidden = false;
}

document.querySelectorAll('.social-editorial .social-strands').forEach((overlay) => {
  const frame = overlay.parentElement;
  const slide = frame.closest('.hero-slide');
  const phone = frame.querySelector('.iphone-device');
  const strands = Array.from(frame.querySelectorAll('.social-chip'), (card, index) => {
    const track = document.createElementNS(overlay.namespaceURI, 'path');
    const pulse = document.createElementNS(overlay.namespaceURI, 'path');
    track.setAttribute('class', 'social-strand-track');
    pulse.setAttribute('class', 'social-strand-pulse');
    pulse.setAttribute('pathLength', '100');
    pulse.style.animationDelay = `${index * -.23}s`;
    overlay.append(track, pulse);
    return { card, track, pulse };
  });

  function drawStrands() {
    if (slide.matches('.is-entering, .is-leaving')) return;

    const bounds = overlay.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const device = phone.getBoundingClientRect();
    const cards = strands.map(({ card }) => card.getBoundingClientRect());
    strands.forEach(({ track, pulse }, index) => {
      const card = cards[index];
      const fromLeft = card.left + card.width / 2 < device.left + device.width / 2;
      const cardInset = Math.min(18, card.width * .16);
      const deviceInset = Math.min(22, device.width * .21);
      const startX = (fromLeft ? card.right - cardInset : card.left + cardInset) - bounds.left;
      const startY = card.top + card.height / 2 - bounds.top;
      const endX = (fromLeft ? device.left + deviceInset : device.right - deviceInset) - bounds.left;
      const endY = device.top - bounds.top + device.height * (.12 + .76 * startY / bounds.height);
      const bendX = (startX + endX) / 2;
      const curve = `M${startX} ${startY} C${bendX} ${startY} ${bendX} ${endY} ${endX} ${endY}`;
      track.setAttribute('d', curve);
      pulse.setAttribute('d', curve);
    });
  }

  const observer = new ResizeObserver(drawStrands);
  observer.observe(frame);
  observer.observe(phone);
  strands.forEach(({ card }) => observer.observe(card));
  slide.addEventListener('animationend', (event) => {
    if (event.target === slide) requestAnimationFrame(drawStrands);
  });
});

const postSection = document.querySelector('.post-showcase-section');

if (postSection) {
  const postShowcase = postSection.querySelector('.post-showcase');
  const visual = postShowcase.querySelector('.post-showcase-visual');
  const emblems = [...visual.querySelectorAll('.post-showcase-emblem')];
  const paragraphs = [...postShowcase.querySelectorAll('.post-showcase-copy p')];
  const platformPicker = postShowcase.querySelector('.post-showcase-platforms');
  const choices = [...platformPicker.querySelectorAll('button')];
  const arrows = postShowcase.querySelector('.post-showcase-arrows');
  const nextButton = postShowcase.querySelector('.post-showcase-next');
  const nextSource = nextButton.querySelector('source');
  const nextLogo = nextButton.querySelector('img');
  const detail = postShowcase.querySelector('.post-showcase-detail');
  const reviewLabel = detail.querySelector('.post-showcase-label');
  const platformName = detail.querySelector('.post-showcase-name');
  const count = detail.querySelector('.post-showcase-count b');
  const formats = detail.querySelector('.post-showcase-formats');
  let activeIndex = 0;
  let sweep = [];

  function clearSweep() {
    sweep.forEach((animation) => animation.cancel());
    sweep = [];
    emblems.forEach((emblem, index) => { emblem.hidden = index !== activeIndex; });
  }

  function sweepLogos(outgoing, incoming) {
    const frame = postShowcase.getBoundingClientRect();
    const featured = incoming.getBoundingClientRect();
    const preview = nextLogo.getBoundingClientRect();
    const centerX = featured.left + featured.width / 2;
    const centerY = featured.top + featured.height / 2;
    const startX = preview.left + preview.width / 2 - centerX;
    const startY = preview.top + preview.height / 2 - centerY;
    const exitX = -Math.min(frame.width * .28, featured.width * 1.3);
    const exitY = frame.top - centerY - featured.height * .18;
    const leaving = outgoing.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${exitX}px,${exitY}px) scale(.38)`, opacity: 0 }
    ], { duration: 480, easing: 'cubic-bezier(.35,.08,.42,1)', fill: 'both' });
    const arriving = incoming.animate([
      { transform: `translate(${startX}px,${startY}px) scale(${preview.width / featured.width})`, opacity: .5 },
      { transform: 'translate(0,0) scale(1)', opacity: 1 }
    ], { duration: 640, easing: 'cubic-bezier(.22,.66,.32,1)', fill: 'both' });
    const previewFade = nextLogo.animate([
      { transform: 'scale(.72)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1 }
    ], { delay: 180, duration: 280, easing: 'ease-out', fill: 'backwards' });
    sweep = [leaving, arriving, previewFade];
    arriving.onfinish = () => { if (sweep.includes(arriving)) clearSweep(); };
  }

  function showPostPlatform(index) {
    const selected = (index + choices.length) % choices.length;
    if (selected === activeIndex) return;

    clearSweep();
    const outgoing = emblems[activeIndex];
    const incoming = emblems[selected];
    activeIndex = selected;
    incoming.hidden = false;
    if (!reduceMotion.matches && incoming.animate) sweepLogos(outgoing, incoming);
    else outgoing.hidden = true;

    const choice = choices[selected];
    const upcoming = (selected + 1) % choices.length;
    postSection.dataset.platform = choice.dataset.platform;
    paragraphs.forEach((paragraph, paragraphIndex) => paragraph.classList.toggle('is-active', paragraphIndex === selected));
    choices.forEach((button, buttonIndex) => button.setAttribute('aria-pressed', String(buttonIndex === selected)));
    reviewLabel.textContent = choice.dataset.label || 'Publishing to';
    platformName.textContent = choice.getAttribute('aria-label');
    count.textContent = String(selected + 1).padStart(2, '0');
    formats.replaceChildren(...choice.dataset.formats.split('|').map((format) => {
      const label = document.createElement('span');
      label.textContent = format;
      return label;
    }));
    const upcomingEmblem = emblems[upcoming];
    const upcomingLogo = upcomingEmblem.querySelector('img');
    nextSource.srcset = upcomingEmblem.querySelector('source')?.srcset || upcomingLogo.src;
    nextLogo.src = upcomingLogo.src;
    nextButton.setAttribute('aria-label', `Show ${choices[upcoming].getAttribute('aria-label')}`);
  }

  const restartRotation = startCarouselRotation(() => showPostPlatform(activeIndex + 1));
  function selectPostPlatform(index) {
    showPostPlatform(index);
    restartRotation();
  }

  choices.forEach((choice, index) => choice.addEventListener('click', () => selectPostPlatform(index)));
  arrows.querySelector('.post-showcase-prev').addEventListener('click', () => selectPostPlatform(activeIndex - 1));
  arrows.querySelector('.post-showcase-forward').addEventListener('click', () => selectPostPlatform(activeIndex + 1));
  nextButton.addEventListener('click', () => selectPostPlatform(activeIndex + 1));
  reduceMotion.addEventListener('change', clearSweep);

  [arrows, platformPicker, nextButton].forEach((control) => { control.hidden = false; });
}

const showcase = document.querySelector('.integration-showcase');
const platformOptions = [...document.querySelectorAll('.platform-option')];

if (showcase && platformOptions.length) {
  const kickerIcon = showcase.querySelector('.showcase-mini-icon');
  const kickerName = showcase.querySelector('.showcase-kicker b');
  const kickerLabel = showcase.querySelector('.showcase-kicker-label');
  const title = showcase.querySelector('.showcase-copy h3');
  const copy = showcase.querySelector('.showcase-copy > p');
  const features = showcase.querySelector('.showcase-capabilities');
  const statusTitle = showcase.querySelector('.showcase-status b');
  const status = showcase.querySelector('.showcase-status small');
  const count = showcase.querySelector('.showcase-count b');
  const featuredLogo = showcase.querySelector('.featured-platform-logo');
  const progress = showcase.querySelector('.showcase-progress i');
  let activeIndex = 0;

  function restartProgress() {
    progress.style.animation = 'none';
    void progress.offsetWidth;
    progress.style.removeProperty('animation');
  }

  function showPlatform(index) {
    activeIndex = (index + platformOptions.length) % platformOptions.length;
    const option = platformOptions[activeIndex];
    const platform = option.dataset.platform;

    platformOptions.forEach((item, itemIndex) => {
      const active = itemIndex === activeIndex;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });

    showcase.dataset.platform = platform;
    count.textContent = option.dataset.number;
    kickerName.textContent = option.dataset.name;
    kickerLabel.textContent = option.dataset.kicker || 'integration';
    title.textContent = option.dataset.title;
    copy.textContent = option.dataset.copy;
    statusTitle.textContent = option.dataset.statusTitle || 'Connected and active';
    status.textContent = option.dataset.status;
    features.setAttribute('aria-label', `${option.dataset.name} capabilities`);
    features.replaceChildren(...option.dataset.features.split('|').map((feature) => {
      const span = document.createElement('span');
      span.textContent = feature;
      return span;
    }));

    const logo = option.dataset.logo;
    const picture = option.querySelector('picture');
    const mark = option.dataset.mark || '';
    const iconStyle = logo || picture ? 'platform-image' : platform;
    kickerIcon.className = `showcase-mini-icon ${iconStyle}`;
    featuredLogo.className = `featured-platform-logo ${iconStyle}`;
    if (picture) {
      kickerIcon.replaceChildren(picture.cloneNode(true));
      featuredLogo.replaceChildren(picture.cloneNode(true));
    } else if (logo) {
      kickerIcon.innerHTML = `<img src="${logo}" alt="">`;
      featuredLogo.innerHTML = `<img src="${logo}" alt="">`;
    } else {
      kickerIcon.textContent = mark;
      featuredLogo.textContent = mark;
    }
    showcase.classList.remove('is-switching');
    void showcase.offsetWidth;
    showcase.classList.add('is-switching');
    restartProgress();
  }

  progress.style.setProperty('--carousel-interval', `${carouselInterval}ms`);
  showPlatform(0);
  const restartRotation = startCarouselRotation(() => showPlatform(activeIndex + 1));
  platformOptions.forEach((option, index) => {
    option.addEventListener('click', () => {
      showPlatform(index);
      restartRotation();
    });
  });
}
