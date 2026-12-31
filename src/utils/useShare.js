import { useEffect, useRef, useState } from 'react';
import { prepareCard, shareCard } from './shareCard';

/** Shares or saves the card that `ref` is on. `toast` gets any message for the person. */
export function useShare(filename, toast) {
  const ref = useRef(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const preparing = file?.filename !== filename;
  // Prepare the PNG before the tap so the native share call keeps user activation.
  useEffect(() => {
    let active = true;
    prepareCard(ref.current, filename)
      .then(image => { if (active) setFile({ filename, image }); })
      .catch(error => {
        console.error(error);
        if (active) setFile({ filename, image: null });
      });
    return () => { active = false; };
  }, [filename]);

  const run = async (mode) => {
    if (!ref.current || busy || preparing) return;
    setBusy(true);
    try {
      const image = file?.image ?? await prepareCard(ref.current, filename);
      const msg = await shareCard(image, mode);
      if (msg) toast(msg);
    } catch (err) {
      console.error(err);
      toast('Couldn’t make the image. Try a screenshot instead.');
    } finally {
      setBusy(false);
    }
  };
  return { ref, busy: busy || preparing, run };
}
