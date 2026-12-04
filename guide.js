for (const button of document.querySelectorAll('.map-toggle')) {
  button.addEventListener('click', () => {
    const scroll = button.closest('.map-view').querySelector('.map-scroll');
    const expanded = scroll.classList.toggle('is-expanded');
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Fit map to screen' : 'Enlarge map';
  });
}

const notes = document.getElementById('trip-notes');
if (notes) {
  const noteStatus = document.getElementById('note-status');
  const key = 'hrg-puerto-vallarta-2026-notes';
  try {
    notes.value = localStorage.getItem(key) ?? '';
    notes.addEventListener('input', () => {
      try {
        localStorage.setItem(key, notes.value);
        noteStatus.textContent = 'Saved on this device.';
      } catch {
        noteStatus.textContent = 'This browser could not save your notes.';
      }
    });
  } catch {
    noteStatus.textContent = 'This browser could not load saved notes.';
  }
}

const saveButtons = [...document.querySelectorAll('.save-place')];
const savedList = document.getElementById('saved-list');
if (saveButtons.length || savedList) {
  setupSavedPlaces();
}

function setupSavedPlaces() {
  const key = 'hrg-puerto-vallarta-2026-places';
  const empty = document.getElementById('saved-empty');

  function readPlaces() {
    const stored = JSON.parse(localStorage.getItem(key) || '{}');
    return new Map(Object.entries(stored).filter(([href, name]) =>
      typeof name === 'string' && /^(eat|beaches|day-trips|shopping)\.html#[a-z0-9-]+$/.test(href)
    ));
  }

  function sync() {
    let places;
    try {
      places = readPlaces();
    } catch {
      if (empty) empty.textContent = 'Saved places are unavailable in this browser.';
      return;
    }
    for (const button of saveButtons) {
      const saved = places.has(button.dataset.place) || places.has(button.dataset.legacyPlace);
      button.hidden = false;
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('span').textContent = saved ? 'Saved' : 'Save';
      button.setAttribute('aria-label', saved ? `Remove ${button.dataset.name} from saved places` : `Save ${button.dataset.name}`);
    }
    if (!savedList) return;
    savedList.replaceChildren();
    empty.hidden = places.size > 0;
    for (const [href, name] of places) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = href;
      link.textContent = name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${name} from saved places`);
      remove.addEventListener('click', () => change(href, name, remove, true));
      row.append(link, remove);
      savedList.append(row);
    }
  }

  function change(href, name, button, removeOnly = false) {
    try {
      const places = readPlaces();
      const legacy = button.dataset.legacyPlace;
      const wasSaved = places.has(href) || places.has(legacy);
      places.delete(legacy);
      if (removeOnly || wasSaved) places.delete(href);
      else places.set(href, name);
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(places)));
      sync();
      if (removeOnly) {
        const target = savedList.querySelector('button') || empty;
        if (target === empty) target.tabIndex = -1;
        target.focus();
      }
    } catch {
      button.textContent = 'Storage unavailable';
      button.setAttribute('aria-label', 'Storage unavailable');
      button.disabled = true;
    }
  }

  for (const button of saveButtons) {
    button.addEventListener('click', () => change(button.dataset.place, button.dataset.name, button));
  }
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', sync);
  sync();
}

// Keep links shared from the original single-page guide working.
const oldSections = {
  'cover-title': 'home.html#cover-title',
  'quick-title': 'home.html#quick-title',
  'guest-title': 'home.html#guest-title',
  start: 'stay.html',
  beaches: 'beaches.html',
  'day-trips': 'day-trips.html',
  dining: 'eat.html',
  allergy: 'allergy.html',
  groceries: 'groceries.html',
  'villa-dining': 'villa-dining.html',
  shopping: 'shopping.html',
  notes: 'notes.html',
  history: 'history.html',
  colophon: 'colophon.html',
};
if (['/', '/index.html'].includes(location.pathname) && Object.hasOwn(oldSections, location.hash.slice(1))) {
  location.replace(oldSections[location.hash.slice(1)]);
}

const specimenReader = document.querySelector('[data-specimen-reader]');
if (specimenReader) {
  const records = [...specimenReader.querySelectorAll('.specimen-record')];
  const links = [...specimenReader.querySelectorAll('[data-specimen]')];
  const picker = specimenReader.querySelector('#specimen-select');
  const paging = specimenReader.querySelector('.specimen-paging');
  const previous = paging.querySelector('[data-previous]');
  const next = paging.querySelector('[data-next]');
  let active = 0;

  function showSpecimen(index, navigate = false, focus = false) {
    const record = records[index];
    if (!record) return;
    active = index;
    for (const item of records) item.hidden = item !== record;
    for (const link of links) {
      if (link.dataset.specimen === record.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    picker.value = record.id;
    previous.disabled = index === 0;
    next.disabled = index === records.length - 1;
    if (navigate) history.replaceState(null, '', '#' + record.id);
    if (focus) record.querySelector('h2').focus();
  }

  const indexFor = key => records.indexOf(document.getElementById(key)?.closest(".specimen-record"));
  function openLinkedNotes() {
    const section = document.getElementById(location.hash.slice(1));
    const details = section?.closest('.specimen-field-notes');
    if (details) {
      details.open = true;
      section.scrollIntoView();
    }
  }

  const initial = indexFor(location.hash.slice(1));
  showSpecimen(initial < 0 ? Math.max(0, indexFor('guanabana')) : initial);
  specimenReader.classList.add('is-specimen-reader');
  picker.closest('.specimen-picker').hidden = false;
  paging.hidden = false;
  openLinkedNotes();

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showSpecimen(indexFor(link.dataset.specimen), true, true);
    });
  }
  picker.addEventListener('change', () => showSpecimen(indexFor(picker.value), true));
  previous.addEventListener('click', () => showSpecimen(active - 1, true, true));
  next.addEventListener('click', () => showSpecimen(active + 1, true, true));
  window.addEventListener('hashchange', () => {
    const index = indexFor(location.hash.slice(1));
    if (index >= 0) showSpecimen(index);
    else openLinkedNotes();
  });
}
