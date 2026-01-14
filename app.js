// StretchTracker - static web app (GitHub Pages compatible)
// Stores data in localStorage under key "stretchtracker:v1"

const STORAGE_KEY = "stretchtracker:v1";
const fmtIso = (d) => d.toISOString().slice(0, 10); // YYYY-MM-DD

// ISO weekday: Mon=1 ... Sun=7
function isoWeekday(date = new Date()) {
  const day = date.getDay(); // Sun=0 ... Sat=6
  return day === 0 ? 7 : day; // Sun -> 7
}

function defaultDayIndex() {
  return isoWeekday(new Date()); // 1..7
}

const ROUTINE = {
  1: [
    { id: "neck_side", name: "Neck side stretch (L/R)", guidance: "Gentle tilt ear toward shoulder. 30s each side.", seconds: 60 },
    { id: "doorway_chest", name: "Doorway chest stretch", guidance: "Forearms on doorway, step through lightly.", seconds: 45 },
    { id: "cat_cow", name: "Cat–Cow", guidance: "Slow spinal flex/extend, 8 reps.", seconds: 60 },
    { id: "child_pose", name: "Child’s pose", guidance: "Sink hips back, long breaths.", seconds: 60 },
    { id: "hamstring_stand", name: "Standing hamstring stretch", guidance: "Soft knees, hinge at hips. 45s each.", seconds: 90 },
    { id: "calf_wall", name: "Calf stretch (wall)", guidance: "Heel down, toes forward. 45s each.", seconds: 90 },
  ],
  2: [
    { id: "hip_flexor", name: "Kneeling hip flexor stretch", guidance: "Tuck pelvis slightly, squeeze glute. 45s each.", seconds: 90 },
    { id: "figure4", name: "Figure-4 glute stretch", guidance: "Cross ankle over knee, sit back. 45s each.", seconds: 90 },
    { id: "spinal_twist", name: "Seated spinal twist", guidance: "Tall spine, rotate gently. 45s each.", seconds: 90 },
    { id: "happy_baby", name: "Happy baby", guidance: "Hold feet/shins, relax low back.", seconds: 60 },
    { id: "adductor", name: "Butterfly / adductor stretch", guidance: "Feet together, knees out, breathe.", seconds: 60 },
  ],
  3: [
    { id: "upper_trap", name: "Upper trap stretch (L/R)", guidance: "Tilt head, light hand pressure. 30s each.", seconds: 60 },
    { id: "cross_body", name: "Shoulder cross-body stretch", guidance: "Arm across chest, pull gently.", seconds: 90 },
    { id: "triceps", name: "Triceps overhead stretch", guidance: "Elbow up, hand down spine.", seconds: 90 },
    { id: "wrists", name: "Wrist flexor/extensor", guidance: "Palm out / palm down stretches.", seconds: 60 },
    { id: "chest_opener", name: "Chest opener (hands behind back)", guidance: "Interlace, lift gently, open chest.", seconds: 45 },
  ],
  4: [
    { id: "hamstring_supine", name: "Supine hamstring (strap/towel)", guidance: "Leg up, keep hips square. 60s each.", seconds: 120 },
    { id: "forward_fold", name: "Forward fold", guidance: "Hang heavy, soften knees.", seconds: 60 },
    { id: "calf_straight", name: "Calf straight-knee", guidance: "Targets gastrocnemius. 45s each.", seconds: 90 },
    { id: "calf_bent", name: "Calf bent-knee", guidance: "Targets soleus. 45s each.", seconds: 90 },
    { id: "ankle_circles", name: "Ankle circles", guidance: "10 each direction per ankle.", seconds: 60 },
  ],
  5: [
    { id: "quad", name: "Quad stretch", guidance: "Standing or side-lying. 45s each.", seconds: 90 },
    { id: "couch_or_lunge", name: "Couch stretch / lunge hip flexor", guidance: "Go slow; support with hands.", seconds: 120 },
    { id: "pigeon_or_fig4", name: "Pigeon / figure-4", guidance: "Glutes + hip external rotation.", seconds: 90 },
    { id: "child_pose2", name: "Child’s pose", guidance: "Relax and breathe.", seconds: 60 },
  ],
  6: [
    { id: "cat_cow2", name: "Cat–Cow", guidance: "8 reps, slow.", seconds: 60 },
    { id: "thread_needle", name: "Thread the needle", guidance: "Reach under, shoulder down. 45s each.", seconds: 90 },
    { id: "sphinx", name: "Sphinx pose", guidance: "Gentle low-back extension, no pinching.", seconds: 45 },
    { id: "seated_fold", name: "Seated forward fold", guidance: "Long exhale, relax neck.", seconds: 60 },
    { id: "wall_pec", name: "Wall pec stretch", guidance: "Palm on wall, rotate away. 45s each.", seconds: 90 },
  ],
  7: [
    { id: "breathing", name: "Deep breathing", guidance: "In 4 sec, out 6 sec.", seconds: 60 },
    { id: "child_pose3", name: "Child’s pose", guidance: "Slow breaths.", seconds: 60 },
    { id: "figure4_2", name: "Figure-4", guidance: "45s each side.", seconds: 90 },
    { id: "hamstring_easy", name: "Hamstring stretch", guidance: "Easy intensity. 45s each.", seconds: 90 },
    { id: "doorway_chest2", name: "Chest doorway stretch", guidance: "Open chest, ribs down.", seconds: 45 },
    { id: "neck_side2", name: "Neck side stretch", guidance: "30s each side.", seconds: 60 },
  ],
};

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { days: {} };
  } catch {
    return { days: {} };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensureDay(state, dateIso) {
  if (!state.days[dateIso]) state.days[dateIso] = {};
  return state.days[dateIso];
}

function getEntry(state, dateIso, stretchId) {
  const day = ensureDay(state, dateIso);
  return day[stretchId] || { completed: false, notes: "" };
}

function setEntry(state, dateIso, stretchId, entry) {
  const day = ensureDay(state, dateIso);
  day[stretchId] = entry;
}

function computeCompletion(state, dateIso, dayIndex) {
  const items = ROUTINE[dayIndex] || [];
  if (items.length === 0) return { done: 0, total: 0, pct: 0 };
  let done = 0;
  for (const it of items) {
    if (getEntry(state, dateIso, it.id).completed) done++;
  }
  const total = items.length;
  const pct = Math.round((done / total) * 100);
  return { done, total, pct };
}

function computeStreak(state) {
  // streak = consecutive days (including today) with ALL items completed for that day's selected index (Mon..Sun mapping)
  // To keep it simple and predictable, we define: a day counts if completion==100% for that calendar day.
  let streak = 0;
  let d = new Date();
  for (;;) {
    const dateIso = fmtIso(d);
    const idx = isoWeekday(d);
    const c = computeCompletion(state, dateIso, idx);
    if (c.total > 0 && c.pct === 100) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function el(id) { return document.getElementById(id); }

function renderDayPicker(selectedDay) {
  const picker = el("dayPicker");
  picker.innerHTML = "";
  for (let i = 1; i <= 7; i++) {
    const opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = `Day ${i}`;
    if (i === selectedDay) opt.selected = true;
    picker.appendChild(opt);
  }
}

function renderList(state, dateIso, dayIndex) {
  const list = el("list");
  const items = ROUTINE[dayIndex] || [];
  list.innerHTML = "";

  items.forEach((it) => {
    const entry = getEntry(state, dateIso, it.id);

    const row = document.createElement("div");
    row.className = "item" + (entry.completed ? " done" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "check";
    checkbox.checked = !!entry.completed;

    const content = document.createElement("div");
    content.className = "content";

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = it.name;

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = `Suggested ${it.seconds}s`;
    name.appendChild(badge);

    const guide = document.createElement("div");
    guide.className = "guide";
    guide.textContent = it.guidance;

    const notes = document.createElement("textarea");
    notes.placeholder = "Notes (optional)";
    notes.value = entry.notes || "";

    checkbox.addEventListener("change", () => {
      setEntry(state, dateIso, it.id, { completed: checkbox.checked, notes: notes.value });
      saveState(state);
      refresh(state, dateIso, dayIndex);
    });

    notes.addEventListener("input", () => {
      setEntry(state, dateIso, it.id, { completed: checkbox.checked, notes: notes.value });
      saveState(state);
      // no full refresh needed; keep it light
    });

    content.appendChild(name);
    content.appendChild(guide);
    content.appendChild(notes);

    row.appendChild(checkbox);
    row.appendChild(content);

    list.appendChild(row);
  });
}

function refresh(state, dateIso, dayIndex) {
  const today = new Date();
  el("todayLine").textContent = dateIso;
  el("dayLine").textContent = `Routine day: ${dayIndex} (calendar-based is Day ${isoWeekday(today)})`;

  el("routineTitle").textContent = `Day ${dayIndex} routine`;

  const c = computeCompletion(state, dateIso, dayIndex);
  el("completionLine").textContent = `${c.pct}%`;

  el("streakLine").textContent = String(computeStreak(state));

  renderList(state, dateIso, dayIndex);
}

(function main() {
  const state = loadState();
  const today = new Date();
  const dateIso = fmtIso(today);

  // default selection: today's calendar-based day
  let selectedDay = defaultDayIndex();

  renderDayPicker(selectedDay);
  refresh(state, dateIso, selectedDay);

  el("dayPicker").addEventListener("change", (e) => {
    selectedDay = Number(e.target.value);
    refresh(state, dateIso, selectedDay);
  });

  el("clearTodayBtn").addEventListener("click", () => {
    if (!confirm("Clear all saved checkmarks/notes for today?")) return;
    state.days[dateIso] = {};
    saveState(state);
    refresh(state, dateIso, selectedDay);
  });
})();
