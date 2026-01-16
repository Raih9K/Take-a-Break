var core = {
  "start": function () {
    core.load();
  },
  "install": function () {
    core.load();
  },
  "load": function () {
    core.methods.update.addon(false);
  },
  "storage": {
    "options": {
      "store": function (callback) {
        app.storage.write("options", config.addon.options, function () {
          console.log(" >> Options stored to chrome.storage.local ✅");
          if (callback) {
            callback(config.addon.options);
          }
        });
      },
      "reset": function (callback) {
        config.addon.options = config._options;
        app.storage.write("options", config.addon.options, function () {
          if (callback) {
            callback(config.addon.options);
          }
        });
      },
      "read": function (callback) {
        const data = app.storage.read("options");
        if (data) {
          // Merge with default options to ensure new properties (pomodoro, reminders) exist
          config.addon.options = Object.assign({}, config._options, data);
          // Special case for nested objects
          if (!config.addon.options.pomodoro) config.addon.options.pomodoro = config._options.pomodoro;
          if (!config.addon.options.reminders) config.addon.options.reminders = config._options.reminders;
          if (!config.addon.options.stats) config.addon.options.stats = config._options.stats;

          if (callback) {
            callback(config.addon.options);
          }
        } else {
          app.storage.write("options", config.addon.options, function () {
            if (callback) {
              callback(config.addon.options);
            }
          });
        }
      }
    }
  },
  "action": {
    "storage": function (changes, namespace) {
      /*  */
    },
    "button": function () {
      if (config.addon.options.notification.type === "tab") {
        core.methods.notifications.tab();
      }
    },
    "alarm": function (e) {
      if (e.name === "alert") {
        core.methods.break.update.metrics(3, "#F65156");
      } else if (e.name === "break") {
        core.methods.break.start(0);
      } else if (e.name === "countdown") {
        core.methods.countdown.update();
      } else if (e.name.startsWith("reminder_")) {
        const category = e.name.replace("reminder_", "");
        if (category === "salat") {
          core.methods.reminders.salat.check();
        } else {
          core.methods.reminders.trigger(category);
        }
      } else if (e.name === "salat_check") {
        core.methods.reminders.salat.check();
      } else if (e.name === "salat_update") {
        core.methods.reminders.salat.updateTimes();
      }
    },
    "popup": {
      "send": function (state, color, text) {
        // Query all alarms to find the next one
        chrome.alarms.getAll((alarms) => {
          let nextCategory = "general";
          let minTime = Infinity;
          let nextAlert = config.addon.options.time.alert || 0;

          // Check alarms to find the closest one
          if (alarms && alarms.length > 0) {
            alarms.forEach((alarm) => {
              if (alarm.scheduledTime < minTime) {
                minTime = alarm.scheduledTime;

                // Determine category from alarm name
                if (alarm.name === "alert") {
                  nextCategory = "general";
                } else if (alarm.name.startsWith("reminder_")) {
                  nextCategory = alarm.name.replace("reminder_", "");
                } else if (alarm.name === "salat_check") {
                  nextCategory = "salat";
                }
              }
            });
          }

          app.popup.post("storage", {
            "loopstop": config.addon.options.loopstop,
            "loopstart": config.addon.options.loopstart,
            "loopfinish": config.addon.options.loopfinish,
            "state": state ? state : (config.addon.options.state ? config.addon.options.state : "OFF"),
            "color": color ? color : (config.addon.options.color ? config.addon.options.color: config.addon.options.break.color),
            "text": text ? text : (config.addon.options.text ? config.addon.options.text : core.methods.notifications.text.current),
            "countdown": config.addon.options.time.countdown || 0,
            "alert": nextAlert,
            "now": Date.now(),
            "interval": config.addon.options.interval,
            "break": config.addon.options.break,
            "category": nextCategory
          });
        });
      }
    },
    "notifications": {
      "pressed": function (id, index) {
        if (id.startsWith(app.notifications.id)) {
          // Buttons: 0: Snooze, 1: Skip, 2: Start (or similar)
          // Adjusting buttons: 0: Snooze 5m, 1: Skip, 2: Start
          if (index === 0) {
            core.methods.break.snooze();
          } else if (index === 1) {
            core.methods.break.decide.manually(true);
          } else if (index === 2) {
            core.methods.break.decide.manually(false);
          }
          core.methods.notifications.reset();
        }
      },
      "closed": function (id, byuser) {
        if (!config.addon.options.break.start) {
          // If closed by user without action, maybe snooze or just let it be
          // For now keep existing: start break anyway or just reset
        }
      }
    },
    "options": {
      "reset": function () {
        core.storage.options.reset(core.action.options.send);
      },
      "send": function () {
        app.options.send("storage", {
          "data": config.addon.options
        });
      },
      "store": function (e) {
        if (e && e.data) {
          config.addon.options = e.data;
          // If session is active, refresh alarms to apply new intervals
          if (config.addon.options.state === "ON") {
            core.methods.break.start(2);
          }
        }
      }
    }
  },
  "methods": {
    "update": {
      "icon": {
        "color": function (color) {
          const R = color === "#F65156";
          const G = color === "#92C755";
          const B = color === "#68AED1";
          const O = color === "#CCCCCC";
          /*  */
          app.button.icon(null, R ? 'R' : (G ? 'G' : (B ? 'B' : (O ? 'O' : ''))));
        }
      },
      "addon": function (toggle, callback) {
        let current = config.addon.options.state !== undefined ? config.addon.options.state : "OFF";
        if (toggle) current = current === "OFF" ? "ON" : "OFF";
        config.addon.options.state = current;
        /*  */
        core.methods.update.icon.color(config.addon.options.state === "OFF" ? "#CCCCCC" : '');
        core.methods.break[config.addon.options.state === "ON" ? "start" : "clear"](-1);
        /*  */
        core.storage.options.store(function () {
          core.action.popup.send(null, null, null);
          if (callback) {
            callback(config.addon.options);
          }
        });
      }
    },
    "notifications": {
      "sound": {
        "play": function () {
          app.popup.post("notifications", {"action": "play"});
        },
        "stop": function () {
          app.popup.post("notifications", {"action": "stop"});
        }
      },
      "reset": function () {
        app.notifications.query.all(function (e) {
          for (let key in e) {
            try {
              app.notifications.clear(key);
            } catch (e) {}
          }
        });
      },
      "tab": function (category) {
        if (config.addon.options.tab.id) {
          app.tab.remove(config.addon.options.tab.id, app.error);
        }
        /*  */
        setTimeout(function () {
          let url = config.addon.options.break_url || config.addon.options.popup.url;
          if (category && typeof category === "string") {
            url += (url.indexOf('?') === -1 ? '?' : '&') + "type=" + category;
          }
          app.tab.open(url);
        }, 300);
      },
      "create": function (title, message) {
        app.notifications.create({
          "title": title ? title :  "Time to take a break!",
          "message": message ? message : core.methods.notifications.text.current,
          "buttons": [
            {
              "title": "Snooze 5 min"
            },
            {
              "title": "Skip this break"
            },
            {
              "title": "Start Break"
            }
          ]
        }, function () {
          if (config.addon.options.loopstop) {}
          /*  */
          if (config.addon.options.loopfinish) {
            core.methods.break.start(3);
          }
          /*  */
          if (config.addon.options.loopstart) {
            core.methods.break.decide.manually(false);
          }
        });
      },
      "text": {
        "skip": "Enjoy your break!",
        "current": "Take a Break is ready, scheduled break in going on...",
        "default": "No upcoming breaks! please visit the options page and set a break.",
        "update": function () {
          const rand = function (min, max) {return Math.floor(Math.random() * (max - min)) + min};
          const index = rand(0, config.addon.options.notification.message.length);
          return config.addon.options.notification.message[index];
        },
        "choose": function (e) {
          const color = e || config.addon.options.break.color;
          /*  */
          let text = core.methods.notifications.text.default;
          if (color === "#F65156") {
            text = core.methods.notifications.text.current;
          } else if (color === "#92C755") {
            text = core.methods.notifications.text.skip;
          } else if (color === "#68AED1") {
            let time = "?";
            let elapsed = Math.round((config.addon.options.time.alert - Date.now()) / (1000 * 60));
            /*  */
            if (elapsed < 1) time = Math.round((config.addon.options.time.alert - Date.now()) / 1000) + 's';
            else if (elapsed >= 1 && elapsed < 60)  time = elapsed + 'm';
            else if (elapsed >= 60 && elapsed < 1440) time = (elapsed / 60 | 0) + 'h ' + (elapsed % 60) + 'm';
            else if (elapsed >= 1440) time = (elapsed / 1440 | 0) + 'd ' + ((elapsed % 1440) / 60 | 0) + 'h ' + ((elapsed % 1440) % 60 | 0) + 'm';
            else time = "?";
            /*  */
            const interval = (config.addon.options.interval / 60 | 0) + 'h ' + (config.addon.options.interval % 60) + 'm';
            const duration = (config.addon.options.break.duration / 60 | 0) + 'h ' + (config.addon.options.break.duration % 60) + 'm';
            /*  */
            let countdownText = "";
            if (config.addon.options.pomodoro && config.addon.options.pomodoro.showCountdown && config.addon.options.time.countdown > 0) {
              const remaining = config.addon.options.time.countdown;
              const hours = Math.floor(remaining / 3600);
              const minutes = Math.floor((remaining % 3600) / 60);
              const seconds = remaining % 60;
              countdownText = " ⏱️ " + (hours > 0 ? hours + ':' : '') + String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
            }
            /*  */
            text = "Next break is in: " + (time ? time : interval) + " - " + "Duration: " + duration + countdownText;
          } else {}
          /*  */
          core.methods.notifications.text.current = text;
          return core.methods.notifications.text.current;
        }
      }
    },
    "break": {
      "snooze": function () {
        const when = Date.now() + 5 * 60 * 1000;
        app.alarms.create("alert", {"when": when});
        config.addon.options.time.alert = when;
        core.methods.break.update.metrics(9, "#68AED1");
        core.action.popup.send(null, null, "Snoozed for 5 minutes...");
      },
      "clear": function (loc) {
        if (config.addon.options.log) console.error(" >> Break cleared...", loc);
        config.addon.options.break.start = false;
        /*  */
        app.button.popup(config.addon.options.popup.url);
        core.methods.notifications.sound.stop();
        core.methods.notifications.reset();
        app.alarms.reset();
        /*  */
        if (config.addon.options.tab.id) {
          app.tab.remove(config.addon.options.tab.id, app.error);
        }
      },
      "decide": {
        "manually": function (skip) {
          config.addon.options.break.start = true;

          if (skip) {
            // Skip break and restart session
            core.methods.break.start(4);
          } else {
            // Start break immediately
            const when = Date.now() + config.addon.options.break.duration * 60 * 1000;
            app.alarms.create("break", {"when": when});
            core.methods.break.update.metrics(1, "#92C755");

            // Update stats
            if (core.methods.stats) core.methods.stats.update("break");
          }
        }
      },
      "update": {
        "metrics": function (loc, color) {
          const state = config.addon.options.state ? config.addon.options.state : "OFF";
          /*  */
          if (color && state === "ON") {
            config.addon.options.break.color = color;
            core.methods.update.icon.color(config.addon.options.break.color);
            /*  */
            if (config.addon.options.break.color === "#F65156") {
              core.methods.notifications.text.current = core.methods.notifications.text.update();
            }
            /*  */
            if (config.addon.options.log) {
              console.error(
                " >> Break metrics updated...",
                "Loc:", loc,
                "Color:", config.addon.options.break.color,
                "Text:", core.methods.notifications.text.current,
                "Active:", config.addon.options.break.start
              );
            }
            /*  */
            const tab = config.addon.options.notification.type === "tab" && color === "#F65156";
            const desktop = config.addon.options.notification.type === "desktop" && color === "#F65156";
            /*  */
            if (tab) core.methods.notifications.tab();
            app.button.popup(tab ? '' : config.addon.options.popup.url);
            core.methods.notifications[desktop ? "create" : "reset"]();
            /*  */
            core.action.popup.send(null, null, core.methods.notifications.text.choose());
            if (config.addon.options.sound) {
              setTimeout(function () {
                if (color === "#F65156") {
                   core.methods.notifications.sound.play();
                   // Force open break screen if it's break time
                   core.methods.notifications.tab();
                } else {
                   core.methods.notifications.sound.stop();
                }
              }, 1000);
            }
          }
        }
      },
      "start": function (loc) {
        core.methods.break.clear();
        /*  */
        if (config.addon.options.log) console.error(" >> Break started...", loc, "Active:", config.addon.options.break.start);
        /*  */
        if (config.addon.options.days && config.addon.options.days.length) {
          // Default: Start interval from now
          let when = Date.now() + parseInt(config.addon.options.interval) * 60 * 1000;
          config.addon.options.break.duration = config.addon.options.break.duration ? parseInt(config.addon.options.break.duration) : 5;
          /*  */
          const TO = {
            "hour": config.addon.options.time.to && parseInt(config.addon.options.time.to.split(':')[0]),
            "minute": config.addon.options.time.to && parseInt(config.addon.options.time.to.split(':')[1])
          };
          /*  */
          const FROM = {
            "hour": config.addon.options.time.from && parseInt(config.addon.options.time.from.split(':')[0]),
            "minute": config.addon.options.time.from && parseInt(config.addon.options.time.from.split(':')[1])
          };
          /*  */
          // Only apply time window if NOT manually triggered
          if (loc !== -1 && config.addon.options.time.from && config.addon.options.time.to) {
            const flag_1 = FROM.hour > TO.hour;
            const flag_2 = FROM.hour === TO.hour && FROM.minute >= TO.minute;
            if (flag_1 || flag_2) return;
            /*  */
            const NOW = new Date();
            const DT = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate(), TO.hour, TO.minute);
            const DF = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate(), FROM.hour, FROM.minute);
            /*  */
            const tmp = when >= DF.getTime() && when <= DT.getTime();
            if (!tmp) {
              when = when > DT.getTime() ? DF.getTime() + config.addon.options.time.day : DF.getTime();
            }
          }
          /*  */
          // Only apply day check if NOT manually triggered
          if (loc !== -1) {
             const DayNow = new Date(when).getDay();
             if (!~config.addon.options.days.indexOf(DayNow)) {
               while (!~config.addon.options.days.indexOf(new Date(when).getDay())) {
                 when += config.addon.options.time.day;
               }
             }
          }
          /*  */
          config.addon.options.time.alert = when;
          app.alarms.create("alert", {"when": when});
          core.methods.break.update.metrics(2, "#68AED1");

          // Update Stats: Only if interval is valid AND this is a manual start or initial load
          const interval = parseInt(config.addon.options.interval);
          if (core.methods.stats && !isNaN(interval) && loc === -1) {
            core.methods.stats.update("focus", interval);
          }

          core.methods.countdown.start();
          core.methods.reminders.start();
        } else {
          core.action.popup.send(null, null, core.methods.notifications.text.choose('#'));
        }
      }
    },
    "countdown": {
      "update": function () {
        if (config.addon.options.pomodoro.showCountdown && config.addon.options.state === "ON") {
          config.addon.options.time.remaining = Math.max(0, Math.floor((config.addon.options.time.alert - Date.now()) / 1000));
          config.addon.options.time.countdown = config.addon.options.time.remaining;
          /*  */
          core.action.popup.send(null, null, core.methods.notifications.text.choose());
          /*  */
          if (config.addon.options.time.remaining > 0) {
            app.alarms.create("countdown", {"when": Date.now() + 1000});
          }
        }
      },
      "start": function () {
        if (config.addon.options.pomodoro && config.addon.options.pomodoro.enabled && config.addon.options.pomodoro.showCountdown) {
          core.methods.countdown.update();
        }
      }
    },
    "reminders": {
      "trigger": function (category) {
        if (!config.addon.options.reminders) return;
        const reminder = config.addon.options.reminders[category];
        if (reminder && reminder.enabled) {
          config.addon.options.notification.category = category;
          core.methods.notifications.create("Reminder: " + category.charAt(0).toUpperCase() + category.slice(1), reminder.message);

          if (config.addon.options.notification && config.addon.options.notification.type === "tab") {
            core.methods.notifications.tab(category);
          }

          // Update Stats
          if (core.methods.stats) core.methods.stats.update(category);

          core.methods.reminders.schedule(category);
        }
      },
      "schedule": function (category) {
        if (!config.addon.options.reminders) return;
        const reminder = config.addon.options.reminders[category];
        if (reminder && reminder.enabled && !reminder.paused && reminder.interval) {
          const when = Date.now() + reminder.interval * 60 * 1000;
          app.alarms.create("reminder_" + category, {"when": when});
          if (config.addon.options.log) console.error(" >> Scheduled", category, "for", new Date(when));
        }
      },
      "salat": {
        "updateTimes": function () {
          if (!config.addon.options.reminders || !config.addon.options.reminders.salat) return;
          const salat = config.addon.options.reminders.salat;
          const url = `https://api.aladhan.com/v1/timingsByCity?city=${salat.city}&country=${salat.country}&method=${salat.method}`;

          fetch(url)
            .then(response => response.json())
            .then(data => {
              if (data && data.data && data.data.timings) {
                const t = data.data.timings;
                // Core prayer times
                salat.times = [t.Fajr, t.Dhuhr, t.Asr, t.Maghrib, t.Isha];
                core.storage.options.store();
                if (config.addon.options.log) console.error(" >> Prayer times updated from API:", salat.times);
              }
            })
            .catch(e => console.error(" >> Failed to fetch prayer times:", e));

          // Schedule next update in 24 hours
          app.alarms.create("salat_update", {"when": Date.now() + 24 * 60 * 60 * 1000});
        },
        "scheduleNext": function () {
          if (!config.addon.options.reminders || !config.addon.options.reminders.salat) return;
          const salat = config.addon.options.reminders.salat;
          if (!salat.enabled) return;

          const now = new Date();
          const currentHour = now.getHours();
          const currentMinute = now.getMinutes();
          const currentTimeInMinutes = currentHour * 60 + currentMinute;

          let nextPrayerTime = null;

          // Find next prayer
          for (let time of salat.times) {
            const [hour, minute] = time.split(':').map(Number);
            const prayerMinutes = hour * 60 + minute;

            if (prayerMinutes > currentTimeInMinutes) {
              nextPrayerTime = time;
              break;
            }
          }

          // If no prayer found today, schedule first prayer tomorrow
          if (!nextPrayerTime && salat.times.length > 0) {
            nextPrayerTime = salat.times[0];
            const [hour, minute] = nextPrayerTime.split(':').map(Number);
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(hour, minute, 0, 0);
            app.alarms.create("reminder_salat", {"when": tomorrow.getTime()});
            if (config.addon.options.log) console.error(" >> Next Salat:", nextPrayerTime, "tomorrow");
          } else if (nextPrayerTime) {
            const [hour, minute] = nextPrayerTime.split(':').map(Number);
            const today = new Date(now);
            today.setHours(hour, minute, 0, 0);
            app.alarms.create("reminder_salat", {"when": today.getTime()});
            if (config.addon.options.log) console.error(" >> Next Salat:", nextPrayerTime, "today");
          }
        },
        "check": function () {
          if (!config.addon.options.reminders || !config.addon.options.reminders.salat) return;
          const salat = config.addon.options.reminders.salat;
          if (!salat.enabled) return;

          // Trigger notification
          config.addon.options.notification.category = "salat";
          core.methods.notifications.create("Salat Reminder", salat.message);

          // Update Stats
          if (core.methods.stats) core.methods.stats.update("salat");

          // Schedule next prayer
          core.methods.reminders.salat.scheduleNext();
        },
        "start": function () {
          core.methods.reminders.salat.updateTimes();
          core.methods.reminders.salat.scheduleNext();
        }
      },
      "next": function (callback) {
        // Find the physically closest alarm
        chrome.alarms.getAll(function (alarms) {
          let nearest = null;
          let minTime = Infinity;
          let now = Date.now();

          if (alarms && alarms.length) {
            alarms.forEach(function (alarm) {
              if (alarm.name.startsWith("reminder_") || alarm.name === "break") {
                if (alarm.scheduledTime > now && alarm.scheduledTime < minTime) {
                  minTime = alarm.scheduledTime;
                  nearest = alarm;
                }
              }
            });
          }

          if (nearest && callback) {
            let category = nearest.name.replace("reminder_", "");
            if (nearest.name === "break") category = "break";
            callback({
              category: category,
              time: nearest.scheduledTime,
              remaining: nearest.scheduledTime - now
            });
          } else if (callback) {
            callback(null);
          }
        });
      },
      "start": function () {
        if (!config.addon.options.reminders) return;
        for (let category in config.addon.options.reminders) {
          if (category === "salat") {
            core.methods.reminders.salat.start();
          } else {
            const reminder = config.addon.options.reminders[category];
            if (reminder && reminder.enabled && !reminder.paused && reminder.interval) {
              core.methods.reminders.schedule(category);
            }
          }
        }
      },
      "clear": function () {
        app.alarms.reset();
      }
    },
    "stats": {
      "update": function (type, amount = 1) {
        let stats = config.addon.options.stats;
        if (!stats) {
          stats = {
            "totalFocusMinutes": 0,
            "totalBreaks": 0,
            "waterDrunk": 0,
            "postureChecks": 0,
            "walkingSteps": 0,
            "coffeeBreaks": 0,
            "freshAirBreaks": 0,
            "salatPrayers": 0,
            "history": []
          };
        }

        if (type === "focus") stats.totalFocusMinutes = (stats.totalFocusMinutes || 0) + amount;
        else if (type === "break") stats.totalBreaks = (stats.totalBreaks || 0) + amount;
        else if (type === "water") stats.waterDrunk = (stats.waterDrunk || 0) + amount;
        else if (type === "posture") stats.postureChecks = (stats.postureChecks || 0) + amount;
        else if (type === "walking") stats.walkingSteps = (stats.walkingSteps || 0) + amount;
        else if (type === "coffee") stats.coffeeBreaks = (stats.coffeeBreaks || 0) + amount;
        else if (type === "freshair") stats.freshAirBreaks = (stats.freshAirBreaks || 0) + amount;
        else if (type === "salat") stats.salatPrayers = (stats.salatPrayers || 0) + amount;

        // Push update
        config.addon.options.stats = stats;
        core.storage.options.store();
      }
    }
  }
};

app.button.on.clicked(core.action.button);

app.notifications.on.closed(core.action.notifications.closed);
app.notifications.on.button.pressed(core.action.notifications.pressed);

app.options.receive("load", core.action.options.send);
app.options.receive("reset", core.action.options.reset);
app.options.receive("store", core.action.options.store);

app.popup.receive("options", app.tab.options);
app.popup.receive("finish", function () {core.methods.break.start(5)});
app.popup.receive("support", function () {app.tab.open(app.homepage())});
app.popup.receive("toggle", function () {core.methods.update.addon(true)});
app.popup.receive("ok", function () {core.methods.break.decide.manually(false)});
app.popup.receive("skip", function () {core.methods.break.decide.manually(true)});
app.popup.receive("load", function () {core.action.popup.send(null, null, null)});
app.popup.receive("store", core.action.options.store);
app.popup.receive("get-settings", function () {
  app.popup.post("get-settings-response", config.addon.options);
});
app.popup.receive("update-reminder", function (e) {
  if (e && e.category && config.addon.options.reminders) {
    if (config.addon.options.reminders[e.category]) {
      config.addon.options.reminders[e.category].enabled = e.enabled;
      core.storage.options.store();

      // Immediately schedule or clear the alarm
      if (config.addon.options.state === "ON") {
        if (e.enabled) {
          if (e.category === "salat") core.methods.reminders.salat.start();
          else core.methods.reminders.schedule(e.category);
        } else {
          app.alarms.clear("reminder_" + e.category);
        }
      }
    }
  }
});

app.popup.receive("pause-reminder", function (e) {
  if (e && e.category && config.addon.options.reminders[e.category]) {
    const paused = e.paused !== undefined ? e.paused : true;
    config.addon.options.reminders[e.category].paused = paused;
    console.log(" >> Reminder", e.category, paused ? "paused" : "resumed");

    if (paused) {
      // Clear alarm when paused
      app.alarms.clear("reminder_" + e.category);
    } else {
      // Resume - reschedule immediately
      if (e.category === "salat") {
        core.methods.reminders.salat.scheduleNext();
      } else {
        core.methods.reminders.schedule(e.category);
      }
    }

    core.storage.options.store();
    core.action.popup.send();
  }
});

app.popup.receive("skip-reminder", function (e) {
  if (e && e.category) {
    console.log(" >> Skipping reminder:", e.category);

    // Clear current alarm
    app.alarms.clear("reminder_" + e.category);

    // Immediately reschedule for next interval
    if (e.category === "salat") {
      core.methods.reminders.salat.scheduleNext();
    } else {
      core.methods.reminders.schedule(e.category);
    }

    core.action.popup.send();
  }
});

app.on.startup(core.start);
app.on.installed(core.install);
app.on.alarm(core.action.alarm);
app.on.storage(core.action.storage);
