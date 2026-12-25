export default () => ({
  path: '/404',
  title: 'Page not found | AuroHeim',
  description: 'That page does not exist.',
  noindex: true,
  body: `
<section class="page-head page-head-tall">
  <div class="wrap">
    <h1>That page isn’t here</h1>
    <p>The link may be old or mistyped.</p>
    <div class="actions"><a class="btn" href="/">Go to the homepage</a><a class="btn btn-line" href="/booking">Check dates</a></div>
  </div>
</section>`,
});
