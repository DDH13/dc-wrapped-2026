export function playCardSlideTransition(section, snapshot) {
  const layer = document.createElement('div');
  layer.className = 'teaser-card-exit';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.append(snapshot.node);
  section.append(layer);
  const progress = section.closest('.stage').querySelector('.progress');
  let elapsed = 0;
  let previous = performance.now();
  let frame;
  const cleanup = () => {
    cancelAnimationFrame(frame);
    layer.remove();
  };
  function draw(now) {
    if (!progress.classList.contains('paused') && !document.hidden) elapsed += now - previous;
    previous = now;
    const time = Math.min(1, elapsed / 650);
    layer.style.transform = 'translateX(' + (time * time * 120) + '%)';
    if (time < 1) frame = requestAnimationFrame(draw);
    else cleanup();
  }
  draw(performance.now());
  return cleanup;
}
