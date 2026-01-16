var background = {
  "send": function (id, data) {
    chrome.runtime.sendMessage({
      "method": id,
      "data": data,
      "path": "options-to-background"
    });
  },
  "receive": function (id, callback) {
    chrome.runtime.onMessage.addListener(function (e) {
      if (e.path === "background-to-options" && e.method === id) {
        callback(e.data);
      }
    });
  }
};

var config = {
  "render": function (e) {
    const data = e.data || e;

    // Fill Working Hours
    document.querySelector('input[name="timefrom"]').value = data.time.from;
    document.querySelector('input[name="timeto"]').value = data.time.to;

    // Fill Days
    const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    days.forEach((day, index) => {
      document.querySelector(`input[name="${day}"]`).checked = data.days.indexOf(index) !== -1;
    });

    // Intervals
    document.getElementById("interval").value = data.interval;
    document.getElementById("duration").value = data.break.duration;

    // switches
    document.getElementById("notification").checked = data.sound;
    document.getElementById("pomodoro").checked = data.pomodoro.showCountdown;

    // Types
    document.getElementById("notificationtype").value = data.notification.type;

    // Continuity
    if (data.loopstop) document.getElementById("continuetype").value = "loopstop";
    if (data.loopstart) document.getElementById("continuetype").value = "loopstart";
    if (data.loopfinish) document.getElementById("continuetype").value = "loopfinish";

    // Reminders
    if (data.reminders) {
      document.getElementById("reminder-water").checked = data.reminders.water.enabled;
      document.querySelector('select[name="water-interval"]').value = data.reminders.water.interval;

      document.getElementById("reminder-posture").checked = data.reminders.posture.enabled;
      document.querySelector('select[name="posture-interval"]').value = data.reminders.posture.interval;

      document.getElementById("reminder-salat").checked = data.reminders.salat.enabled;
    }

    // Stats
    if (data.stats) {
      document.getElementById("stat-focus").textContent = data.stats.totalFocusMinutes || 0;
      document.getElementById("stat-breaks").textContent = data.stats.totalBreaks || 0;
      document.getElementById("stat-water").textContent = data.stats.waterDrunk || 0;

      const totalReminders = (data.stats.waterDrunk || 0) +
                             (data.stats.postureChecks || 0) +
                             (data.stats.walkingSteps || 0) +
                             (data.stats.coffeeBreaks || 0) +
                             (data.stats.freshAirBreaks || 0) +
                             (data.stats.salatPrayers || 0);
      document.getElementById("stat-reminders").textContent = totalReminders;
    }
  },
  "load": function () {
    background.send("load");

    // Event listeners
    document.querySelectorAll("input, select").forEach(el => {
      el.addEventListener("change", config.save);
    });

    document.querySelector(".btn-reset").addEventListener("click", function() {
      if (confirm("Are you sure you want to reset all data and settings?")) {
        background.send("reset");
      }
    });
  },
  "save": function () {
    const options = {
      "time": {
        "from": document.querySelector('input[name="timefrom"]').value,
        "to": document.querySelector('input[name="timeto"]').value
      },
      "days": [],
      "interval": parseInt(document.getElementById("interval").value),
      "sound": document.getElementById("notification").checked,
      "notification": {
        "type": document.getElementById("notificationtype").value
      },
      "pomodoro": {
        "showCountdown": document.getElementById("pomodoro").checked
      },
      "break": {
        "duration": parseInt(document.getElementById("duration").value)
      },
      "reminders": {
        "water": {
          "enabled": document.getElementById("reminder-water").checked,
          "interval": parseInt(document.querySelector('select[name="water-interval"]').value)
        },
        "posture": {
          "enabled": document.getElementById("reminder-posture").checked,
          "interval": parseInt(document.querySelector('select[name="posture-interval"]').value)
        },
        "salat": {
          "enabled": document.getElementById("reminder-salat").checked
        }
      }
    };

    // Days list
    const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    days.forEach((day, index) => {
      if (document.querySelector(`input[name="${day}"]`).checked) {
        options.days.push(index);
      }
    });

    // Continuity
    const continueVal = document.getElementById("continuetype").value;
    options.loopstop = (continueVal === "loopstop");
    options.loopstart = (continueVal === "loopstart");
    options.loopfinish = (continueVal === "loopfinish");

    // Fetch existing data to preserve what's not in the form
    chrome.storage.local.get("options", (res) => {
       const merged = Object.assign({}, res.options || {}, options);
       background.send("store", { data: merged });
    });
  }
};

background.receive("storage", config.render);
window.addEventListener("load", config.load, false);
