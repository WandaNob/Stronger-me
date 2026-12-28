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
    ["Strength", "Optional walk", "Active time"]
      .map((t, i) => {
        let count = logs.filter((l) => l.type == types[i] && !l.partial).length,
          goal = [Number(db.planGoal || 3), db.walk][i];
        return (
          "<div>" +
          I(["dumbbell", "footprints", "timer"][i]) +
          t +
          "<br><strong>" +
          (i == 2
            ? duration(seconds)
            : i === 0
              ? Math.min(count, goal) + " of " + goal
              : duration(minutesWalk(logs))) +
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
    `<section class=hero><small>${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</small><h1>Good ${now.getHours() < 12 ? "morning" : now.getHours() < 18 ? "afternoon" : "evening"}</h1><div>Small steps. A stronger you.<br>At your own pace.</div></section>${recommendation()}${summary().html}${calendar()}${historyPanel()}<h2>What kind of day are you having?</h2><div class=grid>${scenarios.map(([t, d, i, p], j) => item(t, d, i, "setup(" + p + "," + j + ")", j % 5)).join("")}</div>`,
    true,
  );
}
function library() {
  page(
    "<h1>Workouts</h1><div class=grid>" +
      letters
        .map((a, i) =>
          item(
            "Workout " + a,
            names[i],
            "dumbbell",
            "strengthSetup(" + i + ")",
            i,
          ),
        )
        .join("") +
      "</div><p>Choose a starting point. You can change the time.</p><div class=grid>" +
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
      (offset ? "" : calendar() + historyPanel()) +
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
      select(
        "Strength workout (optional)",
        "workout",
        ["Other", ...letters],
        l.workout,
      ) +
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
    ...db.logs[i],
    workout:
      type === "Strength" && letters.includes(e.target.elements.workout.value)
        ? e.target.elements.workout.value
        : "",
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
    (id < 10 ? art(id) : "") +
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
        s == 3 ? 3 : Math.min(30, (s < 0 && db.minutes) || min),
        "number",
        "min=1 max=30 required",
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
  launch(steps, title + (f.load ? " · " + f.load : ""), types[type], f.reps);
}
function launch(steps, title, type, reps, workout = "") {
  session = {
    steps,
    title,
    type,
    workout,
    walking: 0,
    date: day(),
    reps,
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
      (s.workout && s.steps[s.index + 1]?.round === 2 && id < 0
        ? btn("Go to cooldown", "cooldown()")
        : "") +
      "</div>" +
      trackSet(s) +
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
  if (s.running)
    speak(
      title +
        (s.steps[s.index].target
          ? ". " + s.steps[s.index].target + " reps"
          : "") +
        (id < 0 ? "" : ". " + moves[id][1]),
    );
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
    if (s.steps[s.index].walk) s.walking += amount;
    else if (s.steps[s.index].id >= 0) s.active += amount;
    if (s.steps[s.index].target)
      s.steps[s.index].elapsed = (s.steps[s.index].elapsed || 0) + amount;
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
function cooldown() {
  tick();
  if (!session) return;
  session.index = session.steps.length - 1;
  session.left = session.steps[session.index].time;
  showStep();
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
  let walking = Math.round(s.walking);
  if (walking)
    db.logs.push({
      title: "Optional walk",
      type: "Walking",
      date: s.date,
      seconds: walking,
    });
  let sets = s.steps
    .filter((t) => t.target && (t.actual || t.load))
    .map(({ id, actual, load, round }) => ({ id, actual, load, round }));
  let partial =
    !!s.workout &&
    !s.steps.some((t) => t.round === 1 && t.elapsed >= 1) &&
    !sets.some((t) => +t.actual > 0);
  if (
    s.workout &&
    !partial &&
    !s.steps
      .filter((t) => t.round === 1)
      .every((t) => t.elapsed >= 1 || +t.actual > 0)
  )
    partial = !confirm(
      "Count this as a completed strength session? Cancel saves partial time and keeps this workout open.",
    );
  if (seconds || walking) {
    if (seconds)
      db.logs.push({
        title: s.title + (partial ? " · Partial" : ""),
        type: s.type,
        date: s.date,
        seconds,
        workout: s.workout,
        partial,
        sets,
      });
    if (s.workout && !partial) {
      let i = letters.indexOf(s.workout);
      delete db["move" + i];
      delete db["skip" + i];
    }
    save();
  }
  page(
    "<h1>Time for you</h1><p>" +
      (seconds + walking
        ? duration(seconds + walking) + " of activity saved. Every bit counts."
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
    historyPanel() +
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
    '<h1>Settings</h1><form onsubmit="preferences(event)">' +
      planSettings() +
      "<section class=card><h3>Optional walking goal</h3><div>" +
      input("Walks", "walk", db.walk, "number", "required min=1 max=99") +
      "</div>" +
      input(
        "Preferred minutes in Workouts",
        "minutes",
        db.minutes ? Math.min(30, db.minutes) : "",
        "number",
        'min=1 max=30 placeholder="Use workout length"',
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
  if (new Set([f.usual0, f.usual1, f.usual2]).size !== 3)
    return alert("Choose different days for A, B and C.");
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
    !late() &&
    !session &&
    !document.hidden &&
    new Date().toTimeString().slice(0, 5) == db.reminder &&
    !late() &&
    !session &&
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
    (!data.planGoal ||
      (Number.isInteger(+data.planGoal) &&
        +data.planGoal >= 1 &&
        +data.planGoal <= 7)) &&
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
        l.seconds > 0 &&
        (!l.sets ||
          (Array.isArray(l.sets) &&
            l.sets.every(
              (r) =>
                Number.isInteger(r.id) &&
                moves[r.id] &&
                (!r.load || scalar(r.load)) &&
                (!r.actual || scalar(r.actual)),
            ))),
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

// One live slot per letter. Moving a slot changes its date, never the activity log.
const letters = ["A", "B", "C"],
  weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
const names = ["Legs, Back & Core", "Upper Body & Glutes", "Total Body"];
const routines = [
  [
    [0, "10–12"],
    [1, "10–12"],
    [10, "12–15"],
    [11, "10–12"],
    [12, "8 per side"],
  ],
  [
    [13, "10–12"],
    [3, "10–12"],
    [14, "8–10"],
    [15, "8 per leg"],
    [16, "8 per side"],
  ],
  [
    [17, "10–12"],
    [18, "10 per side"],
    [2, "8–12"],
    [19, "10–12"],
    [20, "15"],
  ],
];
moves.push(
  [
    "Glute bridges",
    "Lie on your back, knees bent and feet flat. Press through your feet, lifting hips in line with shoulders and knees. Lower slowly.",
    "Keep ribs down. Start with a small lift.",
  ],
  [
    "Biceps curls",
    "Stand tall, palms forward. Bend elbows to bring weights up, then lower slowly.",
    "Keep elbows near your ribs. Sit or use lighter weights if you start to swing.",
  ],
  [
    "Dead bugs",
    "Lie on your back with arms up and knees above hips. Extend opposite arm and leg, return and switch.",
    "Keep your lower back steady. Try alternating heel taps with arms still.",
  ],
  [
    "Dumbbell floor chest press",
    "Lie on your back, feet planted. With elbows angled slightly in from your sides, press weights above chest. Lower until upper arms gently touch the floor.",
    "Keep wrists above elbows. Rehearse empty-handed first.",
  ],
  [
    "Lateral raises",
    "With elbows soft, raise light weights out and slightly forward to shoulder height or lower. Lower slowly.",
    "Relax your neck. Try without weights and shorten the range.",
  ],
  [
    "Supported reverse lunges",
    "Hold a fixed counter. Step back, bend both knees gently and push through the front foot to stand. Alternate legs.",
    "Keep the front knee aligned with toes. Try a supported step back without bending deeply.",
  ],
  [
    "Bird dogs",
    "On hands and knees, reach opposite arm and leg away. Pause, return and switch.",
    "Keep hips level. Slide one foot back with both hands down to begin.",
  ],
  [
    "Goblet squats",
    "Hold one dumbbell close to your chest with both hands. Sit back and down, then press through your feet to stand.",
    "Keep heels down and knees over toes. Start with chair squats without weight.",
  ],
  [
    "Single-arm dumbbell rows",
    "Support one hand on a fixed counter, hinge with soft knees and draw the opposite elbow toward your hip. Lower slowly. Switch sides.",
    "Keep shoulders level. Use a lighter weight or no weight.",
  ],
  [
    "Weighted glute bridges",
    "Lie on your back with feet planted. Hold a padded light dumbbell securely across your hip creases. Lift hips, pause and lower.",
    "Avoid arching your back. Leave the weight off until comfortable.",
  ],
  [
    "Standing calf raises",
    "Hold a counter, rise onto the balls of both feet, pause and lower slowly.",
    "Keep ankles upright. Use a smaller lift or try seated raises.",
  ],
);
const weekday = () => (new Date().getDay() + 6) % 7;
const goal = () => Number(db.planGoal || 3);
const isStrength = (l) => l.type === "Strength" && !l.partial;
const minutesWalk = (logs) =>
  logs.filter((l) => l.type === "Walking").reduce((n, l) => n + l.seconds, 0);
const cutoff = () => (/^\d\d:\d\d$/.test(db.cutoff) ? db.cutoff : "20:00");
const late = (minutes = 0) => {
  let t = new Date(),
    [h, m] = cutoff().split(":");
  return t.getHours() * 60 + t.getMinutes() + minutes >= +h * 60 + Number(m);
};
const fullDate = (d) =>
  new Date(d + "T12:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const defaultDays = [2, 4, 6];
function preferred(i) {
  let n = weekdays.indexOf(db["usual" + i]);
  return n < 0 ? defaultDays[i] : n;
}
function slots() {
  let start = -weekday(),
    mon = day(start),
    end = day(start + 6);
  return letters.map((letter, i) => {
    let moved = db["move" + i],
      normal = day(start + preferred(i)),
      last = day(start - 7);
    let done = db.logs.find(
      (l) =>
        isStrength(l) && l.workout === letter && l.date >= mon && l.date <= end,
    );
    let skip = db["skip" + i] === mon;
    let carried =
      db.planSince <= last &&
      db["skip" + i] !== last &&
      !db.logs.some(
        (l) =>
          isStrength(l) &&
          l.workout === letter &&
          l.date >= last &&
          l.date < mon,
      );
    let date =
      done?.date ||
      (typeof moved === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(moved) &&
      moved >= mon
        ? moved
        : normal);
    return { i, letter, date, done, skip, carried: carried && !skip && !done };
  });
}
function conflict(i, n, all = slots()) {
  const blocked = (d) =>
    all.some((x) => x.i !== i && !x.skip && x.date === d) ||
    db.logs.some((l) => isStrength(l) && l.date === d);
  return blocked(day(n))
    ? 2
    : blocked(day(n - 1)) || blocked(day(n + 1))
      ? 1
      : 0;
}
function suggest(i, all = slots()) {
  let first = late(15) || all[i].date === day() ? 1 : 0;
  let options = Array.from({ length: 14 }, (_, j) => j + first).filter(
    (n) => day(n) !== all[i].date,
  );
  let next = 7 - weekday();
  function score(n) {
    let recurring = all.some(
      (x) =>
        x.i !== i &&
        x.date < day(next) &&
        Math.abs(n - next - preferred(x.i)) <= 1,
    );
    return (
      conflict(i, n, all) * 100 +
      (recurring ? 50 : 0) +
      n +
      ([0, 1, 3].includes((weekday() + n) % 7) ? 2 : 0)
    );
  }
  return options.sort((a, b) => score(a) - score(b))[0];
}
function changeSlot(i, d) {
  let monday = day(-weekday());
  if (d === "skip") {
    db["skip" + i] = monday;
    delete db["move" + i];
  } else {
    if (d) {
      let n = (Date.parse(d) - Date.parse(day())) / 86400000;
      if (!Number.isInteger(n) || n < 0 || n > 13)
        return alert("Choose a date within the next two weeks.");
      let c = conflict(i, n);
      if (c === 2)
        return alert(
          "There is already strength work that day. Choose another date.",
        );
      if (
        c &&
        !confirm(
          "This leaves consecutive strength days. A recovery day is preferable. Move anyway?",
        )
      )
        return;
    }
    db["move" + i] = d;
    delete db["skip" + i];
  }
  save();
  go();
}
function manage(i) {
  let x = slots()[i],
    n = suggest(i);
  page(
    btn("← Back", "go()") +
      "<h1>Workout " +
      x.letter +
      "</h1><p>" +
      names[i] +
      " · " +
      (x.skip ? "Skipped" : fullDate(x.date)) +
      "</p>" +
      (x.done
        ? "<p>Completed. Edit this entry in My Week.</p>"
        : btn("Start today", "strengthSetup(" + i + ")", "primary") +
          btn("Quick · 15 minutes", "strengthSetup(" + i + ",15)") +
          "<section class=card><h3>Move this workout</h3><p>Leave a day between strength sessions when possible.</p>" +
          btn(
            "Suggested · " + fullDate(day(n)),
            "changeSlot(" + i + ",day(" + n + "))",
            "primary",
          ) +
          btn(
            "Saturday makeup · " + short(day((5 - weekday() + 7) % 7)),
            "changeSlot(" + i + ",day((5-weekday()+7)%7))",
          ) +
          input(
            "Or choose a day",
            "reschedule",
            day(n),
            "date",
            "min=" + day() + " max=" + day(13),
          ) +
          btn(
            "Move workout",
            "changeSlot(" +
              i +
              ",document.querySelector(&quot;[name=reschedule]&quot;).value)",
          ) +
          "<p>Moving into next week replaces that week’s matching workout.</p></section>" +
          btn(
            x.skip ? "Undo skip" : "Skip this week",
            x.skip
              ? "changeSlot(" + i + ",'')"
              : "changeSlot(" + i + ",'skip')",
          ) +
          "<p>Skipping leaves your progress intact.</p>"),
  );
}
const lightDays = [
  "Optional walking pad · 10–15 min",
  "Rest or gentle stretching",
  "Recovery",
  "Optional walking pad · 10–15 min",
  "Recovery",
  "Walk, recover or make up a session",
  "Recovery",
];
function calendar() {
  let all = slots();
  return (
    '<h2>Weekly calendar</h2><div class="card calendar">' +
    weekdays
      .map((name, j) => {
        let date = day(j - weekday()),
          list = all.filter((x) => x.date === date);
        let label =
          list
            .map(
              (x) =>
                x.letter +
                " · " +
                (x.done ? "Completed" : x.skip ? "Skipped" : names[x.i]),
            )
            .join(" / ") || lightDays[j];
        return btn(
          "<b>" +
            name.slice(0, 3) +
            " " +
            Number(date.slice(-2)) +
            "</b><span>" +
            label +
            "</span>" +
            I("chevron-right"),
          list.length === 1
            ? "manage(" + list[0].i + ")"
            : list.length
              ? "organize()"
              : j === 5
                ? "organize()"
                : [0, 3].includes(j)
                  ? "setup(5,4)"
                  : "setup(7,2)",
          date === day() ? "current" : "",
        );
      })
      .join("") +
    "</div>" +
    all
      .filter(
        (x) =>
          !x.done &&
          !x.skip &&
          (x.date < day() || x.date > day(6 - weekday()) || x.carried),
      )
      .map((x) =>
        item(
          "Workout " + x.letter + (x.carried ? " · Carried forward" : ""),
          x.date < day()
            ? "Try " + fullDate(day(suggest(x.i))) + " or pick another day"
            : fullDate(x.date),
          "calendar-days",
          "manage(" + x.i + ")",
        ),
      )
      .join("")
  );
}
function organize() {
  page(
    btn("← Back", "go()") +
      "<h1>Reschedule</h1><p>Choose a workout to move, shorten or skip. Saturday is open for makeup sessions.</p><div class=grid>" +
      slots()
        .map((x) =>
          item(
            "Workout " + x.letter,
            x.done ? "Completed" : x.skip ? "Skipped" : fullDate(x.date),
            "calendar-days",
            "manage(" + x.i + ")",
          ),
        )
        .join("") +
      "</div><p>Change recurring days in Settings.</p>",
  );
}
function recommendation() {
  let j = weekday(),
    all = slots(),
    pending = all
      .filter((x) => !x.skip && !x.done)
      .sort((a, b) => a.date.localeCompare(b.date));
  let due = pending.find((x) => x.date === day()),
    next = due || pending[0],
    i = next?.i ?? 0;
  let logs = summary().logs,
    done = logs.filter(isStrength).length;
  let recovery =
    late(15) ||
    (done >= goal() && !!due) ||
    db.logs.some(
      (l) => isStrength(l) && (l.date === day() || (due && l.date === day(-1))),
    );
  let title = recovery
    ? "Room to rest"
    : due
      ? "Workout " + due.letter + " · " + names[i]
      : lightDays[j];
  let start = recovery
    ? "setup(-1,6)"
    : due
      ? "strengthSetup(" + i + ")"
      : [0, 3].includes(j)
        ? "setup(5,4)"
        : j === 5
          ? "setup(6,1)"
          : "setup(7,2)";
  return (
    '<section class="card focus"><small>Today’s recommendation</small><h2>' +
    title +
    "</h2><p>" +
    (late(15)
      ? "Your evening cutoff is " + cutoff() + ". Protect your sleep."
      : recovery
        ? "You’ve put in the work. Recovery counts too."
        : [0, 1, 3].includes(j)
          ? "Volleyball day. Keep movement optional."
          : j === 4
            ? "Basketball tonight? Make it quick or move it."
            : "Choose what fits around family time.") +
    "</p>" +
    btn(recovery ? "Take a rest day" : "Start Workout", start, "primary") +
    btn(
      "Quick 15-Minute Workout · " + letters[i],
      "strengthSetup(" + i + ",15)",
      "wide",
    ) +
    btn("Reschedule Workout", "organize()", "link") +
    "</section>"
  );
}
function historyPanel() {
  let records = db.logs
    .slice()
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  let weights = {};
  for (let l of records)
    for (let r of l.sets || [])
      if (r.load || r.actual) {
        let key = moves[r.id][0];
        (weights[key] ??= []).push(
          short(l.date) +
            " · Round " +
            Number(r.round) +
            " · " +
            (r.actual ? esc(r.actual) + " reps " : "") +
            esc(r.load),
        );
      }
  return (
    "<details class=card><summary>Workout history & weights</summary>" +
    records
      .slice(0, 5)
      .map(
        (l) =>
          "<p>" +
          short(l.date) +
          " · " +
          esc(l.title) +
          " · " +
          duration(l.seconds) +
          "</p>",
      )
      .join("") +
    "<h3>Weight progression</h3>" +
    (Object.entries(weights)
      .map(
        ([k, v]) =>
          "<details><summary>" +
          k +
          "</summary>" +
          v.map((t) => "<p>" + t + "</p>").join("") +
          "</details>",
      )
      .join("") ||
      "<p>Log reps or weights during a strength workout to see your sets here.</p>") +
    btn("All activities", "offset=0;go(2)") +
    "</details>"
  );
}
function strengthSetup(i, m = 20) {
  let letter = letters[i];
  page(
    btn("← Back", "go()") +
      "<h1>Workout " +
      letter +
      "</h1><h3>" +
      names[i] +
      "</h3><p>Use hand weights at moderate effort. Finish each set with a few reps in reserve. Add a rep or a little weight only when the movement feels steady.</p>" +
      (conflict(i, 0)
        ? "<p><b>Consider a recovery day between strength sessions.</b></p>"
        : "") +
      '<form onsubmit="startPlan(event,' +
      i +
      ')">' +
      select(
        "Choose your pace",
        "pace",
        [
          "Quick · 15 min",
          "Standard · 20 min",
          "Standard · 25 min",
          "Extended · 30 min",
        ],
        ["Quick · 15 min", "Standard · 20 min"][m === 15 ? 0 : 1],
      ) +
      "<p>Quick includes one round. Standard and Extended offer two. Finish after one if needed. Warmup and cooldown included.</p><div id=extra hidden>" +
      input(
        "Include a 5-minute walk within 30 minutes",
        "walk",
        "yes",
        "checkbox",
      ) +
      "</div><p id=night></p><button class=primary>Start Workout</button></form>" +
      btn("Reschedule Workout", "manage(" + i + ")") +
      "<h2>Movement guide</h2>" +
      routines[i]
        .map(
          ([id, reps]) =>
            "<details class=card><summary>" +
            moves[id][0] +
            " · " +
            reps +
            "</summary>" +
            guide(id) +
            "</details>",
        )
        .join(""),
  );
  let pace = $("[name=pace]");
  pace.onchange = () => {
    let minutes = parseInt(pace.value.split("·")[1]);
    $("#extra").hidden = minutes !== 30;
    $("#night").textContent = late(minutes)
      ? "This reaches your " +
        cutoff() +
        " cutoff. You can rest or move it instead."
      : "";
  };
  pace.onchange();
}
function startPlan(e, i) {
  e.preventDefault();
  let f = fields(e.target),
    minutes = parseInt(f.pace.split("·")[1]),
    rounds = minutes === 15 ? 1 : 2,
    walk = minutes === 30 && f.walk ? 300 : 0;
  let rest = minutes === 30 ? 50 : minutes === 25 ? 40 : 30,
    count = 5 * rounds;
  let time = (minutes * 60 - 240 - walk - rest * (count - 1)) / count;
  let steps = [{ title: "Warm up · Easy march", id: 5, time: 120 }];
  for (let round = 1; round <= rounds; round++)
    for (let [id, target] of routines[i]) {
      if (steps.length > 1)
        steps.push({
          title:
            round === 2 && steps.length === 10
              ? "Rest · Round two is optional"
              : "Rest",
          time: rest,
          id: -1,
        });
      steps.push({ id, time, title: moves[id][0], round, target });
    }
  if (walk)
    steps.push({ title: "Optional easy walk", id: 7, time: walk, walk: true });
  steps.push({ title: "Cool down · Calf stretch", id: 9, time: 120 });
  launch(
    steps,
    "Workout " + letters[i] + " · " + names[i],
    "Strength",
    null,
    letters[i],
  );
}
function trackSet(s) {
  let step = s.steps[s.index];
  if (!step.target) return "";
  let last =
    s.steps
      .slice(0, s.index)
      .reverse()
      .find((t) => t.id === step.id && t.load) ||
    db.logs
      .slice()
      .reverse()
      .flatMap((l) => l.sets || [])
      .find((t) => t.id === step.id && t.load);
  return (
    "<b>Round " +
    step.round +
    " · " +
    step.target +
    " reps</b><p>Pause to log. Enter reps per side for alternating moves. " +
    (last ? "Last weight: " + esc(last.load) : "") +
    "</p><div class=pair>" +
    input(
      "Reps done",
      "actual",
      step.actual,
      "number",
      'min=0 max=999 oninput="session.steps[session.index].actual=this.value"',
    ) +
    input(
      "Weight & unit",
      "load",
      step.load,
      "text",
      'maxlength=30 placeholder="e.g. 5 lb" oninput="session.steps[session.index].load=this.value"',
    ) +
    "</div>"
  );
}
function planSettings() {
  return (
    "<section class=card><h3>Flexible strength plan</h3>" +
    input(
      "Weekly strength sessions",
      "planGoal",
      goal(),
      "number",
      "required min=1 max=7",
    ) +
    input("Evening cutoff", "cutoff", cutoff(), "time", "required") +
    letters
      .map((a, i) =>
        select("Workout " + a, "usual" + i, weekdays, weekdays[preferred(i)]),
      )
      .join("") +
    "<p>One-time moves take priority. Leave a recovery day between sessions when possible.</p></section>"
  );
}
if (!db.planSince) {
  if (!db.planGoal && +db.strength !== 2 && +db.strength <= 7)
    db.planGoal = +db.strength;
  db.planSince = day(-weekday());
  save();
}
go();
