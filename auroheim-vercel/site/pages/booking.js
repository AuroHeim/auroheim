import { DOWNPAYMENT, FACEBOOK_URL, GROUPS, HOLD_HOURS, MAX_GUESTS, PACKAGES, ROOMS, peso } from '../../lib/catalog.js';

const choice = (p) => `<label class="choice">
          <input type="radio" name="packageId" value="${p.id}">
          <span class="choice-body"><strong>${p.hours}</strong><span>${p.guests ? `Up to ${p.guests} guests` : p.includes}</span></span>
          <span class="choice-price">${peso(p.price)}${p.overnight ? '<small> a night</small>' : ''}</span>
        </label>`;

export default () => ({
  path: '/booking',
  title: 'Book a date at AuroHeim',
  description: 'See which dates are open at AuroHeim, Lucena City, and send a booking request online.',
  script: 'booking.js',
  body: `
<section class="page-head">
  <div class="wrap">
    <h1>Book a date</h1>
    <p>Send a request, then lock it in with a ${peso(DOWNPAYMENT)} downpayment within ${HOLD_HOURS} hours.</p>
  </div>
</section>
<noscript><p class="wrap notice">Online booking needs JavaScript. You can also <a href="${FACEBOOK_URL}">book through Facebook</a>.</p></noscript>
<form class="wrap booking" id="booking" novalidate>
  <div class="booking-main">
    <fieldset id="field-packageId" tabindex="-1">
      <legend>Package</legend>
      <p class="error" id="error-packageId" hidden></p>
      ${GROUPS.map((g) => `<div class="choices">
        <h2 class="choices-title">${g.name} <span>${g.note}</span></h2>
        ${PACKAGES.filter((p) => p.group === g.id).map(choice).join('\n        ')}
      </div>`).join('\n      ')}
    </fieldset>

    <fieldset id="field-dates" tabindex="-1">
      <legend>Date</legend>
      <p class="error" id="error-dates" hidden></p>
      <p id="date-hint" class="hint" aria-live="polite"></p>
      <div class="calendar">
        <div class="cal-head">
          <button type="button" id="cal-prev" aria-label="Previous month">‹</button>
          <strong id="cal-title" aria-live="polite"></strong>
          <button type="button" id="cal-next" aria-label="Next month">›</button>
        </div>
        <div class="cal-week" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
        <div class="cal-days" id="cal-days"></div>
        <div class="cal-problem" id="cal-problem" hidden>
          <p>We couldn’t load the open dates.</p>
          <button type="button" class="btn btn-small" id="cal-retry">Try again</button>
        </div>
      </div>
      <ul class="legend" aria-hidden="true"><li class="is-picked">Your dates</li><li class="is-pending">On hold</li><li class="is-taken">Booked</li></ul>
    </fieldset>

    <fieldset id="field-rooms" tabindex="-1" hidden>
      <legend>Extra rooms <span>Optional</span></legend>
      <p class="error" id="error-rooms" hidden></p>
      <p class="hint" id="rooms-included" hidden>The Villa already includes every room.</p>
      <div id="room-list">
        ${ROOMS.map((r) => `<label class="room-row"><span><strong>${r.name}</strong><span>${r.summary}</span></span><span class="choice-price">${peso(r.price)}<small> a night</small></span>
          <select name="room-${r.id}" aria-label="How many: ${r.name}">${Array.from({ length: r.available + 1 }, (_, n) => `<option value="${n}">${n === 0 ? 'None' : n}</option>`).join('')}</select></label>`).join('\n        ')}
      </div>
    </fieldset>

    <fieldset>
      <legend>Your details</legend>
      <div class="fields">
        <div class="field"><label for="name">Full name</label><input id="name" name="name" autocomplete="name" maxlength="80" aria-describedby="error-name"><p class="error" id="error-name" hidden></p></div>
        <div class="field"><label for="contact">Contact number</label><input id="contact" name="contact" type="tel" autocomplete="tel" maxlength="30" placeholder="0917 123 4567" aria-describedby="error-contact"><p class="error" id="error-contact" hidden></p></div>
        <div class="field"><label for="guests">Number of guests</label><input id="guests" name="guests" type="number" inputmode="numeric" min="1" max="${MAX_GUESTS}" aria-describedby="guests-hint error-guests"><p class="hint" id="guests-hint">Your best estimate is fine.</p><p class="error" id="error-guests" hidden></p></div>
        <div class="field field-wide"><label for="notes">Special requests <span>Optional</span></label><textarea id="notes" name="notes" rows="3" maxlength="500" placeholder="Birthday setup, early check-in"></textarea></div>
        <div class="trap" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
      </div>
    </fieldset>
  </div>

  <aside class="summary" aria-label="Booking summary">
    <h2>Your booking</h2>
    <dl id="summary-lines"></dl>
    <p class="summary-total"><span>Total</span><strong id="summary-total">₱0</strong></p>
    <p class="hint" id="summary-note">${peso(DOWNPAYMENT)} downpayment within ${HOLD_HOURS} hours.</p>
    <p class="error" id="error-form" role="alert" hidden></p>
    <button class="btn" id="submit">Send booking request</button>
  </aside>
</form>`,
});
