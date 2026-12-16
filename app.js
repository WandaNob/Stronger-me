const $ = (q) => document.querySelector(q),
  main = $("main"),
  I = (k) => icons[k].replace("<svg", '<svg aria-hidden="true"'),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
const key = "stronger-v1",
  defaults = {
    logs: [],
    checks: [],
    strength: 2,
    walk: 3,
    mode: "System",
    equipment: "Chair, counter and light dumbbells",
  };
let db = { ...defaults, ...JSON.parse(localStorage.getItem(key) || "{}") },
  tab = 0,
  offset = 0,
  session = null;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    alert("Storage unavailable. Export a backup before closing.");
  }
}
const day = (n = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
const short = (d) =>
  new Date(d + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
const btn = (title, action, cls = "") =>
  `<button type=button class="${cls}" onclick="${action}">${title}</button>`;
const item = (title, desc, icon, action, color = 0) =>
  btn(
    `<i class=c${color}>${I(icon)}</i><span>${title}<em>${desc}</em></span>${I("chevron-right")}`,
    action,
    "item",
  );
const input = (title, name, value = "", type = "number", attrs = "") =>
  `<label>${title}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const select = (title, name, values, value) =>
  `<label>${title}<select name="${name}">${values.map((x) => `<option ${x == value ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
const fields = (f) => Object.fromEntries(new FormData(f));
const tabs = ["Today", "Workouts", "My Week", "Progress", "Settings"],
  types = ["Strength", "Walking", "Movement", "Mobility"];
const scenarios = [
  ["Straight home", "10 min strength before dinner", "house", 1],
  ["Volleyball practice", "15–20 min walk", "volleyball", 6],
  ["Caregiving day", "5 min gentle movement or rest", "heart-handshake", 7],
  ["Busy workday", "Short movement breaks", "briefcase-business", 0],
  ["After dinner", "10 min walk or walking pad", "sunset", 5],
  ["Weekend", "15–20 min strength or walk", "sun-medium", 2],
  ["Rest day", "No exercise needed", "armchair", -1],
];
const circuit = [0, 1, 2, 3, 4];
const plans = [
  ["Quick movement", 5, 2, [5, 6, 4]],
  ...[10, 15, 20].map((m) => ["Full-body strength", m, 0, circuit]),
  ["Standing core", 8, 0, [5, 4, 8]],
  ["Walking pad", 10, 1, [7, 7, 7]],
  ["Outdoor walking", 15, 1, [7, 7, 7]],
  ["Stretching & mobility", 5, 3, [6, 8, 9]],
];
const moves = [
  [
    "Chair squats",
    "Stand just ahead of a stable chair. Send hips back, lightly tap the seat and stand through both feet.",
    "Track knees over toes. Use a higher seat or your hands for help.",
  ],
  [
    "Dumbbell rows",
    "Hinge slightly with soft knees. Start with arms hanging, pull elbows toward hips and lower slowly.",
    "Keep your back long. Try empty hands or support one hand on a counter and switch halfway.",
  ],
  [
    "Counter push-ups",
    "Place hands shoulder-width on a fixed counter. Step back, bend elbows to lower your chest, then press away.",
    "Keep head, hips and heels aligned. Use a wall to make it easier.",
  ],
  [
    "Dumbbell Romanian deadlifts",
    "With soft knees, push hips back and slide weights close to your thighs. Stand tall by bringing hips forward.",
    "Keep a neutral spine. Stop at a gentle hamstring stretch. Practice without weights.",
  ],
  [
    "Cross-body knee lifts",
    "Stand tall. Bring one knee toward the opposite hand with a gentle turn. Lower and alternate.",
    "Move slowly. Hold a chair and lift just a few inches if needed.",
  ],
  [
    "Easy march",
    "March in place with a natural arm swing.",
    "Keep shoulders relaxed. Try seated marching.",
  ],
  [
    "Shoulder rolls",
    "Lift shoulders gently, roll back and release. Reverse halfway.",
    "Keep chin level. Use smaller circles or sit down.",
  ],
  [
    "Walk",
    "Take comfortable steps, rolling through each foot. Let arms swing.",
    "Look ahead. Slow down whenever you need to.",
  ],
  [
    "Side reaches",
    "Reach one arm up and lean gently to the other side. Return upright and switch.",
    "Keep hips still. Rest hands on hips for a shorter reach.",
  ],
  [
    "Calf stretch",
    "Face a wall with hands supported. Step one foot back, heel down. Bend front knee gently. Switch halfway.",
    "Point toes forward. Shorten your stance to ease the stretch.",
  ],
];
function theme() {
  let dark =
    db.mode == "Dark" ||
    (db.mode == "System" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.classList.toggle("dark", dark);
  $("header").innerHTML =
    "<div class=brand>" +
    I("sprout") +
    "Stronger Me</div>" +
    btn(
      I(dark ? "sun" : "moon") + "<span hidden>Theme</span>",
      "db.mode='" +
        (dark ? "Light" : "Dark") +
        "';save();theme();if($('#appearance'))$('#appearance').value=db.mode",
    );
  $("header button").ariaLabel =
    "Switch to " + (dark ? "light" : "dark") + " mode";
}
matchMedia("(prefers-color-scheme: dark)").onchange = theme;
function page(html, home = false) {
  main.className = home ? "home" : "";
  main.innerHTML = html;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  $("nav .active")?.setAttribute("aria-current", "page");
  window.scrollTo(0, 0);
}
function go(n = tab) {
  tab = n;
  theme();
  $("nav").innerHTML = tabs
    .map((t, j) =>
      btn(
        "<span>" +
          I(
            [
              "house",
              "dumbbell",
              "calendar-days",
              "chart-no-axes-combined",
              "settings",
            ][j],
          ) +
          "</span>" +
          t,
        "go(" + j + ")",
        j == n ? "active" : "",
      ),
    )
    .join("");
  [today, library, week, progress, settings][tab]();
}
function summary(w = 0) {
  let start = w * 7 - ((new Date().getDay() + 6) % 7),
    logs = db.logs.filter(
      (l) => l.date >= day(start) && l.date <= day(start + 6),
    ),
    seconds = logs.reduce((a, l) => a + l.seconds, 0);
  let html =
    "<section class=card><div class=row><h3>" +
    (tab == 0
      ? "This week"
      : short(day(start)) + " – " + short(day(start + 6))) +
    "</h3>" +
    (tab == 0
      ? btn("My Week " + I("chevron-right"), "offset=0;go(2)", "link")
      : "") +
    "</div><div class=stats>" +
    ["Strength", "Walking", "Active time"]
      .map((t, i) => {
        let count = logs.filter((l) => l.type == types[i]).length,
          goal = [db.strength, db.walk][i];
        return (
          "<div>" +
          I(["dumbbell", "footprints", "timer"][i]) +
          t +
          "<br><strong>" +
          (i == 2 ? duration(seconds) : count + " / " + goal) +
          "</strong>" +
          (i == 2
            ? ""
            : '<div class=track><div style="width:' +
              Math.min(100, (count * 100) / goal) +
              '%"></div></div>') +
          "</div>"
        );
      })
      .join("") +
    "</div></section>";
  return { html, logs, start };
}
function duration(s) {
  return s < 60 && s
    ? s + " sec"
    : Math.floor(s / 60) + " min" + (s % 60 ? " " + (s % 60) + " s" : "");
}
function today() {
  let now = new Date();
  page(
    `<section class=hero><small>${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</small><h1>Good ${now.getHours() < 12 ? "morning" : now.getHours() < 18 ? "afternoon" : "evening"}</h1><div>Small steps. A stronger you.<br>At your own pace.</div></section>${summary().html}<h2>What kind of day are you having?</h2><div class=grid>${scenarios.map(([t, d, i, p], j) => item(t, d, i, "setup(" + p + "," + j + ")", j % 5)).join("")}</div>`,
    true,
  );
}
function library() {
  page(
    "<h1>Workouts</h1><p>Choose a starting point. You can change the time.</p><div class=grid>" +
      plans
        .map(([t, m, k], j) =>
          item(
            t,
            m + " min · " + types[k],
            ["dumbbell", "footprints", "person-standing", "leaf"][k],
            "setup(" + j + ")",
            k,
          ),
        )
        .join("") +
      "</div>",
  );
}
function week() {
  let { html, logs, start } = summary(offset);
  page(
    "<div class=row><h1>My Week</h1>" +
      btn("← Previous", "offset--;week()") +
      (offset ? btn("Next →", "offset++;week()") : "") +
      "</div>" +
      html +
      "<p>Another strength session is optional. Short breaks count too.</p>" +
      btn("+ Log activity", "editLog()", "primary") +
      "<h3>Activity history</h3><br><div class=grid>" +
      (logs
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((l) =>
          item(
            esc(l.title),
            short(l.date) + " · " + duration(l.seconds) + " · " + l.type,
            "timer",
            "editLog(" + db.logs.indexOf(l) + ")",
          ),
        )
        .join("") || "Take the week at your pace.") +
      "</div>",
  );
}
function removeEntry(key, i) {
  if (confirm("Delete this entry?")) {
    db[key].splice(i, 1);
    save();
    go();
  }
}
function editLog(i = -1) {
  let l = db.logs[i] || { date: day(offset * 7), seconds: 600 };
  page(
    btn("← Back", "week()") +
      '<h1>Log activity</h1><form onsubmit="logActivity(event,' +
      i +
      ')">' +
      input("Date", "date", l.date, "date", "required max=" + day()) +
      select("Activity", "type", types, l.type) +
      input("Description", "title", l.title, "text") +
      input(
        "Minutes",
        "min",
        Math.floor(l.seconds / 60),
        "number",
        "required min=0 max=1440",
      ) +
      input(
        "Seconds",
        "sec",
        l.seconds % 60,
        "number",
        "required min=0 max=59",
      ) +
      "<button class=primary>Save activity</button></form>" +
      (i >= 0 ? btn("Delete", "removeEntry('logs'," + i + ")") : ""),
  );
}
function logActivity(e, i) {
  e.preventDefault();
  let { date, type, title, min, sec } = fields(e.target),
    seconds = min * 60 + Number(sec);
  if (!seconds) return alert("Enter some activity time.");
  db.logs[i < 0 ? db.logs.length : i] = {
    date,
    type,
    title: title.trim() || type,
    seconds,
  };
  save();
  offset = Math.floor(
    (Math.round((Date.parse(date) - Date.parse(day())) / 86400000) +
      ((new Date().getDay() + 6) % 7)) /
      7,
  );
  week();
}
// Side and front views. Each pose lists shoulders, hips, elbows, hands, knees and ankles.
const upright = [55, 39, 55, 87, 60, 65, 62, 86, 56, 118, 55, 149],
  hinge = [77, 64, 38, 91, 79, 90, 80, 116, 54, 117, 50, 149];
function art(id) {
  const march = [
    54, 39, 54, 87, 73, 61, 91, 50, 82, 91, 75, 121, 51, 118, 51, 149,
  ];
  let poses = [
    [upright, [69, 61, 40, 110, 92, 62, 116, 62, 75, 110, 72, 149]],
    [hinge, [77, 64, 38, 91, 41, 71, 60, 95, 54, 117, 50, 149]],
    [
      [76, 49, 53, 91, 93, 66, 110, 83, 37, 120, 21, 149],
      [105, 62, 66, 98, 83, 78, 110, 83, 43, 123, 21, 149],
    ],
    [upright, hinge],
    [
      upright,
      [55, 39, 55, 87, 43, 70, 79, 86, 80, 89, 74, 120, 54, 117, 54, 149],
    ],
    [upright, march],
    [upright, [55, 31, 55, 87, 66, 59, 66, 85, 56, 118, 55, 149]],
    [
      upright,
      [58, 39, 54, 87, 76, 62, 92, 80, 74, 116, 88, 149, 39, 121, 17, 149],
    ],
    [
      [55, 39, 55, 87, 74, 18, 61, 7, 75, 117, 78, 149, 39, 117, 33, 149],
      [35, 44, 55, 87, 43, 15, 18, 9, 75, 117, 78, 149, 39, 117, 33, 149],
    ],
    [
      upright,
      [83, 46, 62, 90, 98, 57, 114, 55, 94, 111, 88, 149, 39, 119, 15, 149],
    ],
  ][id];
  return (
    '<figure><svg role="img" aria-label="' +
    moves[id][0] +
    ' starting and finishing positions" viewBox="0 0 300 167"><path d="M133 80h25l-7 -7m7 7-7 7" stroke="#8c865d" fill="none"/>' +
    poses
      .map(
        (
          [
            x,
            y,
            a,
            b,
            c,
            d,
            e,
            f,
            g,
            h,
            j,
            k,
            l = g - 9,
            m = h,
            n = j - 10,
            o = k,
          ],
          i,
        ) => {
          let angle = Math.atan2(y - b, x - a),
            X = x + 16 * Math.cos(angle),
            Y = y + 16 * Math.sin(angle);
          return `<g transform="translate(${i * 165} 0)" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="6" stroke="#9b7958">
<path d="${["M8 60V149M8 118H60V149", "", "M104 87H129V150", "", "", "", "", "", "", "M118 10V150"][id]}"/>
<path stroke="#82988a" stroke-width="10" d="M${a} ${b} L${l} ${m} ${n} ${o}h10"/>
<path stroke="#314e43" stroke-width="11" d="M${a} ${b} L${g} ${h} ${j} ${k}h10"/>
<path stroke="#63896f" stroke-width="19" d="M${x} ${y} L${a} ${b}"/>
<circle cx="${X}" cy="${Y}" r="9" fill="#bb805f" stroke="#bb805f"/>
<circle cx="${X - 6}" cy="${Y - 6}" r="7" fill="#443b35" stroke="#443b35"/>
<path stroke="#bb805f" stroke-width="8" d="M${x} ${y} L${c} ${d} ${e} ${f}"/>
${id == 1 || id == 3 ? '<circle stroke="#35443c" cx="' + e + '" cy="' + f + '" r="5"/>' : ""}</g>`;
        },
      )
      .join("") +
    "</svg></figure>"
  );
}
function guide(id) {
  return (
    art(id) +
    "<p>" +
    moves[id][1] +
    "</p><b>Form & easier option</b><p>" +
    moves[id][2] +
    "</p>"
  );
}
function setup(p, s = -1) {
  let top =
      btn("← Back", "go()") +
      (s >= 0
        ? "<h2>" + scenarios[s][0] + "</h2><p>" + scenarios[s][1] + "</p>"
        : ""),
    swap = btn("Choose another activity", "go(1)");
  if (p < 0)
    return page(
      top +
        "<h1>Enjoy your rest</h1><p>Taking time to recover is part of getting stronger.</p>" +
        swap,
    );
  let [title, min, type, steps] = plans[p];
  page(
    top +
      "<h1>" +
      title +
      "</h1><p>" +
      (p == 5
        ? "Attach the safety clip if available. Start and stop the pad yourself."
        : "Move comfortably. Stop if anything hurts.") +
      '</p><form onsubmit="begin(event,' +
      p +
      ')">' +
      input(
        "Total minutes including breaks",
        "minutes",
        s == 3 ? 3 : (s < 0 && db.minutes) || min,
        "number",
        "min=1 max=180 required",
      ) +
      (type == 1
        ? ""
        : select("Rounds", "rounds", [1, 2], min >= 15 ? 2 : 1) +
          input(
            "Rest between moves (seconds)",
            "rest",
            10,
            "number",
            "min=0 max=120 required",
          )) +
      (steps == circuit
        ? input(
            "Reps per move (per side for knee lifts)",
            "reps",
            10,
            "number",
            "required min=1 max=40",
          ) +
          input(
            "Light weights used, or none",
            "load",
            "",
            "text",
            'placeholder="Optional"',
          ) +
          "<p>Use a sturdy chair and fixed counter. Weights are optional. Your equipment: " +
          esc(db.equipment) +
          "</p>"
        : "") +
      "<button class=primary>Start workout</button></form>" +
      swap +
      (s == 2 ? btn("Rest today", "setup(-1,6)") : "") +
      "<h2>Movement guide</h2>" +
      [...new Set(steps)]
        .map(
          (id) =>
            "<details class=card><summary>" +
            moves[id][0] +
            "</summary>" +
            guide(id) +
            "</details>",
        )
        .join(""),
  );
}
let wake, audio;
async function awake() {
  try {
    if (session?.running && !document.hidden) {
      let w = await navigator.wakeLock.request("screen");
      if (session?.running) wake = w;
      else w.release();
    }
  } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (session) {
    tick();
    awake();
  } else if (!document.hidden && tab == 0 && main.className == "home") today();
});
function begin(e, p) {
  e.preventDefault();
  let f = fields(e.target),
    [title, , type, ids] = plans[p],
    list = f.rounds == 2 ? ids.concat(ids) : ids,
    rest = +f.rest || 0,
    length = (f.minutes * 60 - rest * (list.length - 1)) / list.length;
  if (length < 5) return alert("Add more minutes or shorten the breaks.");
  let steps = [];
  list.forEach((id, j) => {
    if (j && rest) steps.push({ id: -1, time: rest, title: "Rest" });
    steps.push({
      id,
      time: length,
      title:
        type == 1
          ? ["Easy warm-up", "Steady walk", "Cool down"][j]
          : moves[id][0],
    });
  });
  session = {
    steps,
    title: title + (f.load ? " · " + f.load : ""),
    type: types[type],
    date: day(),
    reps: f.reps,
    active: 0,
    index: 0,
    left: steps[0].time,
    last: Date.now(),
    running: true,
  };
  $("nav").style.display = "none";
  initAudio();
  awake();
  showStep();
}
function showStep() {
  let s = session,
    { title, id } = s.steps[s.index];
  page(
    "<small>Step " +
      (s.index + 1) +
      " of " +
      s.steps.length +
      "</small><h2>" +
      title +
      "</h2><div class=time></div><div class=pair>" +
      btn(s.running ? "Pause" : "Resume", "pause()", "primary") +
      btn("Skip", "skip()", "primary") +
      "</div><div class=row><span id=elapsed></span>" +
      btn("Finish", "finish()") +
      "</div>" +
      (id < 0
        ? "<p>Next up · " + s.steps[s.index + 1].title + "</p>"
        : (s.reps
            ? "<b>" +
              s.reps +
              " reps" +
              (id == 4 ? " per side" : "") +
              " · Go at your pace, then pause or skip ahead.</b>"
            : "") + guide(id)),
  );
  paint();
  if (s.running) speak(title + (id < 0 ? "" : ". " + moves[id][1]));
}
function paint() {
  let n = Math.ceil(session.left);
  $(".time").textContent =
    Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  $("#elapsed").textContent = duration(Math.floor(session.active)) + " active";
}
function tick(skipStep = false) {
  let s = session;
  if (!s) return;
  let now = Date.now(),
    delta = s.running ? Math.max(0, (now - s.last) / 1000) : 0,
    old = s.index,
    before = Math.ceil(s.left);
  s.last = now;
  while (delta > 0 || skipStep) {
    let amount = Math.min(delta, s.left);
    if (s.steps[s.index].id >= 0) s.active += amount;
    delta -= amount;
    s.left -= amount;
    if (s.left > 0 && !skipStep) break;
    skipStep = false;
    if (++s.index === s.steps.length) return complete(s);
    s.left = s.steps[s.index].time;
  }
  if (old != s.index) showStep();
  else {
    if (before != Math.ceil(s.left) && s.left <= 3) beep();
    paint();
  }
}
setInterval(() => {
  if (session?.running) tick();
}, 200);
function pause() {
  tick();
  if (!session) return;
  session.running = !session.running;
  if (session.running) awake();
  else {
    wake?.release();
    window.speechSynthesis?.cancel();
  }
  showStep();
}
function skip() {
  tick(true);
}
function finish() {
  tick();
  if (session) complete(session);
}
function complete(s) {
  session = null;
  wake?.release();
  window.speechSynthesis?.cancel();
  $("nav").style.display = "";
  let seconds = Math.round(s.active);
  if (seconds) {
    db.logs.push({ title: s.title, type: s.type, date: s.date, seconds });
    save();
  }
  page(
    "<h1>Time for you</h1><p>" +
      (seconds
        ? duration(seconds) + " of activity saved. Every bit counts."
        : "No active time recorded.") +
      "</p>" +
      btn("View My Week", "offset=0;go(2)", "primary"),
  );
}
const metrics = {
    weight: "Weight",
    waist: "Waist",
    energy: "Energy (1 low – 5 high)",
    bloat: "Bloating (1 none – 5 high)",
    load: "Dumbbell weight per hand",
  },
  notes = {
    strength: "Strength improvements",
    fit: "How clothes fit",
    notes: "Personal notes",
  };
let metric = "energy",
  period = "Weekly";
function progress() {
  page(
    "<h1>Progress</h1><p>Track what feels useful. Every field is optional.</p>" +
      btn("+ Add check-in", "checkIn()", "primary") +
      "<section class=card><h3>Trends</h3>" +
      select("View", "period", ["Weekly", "Monthly"], period) +
      select("Measure", "metric", Object.values(metrics), metrics[metric]) +
      "<div id=chart></div></section><h2>Check-ins</h2><div class=grid>" +
      [...db.checks]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((c) =>
          item(
            short(c.date) + ", " + c.date.slice(0, 4),
            Object.entries({ ...metrics, ...notes })
              .filter(([k]) => c[k])
              .map(([k, v]) => v + " · " + esc(c[k]))
              .join("\n"),
            "leaf",
            "checkIn(" + db.checks.indexOf(c) + ")",
          ),
        )
        .join("") +
      "</div>",
  );
  $("[name=period]").onchange = (e) => {
    period = e.target.value;
    chart();
  };
  $("[name=metric]").onchange = (e) => {
    metric = Object.keys(metrics)[e.target.selectedIndex];
    chart();
  };
  chart();
}
function chart() {
  let weekly = period == "Weekly",
    now = new Date(),
    start = -(now.getDay() + 6) % 7;
  let dates = Array.from({ length: 7 }, (_, j) =>
    weekly
      ? day(start + (j - 5) * 7)
      : new Date(Date.UTC(now.getFullYear(), now.getMonth() + j - 5, 1))
          .toISOString()
          .slice(0, 10),
  );
  let data = dates.slice(0, 6).map((date, i) => {
    let values = db.checks
      .filter((c) => c.date >= date && c.date < dates[i + 1] && c[metric])
      .map((c) => +c[metric]);
    return values.length
      ? +(values.reduce((a, b) => a + b) / values.length).toFixed(2)
      : null;
  });
  $("#chart").innerHTML =
    "<p>" +
    period +
    " averages · " +
    (weekly ? "week of" : "month starting") +
    "</p><div class=bars>" +
    data
      .map(
        (v, i) =>
          "<div>" +
          (v ?? "–") +
          '<div style="height:' +
          ((v || 0) * 105) / Math.max(...data, 1) +
          'px"></div>' +
          short(dates[i]).replace(" ", "<br>") +
          "</div>",
      )
      .join("") +
    "</div>" +
    (data.every((v) => v == null)
      ? "<p>No entries for this measure yet.</p>"
      : "");
}
function checkIn(i = -1) {
  let c = db.checks[i] || { date: day() };
  page(
    btn("← Back", "progress()") +
      '<h1>Check-in</h1><form onsubmit="storeCheck(event,' +
      i +
      ')">' +
      input("Date", "date", c.date, "date", "required max=" + day()) +
      "<p>Use the same units each time, for example lb and inches.</p>" +
      Object.entries(metrics)
        .map(([k, v]) =>
          input(
            v,
            k,
            c[k],
            "number",
            k == "energy" || k == "bloat" ? "min=1 max=5" : "min=0 step=any",
          ),
        )
        .join("") +
      Object.entries(notes)
        .map(([k, v]) => input(v, k, c[k], "text"))
        .join("") +
      "<button class=primary>Save check-in</button></form>" +
      (i >= 0 ? btn("Delete", "removeEntry('checks'," + i + ")") : ""),
  );
}
function storeCheck(e, i) {
  e.preventDefault();
  let c = fields(e.target);
  if (!Object.keys(c).some((k) => k != "date" && c[k].trim()))
    return alert("Add one measure or note.");
  db.checks[i < 0 ? db.checks.length : i] = c;
  save();
  progress();
}
function settings() {
  page(
    '<h1>Settings</h1><form onsubmit="preferences(event)"><section class=card><h3>Weekly goals</h3><div class=pair>' +
      input(
        "Strength",
        "strength",
        db.strength,
        "number",
        "required min=1 max=99",
      ) +
      input("Walks", "walk", db.walk, "number", "required min=1 max=99") +
      "</div>" +
      input(
        "Preferred minutes in Workouts",
        "minutes",
        db.minutes,
        "number",
        'min=1 max=180 placeholder="Use workout length"',
      ) +
      input("Available equipment", "equipment", db.equipment, "text") +
      "</section><section class=card><h3>Preferences</h3>" +
      select(
        "Appearance",
        "mode",
        ["System", "Light", "Dark"],
        db.mode,
      ).replace("<select", "<select id=appearance") +
      ["voice", "sound"]
        .map((k, j) =>
          input(
            ["Voice guidance", "Countdown tones"][j],
            k,
            "yes",
            "checkbox",
            db[k] ? "checked" : "",
          ),
        )
        .join("") +
      "<p>Voice uses a local English voice when available. Sounds may pause in the background.</p>" +
      input(
        "Daily reminder while app is open",
        "reminder",
        db.reminder,
        "time",
      ) +
      "</section><section class=card><h3>Private maintenance details</h3>" +
      input("Starting weight with unit", "start", db.start, "text") +
      input("Maintenance goal", "goal", db.goal, "text") +
      "</section><button class=primary>Save settings</button></form><div id=backup></div>",
  );
  backupUI();
}
function preferences(e) {
  e.preventDefault();
  let f = fields(e.target);
  db = { ...db, ...f, voice: !!f.voice, sound: !!f.sound };
  save();
  theme();
  e.target.querySelector("button").textContent = "Settings saved ✓";
  e.target.oninput = () =>
    (e.target.querySelector("button").textContent = "Save settings");
}
setInterval(() => {
  if (
    db.reminder &&
    !document.hidden &&
    new Date().toTimeString().slice(0, 5) == db.reminder &&
    db.prompted != day()
  ) {
    db.prompted = day();
    save();
    alert("A moment for you. Would a little movement feel good?");
  }
}, 10000);
function initAudio() {
  try {
    if (db.sound) {
      audio ??= new AudioContext();
      audio.resume();
    }
  } catch {}
}
function beep() {
  if (!db.sound || !audio) return;
  let o = audio.createOscillator(),
    gain = audio.createGain();
  gain.gain.value = 0.07;
  o.connect(gain).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.12);
}
window.speechSynthesis?.getVoices();
function speak(text) {
  if (!db.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  let voice = speechSynthesis
    .getVoices()
    .find((v) => v.localService && v.lang.startsWith("en"));
  if (!voice) {
    main.insertAdjacentHTML(
      "beforeend",
      "<p>No local English voice available.</p>",
    );
    return;
  }
  let u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  speechSynthesis.speak(u);
}
function backupUI() {
  const status = document.createElement("p");
  status.textContent = "Offline setup pending. Connect and reload if needed.";
  if ("serviceWorker" in navigator)
    navigator.serviceWorker.ready.then(
      () => (status.textContent = "Ready for offline use on this device."),
    );
  else status.textContent = "Offline use unavailable. Use HTTPS or localhost.";
  $("#backup").innerHTML =
    "<h2>Your data</h2><p>Only stored in this browser. Backups contain private details in plain text. Keep them safe.</p>" +
    btn("Export backup", "exportData()") +
    '<label>Import backup<input type=file accept=".json,application/json" onchange="restore(this.files[0])"></label>' +
    btn("Reset all data", "resetData()");
  $("#backup").prepend(status);
}
function exportData() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, data: db })], {
      type: "application/json",
    }),
  );
  a.download = "stronger-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function valid(data) {
  const date = (d) =>
    typeof d == "string" &&
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d));
  const scalar = (v) => ["string", "number", "boolean"].includes(typeof v);
  return (
    data &&
    ["Light", "System", "Dark"].includes(data.mode) &&
    ["strength", "walk"].every(
      (k) => Number.isInteger(+data[k]) && data[k] >= 1 && data[k] <= 99,
    ) &&
    Object.entries(data).every(
      ([k, v]) => ["logs", "checks"].includes(k) || scalar(v),
    ) &&
    Array.isArray(data.logs) &&
    data.logs.every(
      (l) =>
        date(l.date) &&
        types.includes(l.type) &&
        typeof l.title == "string" &&
        Number.isSafeInteger(l.seconds) &&
        l.seconds > 0,
    ) &&
    Array.isArray(data.checks) &&
    data.checks.every(
      (c) =>
        date(c.date) &&
        Object.values(c).every(scalar) &&
        Object.keys(metrics).every(
          (k) => !c[k] || (Number.isFinite(+c[k]) && +c[k] >= 0),
        ),
    )
  );
}
async function restore(file) {
  if (!file) return;
  try {
    let { version, data } = JSON.parse(await file.text());
    if (version !== 1 || !valid(data)) throw Error();
    if (
      confirm("Replace all existing entries and settings with this backup?")
    ) {
      localStorage.setItem(key, JSON.stringify(data));
      location.reload();
    }
  } catch {
    alert(
      "Cannot restore this file. Check your backup and free space. Existing entries are unchanged.",
    );
  }
}
function resetData() {
  if (
    confirm(
      "Permanently delete all activity, check-ins and preferences on this device?",
    )
  ) {
    localStorage.removeItem(key);
    location.reload();
  }
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => alert("Offline setup failed. Reconnect and refresh."));
go();
