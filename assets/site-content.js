/* =========================================================
   site-content.js
   ---------------------------------------------------------
   Lets the admin panel change what this page shows: which
   sections appear at all, what their headings say, and the
   blocks inside them.

   Progressive enhancement, deliberately. The markup already
   holds the real content, so a crawler, a reader with no
   JavaScript, and anyone hitting the page while Supabase is
   slow or down all see the finished page. This script runs
   afterwards and replaces a part of it only when it has
   actually fetched rows for that part. Nothing is emptied,
   nothing flashes, and a failure here is invisible.

   Two rules worth knowing before editing this file.

   First: items are rendered by cloning the markup already on
   the page and refilling it, never by writing new HTML from
   scratch. The page's own classes, icons and structure are
   therefore impossible to get wrong from here, and a design
   change to index.html needs no matching change down here.

   Second: hiding a section is a server side decision. The row
   level security policy will not send a hidden section or its
   items to an anonymous reader at all, so this file removes
   what it never received rather than styling away something
   it was given.

   It talks to PostgREST directly rather than loading
   supabase-js. The library is 212KB and everything needed
   here is four GET requests with one header.
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var URL_ = CFG.supabaseUrl || "";
  var KEY_ = CFG.supabaseKey || "";
  if (!URL_ || !KEY_) return;          // nothing configured: leave the page alone

  function get(path) {
    return fetch(URL_ + "/rest/v1/" + path, {
      headers: { apikey: KEY_, Authorization: "Bearer " + KEY_ },
      cache: "no-store"
    }).then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* An organisation's name as a stable handle. The stylesheet gives each mark
     its own optical height under this name, so the height belongs to the
     organisation rather than to whichever file is currently its mark. */
  function slug(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function text(root, sel, value) {
    if (value == null || value === "") return;
    var el = root.querySelector(sel);
    if (el) el.textContent = value;
  }

  /* ---- items ---------------------------------------------------------------
     Clone the first child as a template and refill it once per row. Every
     class, wrapper and attribute the design relies on comes along for free. */
  function repaint(container, itemSel, rows, fill) {
    if (!container || !rows || !rows.length) return false;
    var template = container.querySelector(itemSel);
    if (!template) return false;

    var made = rows.map(function (row, i) {
      var node = template.cloneNode(true);
      fill(node, row, i);
      // the reveal observer has long since passed over the originals, so a
      // fresh node would otherwise sit at opacity zero for ever
      node.classList.add("in");
      return node;
    });

    Array.prototype.slice.call(container.querySelectorAll(itemSel))
      .forEach(function (n) { n.remove(); });
    made.forEach(function (n) { container.appendChild(n); });
    return true;
  }

  function setIcon(node, icon) {
    if (!icon) return;
    var use = node.querySelector("svg.ic use");
    if (use) use.setAttribute("href", "#" + icon);
  }

  function setList(node, sel, bullets) {
    var ul = node.querySelector(sel);
    if (!ul || !bullets) return;
    ul.innerHTML = bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
  }

  /* ---- sections ------------------------------------------------------------ */
  function applySections(rows) {
    if (!rows || !rows.length) return null;

    var byKey = {};
    rows.forEach(function (s) { byKey[s.key] = s; });

    /* Anything the server did not send is either hidden or not a section this
       build knows about. Only the first is our business, so compare against
       the sections actually present in the page. */
    Array.prototype.slice.call(document.querySelectorAll("section[id]"))
      .forEach(function (el) {
        var key = el.id;
        // hero and anything not under the panel's control stays as it is
        if (!(key in byKey) && !KNOWN[key]) return;
        var s = byKey[key];

        if (!s) {
          el.remove();
          dropNav(key);
          return;
        }
        if (!s.in_nav) dropNav(key);

        text(el, ".kicker", s.kicker);
        text(el, ".h2", s.heading);
        text(el, ".lead.sect-intro", s.intro);
        if (s.note) text(el, ".priority p", s.note);
      });

    return byKey;
  }

  /* Every link that points at a section: the header nav, the mobile menu and
     the footer all use the same fragment, so one selector covers them. A link
     left pointing at a section that is no longer on the page is worse than no
     link at all. */
  function dropNav(key) {
    Array.prototype.slice.call(document.querySelectorAll('a[href="#' + key + '"]'))
      .forEach(function (a) {
        var li = a.closest("li");
        (li || a).remove();
      });
  }

  /* The sections this file knows how to manage. Anything else on the page is
     left alone even if a row appears for it, so a stray row cannot blank part
     of the site. */
  var KNOWN = {
    about: 1, services: 1, maintenance: 1, products: 1, work: 1,
    partners: 1, sectors: 1, clients: 1, faq: 1, book: 1
  };

  /* ---- one renderer per section -------------------------------------------- */
  var RENDER = {
    /* how we work: a row's icon (i-step-meet, -par, -docs, -agree, -build)
       picks the illustration; index.html copies it in on its next frame */
    about: function (items) {
      repaint(document.querySelector("#about .flow-list"), ".step", items,
        function (n, it, i) {
          text(n, ".step-n", String(i + 1).padStart(2, "0"));
          n.setAttribute("data-vis", String(it.icon || "").replace(/^i-step-/, ""));
          n.classList.remove("on");
          var slot = n.querySelector(".step-vis");
          if (slot) { slot.textContent = ""; slot.removeAttribute("data-has"); slot.classList.remove("seen"); }
          /* both layers of the card's photo; a row without one takes the
             photo of the step in its position, so no two cards repeat */
          var src = it.image || "assets/step-" + ["meet", "par", "docs", "agree", "build"][i % 5] + ".jpg";
          Array.prototype.forEach.call(n.querySelectorAll(".step-photo img"), function (ph) {
            ph.src = src; ph.removeAttribute("srcset");
          });
          text(n, ".h3", it.title);
          text(n, "p", it.body);
        });
    },

    /* what we build: a row per service, each with its own photo */
    services: function (items) {
      repaint(document.querySelector("#services .svc-list"), ".svc", items,
        function (n, it, i) {
          n.setAttribute("data-shape", it.meta || "ai");
          n.classList.remove("is-on");
          text(n, ".svc-n", String(i + 1).padStart(2, "0"));
          text(n, ".h3", it.title);
          text(n, "p", it.body);
          /* the row's photo; the stage on wide screens is built from these */
          var pic = n.querySelector(".svc-pic img");
          if (pic && it.image) { pic.src = it.image; pic.removeAttribute("srcset"); }
          var tagbox = n.querySelector(".tags");
          if (tagbox) {
            tagbox.innerHTML = (it.bullets || []).map(function (b) {
              return '<span class="tag">' + esc(b) + "</span>";
            }).join("");
          }
        });
    },

    faq: function (items) {
      repaint(document.querySelector("#faq .faq"), ".qa", items, function (n, it) {
        n.removeAttribute("open");
        text(n, ".h3", it.title);
        text(n, "p", it.body);
      });
    },

    maintenance: function (items) {
      repaint(document.querySelector("#maintenance .ops"), ".op", items, function (n, it) {
        // the variant class carries the hover image, so it travels with the row
        n.className = n.className.replace(/\bop-[a-z]+\b/g, "").trim();
        if (it.meta) n.classList.add(it.meta);
        setIcon(n, it.icon);
        text(n, ".h3", it.title);
        setList(n, ".op-list", it.bullets);
        var more = n.querySelector(".op-more");
        if (more) {
          if (it.link) {
            more.href = it.link;
            var vh = more.querySelector(".vh");
            if (vh) vh.textContent = " about " + it.title;
          } else {
            more.remove();
          }
        }
      });
    },

    /* the wall of businesses: one row per cell, and the visitor's own cell stays last */
    sectors: function (items) {
      var wall = document.querySelector("#sectors .any-wall");
      repaint(wall, ".any-cell", items, function (n, it) { n.textContent = it.title; });
      var yours = wall && wall.querySelector(".any-yours");
      if (yours) wall.appendChild(yours.parentNode);
    }
  };

  /* ---- settings ------------------------------------------------------------
     Only what the page actually renders. Changing the address here changes
     every place the site offers it, rather than leaving the footer and the
     request page to be kept in step by hand. */
  function settings(rows) {
    if (!rows || !rows.length) return;
    var map = {};
    rows.forEach(function (r) { map[r.key] = r.value; });

    var email = map.contact_email;
    if (email) {
      Array.prototype.slice.call(document.querySelectorAll('a[href^="mailto:"]'))
        .forEach(function (a) {
          var was = a.getAttribute("href").replace(/^mailto:/, "").split("?")[0];
          a.setAttribute("href", a.getAttribute("href").replace(was, email));
          // only relabel a link whose text is the address itself
          if (a.textContent.trim() === was) a.textContent = email;
        });
      if (window.SITE_CONFIG) window.SITE_CONFIG.contactEmail = email;
    }

    /* Join our team: the homepage words, and where every join link goes.
       Only an https address is followed, so a mistyped setting can never
       turn the button into a script or a dead link; join.html is the default. */
    text(document, "#joinHead", map.join_home_heading);
    text(document, "#joinText", map.join_home_text);
    var join = map.join_mode === "link" && /^https:\/\/\S+$/.test(map.join_link || "") ? map.join_link : "";
    if (join) each("a[data-join]", function (a) { a.href = join; a.target = "_blank"; a.rel = "noopener"; });
  }

  /* ---- pictures ------------------------------------------------------------
     The fixed images: the mark, the tab icon, the hero still, the photographs
     behind the operations band and the products section. Each slot knows how
     to put itself in place, because they are not all the same kind of thing:
     two are attributes, one is a tag in the head, and the rest are custom
     properties the stylesheet reads, so the scrim and the grading layered over
     each photograph survive the swap.

     A slot left empty is left alone, and the markup keeps the file that ships
     with the site. Nothing here ever blanks a picture. */
  var PICTURE = {
    logo_mark: function (url) {
      each('img[src*="logo-mark"]', function (img) {
        img.src = url;
        img.removeAttribute("srcset");
      });
    },
    favicon: function (url) {
      each('link[rel="icon"], link[rel="apple-touch-icon"]', function (l) { l.href = url; });
    },
    og_card: function (url) {
      each('meta[property="og:image"], meta[name="twitter:image"]', function (m) {
        m.setAttribute("content", url);
      });
    },
    /* Search engines read this out of the markup. Rewriting it here reaches
       the ones that render the page first, and no others; the file in the
       repository is what the rest are given. */
    logo_full: function (url) {
      each('script[type="application/ld+json"]', function (s) {
        try {
          var data = JSON.parse(s.textContent);
          if (!data || !data.logo) return;
          data.logo = url;
          s.textContent = JSON.stringify(data);
        } catch (e) { /* a script we cannot parse is one we must not rewrite */ }
      });
    },
    hero_poster: function (url) { each("video[poster]", function (v) { v.poster = url; }); },
    join_photo: function (url) { each(".join-media img", function (img) { img.src = url; img.removeAttribute("srcset"); }); },
    ops_systems:    cssPicture("--img-ops-systems"),
    ops_ai:         cssPicture("--img-ops-ai"),
    ops_data:       cssPicture("--img-ops-data"),
    ops_infra:      cssPicture("--img-ops-infra"),
    ops_report:     cssPicture("--img-ops-report"),
    products_floor: cssPicture("--img-products-floor")
  };

  function each(selector, fn) {
    Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(fn);
  }
  function cssPicture(name) {
    return function (url) {
      // quoted, so a filename with a bracket or a space cannot end the value
      document.documentElement.style.setProperty(name, 'url("' + url.replace(/"/g, "%22") + '")');
    };
  }

  function pictures(rows) {
    if (!rows || !rows.length) return;
    rows.forEach(function (r) {
      var put = PICTURE[r.slot];
      if (!put || !r.url) return;
      try { put(r.url); }
      catch (e) { /* one picture must not take the page down */ }
    });
  }

  /* ---- products and the two registers, unchanged --------------------------- */
  function products(rows) {
    var box = document.querySelector("#products .idx");
    if (!box || !rows || !rows.length) return;

    box.innerHTML = rows.map(function (p) {
      var tail = p.link
        ? '<a class="idx-link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' +
            'Visit <span class="ar" aria-hidden="true">&#8599;</span></a>'
        : '<span class="idx-state">' + esc(p.state_label || "Not yet public") + "</span>";

      return '<div class="idx-row rv in">' +
        '<svg class="ic" aria-hidden="true" focusable="false"><use href="#' + esc(p.icon || "i-database") + '"/></svg>' +
        '<div class="idx-main">' +
          "<h3>" + esc(p.name) + "</h3>" +
          "<p>" + esc(p.blurb) + "</p>" +
          tail +
        "</div></div>";
    }).join("");
  }

  function marks(rows) {
    if (!rows || !rows.length) return;
    [["client", "#work"], ["partner", "#partners"]].forEach(function (pair) {
      var list = document.querySelector(pair[1] + " .marks");
      if (!list) return;
      var mine = rows.filter(function (o) { return o.register === pair[0]; });
      if (!mine.length) return;
      list.innerHTML = mine.map(function (o) {
        /* Named by organisation, not by file. Each mark sits at its own
           optical height, and keying that to the picture meant an uploaded
           replacement lost it and jumped to the default. */
        return '<li class="mark" data-org="' + esc(slug(o.name)) + '">' +
          '<img src="' + esc(o.mark) + '" alt="' + esc(o.name) + '" ' +
          'width="' + (o.mark_w || 160) + '" height="' + (o.mark_h || 160) + '" ' +
          'loading="lazy" decoding="async" /></li>';
      }).join("");
    });
  }

  /* ---- go ------------------------------------------------------------------ */
  function run() {
    Promise.all([
      get("site_sections?select=key,nav_label,kicker,heading,intro,note,in_nav&order=sort"),
      get("section_items?select=section_key,item_key,icon,title,body,bullets,link,image,meta,sort&order=sort")
    ]).then(function (res) {
      var sections = res[0], items = res[1];
      if (!sections || !sections.length) return;   // say nothing rather than guess

      applySections(sections);
      if (!items) return;

      var bySection = {};
      items.forEach(function (it) {
        (bySection[it.section_key] = bySection[it.section_key] || []).push(it);
      });
      Object.keys(RENDER).forEach(function (key) {
        var rows = bySection[key];
        if (!rows || !rows.length) return;         // never blank a section
        try { RENDER[key](rows); }
        catch (e) { /* one broken section must not take the others down */ }
      });
      if (window.HSFrame) window.HSFrame();   // re-light the service row and the step line
    });

    get("site_settings?select=key,value&key=in.(contact_email,join_mode,join_link,join_home_heading,join_home_text)").then(settings);
    get("site_images?select=slot,url").then(pictures);
    get("products?select=name,blurb,icon,link,state_label,sort&published=eq.true&order=sort")
      .then(products);
    get("organisations?select=name,register,mark,mark_w,mark_h,sort&published=eq.true&order=sort")
      .then(marks);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
