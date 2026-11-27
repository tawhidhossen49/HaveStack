/* legal: Terms of Service and Privacy Policy
   Each document is one row in site_settings (legal_terms, legal_privacy).
   terms.html and privacy.html show the saved text, or the default they
   ship with when nothing has been saved. The editor starts from whichever
   the public page is showing, so the first save never loses the default. */
(function () {
  "use strict";
  var A = window.Admin;
  AdminAuth.requireAdmin().then(function (admin) {
    var content = A.Shell("legal.html", 'Legal pages', 'The Terms of Service and the Privacy Policy.', null, admin);
    if (!content) return;

    var DOCS = [
      { key: 'legal_terms', page: 'terms.html', title: 'Terms of Service' },
      { key: 'legal_privacy', page: 'privacy.html', title: 'Privacy Policy' }
    ];

    content.innerHTML = A.notice(
      'Write in plain text. A line starting with ## is a section heading, ### a smaller heading, ' +
      'and lines starting with - form a list. Leave a blank line between paragraphs. ' +
      '**Two stars** make text bold, and [label](mailto:havestack@gmail.com) makes a link. ' +
      'Saving publishes the text on the public page straight away.') +
      DOCS.map(function (d) {
        return A.panel({
          title: d.title,
          note: 'Shown on ' + d.page + '.',
          body:
            '<div class="field"><label for="t-' + d.key + '">Text</label>' +
              '<textarea id="t-' + d.key + '" rows="22" spellcheck="true" style="font-family:ui-monospace,Consolas,monospace;font-size:13.5px;line-height:1.55">Loading</textarea></div>' +
            '<div id="p-' + d.key + '" hidden style="border:1px solid var(--line);padding:16px 20px;margin-top:4px;line-height:1.6"></div>',
          foot:
            '<button class="btn btn-key btn-sm" type="button" data-save="' + d.key + '">Save and publish</button> ' +
            '<button class="btn btn-sm" type="button" data-preview="' + d.key + '">Preview</button> ' +
            '<button class="btn btn-sm" type="button" data-reset="' + d.key + '">Back to the shipped text</button> ' +
            '<a class="btn btn-sm" href="../' + d.page + '" target="_blank" rel="noopener">Open the page</a>'
        });
      }).join('');

    /* the default lives inside the public page itself, in #legal-src */
    function shipped(d) {
      return fetch('../' + d.page, { cache: 'no-store' }).then(function (r) { return r.text(); })
        .then(function (html) {
          var el = new DOMParser().parseFromString(html, 'text/html').getElementById('legal-src');
          return el ? el.textContent.replace(/^\n/, '') : '';
        });
    }

    DOCS.forEach(function (d) {
      var ta = document.getElementById('t-' + d.key);
      AdminAuth.client().from('site_settings').select('value').eq('key', d.key).maybeSingle()
        .then(function (r) {
          var saved = r.data && r.data.value;
          if (saved && saved.trim()) { ta.value = saved; return; }
          return shipped(d).then(function (t) { ta.value = t; });
        })
        .catch(function () { ta.value = ''; A.toast('Could not read ' + d.title + '.', true); });
    });

    content.addEventListener('click', function (e) {
      var sv = e.target.closest('[data-save]'), pv = e.target.closest('[data-preview]'),
          rs = e.target.closest('[data-reset]');
      var key = (sv || pv || rs) && (sv || pv || rs).getAttribute(sv ? 'data-save' : pv ? 'data-preview' : 'data-reset');
      if (!key) return;
      var d = DOCS.filter(function (x) { return x.key === key; })[0];
      var ta = document.getElementById('t-' + key), box = document.getElementById('p-' + key);

      if (pv) {
        box.hidden = !box.hidden;
        if (!box.hidden) box.innerHTML = HSLegal.md(ta.value).html;
        pv.textContent = box.hidden ? 'Preview' : 'Hide preview';
        return;
      }
      if (rs) {
        if (!window.confirm('Replace the text in the editor with the text the page shipped with?\n\nNothing is published until you save.')) return;
        shipped(d).then(function (t) { ta.value = t; A.toast('Shipped text loaded. Save to publish it.'); });
        return;
      }
      var value = ta.value.trim();
      if (value.length < 200) { A.toast('That is too short to be the whole document.', true); return; }
      sv.disabled = true;
      AdminAuth.client().from('site_settings')
        .upsert({ key: key, value: value, label: d.title, updated_at: new Date().toISOString() }, { onConflict: 'key' })
        .then(function (r) {
          sv.disabled = false;
          if (r.error) { A.toast(r.error.message, true); return; }
          A.toast(d.title + ' is published.');
        });
    });
  });
})();
