/**
 * Newsletter form: checks the email address in the browser only.
 *
 * There is no server, so nothing is sent anywhere. The success message
 * says exactly that: the page must not pretend to subscribe anyone.
 *
 * When errors appear:
 * - nothing is shown while the shopper types the first time;
 * - the first check happens on submit;
 * - after a failed submit, the field is checked on every keystroke,
 *   so the error disappears as soon as the address is fixed.
 */
import { t, onLanguageChange } from './i18n.js';

// Something@something.something, without spaces, ending in 2+ letters.
// Deliberately simple: the full email standard allows addresses nobody
// uses, and only a confirmation email proves that an address works.
// The browser's own rule for type="email" accepts "name@host" without
// a domain ending, so we check this ourselves.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_LENGTH = 254; // the longest address the email standard allows

/** Returns the key of the error text, or null when the address is fine. */
function validate(value) {
  if (value === '') return 'newsletter.errorEmpty';
  if (value.length > MAX_LENGTH || !EMAIL_PATTERN.test(value)) return 'newsletter.errorInvalid';
  return null;
}

export function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  const input = document.getElementById('newsletter-email');
  const error = document.getElementById('newsletter-error');
  const success = document.getElementById('newsletter-success');
  if (!form || !input || !error || !success) return;

  // What is on screen now, as translation keys, so a language change can
  // write the same message again in the other language.
  let errorKey = null;
  let successEmail = null;
  let submittedOnce = false;

  function render() {
    error.textContent = errorKey ? t(errorKey) : '';
    success.textContent = successEmail ? t('newsletter.success', { email: successEmail }) : '';

    // aria-invalid: screen readers say "invalid entry" on the field;
    // CSS uses it for the red border.
    if (errorKey) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  form.addEventListener('submit', (event) => {
    // No server to send to: stop the browser from reloading the page.
    event.preventDefault();
    submittedOnce = true;

    const email = input.value.trim();
    errorKey = validate(email);

    if (errorKey) {
      successEmail = null;
      render();
      // Back to the field, so the shopper can fix it right away.
      input.focus();
      return;
    }

    successEmail = email;
    form.reset();
    // A fresh start: the next address is checked on submit again,
    // not from its first letter.
    submittedOnce = false;
    render();
  });

  input.addEventListener('input', () => {
    // A new address makes the old success message out of date.
    successEmail = null;
    if (submittedOnce) {
      errorKey = validate(input.value.trim());
    }
    render();
  });

  onLanguageChange(render);
}
