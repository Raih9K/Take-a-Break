# 🚀 Multi-Timer Reminder System - Implementation Plan

## 📋 **Current vs New System**

### **Current (Single Timer):**

- ✅ One main interval (e.g., 60 min)
- ✅ All reminders tied to this interval
- ✅ Shows "Next: Health Break"

### **New (Multi-Timer):**

- 🎯 Multiple independent timers
- 🎯 Each reminder has its own alarm
- 🎯 UI shows closest upcoming reminder dynamically
- 🎯 Individual pause/resume/skip control

---

## 🔧 **Technical Changes Required**

### **1. Background Script (`lib/common.js`)**

#### **A. Alarm Structure**

```javascript
// OLD: Single alarm for main break
app.alarms.create("alert", {when: ...});

// NEW: Multiple reminder alarms
app.alarms.create("reminder_water", {when: ...});
app.alarms.create("reminder_posture", {when: ...});
app.alarms.create("reminder_salat", {when: ...});
// etc.
```

#### **B. Reminder Scheduler**

```javascript
core.methods.reminders.schedule = function (category) {
  const reminder = config.addon.options.reminders[category];
  if (reminder && reminder.enabled && !reminder.paused) {
    const when = Date.now() + reminder.interval * 60 * 1000;
    app.alarms.create(`reminder_${category}`, { when: when });
  }
};
```

#### **C. Find Next Closest Reminder**

```javascript
core.methods.reminders.getNext = function () {
  let nextCategory = null;
  let minTime = Infinity;

  chrome.alarms.getAll((alarms) => {
    alarms.forEach((alarm) => {
      if (alarm.name.startsWith("reminder_")) {
        if (alarm.scheduledTime < minTime) {
          minTime = alarm.scheduledTime;
          nextCategory = alarm.name.replace("reminder_", "");
        }
      }
    });

    return { category: nextCategory, time: minTime };
  });
};
```

#### **D. Alarm Handler**

```javascript
app.alarms.on.alarm(function (e) {
  if (e.name.startsWith("reminder_")) {
    const category = e.name.replace("reminder_", "");

    // Trigger notification
    core.methods.reminders.trigger(category);

    // Reschedule if not paused
    if (!config.addon.options.reminders[category].paused) {
      core.methods.reminders.schedule(category);
    }

    // Update UI with next closest
    core.action.popup.send();
  }
});
```

---

### **2. Storage Structure (`lib/config.js`)**

```javascript
"reminders": {
  "water": {
    "enabled": true,
    "paused": false,  // NEW: pause state
    "interval": 30,
    "nextAlarm": 1234567890,  // NEW: track next alarm time
    "message": "💧 Time to drink water!"
  },
  // ... other reminders
}
```

---

### **3. Popup UI (`data/popup/`)**

#### **A. Display Closest Reminder**

```javascript
// Dynamically update "Next:" label
function updateNextReminder(category, timeRemaining) {
  const labels = {
    water: "Water Break 💧",
    posture: "Posture Check 🪑",
    salat: "Prayer Time 🕌",
  };

  document.getElementById("next-label").textContent = `Next: ${
    labels[category]
  } in ${formatTime(timeRemaining)}`;
}
```

#### **B. Pause Current Reminder**

```javascript
// Stop button - pause only current reminder
document.getElementById("finish").addEventListener("click", () => {
  const currentReminder = getCurrentReminder();
  background.send("pause-reminder", { category: currentReminder });
});
```

#### **C. Skip to Next**

```javascript
// Skip button - skip current, show next
document.getElementById("skip").addEventListener("click", () => {
  const currentReminder = getCurrentReminder();
  background.send("skip-reminder", { category: currentReminder });
  // UI will auto-update to show next closest
});
```

---

### **4. Quick Reminder Dots**

```javascript
// Show running state for each
💧 (running)
🪑 (paused) - grayed out
🕌 (running)
```

---

## 📊 **User Flow Example**

### Scenario: User enables Water (30m), Posture (20m), Salat (dynamic)

**T=0 (Start Session):**

- Schedule: Water @ 30m, Posture @ 20m, Salat @ next prayer time
- Display: "Next: Posture Check 🪑 in 20m"

**T=20 (Posture alarm triggers):**

- Notification: "Time to check your posture!"
- Reschedule: Posture @ 40m (20+20)
- Display: "Next: Water Break 💧 in 10m"

**T=25 (User clicks "Pause" on Posture):**

- Posture paused (gray in dots)
- Display: "Next: Water Break 💧 in 5m"

**T=30 (Water alarm triggers):**

- Notification: "Drink water!"
- Reschedule: Water @ 60m (30+30)
- Display: "Next: Salat 🕌 in 15m" (if salat is at 45m)

**T=32 (User clicks "Skip" on Water):**

- Water skipped, reschedule immediately: Water @ 62m
- Display: "Next: Salat 🕌 in 13m"

---

## ✅ **Implementation Steps**

1. **Phase 1: Background Multi-Timer**

   - Update alarm creation for each reminder
   - Implement getNext() logic
   - Update alarm handler

2. **Phase 2: Storage & State**

   - Add `paused` field to each reminder
   - Track `nextAlarm` timestamp

3. **Phase 3: Popup UI**

   - Update "Next:" label dynamically
   - Add pause/resume functionality
   - Update quick reminder dots to show state

4. **Phase 4: Testing**
   - Test with multiple reminders enabled
   - Test pause/resume individual reminders
   - Test skip functionality

---

## 🎯 **Expected Behavior**

✅ Multiple timers run independently
✅ UI always shows closest upcoming reminder
✅ Pause affects only one reminder
✅ Skip moves to next reminder
✅ All enabled reminders continue in background

---

**Ready to implement?** Let me know and I'll start!
