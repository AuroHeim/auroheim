import { AMENITIES, DOWNPAYMENT, FACEBOOK_URL, GROUPS, HOLD_HOURS, MAP_URL, MAX_GUESTS, PACKAGES, ROOMS, peso } from '../../lib/catalog.js';
import { photo } from '../layout.js';

const cheapest = (ids) => peso(Math.min(...PACKAGES.filter((p) => ids.includes(p.group)).map((p) => p.price)));
const room = (id) => ROOMS.find((r) => r.id === id);

// The timeline runs 24 hours from 10AM, the earliest arrival, to 10AM the next day.
const OPENS = 10;
const TICKS = ['10AM', '2PM', '6PM', '10PM', '2AM', '6AM', '10AM'];

const packageRow = (p) => {
  const from = p.start - OPENS;
  const span = (p.end - p.start + 24) % 24;
  return `<li><a class="pkg" href="/booking?package=${p.id}">
        <span class="pkg-what"><strong>${p.hours}</strong><span>${p.guests ? `Up to ${p.guests} guests` : p.includes}</span></span>
        <span class="pkg-track" aria-hidden="true"><span class="pkg-bar" style="--from:${from};--span:${span}"></span></span>
        <span class="pkg-price">${peso(p.price)}${p.overnight ? '<small> a night</small>' : ''}</span>
      </a></li>`;
};

const jsonLd = (siteUrl) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Resort',
  name: 'AuroHeim Private Resort',
  slogan: 'Where Golden Dawn Meets Nordic Calm',
  ...(siteUrl ? { url: siteUrl, image: `${siteUrl}/og-image.jpg` } : {}),
  address: { '@type': 'PostalAddress', streetAddress: 'Patience Corner Generosity, Rosario Village, Iyam', addressLocality: 'Lucena City', addressCountry: 'PH' },
  priceRange: `${peso(Math.min(...PACKAGES.map((p) => p.price)))} - ${peso(Math.max(...PACKAGES.map((p) => p.price)))}`,
  sameAs: [FACEBOOK_URL],
  amenityFeature: AMENITIES.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
});

export default (siteUrl) => ({
  path: '/',
  title: 'AuroHeim: Private Resort in Lucena City',
  description: `Private resort in Iyam, Lucena City with a pool, jacuzzi and karaoke room. Day stays from ${cheapest(['day'])}, overnight from ${cheapest(['overnight'])}. Check dates and book online.`,
  head: `<script type="application/ld+json">${jsonLd(siteUrl)}</script>`,
  body: `
<section class="hero">
  <div class="hero-text">
    <h1>Where golden dawn meets Nordic calm</h1>
    <p>A private resort in Iyam, Lucena City, with a pool, jacuzzi and karaoke room. Day stays from ${cheapest(['day'])}, overnight from ${cheapest(['overnight'])}.</p>
    <div class="actions">
      <a class="btn" href="/booking">Check dates</a>
      <a class="btn btn-line" href="#packages">See packages</a>
    </div>
  </div>
  ${photo('pool-night', 'The pool and raised jacuzzi lit deep blue at night, beside the open lounge', { eager: true, sizes: '(min-width: 56rem) 62vw, 100vw' })}
</section>
<div class="sky-line" aria-hidden="true"></div>

<section class="section" id="packages">
  <div class="wrap">
    <div class="section-head">
      <h2>Choose your hours</h2>
      <p>Every package comes with the pool, jacuzzi, karaoke room and BBQ grill. What changes is how long you stay and how many you bring.</p>
    </div>
    <div class="timeline">
      <div class="axis" aria-hidden="true"><span></span><span class="axis-ticks">${TICKS.map((t) => `<span>${t}</span>`).join('')}</span><span></span></div>
      ${GROUPS.map((g) => `<div class="pkg-group">
      <h3>${g.name} <span>${g.note}</span></h3>
      <ul>${PACKAGES.filter((p) => p.group === g.id).map(packageRow).join('')}</ul>
      </div>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section-night">
  <div class="wrap">
    <div class="section-head">
      <h2>What’s included</h2>
      <p>These come with every package, day or night.</p>
    </div>
    <ul class="amenities">${AMENITIES.map((a) => `<li>${a}</li>`).join('')}</ul>
    <div class="spaces">
      <figure class="space-big">${photo('dining-pool', 'Long wooden dining table looking out to the pool at night', { sizes: '(min-width: 56rem) 60vw, 100vw' })}<figcaption><strong>Pool and jacuzzi</strong> A lap pool with a jacuzzi beside it, lit deep blue at night.</figcaption></figure>
      <figure>${photo('bar', 'Bar counter with rattan stools and pendant lamps', { sizes: '(min-width: 56rem) 35vw, 100vw' })}<figcaption><strong>Hall and bar</strong> Dining tables, rattan seating and a fully equipped bar counter.</figcaption></figure>
      <figure>${photo('karaoke', 'Karaoke screen and speaker on a wood slat wall', { sizes: '(min-width: 56rem) 35vw, 100vw' })}<figcaption><strong>Karaoke room</strong> Airconditioned, with a large screen, sound system and sofa-bed.</figcaption></figure>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>Add a room</h2>
      <p>Staying overnight? Add rooms to your package. The Villa already includes them all.</p>
    </div>
    <ul class="room-cards">
      ${[['double', 'double-bed', 'Double bed with bedside lamps and wood slat walls'], ['bunk', 'bunk', 'White bunk beds under warm cove lighting'], ['suite', 'suite-bed', 'Suite with a wooden tray ceiling and sitting area']].map(([id, img, alt]) => `<li><a href="/rooms#${id}">${photo(img, alt, { sizes: '(min-width: 44rem) 33vw, 100vw' })}<strong>${room(id).name}</strong><span>${peso(room(id).price)} a night</span></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section section-white">
  <div class="wrap split">
    <div>
      <h2>How booking works</h2>
      <ol class="steps">
        <li><strong>Pick a package and date online.</strong> The calendar shows what’s open. You get a booking code right away.</li>
        <li><strong>Send us the code on Facebook.</strong> We check your dates and give you payment instructions.</li>
        <li><strong>Pay the ${peso(DOWNPAYMENT)} downpayment within ${HOLD_HOURS} hours.</strong> That locks in your date. No downpayment, no reservation.</li>
      </ol>
    </div>
    <div>
      <h2>Good to know</h2>
      <ul class="notes">
        <li>The resort holds a maximum of ${MAX_GUESTS} guests.</li>
        <li>Extra room rates apply to overnight packages if you need more rooms than the package includes.</li>
        <li>You can check your booking any time on the <a href="/track">tracking page</a>.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section section-night closing">
  <div class="wrap split">
    <div>
      <h2>Find a date that works</h2>
      <div class="actions">
        <a class="btn" href="/booking">Check dates</a>
        <a class="btn btn-line" href="${FACEBOOK_URL}" target="_blank" rel="noopener">Message us on Facebook</a>
      </div>
    </div>
    <address>
      Patience Corner Generosity, Rosario Village<br>Iyam, Lucena City<br>
      <a href="${MAP_URL}" target="_blank" rel="noopener">Open in Google Maps</a>
    </address>
  </div>
</section>`,
});
