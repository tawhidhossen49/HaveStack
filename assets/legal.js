/* =========================================================
   legal.js
   ---------------------------------------------------------
   Renders the Terms of Service and the Privacy Policy from
   plain text that the admin panel edits.

   The text is a small markdown subset, nothing more:
     ## Heading        a section (also listed in the contents)
     ### Subheading
     - item            a list (every line of the block)
     **bold**  and  [label](https://... | mailto:... | page.html)
   Blocks are separated by a blank line. Everything is HTML
   escaped first, so the admin text can never inject markup.

   On terms.html and privacy.html the page already holds the
   rendered default, so a crawler and a reader with no script
   see the full document. When the admin panel has saved a
   version, it replaces the default here.
   ========================================================= */
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|[a-z0-9-]+\.html)[^)\s]*)\)/g, '<a href="$2">$1</a>');
  }
  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "s";
  }

  /* returns { html, toc } where toc is [[id, title], ...] */
  function md(src) {
    var out = [], toc = [], used = {};
    String(src || "").replace(/\r/g, "").split(/\n{2,}/).forEach(function (block) {
      var lines = block.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return;
      var first = lines[0];
      if (/^## /.test(first)) {
        var t = first.slice(3), id = slug(t);
        while (used[id]) id += "-x";
        used[id] = 1; toc.push([id, t]);
        out.push('<h2 class="h2" id="' + id + '">' + inline(t) + "</h2>");
        lines = lines.slice(1);
      } else if (/^### /.test(first)) {
        out.push('<h3 class="h3">' + inline(first.slice(4)) + "</h3>");
        lines = lines.slice(1);
      }
      if (!lines.length) return;
      if (lines.every(function (l) { return /^- /.test(l); })) {
        out.push('<ul class="points">' + lines.map(function (l) { return "<li>" + inline(l.slice(2)) + "</li>"; }).join("") + "</ul>");
      } else {
        out.push("<p>" + inline(lines.join(" ")) + "</p>");
      }
    });
    return { html: out.join("\n"), toc: toc };
  }

  function tocHtml(toc) {
    return toc.map(function (t) { return '<li><a href="#' + t[0] + '">' + esc(t[1]) + "</a></li>"; }).join("");
  }

  var api = { md: md, tocHtml: tocHtml };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }
  window.HSLegal = api;

  /* ---- page mode -------------------------------------------------------- */
  var art = document.getElementById("legal");
  var CFG = window.SITE_CONFIG || {};
  if (!art || !CFG.supabaseUrl || !CFG.supabaseKey) return;
  var key = art.getAttribute("data-key");

  fetch(CFG.supabaseUrl + "/rest/v1/site_settings?select=value,updated_at&key=eq." + encodeURIComponent(key), {
    headers: { apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey },
    cache: "no-store"
  }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rows) {
      var row = rows && rows[0];
      if (!row || !String(row.value || "").trim()) return;   // keep the shipped default
      var r = md(row.value);
      art.innerHTML = r.html;
      var toc = document.getElementById("toc");
      if (toc) toc.innerHTML = tocHtml(r.toc);
      var when = document.getElementById("updated");
      if (when && row.updated_at) {
        when.textContent = new Date(row.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      }
    })
    .catch(function () { /* the default stays */ });
})();
