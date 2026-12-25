import { ROOMS, peso } from '../../lib/catalog.js';
import { photo } from '../layout.js';

const DETAILS = {
  double: {
    text: 'A clean, modern double room with warm wood slat walls, bedside lamps and a private toilet and bath. We have three.',
    features: ['Double bed', 'Flat-screen TV', 'Air conditioning', 'Private bath', 'Wardrobe'],
    photos: [['double-bed', 'Double bed with wood slat walls and an open wardrobe'], ['double-warm', 'The double room in warm evening light'], ['bathroom', 'Private bathroom with round lit mirror and shower']],
  },
  bunk: {
    text: 'A well-lit dorm with white bunk beds and warm amber lighting. Good for groups who want to share one room instead of paying for several.',
    features: ['Bunk beds', 'Air conditioning', 'Private bath'],
    photos: [['bunk', 'Bunk beds under warm cove lighting'], ['bunk-wide', 'Bunk beds seen across the room']],
  },
  suite: {
    text: 'Our best room. A spacious suite with a wooden tray ceiling, ambient lighting, a sitting area and a private toilet and bath.',
    features: ['King bed', 'Sitting area', 'Flat-screen TV', 'Air conditioning', 'Ceiling fan', 'Private bath'],
    photos: [['suite-bed', 'Suite bed and sitting area under a lit wooden ceiling'], ['suite-tv', 'Suite television wall and small table']],
  },
};

const COMMON = [
  ['Pool and jacuzzi', 'A lap pool with a jacuzzi beside it, lit deep blue at night.', 'pool-night', 'Pool lit blue at night'],
  ['Hall and lounge', 'A spacious hall with dining tables, rattan seating, a bar counter and gold star wall art.', 'lounge', 'Lounge with rattan sofas and gold star wall art'],
  ['Karaoke room', 'Private and airconditioned, with a large screen, sound system and a sofa-bed for lounging.', 'karaoke-sofa', 'Karaoke room sofa against a wood slat wall'],
];

export default () => ({
  path: '/rooms',
  title: 'Rooms at AuroHeim, Lucena City',
  description: `Double rooms from ${peso(ROOMS[0].price)}, a bunk room and the Grand Suite, each with its own bath. Add them to any overnight package at AuroHeim.`,
  body: `
<section class="page-head">
  <div class="wrap">
    <h1>Rooms</h1>
    <p>Rooms are add-ons to any overnight package, and every one has its own toilet and bath. The Villa package already includes them all.</p>
  </div>
</section>
<div class="wrap rooms">
${ROOMS.map((r) => {
    const d = DETAILS[r.id];
    return `<article class="room" id="${r.id}">
  <div class="room-photos count-${d.photos.length}">${d.photos.map(([img, alt], i) => photo(img, alt, { sizes: i ? '(min-width: 56rem) 22vw, 50vw' : '(min-width: 56rem) 45vw, 100vw' })).join('')}</div>
  <div class="room-text">
    <h2>${r.name}</h2>
    <p class="room-price">${peso(r.price)} <span>a night, added to your package</span></p>
    <p>${d.text}</p>
    <ul class="features">${d.features.map((f) => `<li>${f}</li>`).join('')}</ul>
  </div>
</article>`;
  }).join('\n')}
</div>
<section class="section section-night">
  <div class="wrap">
    <div class="section-head"><h2>Shared spaces</h2><p>Included with every package.</p></div>
    <div class="spaces spaces-even">
      ${COMMON.map(([name, text, img, alt]) => `<figure>${photo(img, alt, { sizes: '(min-width: 44rem) 33vw, 100vw' })}<figcaption><strong>${name}</strong> ${text}</figcaption></figure>`).join('\n      ')}
    </div>
    <div class="actions"><a class="btn" href="/booking?package=overnight-3pm">Book an overnight stay</a></div>
  </div>
</section>`,
});
