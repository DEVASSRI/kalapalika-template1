/* House of Kalapalika : DEH — page behaviour */
(() => {
  "use strict";

  const CONFIG = window.DEH_CONFIG || {};
  const FRAMES = window.DEH_STORY_FRAMES || { enabled: false };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rupees = (n) => "₹" + n.toLocaleString("en-IN");
  const isPlaceholder = (v) => !v || /\{\{.*\}\}/.test(v);

  /* ---------- Products ---------- */
  const PRODUCTS = {
    "honey-oats-100":    { name: "Honey & Oats Soap",   variant: "Full bar 100g",  price: 210, shot: "#shot-honey-rect" },
    "honey-oats-30":     { name: "Honey & Oats Soap",   variant: "Trial oval 30g", price: 70,  shot: "#shot-honey-oval" },
    "orange-citrus-100": { name: "Orange Citrus Soap",  variant: "Full bar 100g",  price: 210, shot: "#shot-citrus-rect" },
    "orange-citrus-30":  { name: "Orange Citrus Soap",  variant: "Trial oval 30g", price: 70,  shot: "#shot-citrus-oval" },
  };

  /* ---------- Contact links ---------- */
  const waLink = (text) => {
    const num = isPlaceholder(CONFIG.whatsappNumber) ? "" : CONFIG.whatsappNumber;
    return `https://wa.me/${num}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  };
  $$("[data-wa]").forEach((a) => { a.href = waLink(); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-ig]").forEach((a) => { a.href = CONFIG.instagramUrl || "#"; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-mail]").forEach((a) => { a.href = "mailto:" + (isPlaceholder(CONFIG.email) ? "" : CONFIG.email); });
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Brand lockup: DEH as wide as HOUSE OF KALAPALIKA ---------- */
  const house = $(".lockup-house");
  const deh = $(".lockup-deh");
  if (house && deh) {
    const fitDeh = () => {
      // shrink DEH first so its old size can't widen the column we measure
      deh.style.fontSize = "16px";
      // widest rendered line of the brand name (it may wrap on small screens)
      const range = document.createRange();
      range.selectNodeContents(house);
      const target = Math.max(...Array.from(range.getClientRects()).map((r) => r.width));
      deh.style.fontSize = "100px";
      const w = deh.getBoundingClientRect().width;
      if (target && w) deh.style.fontSize = (100 * target / w).toFixed(2) + "px";
    };
    fitDeh();
    if (document.fonts) document.fonts.ready.then(fitDeh);
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fitDeh, 100); });
  }

  /* ---------- Nav: mobile menu ---------- */
  const body = document.body;
  const toggle = $(".menu-toggle");
  const menu = $("#mobile-menu");
  const menuItems = $$("li", menu);
  menuItems.forEach((li, i) => { li.style.transitionDelay = Math.min(i * 60, 400) + "ms"; });

  const setMenu = (open) => {
    body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
    body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Nav: current section ---------- */
  const navLinks = $$("[data-nav]");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute("aria-current", String(a.dataset.nav === e.target.id)));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["story", "shop", "how", "reviews", "faq"].forEach((id) => { const el = document.getElementById(id); if (el) sectionObserver.observe(el); });

  /* ---------- Scroll reveals (once) ---------- */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); obs.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  $$(".reveal").forEach((el, i) => {
    // light stagger for siblings in a grid
    const sibIndex = Array.from(el.parentElement.children).indexOf(el);
    el.style.transitionDelay = Math.min(sibIndex * 60, 300) + "ms";
    revealObserver.observe(el);
  });

  /* ---------- rAF throttled scroll hub ---------- */
  const scrollTasks = [];
  let ticking = false;
  const runTasks = () => { ticking = false; scrollTasks.forEach((fn) => fn()); };
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(runTasks); } };
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick);

  /* ---------- Tagline reveal (B11) ---------- */
  const tagline = $("[data-tagline]");
  if (tagline) {
    const words = tagline.textContent.trim().split(/\s+/);
    tagline.setAttribute("aria-label", tagline.textContent.trim());
    tagline.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
    const spans = $$(".w", tagline);
    if (reduceMotion) {
      spans.forEach((s) => s.classList.add("on"));
    } else {
      scrollTasks.push(() => {
        const trigger = window.innerHeight * 0.62;
        spans.forEach((s) => s.classList.toggle("on", s.getBoundingClientRect().top < trigger));
      });
    }
  }

  /* ---------- Scroll story ---------- */
  const story = $("#story");
  if (story) {
    const KEYFRAMES = [
      "A · Honey drip over botanical sketches",
      "B · Wooden bowl arrives, Pip lands on the rim",
      "C · Olive oil drips from the branch",
      "D · Camera rises to look into the bowl",
      "E · Raw honey from the wooden dipper",
      "F · Rolled oats from the wooden spoon",
      "G · Honey wash floods the backdrop",
      "H · Pip drops in the beeswax",
      "I · Stirred into a creamy batter",
      "J · Poured into rectangular and oval molds",
      "K · Unmolded bars on the jute mat",
      "L · Stamped with the DEH band",
    ];
    const LAST = KEYFRAMES.length - 1;
    const sticky = $(".story-sticky", story);
    const scene = $(".story-scene", story);
    const flood = $(".story-flood", story);
    const band = $(".story-band", story);
    const caption = $("[data-story-caption]", story);
    const progressBar = $(".story-progress", story);
    const cards = $$(".story-card", story);
    const cureDay = $("[data-cure-day]", story);
    const cureBar = $("[data-cure-bar]", story);
    const layer = (n) => scene.querySelector(`[data-layer="${n}"]`);

    // fade in over `f` keyframes before `a`, fade out over `f` after `b`
    const vis = (k, a, b, f = 0.5) => Math.min(clamp((k - (a - f)) / f), clamp((b + f - k) / f));

    // [layer, from, to]
    const LAYERS = [
      ["sketch", 0, 5.2], ["olive", 2, 2.8], ["drops", 2, 2.8],
      ["bowl", 1, 8.4], ["oil", 2, 7.4], ["swirl", 4, 7.4], ["oatsin", 5, 7.4],
      ["dipper", 4, 4.4], ["spoon", 5, 5.4], ["oatsfall", 5, 5.4],
      ["wax", 7, 7.2], ["melt", 7.4, 7.8], ["batter", 8, 8.4],
      ["molds", 9, 9.6], ["pour", 9, 9.3], ["bars", 10, 99], ["band", 11, 99], ["bee", 1, 99],
    ].map(([n, a, b]) => [layer(n), a, b]);
    const sketchEl = layer("sketch");

    // Pip's position per keyframe (scene units)
    const BEE = [
      [1750, 140], [1010, 430], [1010, 430], [1010, 430], [1010, 420], [1040, 420],
      [1010, 430], [800, 250], [930, 420], [1150, 500], [1120, 460], [1150, 640],
    ];
    const bee = layer("bee");
    const wings = $(".bee-wings", bee);

    const isMobile = () => window.innerWidth < 768;
    let lastMobile = null;
    const fitScene = () => {
      const m = isMobile();
      if (m === lastMobile) return;
      lastMobile = m;
      scene.setAttribute("viewBox", m ? "380 60 840 800" : "0 0 1600 900");
    };

    let active = false;
    new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active) requestTick(); }).observe(story);

    const progress = () => {
      const total = story.offsetHeight - window.innerHeight;
      return clamp(-story.getBoundingClientRect().top / total);
    };

    /* Optional real frame sequence */
    let frames = null;
    const canvas = $(".story-canvas", story);
    const ctx = canvas.getContext("2d");
    if (FRAMES.enabled) {
      story.classList.add("has-frames");
      canvas.classList.add("is-loading");
      const set = isMobile() ? FRAMES.mobile : FRAMES.desktop;
      frames = new Array(set.count);
      let loaded = 0;
      const load = (i) => new Promise((res) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => { frames[i] = img; loaded++; if (loaded === 1) { canvas.classList.remove("is-loading"); requestTick(); } res(); };
        img.onerror = res;
        img.src = `${set.path}${String(i + 1).padStart(set.digits, "0")}.${set.ext}`;
      });
      // load in order, six at a time
      (async () => {
        for (let i = 0; i < set.count; i += 6) {
          await Promise.all(Array.from({ length: Math.min(6, set.count - i) }, (_, j) => load(i + j)));
        }
      })();
    }
    const drawFrame = (p) => {
      if (!frames) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = sticky.clientWidth, h = sticky.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
      let i = Math.round(p * (frames.length - 1));
      // fall back to the nearest frame that has loaded
      let img = frames[i];
      for (let d = 1; !img && d < frames.length; d++) img = frames[i - d] || frames[i + d];
      if (!img) return;
      const s = Math.max(canvas.width / img.width, canvas.height / img.height);
      const dw = img.width * s, dh = img.height * s;
      ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
    };

    const render = () => {
      if (!active) return;
      fitScene();
      const p = progress();
      const k = p * LAST;
      progressBar.style.transform = `scaleX(${p})`;

      if (frames) {
        drawFrame(p);
      } else {
        LAYERS.forEach(([el, a, b]) => { if (el) el.style.opacity = vis(k, a, b); });
        if (sketchEl) sketchEl.style.opacity = 0.45 * Math.max(vis(k, 0, 5.2), vis(k, 10, 99));

        // honey band fades as the flood takes over; flood wipes down (G) and lifts away (K)
        band.style.opacity = 1 - clamp(k - 5.4);
        const down = clamp((k - 5.2) / 0.8);
        const up = clamp((k - 9.4) / 0.6);
        flood.style.transform = `translateY(${(-105 + down * 105 - up * 105).toFixed(2)}%)`;

        // Pip moves between keyframe anchors
        const i = Math.min(Math.floor(k), LAST - 1);
        const t = reduceMotion ? Math.round(k - i) : k - i;
        const e = 1 - Math.pow(1 - t, 3);
        const x = BEE[i][0] + (BEE[i + 1][0] - BEE[i][0]) * e;
        const y = BEE[i][1] + (BEE[i + 1][1] - BEE[i][1]) * e;
        bee.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        if (!reduceMotion) wings.setAttribute("transform", `scale(1 ${(0.75 + 0.25 * Math.abs(Math.sin(k * 18))).toFixed(3)})`);

        // drops and pieces move with scroll
        if (!reduceMotion) {
          const drop = ((k * 140) % 60).toFixed(1);
          layer("drops").setAttribute("transform", `translate(0 ${drop})`);
          layer("oatsfall").setAttribute("transform", `translate(0 ${(clamp(k - 4.6, 0, 1) * 40).toFixed(1)})`);
          layer("wax").setAttribute("transform", `translate(0 ${(clamp(k - 6.6, 0, 1.2) * 110).toFixed(1)})`);
        }

        caption.textContent = "Video placeholder · Scene " + KEYFRAMES[Math.round(k)];
      }

      // overlay cards
      cards.forEach((c) => {
        const o = vis(k, +c.dataset.at, +c.dataset.until, 0.4);
        c.style.opacity = o;
        const shift = reduceMotion ? 0 : (1 - o) * 24;
        const base = c.classList.contains("side-intro") ? "" :
          (isMobile() ? "translateX(-50%) " : "translateY(-50%) ");
        c.style.transform = `${base}translateY(${shift}px)`;
        c.classList.toggle("is-active", o > 0.6);
        if (o > 0.6) c.removeAttribute("inert"); else c.setAttribute("inert", "");
      });

      // curing counter
      const cure = clamp((k - 8.6) / 1.2);
      cureDay.textContent = "Day " + Math.round(cure * 14);
      cureBar.style.transform = `scaleX(${cure})`;
    };
    scrollTasks.push(render);
    requestTick();
  }

  /* ---------- Size toggles ---------- */
  $$(".product").forEach((card) => {
    const base = card.dataset.card;
    const price = $("[data-price]", card);
    $$(`input[name="size-${base}"]`, card).forEach((input) => {
      input.addEventListener("change", () => {
        const id = `${base}-${input.value}`;
        if (price && PRODUCTS[id]) price.textContent = rupees(PRODUCTS[id].price);
        $$(".shape-swap", card).forEach((u) => u.classList.toggle("is-hidden", u.dataset.shape !== input.value));
      });
    });
  });

  /* ---------- Cart ---------- */
  const KEY = "deh-cart";
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { cart = {}; }
  Object.keys(cart).forEach((id) => { if (!PRODUCTS[id]) delete cart[id]; });

  const cartEl = $("#cart");
  const cartBody = $("[data-cart-body]");
  const cartFoot = $("[data-cart-foot]");
  const countEl = $(".cart-count");
  const cartBtn = $(".cart-btn");
  const note = $("[data-checkout-note]");
  let lastFocus = null;

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (_) {} };
  const itemCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = () => Object.entries(cart).reduce((s, [id, q]) => s + PRODUCTS[id].price * q, 0);

  const renderCart = () => {
    const n = itemCount();
    countEl.textContent = n;
    countEl.classList.toggle("has-items", n > 0);
    cartBtn.setAttribute("aria-label", `Open basket, ${n} item${n === 1 ? "" : "s"}`);

    if (n === 0) {
      cartFoot.hidden = true;
      cartBody.innerHTML = `
        <div class="cart-empty">
          <svg class="cart-empty-art" viewBox="0 0 400 300" aria-hidden="true"><use href="#shot-honey-oval"/></svg>
          <p class="title-2">Your basket is empty</p>
          <p class="body-6 muted">Not sure where to start? The 30g Honey &amp; Oats trial oval is ₹70 and ships free.</p>
          <button class="btn btn-primary button-md" type="button" data-add="honey-oats-30">Add the trial oval</button>
        </div>`;
      return;
    }
    cartFoot.hidden = false;
    cartBody.innerHTML = `<ul class="cart-items">${Object.entries(cart).map(([id, q]) => {
      const p = PRODUCTS[id];
      return `
        <li class="cart-item">
          <div class="cart-thumb"><svg viewBox="0 0 400 300" aria-hidden="true"><use href="${p.shot}"/></svg></div>
          <div>
            <p class="title-4">${p.name.replace("&", "&amp;")}</p>
            <p class="caption-5 muted">${p.variant} · ${rupees(p.price)}</p>
            <div class="qty">
              <button type="button" data-dec="${id}" aria-label="Remove one ${p.name} ${p.variant}"><i class="ph ph-minus" aria-hidden="true"></i></button>
              <output class="body-5" aria-live="polite">${q}</output>
              <button type="button" data-inc="${id}" aria-label="Add one ${p.name} ${p.variant}"><i class="ph ph-plus" aria-hidden="true"></i></button>
            </div>
          </div>
          <div style="text-align:right">
            <p class="body-4">${rupees(p.price * q)}</p>
            <button class="remove-btn caption-5" type="button" data-remove="${id}">Remove</button>
          </div>
        </li>`;
    }).join("")}</ul>`;
    $("[data-subtotal]").textContent = rupees(subtotal());
    $("[data-total]").textContent = rupees(subtotal());
  };

  const openCart = () => {
    lastFocus = document.activeElement;
    setMenu(false);
    body.classList.add("cart-open");
    cartEl.removeAttribute("inert");
    body.style.overflow = "hidden";
    setTimeout(() => $("[data-cart-close].icon-btn", cartEl).focus(), 50);
  };
  const closeCart = () => {
    body.classList.remove("cart-open");
    cartEl.setAttribute("inert", "");
    body.style.overflow = "";
    note.hidden = true;
    if (lastFocus) lastFocus.focus();
  };

  const toast = $("[data-toast]");
  const toastText = $("[data-toast-text]");
  let toastTimer;
  const showToast = (msg) => {
    toastText.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
  };

  const add = (id, qty = 1) => {
    if (!PRODUCTS[id]) return;
    cart[id] = (cart[id] || 0) + qty;
    save();
    renderCart();
    if (!body.classList.contains("cart-open")) showToast(`${PRODUCTS[id].name}, ${PRODUCTS[id].variant} added to your basket`);
  };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, [data-cart-close]");
    if (!t) return;
    if (t.matches("[data-cart-open]")) { toast.classList.remove("show"); openCart(); }
    else if (t.matches("[data-cart-close]")) closeCart();
    else if (t.dataset.addFrom) {
      const checked = $(`input[name="${t.dataset.addFrom}"]:checked`);
      add(`${t.dataset.base}-${checked ? checked.value : "100"}`);
    }
    else if (t.dataset.add) add(t.dataset.add);
    else if (t.dataset.inc) add(t.dataset.inc);
    else if (t.dataset.dec) { const id = t.dataset.dec; cart[id]--; if (cart[id] <= 0) delete cart[id]; save(); renderCart(); }
    else if (t.dataset.remove) { delete cart[t.dataset.remove]; save(); renderCart(); }
    else if (t.matches("[data-checkout]")) startCheckout();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (body.classList.contains("cart-open")) closeCart();
    else if (body.classList.contains("menu-open")) setMenu(false);
  });

  // Keep focus inside the open basket
  cartEl.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = $$("button, a[href], input", cartEl).filter((el) => !el.closest("[hidden]"));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* Connect your payment provider here. */
  function startCheckout() {
    if (CONFIG.checkoutEnabled) {
      // TODO: create the order with your provider (Razorpay, Shopify, Cashfree...)
      // using `cart` and PRODUCTS, then redirect or open its checkout.
      return;
    }
    const lines = Object.entries(cart).map(([id, q]) => `${q} × ${PRODUCTS[id].name}, ${PRODUCTS[id].variant} (${rupees(PRODUCTS[id].price * q)})`);
    const msg = `Hello DEH, I would like to order:\n${lines.join("\n")}\nTotal: ${rupees(subtotal())}`;
    $("[data-wa-order]").href = waLink(msg);
    $("[data-wa-order]").target = "_blank";
    $("[data-wa-order]").rel = "noopener";
    note.hidden = false;
  }

  renderCart();

  /* ---------- Notify form (body butter) ---------- */
  const form = $("[data-notify]");
  if (form) {
    const input = $("input", form);
    const msg = $(".field-msg", form);
    const setMsg = (text, error) => { msg.textContent = text; msg.classList.toggle("error", !!error); input.setAttribute("aria-invalid", String(!!error)); };
    input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true" && input.validity.valid) setMsg(""); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return setMsg("Enter your email address so we can tell you about the launch.", true);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setMsg("That email address looks incomplete. Check it and try again.", true);
      if (!CONFIG.notifyEndpoint) {
        return setMsg("Launch alerts are not connected yet. Follow us on Instagram for news.", false);
      }
      const btn = $("button", form);
      btn.disabled = true;
      try {
        const res = await fetch(CONFIG.notifyEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: v }) });
        if (!res.ok) throw new Error();
        form.reset();
        setMsg(`Thanks. We will email ${v} when body butter launches.`, false);
      } catch (_) {
        setMsg("We could not save your email. Check your connection and try again.", true);
      } finally {
        btn.disabled = false;
      }
    });
  }
})();
