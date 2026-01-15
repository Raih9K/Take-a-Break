# Take a Break - Enhanced Features

## 🆕 New Features

### 🎯 Pomodoro Countdown Timer

- **Live Countdown Display**: Real-time countdown timer shown in the popup
- **Visual Feedback**: See exactly how much time remains until your next break
- **Format**: Displays in HH:MM:SS or MM:SS format
- **Enable/Disable**: Toggle countdown display in options

### 💧 Health & Wellness Reminders

The extension now includes multiple reminder categories to help you maintain good health and wellness habits throughout your workday:

#### 1. Water Reminder 💧

- Reminds you to stay hydrated
- Default: Every 30 minutes
- Customizable intervals: 15, 30, 45, or 60 minutes
- Message: "Time to hydrate! Please drink a glass of water to stay healthy."

#### 2. Coffee Break ☕

- Time for a refreshing beverage break
- Default: Every 2 hours
- Customizable intervals: 1h, 1.5h, or 2h
- Message: "Coffee break! Time for a refreshing cup of coffee or tea."

#### 3. Posture Check 🪑

- Reminds you to check and adjust your sitting posture
- Default: Every 20 minutes
- Customizable intervals: 10, 15, 20, or 30 minutes
- Message: "Posture check! Sit up straight and adjust your posture."

#### 4. Walking Reminder 🚶

- Encourages you to get up and move
- Default: Every 1 hour
- Customizable intervals: 30min, 45min, 1h, or 1.5h
- Message: "Walking time! Take a short walk and stretch your legs."

#### 5. Fresh Air Break 🌬️

- Reminds you to step outside and breathe
- Default: Every 1.5 hours
- Customizable intervals: 1h, 1.5h, or 2h
- Message: "Fresh air break! Step outside and take a deep breath."

#### 6. Salat (Prayer) Reminder 🕌

- Islamic prayer time reminders
- Pre-configured times:
  - Fajr: 5:00 AM
  - Dhuhr: 1:00 PM
  - Asr: 4:30 PM
  - Maghrib: 7:00 PM
  - Isha: 8:30 PM
- Message: "Prayer time! It's time for Salat."
- Note: Times are static. Consider using a location-based prayer time API for precise times.

## 🎨 UI Enhancements

### Popup Display

- **Countdown Timer**: Large, bold countdown display with emoji icon (⏱️)
- **Color-coded States**:
  - Blue (#68AED1): Timer running
  - Red (#F65156): Break time
  - Green (#92C755): Break in progress
  - Gray (#CCCCCC): Timer off
- **Category Display**: Shows which type of reminder is active

### Options Page

- Section 8: Pomodoro Countdown Timer toggle
- Section 9: Comprehensive Health & Wellness Reminders configuration
- Individual enable/disable checkboxes for each reminder type
- Customizable intervals for each reminder category
- Visual icons for easy identification

## 🔧 Configuration

### Enabling Features

1. **Install the extension** (load unpacked in Chrome/Edge)
2. **Open Options** (right-click extension icon > Options)
3. **Configure Pomodoro Timer** (Section 8):
   - Check "Show countdown timer in popup" to enable
4. **Configure Reminders** (Section 9):
   - Enable desired reminder types
   - Adjust intervals to match your preferences
   - All reminders work independently

### Default Settings

- Pomodoro countdown: **Enabled**
- Water reminder: **Enabled** (30 minutes)
- Coffee reminder: **Enabled** (2 hours)
- Posture check: **Enabled** (20 minutes)
- Walking reminder: **Enabled** (1 hour)
- Fresh air: **Enabled** (1.5 hours)
- Salat reminder: **Enabled** (fixed times)

## 🚀 How It Works

1. **Main Break Timer**: Continues to work as before (configurable in sections 1-7)
2. **Countdown**: Updates every second when enabled, showing time remaining
3. **Reminders**: Run independently on their configured schedules
4. **Notifications**: Each reminder type has its own custom message
5. **Auto-reschedule**: After each reminder triggers, it automatically schedules the next one

## 💡 Tips

- **Combine reminders**: Enable multiple reminders for comprehensive wellness tracking
- **Adjust for your routine**: Customize intervals based on your work schedule
- **Use with main timer**: Reminders complement the main break timer
- **Salat times**: If you're in a different timezone, you may want to adjust the times in `lib/config.js`
- **Desktop notifications**: Works with both tab and desktop notification modes

## 🔄 Updates from Original

### Enhanced Files:

- `lib/config.js`: Added pomodoro and reminders configuration
- `lib/common.js`: Added countdown and reminder logic
- `data/popup/popup.html`: Added countdown display
- `data/popup/popup.js`: Enhanced rendering for countdown
- `data/options/options.html`: Added new settings sections
- `data/options/options.js`: Added render and store logic for new settings

### Backward Compatibility:

- All original features remain intact
- New features are optional (can be disabled)
- Existing settings are preserved

## 📝 Notes

- The Salat times are currently hardcoded. For accurate prayer times based on your location, consider integrating with an Islamic prayer time API.
- All time intervals are configurable in the options page
- Reminders work independently and don't interfere with the main break timer
- Countdown updates in real-time when the popup is open

---

**Version**: 0.1.7+ (Enhanced)
**Status**: Development
**Compatibility**: Chrome/Edge Manifest V3
