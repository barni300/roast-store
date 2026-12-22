/**
 * Toasts: short messages that appear at the bottom of the screen and
 * disappear on their own, e.g. "Yirgacheffe added to cart".
 *
 * They go into <div id="toast-region" aria-live="polite"> from index.html.
 * Screen readers read anything added to a live region, so the same
 * message is both seen and heard.
 */

const VISIBLE_MS = 3000; // how long a toast stays before it leaves
const MAX_TOASTS = 3;    // more at once would cover the page

/** Plays the leaving animation, then removes the toast from the page. */
function dismiss(toast) {
  if (toast.classList.contains('is-leaving')) return;
  toast.classList.add('is-leaving');

  // getAnimations() lists the CSS animations now running on the element;
  // each has a .finished promise. When all have finished, remove the toast.
  // If no animation runs at all, the list is empty and the toast is
  // removed at once, so it can never stay on the page forever.
  // allSettled (not all): .finished rejects if an animation is cancelled,
  // and we want to remove the toast in that case too.
  const animations = toast.getAnimations().map((animation) => animation.finished);
  Promise.allSettled(animations).then(() => toast.remove());
}

/** @param {string} message */
export function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;

  const toast = document.createElement('p');
  toast.className = 'toast';
  toast.textContent = message;
  region.append(toast);

  // Too many at once: the oldest one leaves early.
  const active = region.querySelectorAll('.toast:not(.is-leaving)');
  if (active.length > MAX_TOASTS) {
    dismiss(active[0]);
  }

  setTimeout(() => dismiss(toast), VISIBLE_MS);
}
