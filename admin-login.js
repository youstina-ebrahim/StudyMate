/* Admin login (sequence diagram 17). The diagram checks "role = admin";
   the backend has no role column yet, so this screen validates against the
   sample admin account and stores an admin session for the demo. */

(function () {
  if (getToken() && getUser() && getUser().role === 'admin') location.replace('users.html');

  var form = document.getElementById('admin-form');
  var errBox = document.getElementById('admin-error');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.classList.remove('show');

    var email = document.getElementById('email').value.trim().toLowerCase();
    var password = document.getElementById('password').value;

    if (email !== ADMIN_LOGIN.email || password !== ADMIN_LOGIN.password) {
      errBox.textContent = 'Invalid email or password, or this account is not an administrator.';
      errBox.classList.add('show');
      return;
    }

    setSession('demo-admin-token', { id: 100, name: 'Dr. Ahmed Kamal', email: ADMIN_LOGIN.email, role: 'admin' }, 'demo');
    location.href = 'users.html';
  });
})();
