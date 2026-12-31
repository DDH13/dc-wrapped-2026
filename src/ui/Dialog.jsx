import { useLayoutEffect, useRef } from 'react';

/** A modal: focus stays inside, and Escape or a tap outside closes it. */
export function Dialog({ labelledBy, onClose, children }) {
  const ref = useRef(null);
  // A layout effect, so it closes while still on the page and focus goes back to the opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    // Safari before 15.4 has no showModal; the attribute still shows the content.
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    return () => dialog.close?.();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={labelledBy}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
