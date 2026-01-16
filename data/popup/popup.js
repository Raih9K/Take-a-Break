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
      console.log(" >> Popup sending message:", id, data);
      chrome.runtime.sendMessage({
        "method": id,
        "data": data,
        "path": "popup-to-background"
      }, function (response) {
        if (chrome.runtime.lastError) {
          console.error(" >> Message send error:", chrome.runtime.lastError);
        } else {
          console.log(" >> Message sent successfully:", id);
        }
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

      // Determine label based on accurate next reminder from background
      let label = "Focusing...";

      if (e.next && e.next.category) {
        const catMap = {
          "water": "Break for Water 💧",
          "coffee": "Coffee Break ☕",
          "posture": "Posture Check 🪑",
          "walking": "Short Walk 🚶",
          "freshair": "Fresh Air 🌬️",
          "salat": "Salat Break 🕌",
          "break": "Health Break 🧘"
        };
        label = "Next: " + (catMap[e.next.category] || "Health Break 🧘");

        // Update current timer if getting close
        if (e.next.remaining) {
          const remoteCurrent = Math.floor(e.next.remaining / 1000);
          // Sync if difference is significant (>2s)
          if (Math.abs(remoteCurrent - current) > 2) {
             current = remoteCurrent;
             updateDisplay(current);
          }
        }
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
    // Initial load of quick reminders
    loadQuickReminders();

    // OK Button: Take break now for current reminder
    const okBtn = document.getElementById("ok");
    if (okBtn) {
      okBtn.addEventListener("click", () => {
        // Trigger manual break
        background.send("ok");
      });
    }

    // Skip Button: Skip current closest reminder
    const skipBtn = document.getElementById("skip");
    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        // Get current reminder category from state and skip it
        background.send("get-settings");
        background.receive("get-settings-response", (settings) => {
          // Find the next reminder and skip it
          const nextReminder = findNextReminder(settings);
          if (nextReminder) {
            background.send("skip-reminder", {category: nextReminder});
          }
        });
      });
    }

    // Finish Button: Pause current closest reminder
    const finishBtn = document.getElementById("finish");
    if (finishBtn) {
      finishBtn.addEventListener("click", () => {
        // Get current reminder and pause it
        background.send("get-settings");
        background.receive("get-settings-response", (settings) => {
          const nextReminder = findNextReminder(settings);
          if (nextReminder) {
            background.send("pause-reminder", {category: nextReminder, paused: true});
          }
        });
      });
    }

    // Toggle Button: Start/Stop session
    const toggleBtn = document.getElementById("toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        background.send("toggle");
      });
    }

    const settingsBtn = document.getElementById("settings-btn");
    if (settingsBtn) settingsBtn.addEventListener("click", modal.open);

    const statsBtn = document.getElementById("stats-btn");
    if (statsBtn) statsBtn.addEventListener("click", () => chrome.runtime.openOptionsPage());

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

function loadQuickReminders() {
  background.send("get-settings");
}

function saveQuickReminder(category, enabled) {
  // Use the new direct listener in common.js
  background.send("update-reminder", {category: category, enabled: enabled});
}

// Receive settings and render quick reminders
background.receive("get-settings-response", function(settings) {
  renderQuickReminders(settings);
});

function findNextReminder(settings) {
  if (!settings || !settings.reminders) return null;

  // Simple logic: find first enabled, non-paused reminder
  // In real implementation, this should check actual alarm times
  const priorities = ['posture', 'water', 'walking', 'freshair', 'coffee', 'salat'];

  for (let category of priorities) {
    const reminder = settings.reminders[category];
    if (reminder && reminder.enabled && !reminder.paused) {
      return category;
    }
  }

  return null;
}

function renderQuickReminders(settings) {
  if (!settings || !settings.reminders) return;

  const dock = document.getElementById('reminder-dock');
  if (!dock) return;

  // Clear existing
  dock.innerHTML = '';

  const reminderConfig = {
    'water': { emoji: '💧', label: 'Water' },
    'coffee': { emoji: '☕', label: 'Coffee' },
    'posture': { emoji: '🪑', label: 'Posture' },
    'walking': { emoji: '🚶', label: 'Walking' },
    'freshair': { emoji: '🌬️', label: 'Fresh Air' },
    'salat': { emoji: '🕌', label: 'Salat' }
  };

  // Only render enabled reminders
  Object.keys(reminderConfig).forEach(key => {
    const reminder = settings.reminders[key];
    if (reminder && reminder.enabled) {
      const label = document.createElement('label');
      label.className = 'dot-toggle';
      if (reminder.paused) label.classList.add('paused');
      label.title = `${reminderConfig[key].label} ${reminder.paused ? '(Paused)' : ''}`;

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `quick-${key}`;
      input.checked = reminder.enabled && !reminder.paused;
      input.disabled = reminder.paused;

      const span = document.createElement('span');
      span.className = 'emoji-icon';
      span.textContent = reminderConfig[key].emoji;

      label.appendChild(input);
      label.appendChild(span);
      dock.appendChild(label);

      // Toggle enable/disable
      input.addEventListener('change', () => saveQuickReminder(key, input.checked));

      // Right-click to pause/resume
      label.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const paused = !reminder.paused;
        background.send("pause-reminder", {category: key, paused: paused});
      });
    }
  });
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
    // Desktop experience
    const soundCheckbox = document.getElementById("modal-sound");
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

    // Load desktop experience settings
    if (soundCheckbox && settings.sound !== undefined) {
      soundCheckbox.checked = settings.sound;
    }
    /*  */
    // Load Pomodoro
    if (pomoCheckbox && settings.pomodoro) {
      pomoCheckbox.checked = settings.pomodoro.enabled || settings.pomodoro.showCountdown || false;
    }
    /*  */
    // Load reminder toggles and intervals
    if (settings.reminders) {
      if (waterCheckbox) waterCheckbox.checked = settings.reminders.water?.enabled || false;
      if (coffeeCheckbox) coffeeCheckbox.checked = settings.reminders.coffee?.enabled || false;
      if (postureCheckbox) postureCheckbox.checked = settings.reminders.posture?.enabled || false;
      if (walkingCheckbox) walkingCheckbox.checked = settings.reminders.walking?.enabled || false;
      if (freshairCheckbox) freshairCheckbox.checked = settings.reminders.freshair?.enabled || false;
      if (salatCheckbox) salatCheckbox.checked = settings.reminders.salat?.enabled || false;
      /*  */
      // Load reminder intervals dynamically
      if (waterIntSelect) waterIntSelect.value = settings.reminders.water?.interval || 30;
      if (coffeeIntSelect) coffeeIntSelect.value = settings.reminders.coffee?.interval || 120;
      if (postureIntSelect) postureIntSelect.value = settings.reminders.posture?.interval || 20;
      if (walkingIntSelect) walkingIntSelect.value = settings.reminders.walking?.interval || 60;
      if (freshairIntSelect) freshairIntSelect.value = settings.reminders.freshair?.interval || 90;

      // Update main interval select to show options from reminders
      if (intervalSelect && settings.interval) {
        intervalSelect.value = settings.interval;
      }
    }
    /*  */
    // Update quick reminder toggles
    renderQuickReminders(settings);
  },
  "save": function () {
    if (!modal.settings) return;
    /*  */
    // Desktop experience settings
    const soundCheckbox = document.getElementById("modal-sound");
    const pomoCheckbox = document.getElementById("modal-pomodoro");
    /*  */
    const waterIntSelect = document.getElementById("water-interval-select");
    const coffeeIntSelect = document.getElementById("coffee-interval-select");
    const postureIntSelect = document.getElementById("posture-interval-select");
    const walkingIntSelect = document.getElementById("walking-interval-select");
    const freshairIntSelect = document.getElementById("freshair-interval-select");
    /*  */
    // Save desktop settings
    if (soundCheckbox) modal.settings.sound = soundCheckbox.checked;
    /*  */
    // Save Pomodoro
    if (pomoCheckbox) {
      modal.settings.pomodoro.enabled = pomoCheckbox.checked;
      modal.settings.pomodoro.showCountdown = pomoCheckbox.checked;
    }
    /*  */
    // Save reminder intervals and update main interval to shortest enabled one
    if (waterIntSelect) modal.settings.reminders.water.interval = parseInt(waterIntSelect.value);
    if (coffeeIntSelect) modal.settings.reminders.coffee.interval = parseInt(coffeeIntSelect.value);
    if (postureIntSelect) modal.settings.reminders.posture.interval = parseInt(postureIntSelect.value);
    if (walkingIntSelect) modal.settings.reminders.walking.interval = parseInt(walkingIntSelect.value);
    if (freshairIntSelect) modal.settings.reminders.freshair.interval = parseInt(freshairIntSelect.value);

    // Auto-set main interval to shortest enabled reminder
    let minInterval = 60; // default
    Object.keys(modal.settings.reminders).forEach(key => {
      const reminder = modal.settings.reminders[key];
      if (reminder.enabled && reminder.interval && reminder.interval < minInterval) {
        minInterval = reminder.interval;
      }
    });
    modal.settings.interval = minInterval;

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
