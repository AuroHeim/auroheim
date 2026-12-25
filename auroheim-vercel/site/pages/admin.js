export default () => ({
  path: '/admin',
  title: 'AuroHeim bookings',
  description: 'Staff only.',
  script: 'admin.js',
  noindex: true,
  bare: true,
  body: `
<div class="wrap admin">
  <form id="login" class="login" hidden novalidate>
    <h1>Staff sign-in</h1>
    <div class="field"><label for="username">Username</label><input id="username" name="username" autocomplete="username" autocapitalize="none"></div>
    <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password"></div>
    <p class="error" id="login-error" role="alert" hidden></p>
    <button class="btn">Sign in</button>
  </form>
  <div id="panel" hidden>
    <div class="admin-head"><h1>Bookings</h1><button type="button" class="btn btn-small btn-quiet" id="refresh">Refresh</button><button type="button" class="btn btn-small btn-quiet" id="logout">Sign out</button></div>
    <div class="admin-tools">
      <div class="tabs" id="tabs" role="group" aria-label="Filter by status"></div>
      <input id="search" type="search" placeholder="Search code, name or number" aria-label="Search bookings">
    </div>
    <p class="error" id="admin-error" role="alert" hidden></p>
    <div id="list" class="admin-list" aria-live="polite"></div>
  </div>
</div>`,
});
