// ===== PART 1 (Step 2): settings and loading the data =====
// Relative paths: the webwanderer API folder sits inside this project folder.
// ================= SETTINGS =================
// Where the API, images and star icon are on the server
const BASE = 'webwanderer/';             // main folder (use '/webwanderer/' when submitting)
const API  = BASE + 'module_d_api.php';  // API script
const PICS = BASE + 'pics/';             // hotel images folder

// Shortcut: $('x') = document.getElementById('x')
const $ = id => document.getElementById(id);

// ================= STATE =================
// Filled by init(), used everywhere else
let hotels = [];   // list of hotels
let rates  = {};   // exchange rates, e.g. { USD: 1, SGD: 1.35 }
let STAR   = '';   // star SVG code (text)

// ================= FETCH HELPER =================
// Downloads a file. Always fresh (no cache).
// Throws an error if it fails. Returns JSON, or text if type = 'text'.
async function get(path, type = 'json') {
    const res = await fetch(path, {cache: 'no-store'});
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return type === 'json' ? res.json() : res.text();
}

// ================= START-UP =================
// Load all data, fill the page, then draw the hotels
async function init() {
    // Download all 3 files at the same time
    const [h, e, svg] = await Promise.all([
        get(API + '/hotel.json'),          // hotels
        get(API + '/exchange.json'),       // exchange rates
        get(BASE + 'rating.svg', 'text'),  // star icon
    ]);

    // Save the data
    STAR   = svg;
    hotels = h.hotels;
    rates  = e.rates;
    console.log(hotels, rates);   // check data in DevTools (remove before submitting)

    // Show city name, e.g. "Miami"
    $('city').textContent = h.city;

    // Fill currency dropdown, USD selected by default
    $('currency').innerHTML = Object.keys(rates)
        .map(c => `<option ${c === 'USD' ? 'selected' : ''}>${c}</option>`)
        .join('');

    render();   // draw the hotel cards
}

// ================= AVERAGE RATING =================
// Average of all review ratings (0 if no reviews)
function avg(h) {
    const n = h.reviews.length;
    if (!n) return 0;                              // no reviews → 0 (avoid 0/0)
    return h.reviews.reduce((sum, r) => sum + r.rating, 0) / n;   // total ÷ count
}

// ================= DRAW HOTEL CARDS =================
// Runs at start and whenever sort or currency changes
function render() {
    const by  = $('sort').value;       // chosen sort: 'distance', 'price' or 'rating'
    const cur = $('currency').value;   // chosen currency, e.g. 'SGD'

    // Convert a hotel's USD price into the chosen currency (rounded)
    const price = h => Math.round(h.price * rates[cur]);

    // Copy the list, then sort the copy (keeps the original order safe)
    // rating = highest first, others (distance/price) = lowest first
    const list = [...hotels].sort((a, b) =>
        by === 'rating' ? avg(b) - avg(a)
                        : a[by] - b[by]);

    // Build one card per hotel
    $('hotels').innerHTML = list.map(h => `
        <div class="card">
            <!-- Photo gallery -->
            <div class="gallery" data-name="${h.name}">
                <img alt="${h.name}">
                <button class="prev">‹</button>            <!-- left arrow -->
                <button class="next">›</button>            <!-- right arrow -->
                <span class="count">1 / ?</span>           <!-- photo counter -->
            </div>

            <!-- Hotel info -->
            <h3>${h.name}</h3>
            <p>${h.distance} miles</p>
            <p><b>Rating: ${avg(h).toFixed(1)} out of 5.0</b></p>
            <p>Based on ${h.reviews.length} reviews</p>
            <p>Total Amenities: ${h.amenities.length}</p>
            <p>From* <b>$${price(h)} ${cur}</b></p>

            <!-- Opens the reviews pop-up; data-id tells us which hotel -->
            <button class="review-btn" data-id="${h.id}">Reviews</button>
        </div>`).join('');

    setupGalleries();   // make the new galleries work
}

// Re-draw when the dropdowns change
$('sort').onchange     = render;
$('currency').onchange = render;

// ================= IMAGES =================
// Build image address, e.g. webwanderer/pics/DoubleTree%20Hotel_2.jpg
const url = (name, i) => PICS + encodeURIComponent(`${name}_${i}.jpg`);

// Check if an image exists: try to load it → true (loaded) or false (error)
function exists(src) {
    return new Promise(res => {
        const img = new Image();
        img.onload  = () => res(true);
        img.onerror = () => res(false);
        img.src = src;
    });
}

// Remember image counts so we only count each hotel once
const totals = {};

// Count a hotel's images: check _1, _2, _3... until one is missing (max 30)
async function countImage(name) {
    if (name in totals) return totals[name];   // already counted → reuse
    let n = 0;
    while (n < 30 && await exists(url(name, n + 1))) n++;
    return (totals[name] = n);                 // save and return the count
}

// ================= GALLERIES =================
// Set up arrows + counter for every hotel gallery
function setupGalleries() {
    document.querySelectorAll('.gallery').forEach(async g => {
        const name  = g.dataset.name;            // hotel name
        const img   = g.querySelector('img');    // the photo
        const label = g.querySelector('.count'); // "1 / 3" text
        const total = await countImage(name);    // how many photos
        let i = 1;                               // current photo number

        if (!total) { label.textContent = '0 / 0'; return; }   // no photos → stop

        // Show photo i and update the counter
        const show = () => {
            img.src = url(name, i);
            label.textContent = `${i} / ${total}`;
        };

        // Left arrow: go back, before photo 1 → last photo
        g.querySelector('.prev').onclick = () => {
            i = i - 1;
            if (i < 1) i = total;
            show();
        };

        // Right arrow: go forward, after last photo → photo 1
        g.querySelector('.next').onclick = () => {
            i = i + 1;
            if (i > total) i = 1;
            show();
        };

        show();   // show photo 1 at start
    });
}

// ================= REVIEWS POP-UP =================
// One click listener on the whole hotel list (works after re-draws)
$('hotels').addEventListener('click', e => {
    if (!e.target.classList.contains('review-btn')) return;   // not a Reviews button → ignore

    // Find the hotel that matches the button's data-id
    const h = hotels.find(x => x.id == e.target.dataset.id);

    // Show its reviews, or a message if none
    $('reviews').innerHTML = h.reviews.length
        ? h.reviews.map(r =>
            `<p><b>${r.user}</b> (${r.rating}/5): ${r.comment}</p>`).join('')
        : '<p>No reviews yet.</p>';

    playRating(avg(h));                       // play the star animation
    $('modal').classList.remove('hidden');    // show the pop-up
});

// Close button (top right): hide the pop-up
$('close').onclick = () => $('modal').classList.add('hidden');

// ================= RATING ANIMATION =================
// Draws 5 grey stars with 5 coloured stars on top.
// The coloured layer is cut to the score %, e.g. 4.0 → 80%.
// CSS uses --pct to animate the width. A new element each time = plays once per click.
function playRating(score) {
    const pct = score / 5 * 100;
    $('rating-anim').innerHTML = `
        <div class="stars">
            <div class="layer empty">${STAR.repeat(5)}</div>
            <div class="layer full" style="--pct:${pct}%">${STAR.repeat(5)}</div>
        </div>
        <p>${score.toFixed(1)} out of 5.0</p>`;
}

// ================= RUN =================
// Start the app. If loading fails, show a message.
init().catch(err => {
    console.error(err);
    $('city').textContent = '... could not load data from the API. Is Apache running in XAMPP?';
});
