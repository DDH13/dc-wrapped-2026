export function playCardSlideTransition(section, snapshot) {
  const { node, variant, top, left, height, width } = snapshot;
  const layer = document.createElement('div');
  layer.className = 'teaser-card-exit';
  layer.dataset.exit = variant;
  layer.dataset.ground = 'teaser';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;

  // Keep the outgoing text in place even when the next slide has a different header.
  Object.assign(node.style, {
    position: 'absolute', top: top + 'px', left: left + 'px',
    margin: '0', width: width + 'px', height: height + 'px',
  });
  layer.append(node);
  const cleanup = () => layer.remove();
  layer.addEventListener('animationend', cleanup, { once: true });
  section.parentElement.append(layer);
  return cleanup;
}
