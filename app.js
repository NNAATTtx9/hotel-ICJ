// ===== PART 1 (Step 2): settings and loading the data =====
// Relative paths: the webwanderer API folder sits inside this project folder.
// In the real exam it is in the server root, so use '/webwanderer/...' there.
const BASE = 'webwanderer/';
const API  = BASE + 'module_d_api.php';
const PICS = BASE + 'pics/';
const $ = id => document.getElementById(id);   // shortcut for getElementById

let hotels = [];   // filled from hotel.json
let rates  = {};   // filled from exchange.json
let STAR   = '';   // filled from the provided rating.svg (Item 8)

// fetch a file and fail loudly if it is missing
async function get(path, type = 'json') {
  const res = await fetch(path, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return type === 'json' ? res.json() : res.text();
}

async function init() {
  // ask for all three at the same time, wait for all
  const [h, e, svg] = await Promise.all([
    get(API + '/hotel.json'),
    get(API + '/exchange.json'),
    get(BASE + 'rating.svg', 'text'),
  ]);
  STAR = svg;
  hotels = h.hotels;
  rates  = e.rates;
  console.log(hotels, rates);          // check in F12 > Console

  $('city').textContent = h.city;

  // build the currency dropdown from the rates (USD selected by default)
  $('currency').innerHTML = Object.keys(rates)
    .map(c => `<option ${c === 'USD' ? 'selected' : ''}>${c}</option>`)
    .join('');
 
  render();
}


// ===== PART 2 (Steps 3 + 4): draw the cards, sort, convert currency =====
function avg(h) {                      // average rating, 0 if no reviews
  const n = h.reviews.length;
  if (!n) return 0;
  return h.reviews.reduce((sum, r) => sum + r.rating, 0) / n;
}

function render() {
  const by  = $('sort').value;         // distance | price | rating
  const cur = $('currency').value;     // USD, SGD ...
  const price = h => Math.round(h.price * rates[cur]);

  const list = [...hotels].sort((a, b) =>
    by === 'rating' ? avg(b) - avg(a)  // best rating first
                    : a[by] - b[by]);  // smallest distance / price first

  $('hotels').innerHTML = list.map(h => `
    <div class="card">
      <div class="gallery" data-name="${h.name}">
        <img src="${url(h.name, 1)}" alt="${h.name}">
        <button class="prev">&#8249;</button>
        <button class="next">&#8250;</button>
        <span class="count">1 / ?</span>
      </div>
      <h3>${h.name}</h3>
      <p>${h.distance} miles</p>
      <p><b>Rating: ${avg(h).toFixed(1)} out of 5.0</b></p>
      <p>Based on ${h.reviews.length} reviews</p>
      <p>Total Amenities : ${h.amenities.length}</p>
      <p>From* <b>$${price(h)} ${cur}</b></p>
      <button class="review-btn" data-id="${h.id}">Reviews</button>
    </div>`).join('');

  setupGalleries();
}

$('sort').onchange = render;           // both dropdowns redraw everything
$('currency').onchange = render;


// ===== PART 3 (Step 5): image gallery =====
const url = (name, i) => PICS + encodeURIComponent(`${name}_${i}.jpg`);

function exists(src) {                 // true if the image loads, false if not
  return new Promise(res => {
    const img = new Image();
    img.onload  = () => res(true);
    img.onerror = () => res(false);
    img.src = src;
  });
}

const totals = {};                     // remember counts so we only probe once
async function countImages(name) {
  if (totals[name]) return totals[name];
  let n = 0;
  while (n < 30 && await exists(url(name, n + 1))) n++;
  return (totals[name] = n);
}

function setupGalleries() {
  document.querySelectorAll('.gallery').forEach(async g => {
    const name  = g.dataset.name;
    const img   = g.querySelector('img');
    const label = g.querySelector('.count');
    const total = await countImages(name);
    let i = 1;

    const show = () => {
      img.src = url(name, i);
      label.textContent = `${i} / ${total}`;
    };
    g.querySelector('.next').onclick = () => { i = i % total + 1; show(); };
    g.querySelector('.prev').onclick = () => { i = (i - 2 + total) % total + 1; show(); };
    show();
  });
}


// ===== PART 4 (Step 6): reviews popup =====
$('hotels').addEventListener('click', e => {
  if (!e.target.classList.contains('review-btn')) return;
  const h = hotels.find(x => x.id == e.target.dataset.id);

  $('reviews').innerHTML = h.reviews.length
    ? h.reviews.map(r =>
        `<p><b>${r.user}</b> (${r.rating}/5): ${r.comment}</p>`).join('')
    : '<p>No reviews yet.</p>';

  playRating(avg(h));
  $('modal').classList.remove('hidden');
});

$('close').onclick = () => $('modal').classList.add('hidden');
// no backdrop click: only the X button closes it (Item 7)


// ===== PART 5 (Step 7): rating animation =====
// STAR holds the markup of the provided rating.svg (loaded in init)

function playRating(score) {
  const pct = score / 5 * 100;
  $('rating-anim').innerHTML = `
    <div class="stars">
      <div class="layer empty">${STAR.repeat(5)}</div>
      <div class="layer full" style="--pct:${pct}%">${STAR.repeat(5)}</div>
    </div>
    <p>${score.toFixed(1)} out of 5.0</p>`;
}


// ===== START =====
// If loading fails, say so on the page instead of showing an empty screen
init().catch(err => {
  console.error(err);
  $('city').textContent = '... could not load data from the API. Is Apache running in XAMPP?';
});