(function () {
  var CAL_ID = "0b71cbdb2aa62006ef5ae863c91dfe647ae938a078ab0971a77c9b0d8910cbdc\u0040group.calendar.google.com";
  var API_KEY = "AIzaSyAQjDnfy-kcFX4T6yyq96fgw5RWTze6Xdc";
  var TZ = "America/Los_Angeles";

  function $(sel, root) { return (root || document).querySelector(sel); }

  // Phones get the calendar as a list; the month grid is unreadable that small.
  var frame = $(".gg-cal-container iframe");
  if (frame) {
    if (window.innerWidth < 600) {
      var src = new URL(frame.src);
      src.searchParams.set("mode", "AGENDA");
      frame.src = src.toString();
    }
  }

  // The next events on the public calendar. Event Tools uses this too.
  var pending = null;
  window.ggpogoEvents = function () {
    if (pending) { return pending; }
    var api = new URL("https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(CAL_ID) + "/events");
    api.searchParams.set("key", API_KEY);
    api.searchParams.set("timeMin", new Date().toISOString());
    api.searchParams.set("singleEvents", "true");
    api.searchParams.set("orderBy", "startTime");
    api.searchParams.set("maxResults", "50");
    pending = fetch(api.toString())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) { return null; }
        return (data.items || []).filter(function (ev) { return ev.start; }).map(parse);
      })
      .catch(function () { return null; });
    return pending;
  };

  var card = $("#gg-next");
  if (!card) { return; }

  // Live community numbers, keeping the printed ones if this is unavailable.
  fetch("https://ggpogo-tools-us-default-rtdb.firebaseio.com/stats%3Apublic.json")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) { return; }
      Object.keys(d).forEach(function (k) {
        var el = $('[data-stat="' + k + '"]');
        if (el) { el.textContent = String(d[k]); }
      });
    })
    .catch(function () {});

  function parse(ev) {
    var allDay = !ev.start.dateTime;
    var start = new Date(allDay ? ev.start.date + "T00:00:00" : ev.start.dateTime);
    var name = ev.summary || "Meetup";
    // The calendar may open Raid Hour 15 minutes early; the public start is 6:00.
    if (!allDay) {
      if (/raid hour/i.test(name)) {
        var mins = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: false }).format(start);
        if (mins === "17:45") { start = new Date(start.getTime() + 900000); }
      }
    }
    var out = { name: name, start: start, allDay: allDay, where: ev.location || "" };
    out.when = when(out);
    return out;
  }

  function when(e) {
    var opts = { weekday: "short", month: "short", day: "numeric" };
    if (!e.allDay) { opts.timeZone = TZ; }
    var text = e.start.toLocaleDateString("en-US", opts);
    if (!e.allDay) {
      text += " · " + e.start.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
    }
    return text;
  }

  function countdown(e) {
    var ms = e.start.getTime() - Date.now();
    if (ms <= 0) { return e.allDay ? "today" : "happening now"; }
    var days = Math.floor(ms / 86400000);
    var hours = Math.floor(ms / 3600000) % 24;
    var mins = Math.floor(ms / 60000) % 60;
    if (days > 0) { return "in " + days + "d " + hours + "h"; }
    if (hours > 0) { return "in " + hours + "h " + mins + "m"; }
    return "in " + mins + "m";
  }

  function typeOf(name) {
    var n = name.toLowerCase();
    if (n.indexOf("raid hour") !== -1) { return "raidhour"; }
    if (n.indexOf("community day") !== -1) { return "communityday"; }
    if (/go fest|go tour|go wild|finale/.test(n)) { return "major"; }
    return "";
  }

  function show(events) {
    if (!events.length) { return; }
    var next = events[0];
    $(".gg-next-name", card).textContent = next.name;
    $(".gg-next-when", card).textContent = when(next);
    if (next.where) {
      $(".gg-next-where", card).textContent = next.where.split(",").slice(0, 2).join(",");
    }
    function tick() { $(".gg-count", card).textContent = countdown(next); }
    tick();
    setInterval(tick, 30000);

    var after = $("#gg-after");
    if (events[1]) {
      $("h3", after).textContent = events[1].name;
      $("p", after).textContent = when(events[1]);
      after.hidden = false;
    }

    var done = {};
    events.forEach(function (e) {
      var t = typeOf(e.name);
      if (!t) { return; }
      if (done[t]) { return; }
      var box = $('.gg-cal-next[data-cal-type="' + t + '"]');
      if (!box) { return; }
      done[t] = true;
      $(".gg-cal-next-text", box).textContent = " " + e.name + " · " + when(e);
      box.style.display = "block";
    });
  }

  window.ggpogoEvents().then(function (list) { if (list) { show(list); } });
})();
