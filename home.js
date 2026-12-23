// The home page's motion. Everything here is something the app does too: a coin drops, a
// figure rolls, a stamp lands, a receipt prints. Reduce Motion keeps the results and drops
// the travel.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var SVG = "http://www.w3.org/2000/svg";

  // ── Figures: only the digits that changed move.
  function roll(el, text) {
    var was = el.textContent;
    el.textContent = "";
    text.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.textContent = ch;
      el.appendChild(s);
      var old = was[i + was.length - text.length];
      if (ch !== old && !still.matches && s.animate)
        s.animate([{ transform: "translateY(0.45em)", opacity: 0 }, { transform: "none", opacity: 1 }],
          { duration: 280, easing: "cubic-bezier(.2,.9,.3,1)" });
    });
  }
  function money(c) { return "$" + (c / 100).toFixed(2); }

  // ── The coin: in through the slot, then down behind the glass onto the pile.
  var vessel = $("vessel"), pile = $("pile"), air = $("air");
  function makeCoin() {
    var g = document.createElementNS(SVG, "g"), u = document.createElementNS(SVG, "use");
    u.setAttribute("href", "#coin");
    g.appendChild(u);
    return g;
  }
  function jolt() {
    vessel.animate([{ transform: "none" }, { transform: "scale(1.018,.975)" }, { transform: "scale(.996,1.006)" }, { transform: "none" }],
      { duration: 300, easing: "ease-out" });
  }
  var seats = [].slice.call(pile.querySelectorAll(".in[hidden]"));
  function drop() {
    var seat = seats.shift();   // taken at once, so quick taps never share a place
    if (still.matches || !vessel.animate) { if (seat) seat.removeAttribute("hidden"); return; }
    var c = makeCoin();
    air.appendChild(c);
    c.animate([
      { transform: "translate(514px,40px) rotate(-60deg)", opacity: 0 },
      { transform: "translate(514px,90px) rotate(-20deg)", opacity: 1, offset: 0.25 },
      { transform: "translate(514px,385px) rotate(90deg)", opacity: 1 }
    ], { duration: 380, easing: "cubic-bezier(.5,0,.9,.6)" }).onfinish = function () {
      c.remove();
      // Once the pile is full, later coins slip down behind it.
      var spare = !seat, box, inner;
      if (spare) {
        box = document.createElementNS(SVG, "g");
        box.setAttribute("transform", "translate(500 790)");
        inner = makeCoin();
        box.appendChild(inner);
        pile.insertBefore(box, pile.firstChild);
      } else {
        seat.removeAttribute("hidden");
        inner = seat.firstElementChild;
      }
      var y = +(spare ? box : seat).getAttribute("transform").match(/translate\(\S+ (\d+)/)[1];
      inner.animate([
        { transform: "translateY(" + (400 - y) + "px) rotate(50deg)", easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: "none", offset: 0.68, easing: "ease-out" },
        { transform: "translateY(-14px) rotate(-3deg)", offset: 0.83, easing: "ease-in" },
        { transform: "none" }
      ], { duration: 460 }).onfinish = function () { if (spare) box.remove(); };
      setTimeout(jolt, 300);
    };
  }

  // ── Your tab, which is also the receipt at the bottom of the page.
  var cents = 0, slips = {};
  function print() {
    var list = $("lines");
    list.textContent = "";
    Object.keys(slips).forEach(function (name) {
      var s = slips[name], li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
      a.textContent = name + (s.n > 1 ? " ×" + s.n : "");
      b.textContent = money(s.n * s.each);
      b.className = "amt";
      li.append(a, b);
      list.appendChild(li);
    });
    $("sum").textContent = money(cents);
    $("sum").classList.add("owing");
  }
  document.querySelectorAll(".slip button").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = slips[b.dataset.name] = slips[b.dataset.name] || { n: 0, each: +b.dataset.cents };
      s.n++;
      cents += s.each;
      b.querySelector(".times").textContent = " ×" + s.n;
      roll($("tab"), money(cents));
      $("tab").classList.add("owing");
      print();
      drop();
    });
  });
  $("when").textContent = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  // ── Scrolling: the phone follows the story, the stamp lands, the receipt prints.
  var screens = document.querySelectorAll("#phone img"), stamp = document.querySelector("#phone .inked");
  if ("IntersectionObserver" in window) {
    var steps = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = +e.target.dataset.step;
        screens.forEach(function (img, i) { img.classList.toggle("on", i === n); });
        stamp.classList.toggle("down", n === 1);
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("[data-step]").forEach(function (li) { steps.observe(li); });

    var once = function (el, cls, margin) {
      if (!el) return;
      var o = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { el.classList.add(cls); o.disconnect(); }
      }, { rootMargin: margin });
      o.observe(el);
    };
    once(document.querySelector(".phone.inline .inked"), "down", "0px 0px -35% 0px");
    once($("receipt"), "out", "0px 0px -25% 0px");
  } else {
    $("receipt").classList.add("out");
    document.querySelectorAll(".phone.inline .inked").forEach(function (s) { s.classList.add("down"); });
  }

  // One coin on arrival, so it is clear the jar is live.
  setTimeout(function () { if (document.visibilityState === "visible") drop(); }, 700);

  var url = (window.THEJAR || {}).appStore;
  if (url) document.querySelectorAll("[data-store]").forEach(function (a) { a.href = url; });
})();
