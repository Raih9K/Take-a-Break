var background = (function () {
  let tmp = {};
  chrome.runtime.onMessage.addListener(function (request) {
    for (let id in tmp) {
      if (tmp[id] && (typeof tmp[id] === "function")) {
        if (request.path === "background-to-options") {
          if (request.method === id) {
            tmp[id](request.data);
          }
        }
      }
    }
  });
  /*  */
  return {
    "receive": function (id, callback) {
      tmp[id] = callback;
    },
    "send": function (id, data) {
      chrome.runtime.sendMessage({
        "method": id,
        "data": data,
        "path": "options-to-background"
      }, function () {
        return chrome.runtime.lastError;
      });
    }
  }
})();

var config = {
  "options": null,
  "create": {
    "date": function (date) {
      const tmp = date.split(':');
      /*  */
      if (tmp && tmp.length) {
        const date = new Date();
        /*  */
        if (tmp[0]) date.setHours(tmp[0]);
        if (tmp[1]) date.setMinutes(tmp[1]);
        if (tmp[2]) date.setSeconds(tmp[2]);
        /*  */
        return date;
      }
    }
  },
  "render": function () {
    const timeto = document.querySelector("input[name='timeto']");
    const loopstop = document.querySelector("input[id='loopstop']");
    const timefrom = document.querySelector("input[name='timefrom']");
    const loopstart = document.querySelector("input[id='loopstart']");
    const interval = document.querySelector("select[name='interval']");
    const sound = document.querySelector("input[name='notification']");
    const duration = document.querySelector("select[name='duration']");
    const loopfinish = document.querySelector("input[id='loopfinish']");
    const days = [...document.querySelectorAll(".dayinput input[type='checkbox']")];
    const notificationtype = document.querySelector("input[value='" + (config.options.notification.type || "tab") + "']");
    /*  */
    const pomodoro = document.querySelector("input[id='pomodoro']");
    const waterReminder = document.querySelector("input[id='reminder-water']");
    const coffeeReminder = document.querySelector("input[id='reminder-coffee']");
    const postureReminder = document.querySelector("input[id='reminder-posture']");
    const walkingReminder = document.querySelector("input[id='reminder-walking']");
    const freshairReminder = document.querySelector("input[id='reminder-freshair']");
    const salatReminder = document.querySelector("input[id='reminder-salat']");
    const waterInterval = document.querySelector("select[id='water-interval']");
    const coffeeInterval = document.querySelector("select[id='coffee-interval']");
    const postureInterval = document.querySelector("select[id='posture-interval']");
    const walkingInterval = document.querySelector("select[id='walking-interval']");
    const freshairInterval = document.querySelector("select[id='freshair-interval']");
    /*  */
    sound.checked = config.options.sound;
    loopstop.checked = config.options.loopstop;
    loopstart.checked = config.options.loopstart;
    loopfinish.checked = config.options.loopfinish;
    interval.value = config.options.interval || "60";
    timeto.value = config.options.time.to || "17:00";
    timefrom.value = config.options.time.from || "09:00";
    if (notificationtype) notificationtype.checked = true;
    duration.value = config.options.break.duration || '5';
    if (!("days" in config.options)) config.options.days = [1, 2, 3, 4, 5];
    /*  */
    if (config.options.pomodoro) {
      pomodoro.checked = config.options.pomodoro.showCountdown || false;
    }
    /*  */
    if (config.options.reminders) {
      waterReminder.checked = config.options.reminders.water?.enabled || false;
      coffeeReminder.checked = config.options.reminders.coffee?.enabled || false;
      postureReminder.checked = config.options.reminders.posture?.enabled || false;
      walkingReminder.checked = config.options.reminders.walking?.enabled || false;
      freshairReminder.checked = config.options.reminders.freshair?.enabled || false;
      salatReminder.checked = config.options.reminders.salat?.enabled || false;
      waterInterval.value = config.options.reminders.water?.interval || "30";
      coffeeInterval.value = config.options.reminders.coffee?.interval || "120";
      postureInterval.value = config.options.reminders.posture?.interval || "20";
      walkingInterval.value = config.options.reminders.walking?.interval || "60";
      freshairInterval.value = config.options.reminders.freshair?.interval || "90";
    }
    /*  */
    days.forEach(function (day, i) {day.checked = false});
    config.options.days.forEach(function (e, i) {days[e].checked = true});
  },
  "load": function () {
    const reset = document.querySelector(".reset");
    const inputs = [...document.querySelectorAll("input")];
    const selects = [...document.querySelectorAll("select")];
    /*  */
    for (let i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener("change", config.store);
    }
    /*  */
    for (let i = 0; i < selects.length; i++) {
      selects[i].addEventListener("change", config.store);
    }
    /*  */
    reset.addEventListener("click", function () {
      let action = window.confirm("Do you really want to reset the addon to factory settings?");
      if (action) background.send("reset");
    });
    /*  */
    background.send("load");
    window.removeEventListener("load", config.load, false);
  },
  "store": function () {
    const timeto = document.querySelector("input[name='timeto']");
    const loopstop = document.querySelector("input[id='loopstop']");
    const timefrom = document.querySelector("input[name='timefrom']");
    const loopstart = document.querySelector("input[id='loopstart']");
    const interval = document.querySelector("select[name='interval']");
    const sound = document.querySelector("input[name='notification']");
    const duration = document.querySelector("select[name='duration']");
    const loopfinish = document.querySelector("input[id='loopfinish']");
    const days = [...document.querySelectorAll(".dayinput input[type='checkbox']")];
    const notificationtype = document.querySelector("input[name='notificationtype']:checked");
    /*  */
    const pomodoro = document.querySelector("input[id='pomodoro']");
    const waterReminder = document.querySelector("input[id='reminder-water']");
    const coffeeReminder = document.querySelector("input[id='reminder-coffee']");
    const postureReminder = document.querySelector("input[id='reminder-posture']");
    const walkingReminder = document.querySelector("input[id='reminder-walking']");
    const freshairReminder = document.querySelector("input[id='reminder-freshair']");
    const salatReminder = document.querySelector("input[id='reminder-salat']");
    const waterInterval = document.querySelector("select[id='water-interval']");
    const coffeeInterval = document.querySelector("select[id='coffee-interval']");
    const postureInterval = document.querySelector("select[id='posture-interval']");
    const walkingInterval = document.querySelector("select[id='walking-interval']");
    const freshairInterval = document.querySelector("select[id='freshair-interval']");
    /*  */
    const TO = timeto.value;
    const FROM = timefrom.value;
    const DATE_TO = config.create.date(TO);
    const DATE_FROM = config.create.date(FROM);
    /*  */
    const valid = (!FROM || !TO) || (DATE_TO < DATE_FROM) || (DATE_TO === DATE_FROM) ? false : true;
    if (valid) {
      const dayschosen = [];
      days.forEach(function (e, i) {
        if (e.checked) {
          dayschosen.push(i);
        }
      });
      /*  */
      config.options.days = dayschosen;
      config.options.sound = sound.checked;
      config.options.time.to = timeto.value;
      config.options.interval = interval.value;
      config.options.time.from = timefrom.value;
      config.options.loopstop = loopstop.checked;
      config.options.loopstart = loopstart.checked;
      config.options.loopfinish = loopfinish.checked;
      config.options.break.duration = duration.value;
      config.options.notification.type = notificationtype.value;
      /*  */
      config.options.pomodoro.showCountdown = pomodoro.checked;
      /*  */
      config.options.reminders.water.enabled = waterReminder.checked;
      config.options.reminders.water.interval = parseInt(waterInterval.value);
      config.options.reminders.coffee.enabled = coffeeReminder.checked;
      config.options.reminders.coffee.interval = parseInt(coffeeInterval.value);
      config.options.reminders.posture.enabled = postureReminder.checked;
      config.options.reminders.posture.interval = parseInt(postureInterval.value);
      config.options.reminders.walking.enabled = walkingReminder.checked;
      config.options.reminders.walking.interval = parseInt(walkingInterval.value);
      config.options.reminders.freshair.enabled = freshairReminder.checked;
      config.options.reminders.freshair.interval = parseInt(freshairInterval.value);
      config.options.reminders.salat.enabled = salatReminder.checked;
      /*  */
      background.send("store", {
        "data": config.options
      });
    }
  }
};

background.receive("storage", function (e) {
  config.options = e.data;
  config.render();
});

window.addEventListener("load", config.load, false);
