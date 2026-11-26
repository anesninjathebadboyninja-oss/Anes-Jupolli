const journeyInfo = {
  amalfi:{destination:'italy',country:'ITALY',title:'Coastlines, unhurried',duration:'8 DAYS',style:'COAST & COUNTRYSIDE',image:'amalfi.jpg',description:'Slow mornings, hillside paths, and the small places between the famous ones. Begin with the coast, then make room for the villages, gardens, and long lunches that make the journey yours.'},
  japan:{destination:'japan',country:'JAPAN',title:'A season in Japan',duration:'12 DAYS',style:'CULTURE & CRAFT',image:'kyoto.jpg',description:'Quiet temple gardens, neighborhood kitchens, and a different rhythm of day. A thoughtful route through Kyoto and beyond, shaped around your pace and interests.'},
  greece:{destination:'greece',country:'GREEK ISLANDS',title:'The islands, by water',duration:'9 DAYS',style:'ISLAND HOPPING',image:'island.jpg',description:'Take the ferry, stay a little longer, and let the afternoon decide. A flexible island journey with quiet coves, local tables, and space to wander.'},
  iceland:{destination:'iceland',country:'ICELAND',title:'The quiet edge',duration:'7 DAYS',style:'WILD PLACES',image:'alpine.jpg',description:'Wide-open landscapes, warm places to land, and time to take the long way. The route is only a starting point; we’ll shape the days around the season and your sense of adventure.'},
  morocco:{destination:'morocco',country:'MOROCCO',title:'Between medina & desert',duration:'10 DAYS',style:'CITY & DESERT',image:'desert.jpg',description:'Colorful corners, generous tables, and a night beneath the open sky. A considered journey from the energy of the medina toward the stillness of the desert.'},
  kenya:{destination:'kenya',country:'KENYA',title:'Under open skies',duration:'9 DAYS',style:'SAFARI & SAVANNA',image:'safari.jpg',description:'Early light, unhurried game drives, and evenings around the fire. We’ll help find a pace that leaves room for the landscape to do what it does best.'},
};

const cards = [...document.querySelectorAll('.journey-card')];
const tripFinder = document.querySelector('#trip-finder');
const destinationSelect = document.querySelector('#destination-select');
const monthSelect = document.querySelector('#month-select');
const countLabel = document.querySelector('#journey-count');
const emptyMessage = document.querySelector('#journey-empty');
const clearFilterButton = document.querySelector('#clear-filter');
const tripDialog = document.querySelector('#trip-dialog');
const toast = document.querySelector('#toast');
let activeStyle = 'all';
let lastFocus = null;
let toastTimeout;

function setStyleSelection(selectedButton = null) {
  activeStyle = selectedButton?.dataset.style || 'all';
  document.querySelectorAll('.style-option').forEach(button => {
    const selected = button === selectedButton;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function updateJourneys() {
  const destination = destinationSelect.value;
  const season = monthSelect.value;
  let shown = 0;

  cards.forEach(card => {
    const destinations = card.dataset.destination.split(' ');
    const styles = card.dataset.style.split(' ');
    const seasons = card.dataset.season.split(' ');
    const matches = (destination === 'all' || destinations.includes(destination))
      && (season === 'any' || seasons.includes(season))
      && (activeStyle === 'all' || styles.includes(activeStyle));
    card.hidden = !matches;
    if (matches) shown += 1;
  });

  countLabel.textContent = shown
    ? `${shown} thoughtful ${shown === 1 ? 'starting point' : 'starting points'}`
    : 'A journey made around you';
  emptyMessage.hidden = shown > 0;
  clearFilterButton.hidden = destination === 'all' && season === 'any' && activeStyle === 'all';
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2700);
}

function openJourney(id) {
  const trip = journeyInfo[id];
  if (!trip) return;
  lastFocus = document.activeElement;
  document.querySelector('#dialog-image').src = `./assets/images/${trip.image}`;
  document.querySelector('#dialog-image').alt = `${trip.country} journey`;
  document.querySelector('#dialog-kicker').innerHTML = `<span class="eyebrow-line"></span> ${trip.country}`;
  document.querySelector('#trip-dialog-title').textContent = trip.title;
  document.querySelector('#dialog-description').textContent = trip.description;
  document.querySelector('#dialog-duration').textContent = trip.duration;
  document.querySelector('#dialog-style').textContent = trip.style;
  document.querySelector('#enquiry-success').hidden = true;
  document.querySelector('#enquiry-email').value = '';
  document.body.classList.add('dialog-open');
  tripDialog.showModal();
}

function closeJourney() {
  tripDialog.close();
}

tripFinder.addEventListener('submit', event => {
  event.preventDefault();
  setStyleSelection();
  updateJourneys();
  document.querySelector('#journeys').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  const destination = destinationSelect.options[destinationSelect.selectedIndex].text;
  showToast(destination === 'Somewhere new' ? 'Here are a few places to begin.' : `A few ideas for ${destination} are ready below.`);
});

document.querySelectorAll('[data-destination-link]').forEach(link => {
  link.addEventListener('click', () => {
    destinationSelect.value = link.dataset.destinationLink;
    monthSelect.value = 'any';
    setStyleSelection();
    updateJourneys();
  });
});

document.querySelectorAll('.style-option').forEach(button => {
  button.addEventListener('click', () => {
    const wasActive = button.classList.contains('is-active');
    setStyleSelection(wasActive ? null : button);
    destinationSelect.value = 'all';
    monthSelect.value = 'any';
    updateJourneys();
    document.querySelector('#journeys').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
});

clearFilterButton.addEventListener('click', () => {
  destinationSelect.value = 'all';
  monthSelect.value = 'any';
  setStyleSelection();
  updateJourneys();
});

document.querySelectorAll('[data-trip]').forEach(button => {
  button.addEventListener('click', () => openJourney(button.dataset.trip));
});

document.querySelector('#dialog-close').addEventListener('click', closeJourney);
tripDialog.addEventListener('click', event => {
  if (event.target === tripDialog) closeJourney();
});
tripDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (lastFocus instanceof HTMLElement) lastFocus.focus();
});

document.querySelector('#trip-enquiry').addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#enquiry-success').hidden = false;
});

document.querySelector('#newsletter-form').addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#newsletter-success').hidden = false;
  event.currentTarget.reset();
});

const menuToggle = document.querySelector('#menu-toggle');
const primaryNav = document.querySelector('#primary-nav');
function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  primaryNav.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const opening = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(opening));
  menuToggle.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
  primaryNav.classList.toggle('is-open', opening);
});
primaryNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

updateJourneys();
