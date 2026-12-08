// Substitua esta variável quando o checkout oficial estiver disponível.
const CHECKOUT_URL = '#';
const form = document.querySelector('#calculator');
const money = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const number = (id, max=100000) => Math.min(max, Math.max(0, Number(document.getElementById(id).value) || 0));
function calculate() {
  const ticket=number('ticket'), increase=number('increase');
  const delta=document.querySelector('#unit').value === 'percent' ? ticket*increase/100 : increase;
  const monthly=number('orders')*delta*number('days',31);
  document.querySelector('#new-ticket').textContent=money.format(ticket+delta);
  document.querySelector('#monthly').textContent=money.format(monthly);
  document.querySelector('#annual').textContent=money.format(monthly*12);
}
form.addEventListener('input',calculate); form.addEventListener('change',calculate); form.addEventListener('submit',e=>e.preventDefault());
const checkout = document.querySelector('.checkout');
if (CHECKOUT_URL === '#') {
  checkout.addEventListener('click', event => event.preventDefault());
} else {
  const checkoutUrl = new URL(CHECKOUT_URL);
  const params = new URLSearchParams(location.search);
  for (const key of ['src', 'sck', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    if (params.has(key)) checkoutUrl.searchParams.set(key, params.get(key));
  }
  checkout.href = checkoutUrl.toString();
  checkout.removeAttribute('aria-disabled');
  document.querySelector('#checkout-status').hidden = true;
  checkout.addEventListener('click', () => {
    if (typeof window.gtag === 'function') window.gtag('event', 'checkout_click');
    if (typeof window.fbq === 'function') window.fbq('trackCustom', 'CheckoutClick');
  });

  const launchCondition = document.querySelector('#launch-condition');
  const launchDeadline = Date.parse(launchCondition.querySelector('time').dateTime) + 60_000;
  const timeLeft = launchDeadline - Date.now();
  if (timeLeft > 0) {
    launchCondition.hidden = false;
    setTimeout(() => { launchCondition.hidden = true; }, timeLeft);
  }
}
let reported=false;
form.addEventListener('input',()=>{if(reported)return; reported=true; if(typeof window.gtag==='function') window.gtag('event','calculator_use'); if(typeof window.fbq==='function') window.fbq('trackCustom','CalculatorUse');});
new IntersectionObserver(entries=>document.querySelector('#mobile-cta').classList.toggle('visible',!entries[0].isIntersecting)).observe(document.querySelector('.hero'));
calculate();

for (const gallery of document.querySelectorAll('.photo-gallery')) {
  const photos = [...gallery.querySelectorAll('.gallery-frame')];
  const thumbnails = document.createElement('div');
  thumbnails.className = 'gallery-thumbnails';
  thumbnails.setAttribute('role', 'group');
  thumbnails.setAttribute('aria-label', 'Escolha uma foto');

  const controls = photos.map((photo, index) => {
    const image = photo.querySelector('img');
    const caption = photo.querySelector('figcaption');
    const button = document.createElement('button');
    const preview = document.createElement('img');

    photo.id = gallery.id + '-foto-' + (index + 1);
    button.type = 'button';
    button.className = 'gallery-thumbnail';
    button.setAttribute('aria-label', caption.textContent);
    button.setAttribute('aria-controls', photo.id);
    preview.src = image.getAttribute('src');
    preview.alt = '';
    preview.loading = 'lazy';
    button.append(preview);
    button.addEventListener('click', () => showPhoto(index));
    thumbnails.append(button);
    return button;
  });

  function showPhoto(selected) {
    photos.forEach((photo, index) => {
      const active = index === selected;
      photo.hidden = !active;
      controls[index].setAttribute('aria-pressed', String(active));
    });
  }

  gallery.append(thumbnails);
  gallery.classList.add('gallery-ready');
  showPhoto(0);
}
