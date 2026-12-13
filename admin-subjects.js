/* Admin - manage subjects (sequence diagram 19): list every subject with its
   owner, add / edit / delete. Sample data only. */

(function () {
  if (!requireAuth('../index.html')) return;
  renderShell({
    admin: true,
    title: 'Subjects',
    subtitle: 'All subjects across every account.',
    active: 'subjects'
  });

  var body = document.getElementById('subjects-body');
  document.getElementById('add-subject').addEventListener('click', function () { openForm(null); });

  load();

  function load() {
    var db = AdminDB.load();
    var subjects = db.subjects.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });

    if (!subjects.length) {
      body.innerHTML = emptyState('No subjects', 'Add the first subject with the button above.');
      return;
    }

    body.innerHTML = '<table><thead><tr>' +
      '<th>Subject</th><th>Owner</th><th>Tasks</th><th>Sessions / week</th><th class="t-right">Actions</th>' +
      '</tr></thead><tbody>' + subjects.map(function (s) {
        return '<tr>' +
          '<td style="font-weight:600">' + esc(s.name) + '</td>' +
          '<td>' + esc(s.owner) + '</td>' +
          '<td>' + s.tasks + '</td>' +
          '<td>' + s.sessions + '</td>' +
          '<td class="t-right"><div class="t-actions">' +
            '<button class="btn btn-sm" data-edit="' + s.id + '">Edit</button>' +
            '<button class="btn btn-sm btn-danger" data-delete="' + s.id + '">Delete</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';

    body.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openForm(subjects.find(function (s) { return s.id === Number(btn.getAttribute('data-edit')); }));
      });
    });

    body.querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var db2 = AdminDB.load();
        var subject = db2.subjects.find(function (s) { return s.id === Number(btn.getAttribute('data-delete')); });
        if (!confirm('Delete "' + subject.name + '"? The owner\'s tasks for it are removed too.')) return;
        db2.subjects = db2.subjects.filter(function (s) { return s.id !== subject.id; });
        AdminDB.save();
        toast('Subject deleted', 'success');
        load();
      });
    });
  }

  function openForm(subject) {
    var editing = !!subject;
    var owners = AdminDB.load().users.map(function (u) { return u.name; });

    var bodyHtml =
      '<div class="field"><label for="as-name">Subject name</label>' +
        '<input id="as-name" maxlength="100" value="' + esc(editing ? subject.name : '') + '"></div>' +
      '<div class="field"><label for="as-owner">Owner</label><select id="as-owner">' +
        owners.map(function (o) {
          return '<option value="' + esc(o) + '"' + (editing && subject.owner === o ? ' selected' : '') + '>' + esc(o) + '</option>';
        }).join('') + '</select></div>' +
      '<div class="form-error" id="as-error"></div>';

    var foot = '<button class="btn" onclick="closeModal()">Cancel</button>' +
      '<button class="btn btn-primary" id="as-save">' + (editing ? 'Save changes' : 'Add subject') + '</button>';

    openModal(modalShell(editing ? 'Edit subject' : 'New subject', bodyHtml, foot));

    document.getElementById('as-save').addEventListener('click', function () {
      var name = document.getElementById('as-name').value.trim();
      var owner = document.getElementById('as-owner').value;
      var errBox = document.getElementById('as-error');

      if (!name) {
        errBox.textContent = 'Name is required.';
        errBox.classList.add('show');
        return;
      }

      var db = AdminDB.load();
      if (editing) {
        subject.name = name;
        subject.owner = owner;
      } else {
        db.subjects.push({ id: Math.max.apply(null, db.subjects.map(function (s) { return s.id; }).concat([0])) + 1, name: name, owner: owner, tasks: 0, sessions: 0 });
      }
      AdminDB.save();
      closeModal();
      toast(editing ? 'Subject updated' : 'Subject added', 'success');
      load();
    });
  }
})();
