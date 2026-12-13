/* Admin - manage users (sequence diagram 18): list, edit, deactivate, delete. */

(function () {
  if (!requireAuth('../index.html')) return;
  renderShell({
    admin: true,
    title: 'Users',
    subtitle: 'Every student account in StudyMate.',
    active: 'users'
  });

  var body = document.getElementById('users-body');
  var search = document.getElementById('user-search');
  var query = '';

  search.addEventListener('input', function () { query = search.value.toLowerCase(); render(); });
  document.getElementById('reset-data').addEventListener('click', function () {
    if (!confirm('Reset the sample admin data back to the original list?')) return;
    AdminDB.reset();
    load();
  });

  load();

  function load() {
    var db = AdminDB.load();
    var total = db.users.length;
    var active = db.users.filter(function (u) { return u.status === 'active'; }).length;
    var tasks = db.users.reduce(function (s, u) { return s + u.tasks; }, 0);
    var done = db.users.reduce(function (s, u) { return s + u.completed; }, 0);

    document.getElementById('admin-stats').innerHTML =
      '<div class="card stat"><div class="label">Total users</div><div class="value">' + total + '</div><div class="foot">registered accounts</div></div>' +
      '<div class="card stat"><div class="label">Active</div><div class="value">' + active + '</div><div class="foot">' + (total - active) + ' deactivated</div></div>' +
      '<div class="card stat"><div class="label">Tasks created</div><div class="value">' + tasks + '</div><div class="foot">across all users</div></div>' +
      '<div class="card stat accent"><div class="label">Completion rate</div><div class="value">' +
        (tasks ? Math.round((done * 100 / tasks) * 10) / 10 : 0) + '<small>%</small></div>' +
        '<div class="foot">' + done + ' of ' + tasks + ' tasks</div></div>';

    render();
  }

  function render() {
    var users = AdminDB.load().users.filter(function (u) {
      return !query || u.name.toLowerCase().indexOf(query) > -1 || u.email.toLowerCase().indexOf(query) > -1;
    });

    if (!users.length) {
      body.innerHTML = emptyState('No users found', 'Nothing matches that search.');
      return;
    }

    body.innerHTML = '<table><thead><tr>' +
      '<th>User</th><th>Subjects</th><th>Tasks</th><th>Completion</th><th>Status</th><th>Joined</th><th class="t-right">Actions</th>' +
      '</tr></thead><tbody>' + users.map(function (u) {
        var pct = u.tasks ? Math.round((u.completed * 100 / u.tasks) * 10) / 10 : 0;
        return '<tr>' +
          '<td><div style="display:flex;align-items:center;gap:10px">' +
            '<div class="avatar-sm">' + esc(initials(u.name)) + '</div>' +
            '<div><div style="font-weight:600">' + esc(u.name) + '</div>' +
            '<div class="muted" style="font-size:12.5px">' + esc(u.email) + '</div></div>' +
          '</div></td>' +
          '<td>' + u.subjects + '</td>' +
          '<td>' + u.completed + ' / ' + u.tasks + '</td>' +
          '<td style="min-width:130px"><div style="display:flex;align-items:center;gap:8px">' +
            '<div class="bar thin" style="flex:1"><span style="width:' + Math.min(100, pct) + '%"></span></div>' +
            '<b style="font-size:12.5px">' + pct + '%</b></div></td>' +
          '<td>' + (u.status === 'active'
            ? '<span class="badge badge-done">Active</span>'
            : '<span class="badge">Inactive</span>') + '</td>' +
          '<td class="muted">' + fmtDate(u.joined) + '</td>' +
          '<td class="t-right"><div class="t-actions">' +
            '<button class="btn btn-sm" data-edit="' + u.id + '">Edit</button>' +
            '<button class="btn btn-sm" data-toggle="' + u.id + '">' + (u.status === 'active' ? 'Deactivate' : 'Activate') + '</button>' +
            '<button class="btn btn-sm btn-danger" data-delete="' + u.id + '">Delete</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';

    body.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () { openEdit(Number(btn.getAttribute('data-edit'))); });
    });

    body.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var db = AdminDB.load();
        var user = db.users.find(function (u) { return u.id === Number(btn.getAttribute('data-toggle')); });
        user.status = user.status === 'active' ? 'inactive' : 'active';
        AdminDB.save();
        toast(user.name + ' is now ' + user.status, 'success');
        load();
      });
    });

    body.querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var db = AdminDB.load();
        var user = db.users.find(function (u) { return u.id === Number(btn.getAttribute('data-delete')); });
        if (!confirm('Delete ' + user.name + '? Their subjects and tasks are removed too.')) return;
        db.users = db.users.filter(function (u) { return u.id !== user.id; });
        db.subjects = db.subjects.filter(function (s) { return s.owner !== user.name; });
        AdminDB.save();
        toast('User deleted', 'success');
        load();
      });
    });
  }

  function openEdit(id) {
    var db = AdminDB.load();
    var user = db.users.find(function (u) { return u.id === id; });

    var bodyHtml =
      '<div class="field"><label for="u-name">Name</label><input id="u-name" value="' + esc(user.name) + '"></div>' +
      '<div class="field"><label for="u-email">Email</label><input id="u-email" type="email" value="' + esc(user.email) + '"></div>' +
      '<div class="row2">' +
        '<div class="field"><label for="u-status">Status</label><select id="u-status">' +
          '<option value="active"' + (user.status === 'active' ? ' selected' : '') + '>Active</option>' +
          '<option value="inactive"' + (user.status === 'inactive' ? ' selected' : '') + '>Inactive</option>' +
        '</select></div>' +
        '<div class="field"><label for="u-tasks">Tasks</label><input id="u-tasks" type="number" min="0" value="' + user.tasks + '"></div>' +
      '</div>' +
      '<div class="form-error" id="u-error"></div>';

    var foot = '<button class="btn" onclick="closeModal()">Cancel</button>' +
      '<button class="btn btn-primary" id="u-save">Save changes</button>';

    openModal(modalShell('Edit user', bodyHtml, foot));

    document.getElementById('u-save').addEventListener('click', function () {
      var name = document.getElementById('u-name').value.trim();
      var email = document.getElementById('u-email').value.trim();
      var errBox = document.getElementById('u-error');

      if (!name || !email) {
        errBox.textContent = 'Name and email are required.';
        errBox.classList.add('show');
        return;
      }

      var oldName = user.name;
      user.name = name;
      user.email = email;
      user.status = document.getElementById('u-status').value;
      user.tasks = Math.max(0, Number(document.getElementById('u-tasks').value) || 0);
      if (user.completed > user.tasks) user.completed = user.tasks;
      db.subjects.forEach(function (s) { if (s.owner === oldName) s.owner = name; });
      AdminDB.save();
      closeModal();
      toast('User updated', 'success');
      load();
    });
  }
})();
