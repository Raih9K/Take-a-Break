# Quick Start Guide - Enhanced Take a Break

## 🚀 Installation

1. Open Chrome/Edge browser
2. Navigate to `chrome://extensions/` (or `edge://extensions/`)
3. Enable "Developer mode" (top right toggle)
4. Click "Load unpacked"
5. Select the `Take-a-Break` folder
6. Extension is now installed!

## ✅ First Setup

### Step 1: Turn On the Timer

1. Click the extension icon in your toolbar
2. Click the **"INACTIVE"** button to toggle to **"ACTIVE"**
3. The timer is now running!

### Step 2: Configure Your Preferences

1. Right-click the extension icon
2. Select **"Options"**
3. Configure the following:

#### Basic Settings (Sections 1-7)

- **Working hours**: Set your work day (e.g., 9:00 AM to 5:00 PM)
- **Working days**: Select which days you work
- **Break interval**: How often to take breaks (default: 1 hour)
- **Break duration**: How long each break should be (default: 5 minutes)
- **Sound**: Enable/disable notification sounds
- **Notification type**: Choose between new tab or desktop notifications

#### New Features (Sections 8-9)

- **Pomodoro Timer** (Section 8):

  - ✅ Check "Show countdown timer in popup"

- **Health Reminders** (Section 9):
  - ✅ **Water** (30 min) - Stay hydrated
  - ✅ **Coffee** (2 hours) - Take beverage breaks
  - ✅ **Posture** (20 min) - Check your sitting position
  - ✅ **Walking** (1 hour) - Get up and move
  - ✅ **Fresh Air** (1.5 hours) - Step outside
  - ✅ **Salat** - Prayer time reminders

### Step 3: View Your Countdown

1. Click the extension icon
2. You'll see:
   - Current status message
   - **⏱️ Live countdown timer** showing time until next break
   - Control buttons (Start, Finish, Skip)

## 📱 Using the Popup

### Status Colors

- 🔵 **Blue**: Timer is running, waiting for break
- 🔴 **Red**: Break time! Take a break now
- 🟢 **Green**: Break in progress
- ⚪ **Gray**: Timer is off

### Countdown Display

```
⏱️ 25:30
```

- Shows hours:minutes:seconds (if > 1 hour)
- Shows minutes:seconds (if < 1 hour)
- Updates every second in real-time

### Buttons

- **ACTIVE/INACTIVE**: Toggle timer on/off
- **Start**: Begin your break now
- **Finish**: End your break early
- **Skip**: Skip this break and continue working

## 🔔 Notifications

### Main Break Notifications

- Appears at your configured interval
- Random message from your notification list
- Two options: "Skip this break" or "Okay, start the break"

### Reminder Notifications

Each reminder type has its own notification:

- 💧 **Water**: "Time to hydrate! Please drink a glass of water..."
- ☕ **Coffee**: "Coffee break! Time for a refreshing cup..."
- 🪑 **Posture**: "Posture check! Sit up straight..."
- 🚶 **Walking**: "Walking time! Take a short walk..."
- 🌬️ **Fresh Air**: "Fresh air break! Step outside..."
- 🕌 **Salat**: "Prayer time! It's time for Salat."

## ⚙️ Recommended Settings

### For Focused Work (Pomodoro Style)

- Break interval: **25 minutes**
- Break duration: **5 minutes**
- Enable: Water, Posture reminders only
- Countdown: **ON**

### For Long Work Sessions

- Break interval: **60 minutes**
- Break duration: **10 minutes**
- Enable: All reminders
- Countdown: **ON**

### For Health-Conscious Users

- Break interval: **45 minutes**
- Break duration: **5 minutes**
- Enable: Water, Posture, Walking, Fresh Air
- Intervals: Keep defaults or customize

### For Muslim Users

- Include: Salat reminders
- Note: Adjust prayer times in `lib/config.js` if needed for your timezone

## 🎯 Pro Tips

1. **Keep popup open**: Pin the extension to your toolbar for easy access to countdown
2. **Sound on**: Enable sound for audio cues when you're focused on work
3. **Desktop notifications**: Better for multi-tasking (won't interrupt your current tab)
4. **Combine reminders**: Use multiple reminders for comprehensive wellness
5. **Adjust intervals**: Start with defaults, then customize based on your routine

## 🐛 Troubleshooting

### Countdown not showing?

- ✅ Check that "Show countdown timer in popup" is enabled in options
- ✅ Make sure the timer is ACTIVE (click the toggle button)

### Reminders not working?

- ✅ Verify the reminder is checked in options (Section 9)
- ✅ Check that you've saved settings (they auto-save on change)
- ✅ Restart the extension if needed (toggle off then on)

### Timer not starting?

- ✅ Click the ACTIVE/INACTIVE button in popup
- ✅ Check that working hours and days are configured
- ✅ Make sure at least one day is selected

## 📊 Understanding the Display

### Popup Message Examples

**Timer Running:**

```
Next break is in: 45m - Duration: 5m ⏱️ 44:23
```

**Break Alert:**

```
Time to take a break! Please take a short walk...
(Break is ready to start)
```

**During Break:**

```
Enjoy your break!
(Break in progress)
```

**Timer Off:**

```
Take a Break is OFF, please press on the toggle button (ON|OFF) to start
```

## 🎨 Customization

### Want different salat times?

1. Open `lib/config.js`
2. Find the `salat` section in `reminders`
3. Modify the `times` array:

```javascript
"times": ["05:00", "13:00", "16:30", "19:00", "20:30"]
```

### Want custom reminder messages?

1. Open `lib/config.js`
2. Find the reminder you want to modify
3. Change the `message` field

## 📅 Daily Workflow

### Morning

1. Open browser
2. Extension auto-starts if set to ACTIVE previously
3. Countdown begins for first break

### During Day

- Glance at countdown when you want to know time remaining
- Receive notifications for breaks and reminders
- Click "Start" when ready for break, or "Skip" if busy

### End of Day

- Timer automatically stops outside working hours
- Resumes next working day at configured start time

---

**Need Help?** Check `FEATURES.md` for detailed feature documentation.
