/* Full Tilt application funnel. One question per screen; answers persist in sessionStorage so
   Back and an accidental refresh never lose them. Qualification is decided by the server. */
(function () {
  const SRC = (new URLSearchParams(location.search).get("s") || "direct").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 20) || "direct";
  const track = (step) => { try { api("ap_step", { step }); } catch (e) {} };   // form drop-off tracking (hub + IGNITE)
  try { api("ap_hit", { src: (location.hostname.indexOf("joinfulltilt") >= 0 ? "join-" : "gh-") + SRC }); } catch (e) {}   // page-view count for the hub + IGNITE (no PII)
  const KEY = "ft_apply_v2";
  let st = {};
  try { st = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  const SELLS = (a) => ["d2d", "other_sales", "agent"].indexOf(a.role) >= 0;   // in sales right now
  const val = (x) => typeof x === "function" ? x(st) : x;
  const QS = [
    { key: "role", title: "What do you do right now?", opts: [
      ["d2d", "Door-to-door sales", "Solar, pest, alarm, roofing, fiber"],
      ["other_sales", "Another kind of sales", "Phone, retail, auto, tech, B2B"],
      ["agent", "Licensed insurance agent", "Captive or independent"],
      ["job", "Another job", ""],
      ["school", "I'm in school", ""],
      ["none", "I'm not in sales right now", ""]] },
    // Every question after Q1 follows the answer to Q1 (Parker 2026-12-31: a student must never be asked how long they've sold).
    { key: "contact", title: "Where should I reach you?", hint: "I'll text you personally about your application.", type: "contact" },
  ];
  const BOOK_TXT = () => st.meet === "in_person" ? "Book my in-person meeting" : "Book my virtual meeting";   // follows the box they tap
  const live = () => QS.filter((q) => !(q.skipIf && q.skipIf(st)));
  let i = Math.min(st.i || 0, QS.length - 1);

  // ---------- landing ----------
  document.querySelectorAll(".start").forEach((b) => b.addEventListener("click", startFlow));
  // the sticky CTA shows only when no other big Apply button is on screen and the hero is behind us
  const sticky = $("#sticky"), seen = new Set();
  const bigs = [...document.querySelectorAll("#landing .btn-gold.big.start")].filter((b) => !sticky.contains(b));
  const heroBtn = bigs[0];
  const io = new IntersectionObserver((en) => {
    en.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    const past = heroBtn.getBoundingClientRect().top < 0;
    sticky.classList.toggle("show", past && seen.size === 0);
  });
  bigs.forEach((b) => io.observe(b));

  function startFlow() {
    if (!st.started) { st.started = true; save(); track("start"); }
    if (st.closed) { st.closed = false; save(); }
    $("#landing").hidden = true; $("#flow").hidden = false; window.scrollTo(0, 0);
    if (!st.result) { history.pushState({ s: i }, ""); render(); } else renderResult();
  }
  window.addEventListener("popstate", () => {
    if (st.result) { home(); return; }
    if (i > 0) { i--; st.i = i; save(); render(); history.pushState({ s: i }, ""); }
    else { $("#flow").hidden = true; $("#landing").hidden = false; }
  });
  const home = () => { if (st.result) { st.closed = true; save(); } $("#flow").hidden = true; $("#landing").hidden = false; $("#xclose").hidden = true; window.scrollTo(0, 0); };
  const showX = () => { $("#back").style.visibility = "hidden"; $("#stepN").textContent = ""; $("#xclose").hidden = false; };
  $("#xclose").onclick = home;
  $("#back").onclick = () => {
    if (st.result) { home(); return; }
    if (i > 0) { i--; st.i = i; save(); render(); } else { $("#flow").hidden = true; $("#landing").hidden = false; }
  };

  function next() { i++; st.i = i; save(); render(); window.scrollTo(0, 0); }

  function render() {
    const L = live(); if (i > L.length - 1) i = L.length - 1;
    const q = L[i];
    $("#rail").style.width = Math.round((i + 1) / (L.length + 1) * 100) + "%";   // the real step, matches the counter
    $("#stepN").textContent = "Step " + (i + 1) + " of " + (L.length + 1);
    $("#back").style.visibility = "visible";
    const title = val(q.title), hint = val(q.hint);
    let h = '<div class="q"><h2>' + esc(title) + "</h2>" + (hint ? '<p class="hint">' + esc(hint) + "</p>" : "");
    if (q.opts) {
      const shown = q.opts.filter((o) => !o[3] || o[3](st));
      if (st[q.key] && !shown.some((o) => o[0] === st[q.key])) { delete st[q.key]; save(); }
      h += '<div class="opts">' + shown.map((o, n) => '<button class="opt" type="button" data-v="' + o[0] + '" aria-pressed="' + (st[q.key] === o[0]) + '"><span><b>' + esc(o[1]) + "</b>" + (o[2] ? "<small>" + esc(o[2]) + "</small>" : "") + '</span><span class="tick"></span></button>').join("") + "</div>";
      if (q.text) h += '<div class="field cont" id="why_wrap"' + (st[q.key] ? "" : " hidden") + '><label class="lbl" for="why_text">' + esc(q.text) + '</label><textarea class="input" id="why_text" maxlength="240" rows="3" style="min-height:84px">' + esc(st.why_text || "") + '</textarea></div><button class="btn-gold big cont" id="go"' + (st[q.key] ? "" : " hidden") + ">Continue</button>";
    } else if (q.type === "state") {
      h += '<div class="field"><label class="lbl" for="state">State</label><select class="input" id="state"><option value="">Select your state</option>' +
        ["UT"].concat(US_STATES.filter((s) => s !== "UT")).map((s) => '<option value="' + s + '"' + (st.state === s ? " selected" : "") + ">" + s + "</option>").join("") +
        '</select></div><button class="btn-gold big cont" id="go">Continue</button><p class="err" id="err"></p>';
    } else if (q.type === "contact") {
      const v = (k) => esc(st[k] || "");
      h += '<div class="row2"><div class="field"><label class="lbl" for="first">First name</label><input class="input" id="first" autocomplete="given-name" placeholder="First" value="' + v("first") + '"></div>' +
        '<div class="field"><label class="lbl" for="last">Last name</label><input class="input" id="last" autocomplete="family-name" placeholder="Last" value="' + v("last") + '"></div></div>' +
        '<div class="field"><label class="lbl" for="phone">Mobile</label><input class="input" id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(801) 555-0123" value="' + v("phone") + '"></div>' +
        '<label class="checkrow"><button type="button" class="check" role="checkbox" id="adult" aria-checked="' + !!st.adult + '"></button><span>I\'m 18 or older.</span></label>' +
        '<label class="checkrow"><button type="button" class="check" role="checkbox" id="sms" aria-checked="' + !!st.sms_ok + '"></button><span>Parker Marquis can call and text me at this number about my application. Consent isn\'t required to apply. Message and data rates may apply. Reply STOP to opt out. <a href="../privacy.html" target="_blank" rel="noopener">Privacy</a></span></label>' +
        '<button class="btn-gold big cont" id="go">Continue to booking</button><p class="err" id="err" role="alert"></p>';
    }
    $("#screen").innerHTML = h + "</div>";
    wire(q);
  }

  function wire(q) {
    document.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
      st[q.key] = b.dataset.v; save();
      if (q.key === "role" && !st.tracked_role) { st.tracked_role = true; save(); track("role"); }
      document.querySelectorAll(".opt").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (q.text) { $("#why_wrap").hidden = false; $("#go").hidden = false; return; }
      setTimeout(next, 180);
    });
    const go = $("#go");
    if (!go) return;
    if (q.text) go.onclick = () => { st.why_text = $("#why_text").value.trim(); save(); next(); };
    if (q.type === "state") go.onclick = () => {
      const v = $("#state").value; if (!v) { $("#err").textContent = "Select your state."; return; }
      st.state = v; save(); next();
    };
    if (q.type === "contact") {
      ["adult", "sms"].forEach((id) => { $("#" + id).onclick = (e) => { e.preventDefault(); const on = $("#" + id).getAttribute("aria-checked") !== "true"; $("#" + id).setAttribute("aria-checked", String(on)); st[id === "sms" ? "sms_ok" : "adult"] = on; save(); }; });
      ["first", "last", "phone"].forEach((k) => $("#" + k).oninput = (e) => { st[k] = e.target.value; save(); });
      go.onclick = submit;
    }
  }

  async function submit() {
    const err = $("#err"); err.textContent = "";
    const v = (k) => (st[k] || "").trim();
    if (!v("first") || !v("last")) return (err.textContent = "Enter your first and last name.");
    if (v("phone").replace(/\D/g, "").length < 10) return (err.textContent = "Enter a valid mobile number.");
    if (!st.adult) return (err.textContent = "You need to be 18 or older to apply.");
    const go = $("#go"); go.disabled = true; go.textContent = "One moment";
    const r = await api("ap_submit", { answers: { role: st.role },
      first: v("first"), last: v("last"), phone: v("phone"),
      adult: !!st.adult, sms_ok: !!st.sms_ok, source: SRC });
    go.disabled = false; go.textContent = "Continue to booking";
    if (!r.ok) { err.textContent = r.error || "Something went wrong. Try again."; return; }
    st.result = { id: r.id, status: r.status, booked: r.booked, slots: r.slots || [] }; save();
    track("submit");
    renderResult();
  }

  // ---------- results ----------
  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const fmtDay = (d) => d.toLocaleDateString("en-US", { weekday: "short" });
  const fmtMD = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const fmtT = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const fmtMT = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Denver" });

  function renderResult() {
    const r = st.result;
    $("#rail").style.width = r.booked ? "100%" : "94%";
    showX();
    if (r.booked) return renderBooked(new Date(r.booked));
    return renderSlots();
  }

  function renderSlots(pickedDay) {
    const slots = (st.result.slots || []).map((s) => new Date(s));
    const first = esc(st.first || "");
    if (!slots.length) {
      $("#screen").innerHTML = '<div class="q"><p class="eyebrow">Application received</p><h2>Thanks, ' + first + ".</h2><p class=\"hint\">My calendar is full for the next few days. I'll reach out personally to find a time.</p></div>";
      return;
    }
    const days = [...new Map(slots.map((d) => [d.toDateString(), d])).values()];
    const day = pickedDay || st.pickDay || days[0].toDateString();
    const sameTz = new Date().toLocaleTimeString("en-US", { timeZone: "America/Denver", hour: "numeric" }) === new Date().toLocaleTimeString("en-US", { hour: "numeric" });
    const fit = st.result.status === "qualified";
    const ut = true;   // V2: no state question, so everyone sees both options (in person = the Utah office)
    if (!st.meet) st.meet = "virtual";
    let h = '<div class="q"><p class="eyebrow">Last step · book a time</p><h2>' + (fit ? "You look like a fit, " : "Thanks, ") + first + '.</h2><p class="hint">Pick how and when we meet. About 20 minutes.</p>';
    h += '<div class="meetpick">' + (ut ? '<button type="button" data-meet="in_person" aria-pressed="' + (st.meet === "in_person") + '">In person<small>Our Utah office</small></button>' : "") +
      '<button type="button" data-meet="virtual" aria-pressed="' + (st.meet === "virtual") + '"' + (ut ? "" : ' style="grid-column:1/-1"') + '>Virtual<small>Phone or video</small></button></div>';
    h += '<div class="slot-days">' + days.map((d) => '<button class="day" type="button" data-day="' + d.toDateString() + '" aria-pressed="' + (d.toDateString() === day) + '"><b>' + fmtDay(d) + "</b><small>" + fmtMD(d) + "</small></button>").join("") + "</div>";
    h += '<div class="times">' + slots.filter((d) => d.toDateString() === day).map((d) => '<button class="time" type="button" data-t="' + d.toISOString() + '" aria-pressed="' + (st.pickT === d.toISOString()) + '">' + fmtT(d) + "</button>").join("") + "</div>";
    h += '<p class="tznote">' + (sameTz ? "Times in Mountain Time." : "Times in your time zone (" + esc(tzName.replace(/_/g, " ")) + ").") + "</p>";
    h += '<button class="btn-gold big cont" id="book"' + (st.pickT ? "" : " disabled") + '>' + BOOK_TXT() + '</button><p class="err" id="err" role="alert"></p></div>';
    $("#screen").innerHTML = h;
    document.querySelectorAll("[data-meet]").forEach((b) => b.onclick = () => { st.meet = b.dataset.meet; save(); renderSlots(day); });
    document.querySelectorAll(".day").forEach((b) => b.onclick = () => { st.pickDay = b.dataset.day; st.pickT = ""; save(); renderSlots(b.dataset.day); });
    document.querySelectorAll(".time").forEach((b) => b.onclick = () => { st.pickT = b.dataset.t; save(); renderSlots(day); });
    $("#book").onclick = async () => {
      const btn = $("#book"); btn.disabled = true; btn.textContent = "Booking";
      const r = await api("ap_book", { id: st.result.id, start: st.pickT, meet: st.meet });
      if (!r.ok) {
        if (r.slots) { st.result.slots = r.slots; st.pickT = ""; save(); renderSlots(); }
        $("#err").textContent = r.error || "Couldn't book that time. Try another."; btn.textContent = BOOK_TXT(); return;
      }
      st.result.booked = r.booked; save(); track("book");
      renderBooked(new Date(r.booked));
    };
  }

  function renderBooked(d) {
    $("#rail").style.width = "100%"; showX();
    const end = new Date(d.getTime() + 20 * 60000);
    const z = (x) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const inp = st.meet === "in_person";
    const title = (inp ? "Meeting" : "Virtual meeting") + " with Parker Marquis (Full Tilt)", det = inp ? "In person at the Full Tilt office in Utah. Parker texts you the address." : "Parker calls you from (951) 850-2790.";
    const gcal = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + z(d) + "/" + z(end) + "&details=" + encodeURIComponent(det);
    const ics = "data:text/calendar;charset=utf-8," + encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Full Tilt//Apply//EN", "BEGIN:VEVENT",
      "UID:" + z(d) + "-ft@fulltilt", "DTSTAMP:" + z(new Date()), "DTSTART:" + z(d), "DTEND:" + z(end), "SUMMARY:" + title, "DESCRIPTION:" + det, "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
    const phone = (st.phone || "").replace(/\D/g, "").slice(-10).replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3");
    const ck = '<svg><use href="#i-check"/></svg>';
    $("#screen").innerHTML = '<div class="q"><p class="eyebrow">You\'re booked</p><h2>See you then, ' + esc(st.first || "") + ".</h2>" +
      '<div class="booked-card"><b>' + d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + '</b><b class="t">' + fmtT(d) + (fmtT(d) !== fmtMT(d) ? ' <small>(' + fmtMT(d) + " MT)</small>" : "") + "</b><span>" +
      (inp ? "In person at our Utah office. I\'ll text you the address." : 'Virtual. I\'ll call you at <span class="nw">' + esc(phone) + '</span> from <span class="nw">(951) 850-2790</span>.') + "</span></div>" +
      '<p class="plain">What to expect</p><ul class="lines">' +
      '<li>' + ck + '<span><b>We sit down and talk.</b></span></li>' +
      '<li>' + ck + '<span><b>I show you how the business works.</b></span></li>' +
      '<li>' + ck + '<span><b>You leave with a clear answer.</b></span></li></ul>' +
      '<div class="btn-row">' +
      '<a class="btn-line" href="' + ics + '" download="meeting-with-parker.ics">Add to Apple Calendar</a>' +
      '<a class="btn-line" href="' + gcal + '" target="_blank" rel="noopener">Add to Google Calendar</a></div>' + "</div>";
  }
  if (st.result && !st.closed) { startFlow(); }   // closed with the X = stay on the home page after a refresh; after all helpers exist: a refresh on the booked screen used to crash here
})();
