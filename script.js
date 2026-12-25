/* ==========================================================
   SPROUT - a study/focus timer
   This file is organized into sections:
   1. Grabbing elements + starting values
   2. Saving/loading progress with localStorage
   3. The timer itself (start, pause, reset, skip)
   4. Updating what's on screen (ring, plant, stats)
   5. Detecting when the user leaves the tab
   6. Settings panel
   7. Boss key
   8. Small extras (toasts, falling leaves, sounds)
   ========================================================== */

/* ----------------------------------------------------------
   1. ELEMENTS AND STARTING VALUES
   ---------------------------------------------------------- */
var modeLabel = document.getElementById("modeLabel");
var timeText = document.getElementById("timeText");
var roundText = document.getElementById("roundText");
var ringProgress = document.getElementById("ringProgress");
var startBtn = document.getElementById("startBtn");
var resetBtn = document.getElementById("resetBtn");
var skipBtn = document.getElementById("skipBtn");
var dotsBox = document.getElementById("dots");
var plant = document.getElementById("plant");
var stem = document.getElementById("stem");
var flower = document.getElementById("flower");

var streakValue = document.getElementById("streakValue");
var coinsValue = document.getElementById("coinsValue");
var rankValue = document.getElementById("rankValue");
var distractValue = document.getElementById("distractValue");

var settingsBtn = document.getElementById("settingsBtn");
var closeSettingsBtn = document.getElementById("closeSettingsBtn");
var settingsPanel = document.getElementById("settingsPanel");
var overlay = document.getElementById("overlay");

var focusInput = document.getElementById("focusInput");
var shortInput = document.getElementById("shortInput");
var longInput = document.getElementById("longInput");
var roundsInput = document.getElementById("roundsInput");
var strictCheckbox = document.getElementById("strictCheckbox");
var autoStartCheckbox = document.getElementById("autoStartCheckbox");
var soundCheckbox = document.getElementById("soundCheckbox");
var tickCheckbox = document.getElementById("tickCheckbox");
var resetStatsBtn = document.getElementById("resetStatsBtn");

var darkModeBtn = document.getElementById("darkModeBtn");
var bossBtn = document.getElementById("bossBtn");
var bossScreen = document.getElementById("bossScreen");
var bossTable = document.getElementById("bossTable");

var toastBox = document.getElementById("toastBox");
var tickSound = document.getElementById("tickSound");
var completeSound = document.getElementById("completeSound");
var wiltSound = document.getElementById("wiltSound");

var taskInput = document.getElementById("taskInput");
var addTaskBtn = document.getElementById("addTaskBtn");
var taskList = document.getElementById("taskList");

var sessionLogList = document.getElementById("sessionLogList");
var logEmptyNote = document.getElementById("logEmptyNote");

var weekChart = document.getElementById("weekChart");
var badgeGrid = document.getElementById("badgeGrid");

var notesList = document.getElementById("notesList");
var addNoteBtn = document.getElementById("addNoteBtn");

var moodEmoji = document.getElementById("moodEmoji");
var moodText = document.getElementById("moodText");

var diaryList = document.getElementById("diaryList");

var totalTimeValue = document.getElementById("totalTimeValue");
var totalTimeSub = document.getElementById("totalTimeSub");

var calendarTitle = document.getElementById("calendarTitle");
var calendarGrid = document.getElementById("calendarGrid");
var calendarPrevBtn = document.getElementById("calendarPrevBtn");
var calendarNextBtn = document.getElementById("calendarNextBtn");

var greetingText = document.getElementById("greetingText");

var waterBtn = document.getElementById("waterBtn");
var waterCountText = document.getElementById("waterCountText");

/* The ring is a circle with radius 130, so its circumference is
   2 * PI * radius. We use this number to draw the progress ring. */
var RING_RADIUS = 130;
var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;

/* Ranks the user unlocks depending on how many focus sessions
   they have finished in total (not just today). */
var ranks = [
  { minSessions: 0, name: "Seedling" },
  { minSessions: 3, name: "Sprout" },
  { minSessions: 8, name: "Sapling" },
  { minSessions: 15, name: "Budding Scholar" },
  { minSessions: 30, name: "Green Thumb" },
  { minSessions: 60, name: "Focus Botanist" },
  { minSessions: 100, name: "Legendary Bookworm" }
];

var wiltMessages = [
  "Sprout wilted a little. Come back?",
  "Your plant just saw that.",
  "Roots need consistency. So do you.",
  "That tab isn't going anywhere. Neither is the deadline.",
  "Water your focus, not your excuses."
];

var doneMessages = [
  "Sprout grew a little. So did you.",
  "One more session in the ground.",
  "That's what consistent watering looks like.",
  "Session logged. Sprout approves."
];

var waterMessages = [
  "You watered Sprout. It appreciates the gesture, even though this isn't how watering works.",
  "Sprout absorbed that emotionally, if not literally.",
  "One drop of water and an enormous amount of moral support.",
  "Scientifically dubious. Emotionally valuable.",
  "Sprout is now 0% more hydrated and 100% more appreciated."
];

/* This object holds everything we save to localStorage so the
   user keeps their progress after closing the browser. */
var data = {
  focusMinutes: 25,
  shortMinutes: 5,
  longMinutes: 15,
  roundsBeforeLongBreak: 4,
  strictMode: false,
  autoStart: false,
  soundOn: true,
  tickOn: true,
  darkMode: false,
  totalSessions: 0,
  coins: 0,
  streak: 0,
  lastActiveDate: null,
  totalDistractions: 0,
  tasks: [],
  sessionLog: [],
  notes: [],
  diary: [],
  lastFocusHadDistraction: false,
  waterCount: 0
};

/* What has to be true for each achievement badge to unlock.
   They all read from "data", which is already saved and loaded
   for us, so no extra tracking is needed for these. */
var achievements = [
  { icon: "🌱", name: "First Sprout", description: "Finish 1 focus session", check: function () { return data.totalSessions >= 1; } },
  { icon: "🌿", name: "Getting Rooted", description: "Finish 10 focus sessions", check: function () { return data.totalSessions >= 10; } },
  { icon: "🌳", name: "Full Bloom", description: "Finish 25 focus sessions", check: function () { return data.totalSessions >= 25; } },
  { icon: "📚", name: "Legendary Bookworm", description: "Finish 100 focus sessions", check: function () { return data.totalSessions >= 100; } },
  { icon: "🔥", name: "3-Day Streak", description: "Study 3 days in a row", check: function () { return data.streak >= 3; } },
  { icon: "💪", name: "Week Strong", description: "Study 7 days in a row", check: function () { return data.streak >= 7; } },
  { icon: "🪙", name: "Pocket Change", description: "Earn 100 coins", check: function () { return data.coins >= 100; } },
  { icon: "💰", name: "Rich Sprout", description: "Earn 500 coins", check: function () { return data.coins >= 500; } }
];

/* These variables change while the timer is running, so they
   are not saved to localStorage. */
var mode = "focus";           // "focus", "short" or "long"
var isRunning = false;
var secondsLeft = data.focusMinutes * 60;
var totalSecondsForMode = secondsLeft;
var currentRound = 1;
var sessionHadDistraction = false;
var timerInterval = null;
var isWaitingToResume = false; // used by strict mode
var isPlantWilted = false;

/* Which month the calendar is currently showing. Starts on the
   real current month, but the prev/next buttons can move it. */
var viewedYear = new Date().getFullYear();
var viewedMonth = new Date().getMonth();

loadData();
applyDarkMode();
fillSettingsForm();
resetTimer();
renderTasks();
renderSessionLog();
renderWeekChart();
renderBadges();
renderNotes();
updateDiaryForToday();
renderDiary();
renderTotalTime();
renderCalendar();
renderGreeting();
renderWaterCount();

/* ----------------------------------------------------------
   2. SAVING AND LOADING PROGRESS
   ---------------------------------------------------------- */
function saveData() {
  localStorage.setItem("sproutData", JSON.stringify(data));
}

function loadData() {
  var saved = localStorage.getItem("sproutData");
  if (saved) {
    var parsed = JSON.parse(saved);
    for (var key in parsed) {
      data[key] = parsed[key];
    }
  }

  /* Notes used to be a single string in an older version of this
     app. If someone still has that saved, turn it into the new
     list-of-notes format instead of losing it. */
  if (typeof data.notes === "string") {
    data.notes = data.notes ? [data.notes] : [];
  }
}

/* ----------------------------------------------------------
   3. TIMER
   ---------------------------------------------------------- */
function getMinutesForMode(currentMode) {
  if (currentMode === "focus") return data.focusMinutes;
  if (currentMode === "short") return data.shortMinutes;
  return data.longMinutes;
}

function getLabelForMode(currentMode) {
  if (currentMode === "focus") return "Focus";
  if (currentMode === "short") return "Short Break";
  return "Long Break";
}

function startTimer() {
  isRunning = true;
  timerInterval = setInterval(tick, 1000);
  startBtn.textContent = "Pause";
}

function pauseTimer() {
  isRunning = false;
  clearInterval(timerInterval);
  startBtn.textContent = "Resume";
}

function tick() {
  secondsLeft--;

  if (data.tickOn) {
    playSound(tickSound);
  }

  if (secondsLeft <= 0) {
    finishSession();
    return;
  }

  updateDisplay();
}

function resetTimer() {
  pauseTimer();
  switchMode("focus", 1);
  startBtn.textContent = "Start";
}

function skipSession() {
  pauseTimer();
  goToNextMode();
  startBtn.textContent = "Start";
}

function switchMode(newMode, roundNumber) {
  mode = newMode;
  totalSecondsForMode = getMinutesForMode(newMode) * 60;
  secondsLeft = totalSecondsForMode;
  sessionHadDistraction = false;
  isPlantWilted = false;
  if (roundNumber) currentRound = roundNumber;
  updateDisplay();
}

function goToNextMode() {
  if (mode === "focus") {
    if (currentRound >= data.roundsBeforeLongBreak) {
      switchMode("long", 1);
    } else {
      switchMode("short", currentRound + 1);
    }
  } else {
    switchMode("focus", currentRound);
  }
}

function finishSession() {
  pauseTimer();

  if (mode === "focus") {
    data.totalSessions++;
    var earnedCoins = sessionHadDistraction ? 10 : 15;
    data.coins += earnedCoins;
    data.lastFocusHadDistraction = sessionHadDistraction;
    updateStreak();
    addToSessionLog();
    updateDiaryForToday();
    saveData();

    var message = doneMessages[Math.floor(Math.random() * doneMessages.length)];
    showToast(message + " +" + earnedCoins + " coins");
    celebrateWithFallingLeaves();
    renderSessionLog();
    renderWeekChart();
    renderBadges();
    renderDiary();
    renderTotalTime();
    renderCalendar();
  } else {
    showToast("Break's over. Back to it.");
  }
  if (data.soundOn) playSound(completeSound);

  goToNextMode();

  if (data.autoStart) {
    startTimer();
  } else {
    startBtn.textContent = "Start";
  }
}

function updateStreak() {
  var today = new Date().toDateString();
  if (data.lastActiveDate === today) return;

  var yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (data.lastActiveDate === yesterday.toDateString()) {
    data.streak++;
  } else {
    data.streak = 1;
  }
  data.lastActiveDate = today;
}

startBtn.addEventListener("click", function () {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});
resetBtn.addEventListener("click", function () {
  resetTimer();

  /* Unlike the other stats, "caught looking away" is meant to
     feel tied to the current sitting, not a lifetime score, so
     the Reset button clears it too. */
  data.totalDistractions = 0;
  saveData();
  updateStats();
});
skipBtn.addEventListener("click", skipSession);

/* ----------------------------------------------------------
   4. UPDATING THE SCREEN
   ---------------------------------------------------------- */
function updateDisplay() {
  modeLabel.textContent = getLabelForMode(mode);

  var minutes = Math.floor(secondsLeft / 60);
  var seconds = secondsLeft % 60;
  timeText.textContent =
    (minutes < 10 ? "0" + minutes : minutes) + ":" +
    (seconds < 10 ? "0" + seconds : seconds);

  roundText.textContent = mode === "focus"
    ? "Session " + currentRound + " / " + data.roundsBeforeLongBreak
    : "On a break";

  var fractionLeft = secondsLeft / totalSecondsForMode;
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * fractionLeft;

  updatePlant();
  updateStats();
  updateDots();
}

function getPlantStage() {
  var sessions = data.totalSessions;
  if (sessions >= 16) return 5;
  if (sessions >= 10) return 4;
  if (sessions >= 6) return 3;
  if (sessions >= 3) return 2;
  if (sessions >= 1) return 1;
  return 0;
}

function updatePlant() {
  var stage = getPlantStage();
  plant.className = "plant stage-" + stage + (isPlantWilted ? " wilted" : "");

  var stageHeights = [6, 22, 40, 58, 76, 92];
  var baseHeight = stageHeights[stage];
  stem.style.setProperty("--stem-height", baseHeight + "px");
  flower.style.setProperty("--stem-height", baseHeight + "px");
}

function getRankName() {
  var current = ranks[0].name;
  for (var i = 0; i < ranks.length; i++) {
    if (data.totalSessions >= ranks[i].minSessions) {
      current = ranks[i].name;
    }
  }
  return current;
}

function updateStats() {
  streakValue.textContent = data.streak + " 🔥";
  coinsValue.textContent = data.coins + " 🪙";
  rankValue.textContent = getRankName();
  distractValue.textContent = data.totalDistractions;
  renderMood();
}

function updateDots() {
  dotsBox.innerHTML = "";
  for (var i = 0; i < data.roundsBeforeLongBreak; i++) {
    var dot = document.createElement("div");
    dot.className = "dot";
    if (i < currentRound - 1) dot.className += " filled";
    dotsBox.appendChild(dot);
  }
}

/* ----------------------------------------------------------
   5. DISTRACTION DETECTION
   The "visibilitychange" event fires whenever the user
   switches to another tab or minimizes the window.
   ---------------------------------------------------------- */
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    if (mode === "focus" && isRunning) {
      sessionHadDistraction = true;
      data.totalDistractions++;
      saveData();
      if (data.soundOn) playSound(wiltSound);

      if (data.strictMode) {
        pauseTimer();
        isWaitingToResume = true;
      } else {
        isPlantWilted = true;
        updatePlant();
      }
      updateStats();
    }
  } else {
    if (mode === "focus") {
      if (isWaitingToResume) {
        isWaitingToResume = false;
        showToast("Welcome back. Press Start when you're ready.");
      } else if (isPlantWilted) {
        var message = wiltMessages[Math.floor(Math.random() * wiltMessages.length)];
        showToast(message);
      }
      isPlantWilted = false;
      updatePlant();
      updateStats();
    }
  }
});

/* ----------------------------------------------------------
   6. SETTINGS PANEL
   ---------------------------------------------------------- */
function openSettings() {
  settingsPanel.classList.add("show");
  overlay.classList.add("show");
}

function closeSettings() {
  settingsPanel.classList.remove("show");
  overlay.classList.remove("show");
}

function fillSettingsForm() {
  focusInput.value = data.focusMinutes;
  shortInput.value = data.shortMinutes;
  longInput.value = data.longMinutes;
  roundsInput.value = data.roundsBeforeLongBreak;
  strictCheckbox.checked = data.strictMode;
  autoStartCheckbox.checked = data.autoStart;
  soundCheckbox.checked = data.soundOn;
  tickCheckbox.checked = data.tickOn;
}

settingsBtn.addEventListener("click", openSettings);
closeSettingsBtn.addEventListener("click", closeSettings);
overlay.addEventListener("click", closeSettings);

focusInput.addEventListener("change", function () {
  data.focusMinutes = Number(focusInput.value);
  saveData();
  if (mode === "focus" && !isRunning) switchMode("focus", currentRound);
});
shortInput.addEventListener("change", function () {
  data.shortMinutes = Number(shortInput.value);
  saveData();
});
longInput.addEventListener("change", function () {
  data.longMinutes = Number(longInput.value);
  saveData();
});
roundsInput.addEventListener("change", function () {
  data.roundsBeforeLongBreak = Number(roundsInput.value);
  saveData();
  updateDots();
});
strictCheckbox.addEventListener("change", function () {
  data.strictMode = strictCheckbox.checked;
  saveData();
});
autoStartCheckbox.addEventListener("change", function () {
  data.autoStart = autoStartCheckbox.checked;
  saveData();
});
soundCheckbox.addEventListener("change", function () {
  data.soundOn = soundCheckbox.checked;
  saveData();
});
tickCheckbox.addEventListener("change", function () {
  data.tickOn = tickCheckbox.checked;
  saveData();
});

resetStatsBtn.addEventListener("click", function () {
  var sure = confirm("Reset your streak, coins, rank and distraction count? Your plant starts over as a seed.");
  if (!sure) return;
  data.totalSessions = 0;
  data.coins = 0;
  data.streak = 0;
  data.lastActiveDate = null;
  data.totalDistractions = 0;
  data.sessionLog = [];
  data.lastFocusHadDistraction = false;
  saveData();
  updateDisplay();
  renderSessionLog();
  renderWeekChart();
  renderBadges();
  renderTotalTime();
  renderCalendar();
});

/* ----------------------------------------------------------
   DARK MODE
   ---------------------------------------------------------- */
function applyDarkMode() {
  if (data.darkMode) {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
}

darkModeBtn.addEventListener("click", function () {
  data.darkMode = !data.darkMode;
  saveData();
  applyDarkMode();
});

/* ----------------------------------------------------------
   7. BOSS KEY
   ---------------------------------------------------------- */
var bossIsOpen = false;
var fakeRegions = ["North", "South", "East", "West", "APAC", "EMEA", "LATAM", "Central"];

function buildFakeSpreadsheet() {
  var html = "<tr><th>Region</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th><th>Target</th></tr>";
  for (var i = 0; i < fakeRegions.length; i++) {
    html += "<tr><td>" + fakeRegions[i] + "</td>";
    for (var c = 0; c < 4; c++) {
      var value = Math.round((40000 + Math.random() * 90000) / 10) * 10;
      html += "<td>" + value.toLocaleString() + "</td>";
    }
    var target = Math.round((60000 + Math.random() * 40000) / 10) * 10;
    html += "<td>" + target.toLocaleString() + "</td></tr>";
  }
  bossTable.innerHTML = html;
}

function toggleBossKey() {
  bossIsOpen = !bossIsOpen;
  if (bossIsOpen) buildFakeSpreadsheet();
  bossScreen.classList.toggle("show", bossIsOpen);
}

bossBtn.addEventListener("click", toggleBossKey);
bossScreen.addEventListener("click", function () {
  bossIsOpen = false;
  bossScreen.classList.remove("show");
});

document.addEventListener("keydown", function (event) {
  if (event.ctrlKey && (event.key === "b" || event.key === "B")) {
    event.preventDefault();
    toggleBossKey();
    return;
  }
  if (event.key === "Escape") {
    if (bossIsOpen) {
      bossIsOpen = false;
      bossScreen.classList.remove("show");
    } else if (settingsPanel.classList.contains("show")) {
      closeSettings();
    }
  }
});

/* ----------------------------------------------------------
   8. SMALL EXTRAS: toasts, falling leaves, sounds
   ---------------------------------------------------------- */
function showToast(message) {
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastBox.appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 3000);
}

/* A simple falling-leaf animation using plain divs and a CSS
   animation, instead of drawing on a canvas. */
function celebrateWithFallingLeaves() {
  var colors = ["#3b7a44", "#6fcb7c", "#d79a2c"];
  var leafCount = 18;

  for (var i = 0; i < leafCount; i++) {
    var leaf = document.createElement("div");
    leaf.className = "falling-leaf";
    leaf.style.left = Math.random() * 100 + "vw";
    leaf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    leaf.style.animationDuration = (2 + Math.random() * 2) + "s";
    document.body.appendChild(leaf);

    (function (leafElement) {
      setTimeout(function () {
        leafElement.remove();
      }, 4200);
    })(leaf);
  }
}

function playSound(audioElement) {
  audioElement.currentTime = 0;
  audioElement.play().catch(function () {
    /* Browsers block audio before the user has interacted with the
       page at all. This just quietly ignores that first failed attempt. */
  });
}

/* ----------------------------------------------------------
   9. TO-DO LIST
   ---------------------------------------------------------- */
function addTask() {
  var text = taskInput.value.trim();
  if (text === "") return;

  data.tasks.push({ text: text, done: false });
  saveData();
  taskInput.value = "";
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  for (var i = 0; i < data.tasks.length; i++) {
    var task = data.tasks[i];

    var item = document.createElement("li");
    item.className = "todo-item";

    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;

    var label = document.createElement("span");
    label.textContent = task.text;
    if (task.done) label.className = "done";

    var deleteBtn = document.createElement("button");
    deleteBtn.textContent = "×";
    deleteBtn.className = "todo-delete";
    deleteBtn.title = "Remove task";

    /* Each row needs to know its own index in data.tasks so the
       checkbox/delete button change the right task. Since "i" is
       a normal var, not a fresh copy per loop, we read it off the
       element itself instead of relying on the loop variable. */
    item.dataset.index = i;

    checkbox.addEventListener("change", function () {
      var index = Number(this.closest(".todo-item").dataset.index);
      data.tasks[index].done = checkbox.checked;
      saveData();
      renderTasks();
    });

    deleteBtn.addEventListener("click", function () {
      var index = Number(this.closest(".todo-item").dataset.index);
      data.tasks.splice(index, 1);
      saveData();
      renderTasks();
    });

    item.appendChild(checkbox);
    item.appendChild(label);
    item.appendChild(deleteBtn);
    taskList.appendChild(item);
  }
}

addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") addTask();
});

/* ----------------------------------------------------------
   10. TODAY'S SESSION LOG
   ---------------------------------------------------------- */
function addToSessionLog() {
  var now = new Date();
  data.sessionLog.push({
    dateKey: now.toDateString(),
    time: now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  });

  /* Keep the saved list from growing forever. */
  if (data.sessionLog.length > 60) {
    data.sessionLog.shift();
  }
}

function renderSessionLog() {
  var todayKey = new Date().toDateString();
  var todaysEntries = [];

  for (var i = 0; i < data.sessionLog.length; i++) {
    if (data.sessionLog[i].dateKey === todayKey) {
      todaysEntries.push(data.sessionLog[i]);
    }
  }

  sessionLogList.innerHTML = "";

  if (todaysEntries.length === 0) {
    logEmptyNote.style.display = "block";
    return;
  }
  logEmptyNote.style.display = "none";

  /* Newest session first. */
  for (var j = todaysEntries.length - 1; j >= 0; j--) {
    var item = document.createElement("li");

    var label = document.createElement("span");
    label.textContent = "Focus session finished";

    var time = document.createElement("span");
    time.className = "log-time";
    time.textContent = todaysEntries[j].time;

    item.appendChild(label);
    item.appendChild(time);
    sessionLogList.appendChild(item);
  }
}

/* ----------------------------------------------------------
   11. WEEKLY ACTIVITY CHART
   ---------------------------------------------------------- */
function renderWeekChart() {
  var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var counts = [];
  var labels = [];

  for (var i = 6; i >= 0; i--) {
    var day = new Date();
    day.setDate(day.getDate() - i);
    var dayKey = day.toDateString();

    var count = 0;
    for (var j = 0; j < data.sessionLog.length; j++) {
      if (data.sessionLog[j].dateKey === dayKey) count++;
    }

    counts.push(count);
    labels.push(i === 0 ? "Today" : dayNames[day.getDay()]);
  }

  var maxCount = 4;
  for (var k = 0; k < counts.length; k++) {
    if (counts[k] > maxCount) maxCount = counts[k];
  }

  weekChart.innerHTML = "";
  for (var d = 0; d < counts.length; d++) {
    var column = document.createElement("div");
    column.className = "week-day";

    var countText = document.createElement("div");
    countText.className = "week-count";
    countText.textContent = counts[d];

    var bar = document.createElement("div");
    bar.className = "week-bar" + (counts[d] > 0 ? " has-sessions" : "");
    bar.style.height = (counts[d] / maxCount) * 100 + "%";

    var label = document.createElement("div");
    label.className = "week-label" + (labels[d] === "Today" ? " is-today" : "");
    label.textContent = labels[d];

    column.appendChild(countText);
    column.appendChild(bar);
    column.appendChild(label);
    weekChart.appendChild(column);
  }
}

/* ----------------------------------------------------------
   12. ACHIEVEMENT BADGES
   ---------------------------------------------------------- */
function renderBadges() {
  badgeGrid.innerHTML = "";

  for (var i = 0; i < achievements.length; i++) {
    var achievement = achievements[i];
    var unlocked = achievement.check();

    var card = document.createElement("div");
    card.className = "badge" + (unlocked ? " unlocked" : "");

    var icon = document.createElement("div");
    icon.className = "badge-icon";
    icon.textContent = achievement.icon;

    var name = document.createElement("div");
    name.className = "badge-name";
    name.textContent = achievement.name;

    var desc = document.createElement("div");
    desc.className = "badge-desc";
    desc.textContent = achievement.description;

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(desc);
    badgeGrid.appendChild(card);
  }
}

/* ----------------------------------------------------------
   13. NOTES (multiple cells)
   Each note is just a string kept in the data.notes array.
   Every cell has its own textarea that saves as you type, and
   its own delete button. New cells go on the end of the list.
   ---------------------------------------------------------- */
function renderNotes() {
  notesList.innerHTML = "";

  for (var i = 0; i < data.notes.length; i++) {
    var cell = document.createElement("div");
    cell.className = "note-cell";
    cell.dataset.index = i;

    var textarea = document.createElement("textarea");
    textarea.className = "note-textarea";
    textarea.placeholder = "Write a note...";
    textarea.value = data.notes[i];

    var deleteBtn = document.createElement("button");
    deleteBtn.className = "note-delete";
    deleteBtn.textContent = "×";
    deleteBtn.title = "Remove note";

    textarea.addEventListener("input", function () {
      var index = Number(this.closest(".note-cell").dataset.index);
      data.notes[index] = this.value;
      saveData();
    });

    deleteBtn.addEventListener("click", function () {
      var index = Number(this.closest(".note-cell").dataset.index);
      data.notes.splice(index, 1);
      saveData();
      renderNotes();
    });

    cell.appendChild(textarea);
    cell.appendChild(deleteBtn);
    notesList.appendChild(cell);
  }
}

addNoteBtn.addEventListener("click", function () {
  data.notes.push("");
  saveData();
  renderNotes();

  var textareas = notesList.querySelectorAll("textarea");
  if (textareas.length > 0) {
    textareas[textareas.length - 1].focus();
  }
});

/* ----------------------------------------------------------
   14. SPROUT'S MOOD
   A small status widget. Checked in order from most to least
   important, so a wilted plant always wins over a good streak.
   ---------------------------------------------------------- */
function renderMood() {
  var mood;

  if (isPlantWilted) {
    mood = { emoji: "😵", text: "Caught you looking away. Come back?" };
  } else if (data.totalSessions === 0) {
    mood = { emoji: "🌱", text: "I'm just a seed. Press Start and let's grow." };
  } else if (data.streak >= 7) {
    mood = { emoji: "😎", text: "A " + data.streak + "-day streak. I'm basically thriving." };
  } else if (data.streak >= 3) {
    mood = { emoji: "🙂", text: data.streak + " days in a row. Feeling good." };
  } else if (data.lastFocusHadDistraction) {
    mood = { emoji: "😑", text: "Last session had a wandering eye. Let's do better." };
  } else {
    mood = { emoji: "🌿", text: "Steady as she grows." };
  }

  moodEmoji.textContent = mood.emoji;
  moodText.textContent = mood.text;
}

/* ----------------------------------------------------------
   15. SPROUT'S DIARY
   One entry per calendar day, written from the plant's point
   of view. The entry for today gets rewritten (not duplicated)
   every time a focus session finishes, so it always reflects
   today's count.
   ---------------------------------------------------------- */
function updateDiaryForToday() {
  var todayKey = new Date().toDateString();

  var todaysFocusCount = 0;
  for (var i = 0; i < data.sessionLog.length; i++) {
    if (data.sessionLog[i].dateKey === todayKey) todaysFocusCount++;
  }

  var flavor;
  if (todaysFocusCount === 0) {
    flavor = "Still waiting for today's watering.";
  } else if (todaysFocusCount <= 2) {
    flavor = "Off to a decent start.";
  } else if (todaysFocusCount <= 4) {
    flavor = "Quite the productive day. I'm sprouting fast.";
  } else {
    flavor = "I don't think I've ever grown this much in one day.";
  }

  var dateLabel = new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  var entryText = "I am a " + getRankName() + ". My gardener has watered me " +
    todaysFocusCount + " time" + (todaysFocusCount === 1 ? "" : "s") + " today. " + flavor;

  var existingEntry = null;
  for (var j = 0; j < data.diary.length; j++) {
    if (data.diary[j].dateKey === todayKey) existingEntry = data.diary[j];
  }

  if (existingEntry) {
    existingEntry.text = entryText;
  } else {
    data.diary.push({ dateKey: todayKey, dateLabel: dateLabel, text: entryText });
    if (data.diary.length > 30) data.diary.shift();
  }

  saveData();
}

function renderDiary() {
  diaryList.innerHTML = "";

  for (var i = data.diary.length - 1; i >= 0; i--) {
    var entry = data.diary[i];

    var wrapper = document.createElement("div");
    wrapper.className = "diary-entry";

    var dateEl = document.createElement("div");
    dateEl.className = "diary-date";
    dateEl.textContent = entry.dateLabel;

    var textEl = document.createElement("p");
    textEl.className = "diary-text";
    textEl.textContent = entry.text;

    wrapper.appendChild(dateEl);
    wrapper.appendChild(textEl);
    diaryList.appendChild(wrapper);
  }
}

/* ----------------------------------------------------------
   16. TOTAL FOCUS TIME
   Worked out from total sessions x the current focus length.
   Sessions finished under an older, different focus length are
   still counted at today's length - this is an estimate, not
   an exact log of every past setting.
   ---------------------------------------------------------- */
function renderTotalTime() {
  var totalMinutes = data.totalSessions * data.focusMinutes;
  var hours = Math.floor(totalMinutes / 60);
  var minutes = totalMinutes % 60;

  totalTimeValue.textContent = hours + "h " + minutes + "m";
  totalTimeSub.textContent = "across " + data.totalSessions + " session" + (data.totalSessions === 1 ? "" : "s");
}

/* ----------------------------------------------------------
   17. CALENDAR
   Shows whichever month is in viewedYear/viewedMonth (the
   current month at first). Any day with at least one finished
   focus session (found in data.sessionLog) is highlighted.
   ---------------------------------------------------------- */
function renderCalendar() {
  var monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  var dayNames = ["S", "M", "T", "W", "T", "F", "S"];

  var todayKey = new Date().toDateString();

  calendarTitle.textContent = monthNames[viewedMonth] + " " + viewedYear;

  var firstWeekday = new Date(viewedYear, viewedMonth, 1).getDay();
  var daysInMonth = new Date(viewedYear, viewedMonth + 1, 0).getDate();

  calendarGrid.innerHTML = "";

  for (var i = 0; i < 7; i++) {
    var dayHeader = document.createElement("div");
    dayHeader.className = "calendar-day-name";
    dayHeader.textContent = dayNames[i];
    calendarGrid.appendChild(dayHeader);
  }

  for (var b = 0; b < firstWeekday; b++) {
    var blank = document.createElement("div");
    blank.className = "calendar-cell calendar-blank";
    calendarGrid.appendChild(blank);
  }

  for (var d = 1; d <= daysInMonth; d++) {
    var cellKey = new Date(viewedYear, viewedMonth, d).toDateString();

    var sessionsThatDay = 0;
    for (var j = 0; j < data.sessionLog.length; j++) {
      if (data.sessionLog[j].dateKey === cellKey) sessionsThatDay++;
    }

    var cell = document.createElement("div");
    cell.className = "calendar-cell";
    if (sessionsThatDay > 0) cell.classList.add("has-sessions");
    if (cellKey === todayKey) cell.classList.add("is-today");
    cell.textContent = d;

    calendarGrid.appendChild(cell);
  }
}

function showPreviousMonth() {
  viewedMonth--;
  if (viewedMonth < 0) {
    viewedMonth = 11;
    viewedYear--;
  }
  renderCalendar();
}

function showNextMonth() {
  viewedMonth++;
  if (viewedMonth > 11) {
    viewedMonth = 0;
    viewedYear++;
  }
  renderCalendar();
}

calendarPrevBtn.addEventListener("click", showPreviousMonth);
calendarNextBtn.addEventListener("click", showNextMonth);

/* ----------------------------------------------------------
   18. TIME-BASED GREETING
   Set once when the page loads based on the current hour.
   ---------------------------------------------------------- */
function renderGreeting() {
  var hour = new Date().getHours();
  var message;

  if (hour < 5) {
    message = "Still up? Sprout's got your back tonight.";
  } else if (hour < 12) {
    message = "Good morning — let's grow something today.";
  } else if (hour < 17) {
    message = "Good afternoon — ready to focus?";
  } else if (hour < 21) {
    message = "Good evening — let's grow something today.";
  } else {
    message = "Late night session? Sprout's got your back.";
  }

  greetingText.textContent = message;
}

/* ----------------------------------------------------------
   19. WATER SPROUT
   Purely for fun - doesn't affect the timer, coins or rank.
   Just a silly button and a running count of how many times
   it's been pressed.
   ---------------------------------------------------------- */
function renderWaterCount() {
  waterCountText.textContent = "Watered " + data.waterCount + " time" + (data.waterCount === 1 ? "" : "s");
}

waterBtn.addEventListener("click", function () {
  data.waterCount++;
  saveData();
  renderWaterCount();
  showToast(waterMessages[Math.floor(Math.random() * waterMessages.length)]);
});
