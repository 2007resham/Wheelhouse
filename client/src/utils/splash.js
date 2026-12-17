import { useEffect } from 'react';

let splashDismissed = false;

/**
 * Dismisses the static #wh-splash element (rendered outside React's #root)
 * after both a 3-second minimum duration and the window load event settle.
 */
export function initSplash() {
  if (splashDismissed) return;
  splashDismissed = true;

  const splash = document.getElementById('wh-splash');
  if (!splash || !window.__whShowSplash) return;

  const minTime = new Promise((resolve) => setTimeout(resolve, 3000));
  const pageReady = new Promise((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  });

  Promise.all([minTime, pageReady]).then(() => {
    splash.classList.add('wh-splash-hide');
    setTimeout(() => {
      splash.remove();
    }, 500);
  });
}

export function useSplash() {
  useEffect(() => {
    initSplash();
  }, []);
}
