/**
 * Sticky "Get My Cash Offer" buttons (header, mobile bar, footer) link to /my-offer/.
 * If the current page already has the offer form, jump to it and put the cursor in the
 * address field instead of leaving the page.
 */
document.addEventListener('click', (e) => {
  const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('[data-offer-cta]');
  const form = document.getElementById('get-offer');
  if (!link || !form) return;
  e.preventDefault();
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const input = form.querySelector<HTMLInputElement>('fieldset:not(.hidden) input:not([type=hidden]):not([tabindex="-1"])');
  input?.focus({ preventScroll: true });
});
