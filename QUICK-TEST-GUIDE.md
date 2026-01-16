# 🚀 Quick Test Guide - Multi-Timer System

## ⚡ **Instant Setup:**

### **Step 1: Reload Extension**

```
1. Go to: chrome://extensions/
2. Find "Take a Break"
3. Click 🔄 RELOAD button
```

### **Step 2: Open Popup**

```
1. Click extension icon
2. You should now see:
   ✅ Timer display (19:13)
   ✅ Next: Posture Check 🪑 (or Water Break 💧)
   ✅ INTERVAL: 20m, DURATION: 5m
   ✅ STOP SESSION button (red)
   ✅ Three action buttons: ▶ ⏭ ⏹
   ✅ **Reminder dots: 💧 🪑 🕌** ← THESE SHOULD SHOW NOW
   ✅ Settings & Insights buttons
```

### **Step 3: Start Session**

```
1. Click "START SESSION" button
2. Popup should update to show:
   - "STOP SESSION" (red button)
   - Active timer counting down
   - "Next: [Specific Reminder]" label
   - Reminder dots visible and active
```

---

## 🎯 **What Should Happen:**

### **Default Enabled Reminders:**

- ✅ 💧 **Water** - every 30 minutes
- ✅ 🪑 **Posture** - every 20 minutes
- ✅ 🕌 **Salat** - at prayer times

### **Display Shows:**

```
Next: Posture Check 🪑 in 19m

INTERVAL    DURATION
  20m          5m

[STOP SESSION]

▶  ⏭  ⏹

💧  🪑  🕌  ← These dots should be visible!

⚙️ Settings    📊 Insights
```

---

## 🐛 **If Dots Still Missing:**

### **Console Check:**

1. Right-click popup → Inspect
2. Console tab
3. Look for errors or:
   ```
   >> Attaching listener to: ok
   >> Attaching listener to: skip
   >> Attaching listener to: toggle
   >> Attaching listener to: finish
   ```

### **Manual Enable:**

If dots still not showing:

1. Click ⚙️ **Settings**
2. Scroll to "💊 Reminder Intervals"
3. Toggle ON:
   - ☑️ Water
   - ☑️ Posture
   - ☑️ Salat
4. Close settings
5. Dots should appear!

---

## ✅ **Test Functionality:**

### **1. Pause a Reminder:**

- Right-click on 💧 dot
- Should gray out
- Next label updates to show different reminder

### **2. Skip Current:**

- Click ⏭ button
- Current reminder skipped
- Display updates to next one

### **3. Finish Current:**

- Click ⏹ button
- Current reminder pauses
- Appears grayed in dots

---

## 📝 **Expected Console Logs:**

```
>> Attaching listener to: ok
>> Attaching listener to: skip
>> Attaching listener to: toggle
>> Attaching listener to: finish
>> Popup sending message: load
>> Message sent successfully: load
>> Background received popup message: load
>> Calling handler for: load
```

---

## 🎨 **Visual Checklist:**

- [ ] Timer shows countdown
- [ ] "Next:" shows specific reminder name
- [ ] INTERVAL and DURATION display
- [ ] Red STOP SESSION button visible
- [ ] Three action buttons (▶ ⏭ ⏹) visible
- [ ] **Reminder dots (💧 🪑 🕌) visible** ← KEY!
- [ ] Settings and Insights buttons at bottom
- [ ] Dots respond to right-click (pause/resume)

---

**If ALL checkboxes are ✅ then system is WORKING!** 🎉
