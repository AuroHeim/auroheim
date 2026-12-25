export default () => ({
  path: '/track',
  title: 'Track your AuroHeim booking',
  description: 'Enter your AuroHeim booking code to see its status and what to do next.',
  script: 'track.js',
  body: `
<section class="page-head">
  <div class="wrap">
    <h1 id="track-title" tabindex="-1">Track your booking</h1>
    <p id="track-lead">Enter the code you got when you booked.</p>
  </div>
</section>
<div class="wrap track">
  <div id="result" hidden></div>
  <form id="track-form" class="track-form" novalidate>
    <div class="field"><label for="code">Booking code</label><input id="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="AH-2512-7KQ4XM" aria-describedby="track-error"><p class="error" id="track-error" role="alert" hidden></p></div>
    <button class="btn">Check status</button>
  </form>
</div>`,
});
