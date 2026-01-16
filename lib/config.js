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
      "paused": false,
      "interval": 30,
      "message": "💧 Time to drink water! Stay hydrated."
    },
    "coffee": {
      "enabled": true,
      "paused": false,
      "interval": 120,
      "message": "☕ Coffee break! Take a moment to relax."
    },
    "posture": {
      "enabled": true,
      "paused": false,
      "interval": 20,
      "message": "🪑 Check your posture! Sit up straight."
    },
    "walking": {
      "enabled": true,
      "paused": false,
      "interval": 60,
      "message": "🚶 Time to walk around! Stretch your legs."
    },
    "freshair": {
      "enabled": false,
      "paused": false,
      "interval": 90,
      "message": "🌬️ Get some fresh air! Step outside."
    },
    "salat": {
      "enabled": true,
      "paused": false,
      "city": "Dhaka",
      "country": "Bangladesh",
      "method": 2,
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
  },
  "stats": {
    "totalFocusMinutes": 0,
    "totalBreaks": 0,
    "waterDrunk": 0,
    "postureChecks": 0,
    "walkingSteps": 0,
    "coffeeBreaks": 0,
    "freshAirBreaks": 0,
    "salatPrayers": 0,
    "history": []
  }
};
