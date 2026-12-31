import { useLayoutEffect, useRef } from 'react';
import frameSources from './classroomFrames.json';

let decodedFrames;
function loadFrames() {
  if (!decodedFrames) {
    decodedFrames = Promise.all(frameSources.map(async ({ src }) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    })).catch(error => {
      decodedFrames = null;
      throw error;
    });
  }
  return decodedFrames;
}

function warmLighting(context, width, height) {
  const frame = context.getImageData(0, 0, width, height);
  const pixels = frame.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    if (b > r * 1.12 && r > g * 1.05 && b < 145) {
      const colour = b >= 76 && r >= 44 ? [245,226,206] :
        b >= 58 && r >= 30 ? [223,188,148] : [91,49,35];
      pixels[i] = colour[0]; pixels[i + 1] = colour[1]; pixels[i + 2] = colour[2];
    }
  }
  context.putImageData(frame, 0, 0);
}

export function ClassroomScene() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const scene = root.current;
    const image = scene.querySelector('img');
    const canvas = scene.querySelector('canvas');
    const progress = scene.closest('.stage').querySelector('.progress');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const warm = document.documentElement.dataset.theme === 'paprika';
    let frozen = false, last = 0, frame;
    let frames, index = 0, elapsed = 0, disposed = false;
    const context = canvas.getContext('2d', { willReadFrequently: warm });
    function draw() {
      const source = frames?.[index] ?? image;
      if (!source.complete || !source.naturalWidth) return;
      const width = warm ? 544 : source.naturalWidth;
      const height = warm ? 256 : source.naturalHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width; canvas.height = height;
      }
      context.imageSmoothingEnabled = false;
      context.drawImage(source, 0, 0, width, height);
      if (warm) warmLighting(context, width, height);
      canvas.dataset.ready = 'true';
    }
    function update() {
      const next = reduced.matches || document.documentElement.classList.contains('still') ||
        progress?.classList.contains('paused');
      if (next && (!warm || !frozen || canvas.dataset.ready !== 'true')) draw();
      frozen = Boolean(next);
      scene.dataset.frozen = String(frozen);
      scene.dataset.warm = String(warm);
      draw();
    }
    function render(now) {
      const delta = last ? now - last : 0;
      last = now;
      if (frames && !frozen && !document.hidden) {
        elapsed += delta;
        while (elapsed >= frameSources[index].duration) {
          elapsed -= frameSources[index].duration;
          index = (index + 1) % frames.length;
        }
        if (canvas.dataset.frame !== String(index)) draw();
      }
      canvas.dataset.frame = String(index);
      frame = requestAnimationFrame(render);
    }
    const observer = new MutationObserver(update);
    if (progress) observer.observe(progress, { attributes: true, attributeFilter: ['class'] });
    image.addEventListener('load', update);
    reduced.addEventListener('change', update);
    update();
    loadFrames().then(images => {
      if (disposed) return;
      frames = images;
      draw();
      frame = requestAnimationFrame(render);
    }).catch(console.error);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame); observer.disconnect();
      image.removeEventListener('load', update);
      reduced.removeEventListener('change', update);
    };
  }, []);
  return <div className="classroom-scene" ref={root}>
    <img src="/art/classroom-v2.gif" width="2720" height="1280"
      alt="Pixel-art school debate in a classroom, with students, a judge and a debate motion on the board."/>
    <canvas aria-hidden="true"/>
  </div>;
}
