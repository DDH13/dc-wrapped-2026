import { toBlob } from 'html-to-image';

export async function prepareCard(node, filename) {
  await document.fonts.ready;
  if (!node.isConnected) return null;

  // Capture a settled copy while the visible card plays its entrance animation.
  const copy = node.cloneNode(true);
  // cloneNode copies canvas elements without their pixels, including the judge portrait.
  const canvases = copy.querySelectorAll('canvas');
  node.querySelectorAll('canvas').forEach((canvas, index) => {
    canvases[index].getContext('2d').drawImage(canvas, 0, 0);
  });
  copy.classList.add('card-export');
  copy.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, {
    position: 'fixed', left: '0', top: '0', margin: '0', transform: 'translateX(-10000px)',
    width: node.offsetWidth + 'px', height: node.offsetHeight + 'px',
  });
  node.after(copy);
  try {
    const blob = await toBlob(copy, {
      pixelRatio: 2,
      backgroundColor: getComputedStyle(copy).backgroundColor,
      style: { position: 'relative', transform: 'none', maxWidth: 'none', boxSizing: 'border-box' },
      width: copy.offsetWidth,
      height: copy.offsetHeight,
    });
    if (!blob) throw new Error('Card export failed');
    return new File([blob], filename, { type: 'image/png' });
  } finally {
    copy.remove();
  }
}

function download(file) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function shareCard(file, mode = 'share') {
  const payload = { files: [file] };
  if (mode === 'share' && navigator.share) {
    try {
      if (!navigator.canShare || navigator.canShare(payload)) {
        await navigator.share(payload);
        return null;
      }
    } catch (err) {
      if (err.name === 'AbortError') return null;
    }
  }
  download(file);
  return mode === 'share' ? 'Sharing unavailable. Card downloaded.' : 'Image saved.';
}
