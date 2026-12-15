/**
 * Mobile navigation: the burger button opens and closes the menu.
 *
 * The button's aria-expanded attribute is the single source of truth:
 * screen readers announce it, and CSS uses it to draw the X icon.
 */

// Must match the breakpoint in css/responsive.css.
const DESKTOP_QUERY = '(min-width: 48rem)';

export function initNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  if (!toggle) return;

  const menu = document.getElementById(toggle.getAttribute('aria-controls'));
  if (!menu) return;

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  }

  // Burger click: switch between open and closed.
  toggle.addEventListener('click', () => {
    setOpen(!isOpen());
  });

  // Choosing a link closes the menu (the page scrolls to the section).
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      setOpen(false);
    }
  });

  // A click anywhere outside the navigation closes the menu.
  document.addEventListener('click', (event) => {
    if (isOpen() && !event.target.closest('.site-nav')) {
      setOpen(false);
    }
  });

  // Escape closes the menu and returns focus to the button.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Switching to the desktop layout resets the mobile menu.
  window.matchMedia(DESKTOP_QUERY).addEventListener('change', (event) => {
    if (event.matches) {
      setOpen(false);
    }
  });
}
