(function () {
  var page = document.querySelector('#root > div:first-child');
  if (!page) return;

  function updateHue(scrollTarget) {
    var scrollTop = scrollTarget && scrollTarget !== document
      ? scrollTarget.scrollTop
      : (document.scrollingElement ? document.scrollingElement.scrollTop : window.scrollY);
    var hue = ((Math.round((scrollTop || 0) * 0.72) % 360) + 360) % 360;
    page.style.setProperty('--brand-hue', hue + 'deg');
  }

  updateHue(document);
  window.addEventListener('scroll', function () { updateHue(document); }, { passive: true });
  document.addEventListener('scroll', function (event) { updateHue(event.target); }, { passive: true, capture: true });
})();
