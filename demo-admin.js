/* Sample data for the ADMIN screens.
   The backend in StudyMate_Backend.zip has no admin endpoints and the User
   table has no role column, so the admin screens (diagrams 17-20) are shown
   with this sample data only. Nothing here calls the real API. */

const ADMIN_KEY = 'studymate.admin.db.v1';
const ADMIN_LOGIN = { email: 'admin@studymate.app', password: 'admin123' };

function adminSeed() {
  return {
    users: [
      { id: 1, name: 'Sara Ahmed', email: 'sara.ahmed@student.edu', subjects: 4, tasks: 11, completed: 4, status: 'active', joined: isoAt(-40, 9, 0) },
      { id: 2, name: 'Omar Khaled', email: 'omar.khaled@student.edu', subjects: 3, tasks: 9, completed: 6, status: 'active', joined: isoAt(-33, 10, 0) },
      { id: 3, name: 'Nour Adel', email: 'nour.adel@student.edu', subjects: 5, tasks: 14, completed: 5, status: 'active', joined: isoAt(-28, 11, 0) },
      { id: 4, name: 'Youssef Samir', email: 'youssef.samir@student.edu', subjects: 2, tasks: 6, completed: 1, status: 'inactive', joined: isoAt(-22, 12, 0) },
      { id: 5, name: 'Habiba Mostafa', email: 'habiba.mostafa@student.edu', subjects: 4, tasks: 12, completed: 9, status: 'active', joined: isoAt(-15, 9, 30) },
      { id: 6, name: 'Karim Fouad', email: 'karim.fouad@student.edu', subjects: 1, tasks: 3, completed: 0, status: 'active', joined: isoAt(-6, 14, 0) }
    ],
    subjects: [
      { id: 1, name: 'Database Systems', owner: 'Sara Ahmed', tasks: 3, sessions: 3 },
      { id: 2, name: 'Software Engineering', owner: 'Sara Ahmed', tasks: 2, sessions: 2 },
      { id: 3, name: 'Operating Systems', owner: 'Sara Ahmed', tasks: 3, sessions: 2 },
      { id: 4, name: 'Linear Algebra', owner: 'Sara Ahmed', tasks: 2, sessions: 1 },
      { id: 5, name: 'Data Structures', owner: 'Omar Khaled', tasks: 4, sessions: 2 },
      { id: 6, name: 'Computer Networks', owner: 'Omar Khaled', tasks: 3, sessions: 2 },
      { id: 7, name: 'Algorithms', owner: 'Omar Khaled', tasks: 2, sessions: 1 },
      { id: 8, name: 'Web Development', owner: 'Nour Adel', tasks: 4, sessions: 3 },
      { id: 9, name: 'Software Testing', owner: 'Nour Adel', tasks: 3, sessions: 1 },
      { id: 10, name: 'Artificial Intelligence', owner: 'Nour Adel', tasks: 3, sessions: 2 },
      { id: 11, name: 'Discrete Mathematics', owner: 'Nour Adel', tasks: 2, sessions: 1 },
      { id: 12, name: 'Project Management', owner: 'Nour Adel', tasks: 2, sessions: 1 },
      { id: 13, name: 'Statistics', owner: 'Youssef Samir', tasks: 3, sessions: 1 },
      { id: 14, name: 'Human Computer Interaction', owner: 'Habiba Mostafa', tasks: 4, sessions: 2 },
      { id: 15, name: 'Information Security', owner: 'Habiba Mostafa', tasks: 3, sessions: 2 },
      { id: 16, name: 'Physics', owner: 'Karim Fouad', tasks: 3, sessions: 0 }
    ]
  };
}

const AdminDB = {
  data: null,
  load: function () {
    if (!this.data) {
      var raw = localStorage.getItem(ADMIN_KEY);
      if (raw) { try { this.data = JSON.parse(raw); } catch (e) { this.data = null; } }
      if (!this.data) { this.data = adminSeed(); this.save(); }
    }
    return this.data;
  },
  save: function () { localStorage.setItem(ADMIN_KEY, JSON.stringify(this.data)); },
  reset: function () { localStorage.removeItem(ADMIN_KEY); this.data = null; this.load(); }
};

/* Numbers for the reports screen, derived from the sample users. */
function adminReport(periodDays) {
  var db = AdminDB.load();
  var users = db.users.filter(function (u) {
    return (Date.now() - new Date(u.joined).getTime()) / 86400000 <= periodDays;
  });

  var tasks = users.reduce(function (sum, u) { return sum + u.tasks; }, 0);
  var completed = users.reduce(function (sum, u) { return sum + u.completed; }, 0);

  var weeks = Math.min(6, Math.max(1, Math.round(periodDays / 7)));
  var series = [];
  for (var i = weeks - 1; i >= 0; i--) {
    var from = Date.now() - (i + 1) * 7 * 86400000;
    var to = Date.now() - i * 7 * 86400000;
    var inWeek = db.users.filter(function (u) {
      var t = new Date(u.joined).getTime();
      return t >= from && t < to;
    });
    series.push({
      label: i === 0 ? 'this wk' : '-' + i + 'w',
      value: inWeek.length
    });
  }

  return {
    period_days: periodDays,
    new_users: users.length,
    total_users: db.users.length,
    active_users: db.users.filter(function (u) { return u.status === 'active'; }).length,
    total_tasks: tasks,
    completed_tasks: completed,
    completion_rate: tasks ? Math.round((completed * 100 / tasks) * 10) / 10 : 0,
    total_subjects: db.subjects.length,
    avg_tasks_per_user: users.length ? Math.round((tasks / users.length) * 10) / 10 : 0,
    series: series,
    top_subjects: db.subjects.slice().sort(function (a, b) { return b.tasks - a.tasks; }).slice(0, 5)
  };
}
