var background = {
  "port": null,
  "message": {},
  "receive": function (id, callback) {
    if (id) {
      background.message[id] = callback;
    }
  },
  "send": function (id, data) {
    if (id) {
      chrome.runtime.sendMessage({
        "method": id,
        "data": data,
        "path": "popup-to-background"
      }, function () {
        return chrome.runtime.lastError;
      });
    }
  },
  "connect": function (port) {
    chrome.runtime.onMessage.addListener(background.listener);
    /*  */
    if (port) {
      background.port = port;
      background.port.onMessage.addListener(background.listener);
      background.port.onDisconnect.addListener(function () {
        background.port = null;
      });
    }
  },
  "post": function (id, data) {
    if (id) {
      if (background.port) {
        background.port.postMessage({
          "method": id,
          "data": data,
          "path": "popup-to-background",
          "port": background.port.name
        });
      }
    }
  },
  "listener": function (e) {
    if (e) {
      for (let id in background.message) {
        if (background.message[id]) {
          if ((typeof background.message[id]) === "function") {
            if (e.path === "background-to-popup") {
              if (e.method === id) {
                background.message[id](e.data);
              }
            }
          }
        }
      }
    }
  }
};

var config = {
  "loopstop": true,
  "loopstart": false,
  "loopfinish": false,
  "loop": {
    "stop": function () {
      /*  */
    },
    "start": function () {
      const ok = document.getElementById("ok");
      if (ok) ok.click();
    },
    "finish": function () {
      const finish = document.getElementById("finish");
      if (finish) finish.click();
    }
  },
  "timer": null,
  "render": function (e) {
    const toggle = document.getElementById("toggle");
    const statusBadge = document.getElementById("status-badge");
    const statusText = document.getElementById("status-text");
    const mainCountdown = document.getElementById("main-countdown");
    const countdownLabel = document.getElementById("countdown-label");
    const breakInterval = document.getElementById("break-interval");
    const breakDuration = document.getElementById("break-duration");
    const btnText = toggle ? toggle.querySelector(".btn-text") : null;

    const isActive = e.state === "ON";
    if (isActive) {
      if (statusBadge) statusBadge.classList.add("active");
      if (statusText) statusText.textContent = "ACTIVE";
      if (btnText) btnText.textContent = "STOP SESSION";
      if (toggle) toggle.style.background = "#ff3b30";
    } else {
      if (statusBadge) statusBadge.classList.remove("active");
      if (statusText) statusText.textContent = "OFF";
      if (btnText) btnText.textContent = "START SESSION";
      if (toggle) toggle.style.background = "#0066ff";
    }

    if (config.timer) clearInterval(config.timer);
    let current = e.countdown || 0;
    if (current <= 0 && e.alert && e.now && e.alert > e.now && isActive) {
      current = Math.floor((e.alert - e.now) / 1000);
    }

    if (current > 0 && isActive) {
      const updateDisplay = (s) => {
        const hh = Math.floor(s / 3600);
        const mm = Math.floor((s % 3600) / 60);
        const ss = s % 60;
        if (mainCountdown) mainCountdown.textContent = (hh > 0 ? hh + ':' : '') + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
      };
      updateDisplay(current);

      // Determine label based on category
      let label = "Focusing...";
      if (e.category && e.category !== "general") {
        const catMap = {
          "water": "Break for Water 💧",
          "coffee": "Coffee Break ☕",
          "posture": "Posture Check 🪑",
          "walking": "Short Walk 🚶",
          "freshair": "Fresh Air 🌬️",
          "salat": "Salat Break 🕌"
        };
        label = "Next: " + (catMap[e.category] || e.category);
      } else {
        label = "Next: Health Break 🧘";
      }
      if (countdownLabel) countdownLabel.textContent = label;
      config.timer = setInterval(() => {
        current--;
        if (current <= 0) {
          clearInterval(config.timer);
          background.send("load");
        } else updateDisplay(current);
      }, 1000);
    } else {
      if (mainCountdown) mainCountdown.textContent = "00:00:00";
      if (countdownLabel) countdownLabel.textContent = isActive ? "Preparing..." : "Session Idle";
    }

    if (breakInterval) breakInterval.textContent = (e.interval || 60) + "m";
    if (breakDuration) breakDuration.textContent = (e.break && e.break.duration ? e.break.duration : 5) + "m";
    loadQuickReminders();
  },
  "load": function () {
    ["ok", "skip", "toggle", "finish"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => background.send(id));
    });

    const settingsBtn = document.getElementById("settings-btn");
    if (settingsBtn) settingsBtn.addEventListener("click", modal.open);

    const statsBtn = document.getElementById("stats-btn");
    if (statsBtn) statsBtn.addEventListener("click", () => chrome.runtime.openOptionsPage());

    setupQuickReminderToggles();
    background.send("load");
    window.removeEventListener("load", config.load, false);
  },
  "notifications": {
    "action": function (e) {
      if (e) {
        if (e.action === "stop") config.notifications.sound.stop();
        else if (e.action === "play") config.notifications.sound.play();
        else if (e.action === "start") config.loop.start();
        else if (e.action === "finish") config.loop.finish();
      }
    },
    "sound": {
      "instance": null,
      "stop": function () {
        if (this.instance) {
          this.instance.pause();
          this.instance.currentTime = 0;
        }
      },
      "play": function () {
        this.instance = new Audio("../sound/alarm.mp3");
        if (this.instance) {
          this.instance.play();
          /*  */
          window.setTimeout(function () {
            if (config.loopstop) config.loop.stop();
            if (config.loopstart) config.loop.start();
            if (config.loopfinish) config.loop.finish();
          }, 15000);
        }
      }
    }
  }
};

/* Quick Reminders Functionality */
function loadQuickReminders() {
  background.send("get-settings");
}

function setupQuickReminderToggles() {
  const waterToggle = document.getElementById("quick-water");
  const coffeeToggle = document.getElementById("quick-coffee");
  const postureToggle = document.getElementById("quick-posture");
  const walkingToggle = document.getElementById("quick-walking");
  const freshairToggle = document.getElementById("quick-freshair");
  const salatToggle = document.getElementById("quick-salat");
  /*  */
  if (waterToggle) waterToggle.addEventListener("change", () => saveQuickReminder("water", waterToggle.checked));
  if (coffeeToggle) coffeeToggle.addEventListener("change", () => saveQuickReminder("coffee", coffeeToggle.checked));
  if (postureToggle) postureToggle.addEventListener("change", () => saveQuickReminder("posture", postureToggle.checked));
  if (walkingToggle) walkingToggle.addEventListener("change", () => saveQuickReminder("walking", walkingToggle.checked));
  if (freshairToggle) freshairToggle.addEventListener("change", () => saveQuickReminder("freshair", freshairToggle.checked));
  if (salatToggle) salatToggle.addEventListener("change", () => saveQuickReminder("salat", salatToggle.checked));
}

function saveQuickReminder(category, enabled) {
  // Use the new direct listener in common.js
  background.send("update-reminder", {category: category, enabled: enabled});
}

function renderQuickReminders(settings) {
  if (!settings || !settings.reminders) return;
  /*  */
  const waterToggle = document.getElementById("quick-water");
  const coffeeToggle = document.getElementById("quick-coffee");
  const postureToggle = document.getElementById("quick-posture");
  const walkingToggle = document.getElementById("quick-walking");
  const freshairToggle = document.getElementById("quick-freshair");
  const salatToggle = document.getElementById("quick-salat");
  /*  */
  if (waterToggle) waterToggle.checked = settings.reminders.water?.enabled || false;
  if (coffeeToggle) coffeeToggle.checked = settings.reminders.coffee?.enabled || false;
  if (postureToggle) postureToggle.checked = settings.reminders.posture?.enabled || false;
  if (walkingToggle) walkingToggle.checked = settings.reminders.walking?.enabled || false;
  if (freshairToggle) freshairToggle.checked = settings.reminders.freshair?.enabled || false;
  if (salatToggle) salatToggle.checked = settings.reminders.salat?.enabled || false;
  /*  */
  // Update time displays
  const formatTime = (mins) => {
    if (mins < 60) return mins + 'm';
    return (mins / 60) + 'h';
  };
  /*  */
  const waterTime = document.getElementById("water-time");
  const coffeeTime = document.getElementById("coffee-time");
  const postureTime = document.getElementById("posture-time");
  const walkingTime = document.getElementById("walking-time");
  const freshairTime = document.getElementById("freshair-time");
  /*  */
  if (waterTime) waterTime.textContent = formatTime(settings.reminders.water?.interval || 30);
  if (coffeeTime) coffeeTime.textContent = formatTime(settings.reminders.coffee?.interval || 120);
  if (postureTime) postureTime.textContent = formatTime(settings.reminders.posture?.interval || 20);
  if (walkingTime) walkingTime.textContent = formatTime(settings.reminders.walking?.interval || 60);
  if (freshairTime) freshairTime.textContent = formatTime(settings.reminders.freshair?.interval || 90);
}

background.receive("storage", config.render);
background.connect(chrome.runtime.connect({"name": "popup"}));
background.receive("notifications", config.notifications.action);

/* Modal Management - Redesigned */
var modal = {
  "settings": null,
  "open": function () {
    const modalEl = document.getElementById("settings-modal");
    if (modalEl) {
      modalEl.style.display = "flex";
      modal.load();
    }
  },
  "close": function () {
    const modalEl = document.getElementById("settings-modal");
    if (modalEl) {
      modalEl.style.display = "none";
    }
  },
  "load": function () {
    background.send("get-settings");
  },
  "render": function (settings) {
    modal.settings = settings;
    /*  */
    // Main break settings
    const intervalSelect = document.getElementById("modal-interval");
    const durationSelect = document.getElementById("modal-duration");
    const soundCheckbox = document.getElementById("modal-sound");
    /*  */
    // Pomodoro
    const pomoCheckbox = document.getElementById("modal-pomodoro");
    /*  */
    // Reminder checkboxes
    const waterCheckbox = document.getElementById("modal-water");
    const coffeeCheckbox = document.getElementById("modal-coffee");
    const postureCheckbox = document.getElementById("modal-posture");
    const walkingCheckbox = document.getElementById("modal-walking");
    const freshairCheckbox = document.getElementById("modal-freshair");
    const salatCheckbox = document.getElementById("modal-salat");
    /*  */
    // Reminder interval selects
    const waterIntSelect = document.getElementById("water-interval-select");
    const coffeeIntSelect = document.getElementById("coffee-interval-select");
    const postureIntSelect = document.getElementById("posture-interval-select");
    const walkingIntSelect = document.getElementById("walking-interval-select");
    const freshairIntSelect = document.getElementById("freshair-interval-select");
    /*  */
    // Load main settings
    if (intervalSelect && settings.interval) {
      intervalSelect.value = settings.interval;
    }
    if (durationSelect && settings.break && settings.break.duration) {
      durationSelect.value = settings.break.duration;
    }
    if (soundCheckbox && settings.sound !== undefined) {
      soundCheckbox.checked = settings.sound;
    }
    /*  */
    // Load Pomodoro
    if (pomoCheckbox && settings.pomodoro) {
      pomoCheckbox.checked = settings.pomodoro.enabled || settings.pomodoro.showCountdown || false;
    }
    /*  */
    // Load reminder toggles
    if (settings.reminders) {
      if (waterCheckbox) waterCheckbox.checked = settings.reminders.water?.enabled || false;
      if (coffeeCheckbox) coffeeCheckbox.checked = settings.reminders.coffee?.enabled || false;
      if (postureCheckbox) postureCheckbox.checked = settings.reminders.posture?.enabled || false;
      if (walkingCheckbox) walkingCheckbox.checked = settings.reminders.walking?.enabled || false;
      if (freshairCheckbox) freshairCheckbox.checked = settings.reminders.freshair?.enabled || false;
      if (salatCheckbox) salatCheckbox.checked = settings.reminders.salat?.enabled || false;
      /*  */
      // Load reminder intervals
      if (waterIntSelect) waterIntSelect.value = settings.reminders.water?.interval || 30;
      if (coffeeIntSelect) coffeeIntSelect.value = settings.reminders.coffee?.interval || 120;
      if (postureIntSelect) postureIntSelect.value = settings.reminders.posture?.interval || 20;
      if (walkingIntSelect) walkingIntSelect.value = settings.reminders.walking?.interval || 60;
      if (freshairIntSelect) freshairIntSelect.value = settings.reminders.freshair?.interval || 90;
    }
    /*  */
    // Update quick reminder toggles
    renderQuickReminders(settings);
  },
  "save": function () {
    if (!modal.settings) return;
    /*  */
    // Get all controls
    const intervalSelect = document.getElementById("modal-interval");
    const durationSelect = document.getElementById("modal-duration");
    const soundCheckbox = document.getElementById("modal-sound");
    const pomoCheckbox = document.getElementById("modal-pomodoro");
    /*  */
    const waterCheckbox = document.getElementById("modal-water");
    const coffeeCheckbox = document.getElementById("modal-coffee");
    const postureCheckbox = document.getElementById("modal-posture");
    const walkingCheckbox = document.getElementById("modal-walking");
    const freshairCheckbox = document.getElementById("modal-freshair");
    const salatCheckbox = document.getElementById("modal-salat");
    /*  */
    const waterIntSelect = document.getElementById("water-interval-select");
    const coffeeIntSelect = document.getElementById("coffee-interval-select");
    const postureIntSelect = document.getElementById("posture-interval-select");
    const walkingIntSelect = document.getElementById("walking-interval-select");
    const freshairIntSelect = document.getElementById("freshair-interval-select");
    /*  */
    // Save main settings
    if (intervalSelect) modal.settings.interval = parseInt(intervalSelect.value);
    if (durationSelect) modal.settings.break.duration = parseInt(durationSelect.value);
    if (soundCheckbox) modal.settings.sound = soundCheckbox.checked;
    /*  */
    // Save Pomodoro
    if (pomoCheckbox) {
      modal.settings.pomodoro.enabled = pomoCheckbox.checked;
      modal.settings.pomodoro.showCountdown = pomoCheckbox.checked;
    }
    /*  */
    // Save reminder intervals
    if (waterIntSelect) modal.settings.reminders.water.interval = parseInt(waterIntSelect.value);
    if (coffeeIntSelect) modal.settings.reminders.coffee.interval = parseInt(coffeeIntSelect.value);
    if (postureIntSelect) modal.settings.reminders.posture.interval = parseInt(postureIntSelect.value);
    if (walkingIntSelect) modal.settings.reminders.walking.interval = parseInt(walkingIntSelect.value);
    if (freshairIntSelect) modal.settings.reminders.freshair.interval = parseInt(freshairIntSelect.value);
    /*  */
    // Send to background
    background.send("store", {"data": modal.settings});
  },
  "init": function () {
    const quickSettings = document.querySelector(".quick-settings");
    const modalClose = document.querySelector(".modal-close");
    const modalOverlay = document.getElementById("settings-modal");
    /*  */
    // Open modal
    if (quickSettings) {
      quickSettings.addEventListener("click", modal.open);
    }
    /*  */
    // Close modal
    const close = document.querySelector(".modal-close");
    if (close) {
      close.addEventListener("click", modal.close);
    }
    window.addEventListener("click", function (e) {
      if (e.target.id === "settings-modal") {
        modal.close();
      }
    });
    /*  */
    // Auto-save on any control change
    const toggles = document.querySelectorAll(".ios-switch");
    toggles.forEach(function (toggle) {
      toggle.addEventListener("change", modal.save);
    });
    /*  */
    const selects = document.querySelectorAll(".custom-select, .custom-select-sm");
    selects.forEach(function (select) {
      select.addEventListener("change", modal.save);
    });
  }
};

background.receive("get-settings-response", modal.render);

window.addEventListener("load", config.load, false);
window.addEventListener("load", modal.init, false);
