var config = {};

config.welcome = {
  set lastupdate (val) {app.storage.write("lastupdate", val)},
  get lastupdate () {return app.storage.read("lastupdate") !== undefined ? app.storage.read("lastupdate") : 0}
};

config.addon = {
  set options (val) {app.storage.write("options", val)},
  get options () {return app.storage.read("options") !== undefined ? app.storage.read("options") : config._options}
};

config._options = {
  "log": false,
  "sound": true,
  "interval": 60,
  "state" : "OFF",
  "loopstop": true,
  "loopstart": false,
  "loopfinish": false,
  "days": [1, 2, 3, 4, 5],
  "popup": {
    "url": chrome.runtime.getURL("data/popup/popup.html")
  },
  "break_url": chrome.runtime.getURL("data/break/index.html"),
  "tab": {
    "id": null,
    "updated": null,
    "new": "chrome://newtab/"
  },
  "break": {
    "duration": 5,
    "start": false,
    "color": "#68AED1"
  },
  "time": {
    "alert": 0,
    "to": "17:00",
    "from": "09:00",
    "day": 24 * 60 * 60 * 1000,
    "countdown": 0,
    "remaining": 0
  },
  "pomodoro": {
    "enabled": true,
    "showCountdown": true,
    "workDuration": 25,
    "breakDuration": 5
  },
  "reminders": {
    "water": {
      "enabled": true,
      "interval": 30,
      "message": "💧 Time to hydrate! Please drink a glass of water to stay healthy."
    },
    "coffee": {
      "enabled": true,
      "interval": 120,
      "message": "☕ Coffee break! Time for a refreshing cup of coffee or tea."
    },
    "posture": {
      "enabled": true,
      "interval": 20,
      "message": "🪑 Posture check! Sit up straight and adjust your posture."
    },
    "walking": {
      "enabled": true,
      "interval": 60,
      "message": "🚶 Walking time! Take a short walk and stretch your legs."
    },
    "freshair": {
      "enabled": true,
      "interval": 90,
      "message": "🌬️ Fresh air break! Step outside and take a deep breath."
    },
    "salat": {
      "enabled": true,
      "times": ["05:00", "13:00", "16:30", "19:00", "20:30"],
      "message": "🕌 Prayer time! It's time for Salat."
    }
  },
  "notification": {
    "type": "desktop",
    "category": "general",
    "message": [
      "Time to take a break! Please take a short walk...",
      "Time to take a break! Please get some fresh air...",
      "Time to take a break! Please drink a cup of coffee...",
      "Time to take a break! Please drink a glass of water...",
      "Time to take a break! Please do some muscle stretching...",
      "Time to take a break! Please have a little chat with friends..."
    ]
  }
};
