const stage = document.querySelector('.integration-stage');
const depthItems = document.querySelectorAll('[data-depth]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function moveGlassElements(event) {
  if (reduceMotion.matches || window.innerWidth < 901) return;

  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;

  depthItems.forEach((item) => {
    const depth = Number(item.dataset.depth || 10);
    const baseTransform = item.classList.contains('glass-hub')
      ? 'translate(-50%, -50%) rotateY(-3deg) rotateZ(-.5deg)'
      : item.classList.contains('alert-top')
        ? 'rotate(2deg)'
        : item.classList.contains('alert-bottom')
          ? 'rotate(-3deg)'
          : '';

    item.style.transform = `${baseTransform} translate3d(${x * depth}px, ${y * depth}px, 0)`;
  });
}

function resetGlassElements() {
  depthItems.forEach((item) => item.style.removeProperty('transform'));
}

stage.addEventListener('pointermove', moveGlassElements);
stage.addEventListener('pointerleave', resetGlassElements);
