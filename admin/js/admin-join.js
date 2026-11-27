/* join: Join our team
   Everything about the Join our team block lives on this page:
     - where the homepage button (and the footer link) goes: join.html on
       this site, or an outside form such as a Google Form
     - the heading and text of the homepage block
     - the heading, intro and roles of join.html
     - the applications sent through join.html
   The words and the switch are rows in site_settings, created on first save.
   The photo is replaced from Images, under "Join our team". */
(function () {
  "use strict";
  var A = window.Admin;
  AdminAuth.requireAdmin().then(function (admin) {
    var content = A.Shell("join.html", 'Join our team', 'The careers block, the join page and the applications it receives.', null, admin);
    if (!content) return;

    var KEYS = ['join_mode', 'join_link', 'join_home_heading', 'join_home_text', 'join_page_heading', 'join_page_intro', 'join_roles'];
    var DEFAULTS = {
      join_mode: 'page', join_link: '',
      join_home_heading: 'Join our team.',
      join_home_text: 'HaveStack brings together people who want to build technology that lasts. If you want to learn, build and grow with us, we would like to hear from you.',
      join_page_heading: 'Join our team.',
      join_page_intro: 'HaveStack brings together people who want to build technology that lasts. Tell us who you are, what you do, and what you want to work on. We read every application.',
      join_roles: 'Software developer\nUI and UX designer\nProject manager\nSales and business development\nOther'
    };
    var esc = A.escapeHtml;
    function field(id, label, value, opts) {
      opts = opts || {};
      return '<div class="field"><label for="' + id + '">' + label + '</label>' +
        (opts.rows ? '<textarea id="' + id + '" rows="' + opts.rows + '">' + esc(value) + '</textarea>'
                   : '<input id="' + id + '" type="text" value="' + esc(value) + '"' + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') + ' />') +
        (opts.hint ? '<span class="hint">' + opts.hint + '</span>' : '') + '</div>';
    }

    content.innerHTML = '<div id="settings">' + A.panel({ title: 'Loading', body: A.empty('Loading', 'Reading the settings.') }) + '</div>' +
      A.panel({ title: 'Applications', note: 'Sent through the form on join.html, newest first.', flush: true,
        body: '<div id="apps">' + A.empty('Loading', 'Reading applications.') + '</div>' });

    var box = document.getElementById('settings');
    AdminAuth.client().from('site_settings').select('key,value').in('key', KEYS).then(function (r) {
      var v = {};
      KEYS.forEach(function (k) { v[k] = DEFAULTS[k]; });
      (r.data || []).forEach(function (row) { if (row.value !== null && row.value !== '') v[row.key] = row.value; });
      if (r.error) A.toast(r.error.message, true);

      box.innerHTML =
        A.panel({
          title: 'Where the button goes',
          note: 'Applies to the Join our team button on the homepage and the link in the footer.',
          body:
            '<div class="field"><label><input type="radio" name="jmode" value="page"' + (v.join_mode !== 'link' ? ' checked' : '') + ' /> ' +
              'The join page on this site, with its own form (applications appear below)</label></div>' +
            '<div class="field"><label><input type="radio" name="jmode" value="link"' + (v.join_mode === 'link' ? ' checked' : '') + ' /> ' +
              'An outside form, such as a Google Form</label></div>' +
            field('jlink', 'Outside form address', v.join_link, { ph: 'https://forms.gle/...', hint: 'Used only when the outside form is chosen. It must start with https://' }),
          foot: '<button class="btn btn-key btn-sm" type="button" data-save="mode">Save</button>'
        }) +
        A.panel({
          title: 'Homepage block',
          note: 'The words beside the photo. The photo itself is replaced from Images.',
          body: field('jhh', 'Heading', v.join_home_heading) + field('jht', 'Text', v.join_home_text, { rows: 3 }),
          foot: '<button class="btn btn-key btn-sm" type="button" data-save="home">Save</button> ' +
                '<a class="btn btn-sm" href="media.html">Change the photo</a>'
        }) +
        A.panel({
          title: 'Join page',
          note: 'What join.html says above the form, and the roles an applicant can choose.',
          body: field('jph', 'Heading', v.join_page_heading) + field('jpi', 'Intro', v.join_page_intro, { rows: 3 }) +
                field('jroles', 'Roles', v.join_roles, { rows: 6, hint: 'One per line. Other is always added at the end.' }),
          foot: '<button class="btn btn-key btn-sm" type="button" data-save="page">Save</button> ' +
                '<a class="btn btn-sm" href="../join.html" target="_blank" rel="noopener">Open the page</a>'
        });
    });

    function val(id) { return document.getElementById(id).value.trim(); }
    function save(rows, btn, done) {
      btn.disabled = true;
      var now = new Date().toISOString();
      AdminAuth.client().from('site_settings')
        .upsert(rows.map(function (r) { return { key: r[0], value: r[1], label: r[2], updated_at: now }; }), { onConflict: 'key' })
        .then(function (r) {
          btn.disabled = false;
          if (r.error) { A.toast(r.error.message, true); return; }
          A.toast(done);
        });
    }

    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-save]');
      if (!b) return;
      var what = b.getAttribute('data-save');
      if (what === 'mode') {
        var mode = (box.querySelector('input[name="jmode"]:checked') || {}).value || 'page', link = val('jlink');
        if (mode === 'link' && !/^https:\/\/\S+$/.test(link)) { A.toast('Enter the outside form address, starting with https://', true); return; }
        save([['join_mode', mode, 'Join button goes to'], ['join_link', link, 'Join outside form']], b,
          mode === 'link' ? 'The button now opens the outside form.' : 'The button now opens the join page.');
      } else if (what === 'home') {
        if (!val('jhh')) { A.toast('Give the block a heading.', true); return; }
        save([['join_home_heading', val('jhh'), 'Join block heading'], ['join_home_text', val('jht'), 'Join block text']], b, 'Homepage block saved.');
      } else if (what === 'page') {
        if (!val('jph')) { A.toast('Give the page a heading.', true); return; }
        save([['join_page_heading', val('jph'), 'Join page heading'], ['join_page_intro', val('jpi'), 'Join page intro'],
              ['join_roles', val('jroles'), 'Join page roles']], b, 'Join page saved.');
      }
    });

    /* ---- applications ----------------------------------------------------- */
    var apps = document.getElementById('apps'), list = [];
    var STATUS = ['new', 'reviewed', 'contacted', 'closed'];
    function loadApps() {
      AdminAuth.client().from('job_applications').select('*').order('created_at', { ascending: false }).limit(200)
        .then(function (r) {
          if (r.error) {
            apps.innerHTML = A.failed(/job_applications/.test(r.error.message || '')
              ? 'The applications table does not exist yet. Run supabase/join-schema.sql in the SQL editor.'
              : r.error.message);
            return;
          }
          list = r.data || [];
          if (!list.length) { apps.innerHTML = A.empty('No applications yet', 'When somebody sends the form on join.html, it appears here.'); return; }
          apps.innerHTML = A.table(['Name', 'Role', 'Email', 'Received', 'Status', ''], list.map(function (x) {
            var d = new Date(x.created_at);
            return '<tr>' +
              '<td><b>' + esc(x.full_name) + '</b></td>' +
              '<td>' + esc(x.role) + '</td>' +
              '<td><a href="mailto:' + esc(x.email) + '">' + esc(x.email) + '</a></td>' +
              '<td class="num">' + (isNaN(d) ? '' : d.toISOString().slice(0, 10)) + '</td>' +
              '<td><select data-status="' + x.id + '">' + STATUS.map(function (s) {
                return '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td>' +
              '<td><div class="row-actions" style="justify-content:flex-end">' +
                '<button class="btn btn-sm" type="button" data-read="' + x.id + '">Read</button>' +
                '<button class="btn btn-sm btn-danger" type="button" data-del="' + x.id + '">Delete</button>' +
              '</div></td></tr>';
          }).join(''));
        });
    }
    function byId(id) { return list.filter(function (x) { return x.id === id; })[0]; }

    apps.addEventListener('change', function (e) {
      var s = e.target.closest('[data-status]');
      if (!s) return;
      A.update('job_applications', s.getAttribute('data-status'), { status: s.value }).then(function (r) {
        if (r.error) { A.toast(r.error, true); return; }
        A.toast('Marked ' + s.value + '.');
      });
    });
    apps.addEventListener('click', function (e) {
      var rd = e.target.closest('[data-read]'), dl = e.target.closest('[data-del]');
      if (rd) {
        var x = byId(rd.getAttribute('data-read'));
        if (!x) return;
        A.modal({ title: x.full_name + ', ' + x.role, confirm: 'Close', fields: [
          { name: 'email', label: 'Email', value: x.email },
          { name: 'phone', label: 'Phone', value: x.phone || '' },
          { name: 'links', label: 'Links', value: x.links || '' },
          { name: 'message', label: 'About them', value: x.message, multiline: true, rows: 10 }
        ] });
        return;
      }
      if (dl) {
        var y = byId(dl.getAttribute('data-del'));
        if (!window.confirm('Delete the application from ' + (y ? y.full_name : 'this person') + '? This cannot be undone.')) return;
        dl.disabled = true;
        A.remove('job_applications', dl.getAttribute('data-del')).then(function (r) {
          if (r.error) { A.toast(r.error, true); dl.disabled = false; return; }
          A.toast('Deleted.'); loadApps();
        });
      }
    });
    loadApps();
  });
})();
