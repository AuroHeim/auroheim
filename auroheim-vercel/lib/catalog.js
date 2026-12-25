// Everything AuroHeim sells, in one place. Change a price or a guest limit here
// and the website, the booking form and the server all follow.

export const FACEBOOK_URL = 'https://www.facebook.com/share/1CECqKaEFn/';
export const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('AuroHeim Private Resort, Rosario Village, Iyam, Lucena City');

export const DOWNPAYMENT = 5000;
export const HOLD_HOURS = 24; // how long a guest has to send the downpayment
export const MAX_GUESTS = 60; // whole property, any package
export const MAX_NIGHTS = 30;
export const MAX_DAYS_AHEAD = 550;

// start/end are hours on a 24-hour clock. `overnight` packages end the next day
// and can be booked for several nights. `guests: null` means only MAX_GUESTS applies.
export const PACKAGES = [
  { id: 'day-4pm', group: 'day', name: 'Daytime 10AM–4PM', hours: '10AM – 4PM', start: 10, end: 16, price: 7000, guests: 15 },
  { id: 'day-8pm', group: 'day', name: 'Daytime 10AM–8PM', hours: '10AM – 8PM', start: 10, end: 20, price: 11000, guests: 20 },
  { id: 'day-10pm', group: 'day', name: 'Daytime 10AM–10PM', hours: '10AM – 10PM', start: 10, end: 22, price: 13000, guests: 20 },
  { id: 'party-4pm', group: 'party', name: 'Party 10AM–4PM', hours: '10AM – 4PM', start: 10, end: 16, price: 9000, guests: 30 },
  { id: 'party-8pm', group: 'party', name: 'Party 10AM–8PM', hours: '10AM – 8PM', start: 10, end: 20, price: 12000, guests: 40 },
  { id: 'party-10pm', group: 'party', name: 'Party 10AM–10PM', hours: '10AM – 10PM', start: 10, end: 22, price: 15000, guests: 50 },
  { id: 'overnight-3pm', group: 'overnight', name: 'Overnight 3PM–9AM', hours: '3PM – 9AM', start: 15, end: 9, price: 17000, guests: null, overnight: true, includes: 'Full 1st floor, karaoke and guest room' },
  { id: 'overnight-12pm', group: 'overnight', name: 'Overnight 12PM–9AM', hours: '12PM – 9AM', start: 12, end: 9, price: 19000, guests: null, overnight: true, includes: 'Full 1st floor, karaoke and guest room' },
  { id: 'villa', group: 'villa', name: 'AuroHeim Villa 12PM–10AM', hours: '12PM – 10AM', start: 12, end: 10, price: 25000, guests: null, overnight: true, allRooms: true, includes: 'The entire villa: 7 rooms, each with its own toilet and bath' },
];

export const GROUPS = [
  { id: 'day', name: 'Daytime', note: 'Single day' },
  { id: 'party', name: 'Party', note: 'Single day, bigger groups' },
  { id: 'overnight', name: 'Overnight', note: 'Per night' },
  { id: 'villa', name: 'AuroHeim Villa', note: 'Per night, whole property' },
];

// Add-on rooms for overnight packages. The Villa already includes all of them.
export const ROOMS = [
  { id: 'double', name: 'Double Bed Room', price: 3000, available: 3, summary: 'TV, aircon, private bath' },
  { id: 'bunk', name: 'Bunk Room', price: 4000, available: 1, summary: 'Bunk beds, aircon, private bath' },
  { id: 'suite', name: 'Grand Suite', price: 5000, available: 1, summary: 'King bed, sitting area, TV, aircon' },
];

export const AMENITIES = [
  'Pool and jacuzzi', 'Karaoke room', 'Lounge hall', 'BBQ grill', 'Gas stove',
  'Refrigerator', 'Water dispenser', 'High-speed Wi-Fi', 'Air conditioning', 'Outdoor shower',
];

export const findPackage = (id) => PACKAGES.find((p) => p.id === id);
export const findRoom = (id) => ROOMS.find((r) => r.id === id);
export const peso = (n) => '₱' + Number(n).toLocaleString('en-PH');
