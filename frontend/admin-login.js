(function () {
  var form = document.getElementById('admin-login-form');
  var emailInput = document.getElementById('admin-email');
  var passwordInput = document.getElementById('admin-password');
  var message = document.getElementById('login-message');
  var submit = document.getElementById('admin-login-submit');
  if (!form) return;

  function adminRoute() { return '/admin.html'; }
  fetch('/api/admin/session', { credentials: 'same-origin', cache: 'no-store' })
    .then(function (response) { if (response.ok) window.location.replace(adminRoute()); })
    .catch(function () {});

  if (passwordInput) passwordInput.addEventListener('input', function () {
    passwordInput.value = passwordInput.value.replace(/\D/g, '').slice(0, 6);
  });


  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (message) message.textContent = '';
    if (!form.reportValidity()) return;
    if (submit) submit.disabled = true;

    fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput.value.trim(), password: passwordInput.value })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok) throw new Error(data.message || 'Sign in failed. Check your email and password.');
        window.location.replace(adminRoute());
      });
    }).catch(function (error) {
      if (message) message.textContent = error.message === 'Failed to fetch'
        ? 'The authentication server is unavailable. Start the MUNCHBOX server and try again.'
        : error.message;
      if (submit) submit.disabled = false;
    });
  });
})();
