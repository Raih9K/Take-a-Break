# Take a Break - Enhanced Chrome Extension ⏱️

A productivity and wellness Chrome extension that reminds you to take regular breaks and maintain healthy habits throughout your workday.

## 🌟 Features

### ⏱️ Pomodoro Countdown Timer

- **Live countdown display** in popup showing time until next break
- Real-time updates every second
- Visual format: HH:MM:SS or MM:SS
- Toggle on/off in quick settings

### 💧 Health & Wellness Reminders

**6 Reminder Categories:**

- 💧 **Water** - Stay hydrated (default: 30 min)
- ☕ **Coffee** - Take beverage breaks (default: 2 hours)
- 🪑 **Posture** - Check your sitting position (default: 20 min)
- 🚶 **Walking** - Get up and move (default: 1 hour)
- 🌬️ **Fresh Air** - Step outside (default: 1.5 hours)
- 🕌 **Salat** - Prayer time reminders (5 daily times)

### ⚙️ Quick Settings Modal

**NEW!** Access settings directly from popup

- Click gear icon (⚙️) for instant access
- Toggle Pomodoro countdown on/off
- Enable/disable all reminders
- See current intervals
- Auto-save changes
- Beautiful modal with smooth animations

### 🎯 Break Management

- Customizable break intervals
- Configurable break duration
- Working hours and days selection
- Desktop or tab notifications
- Optional notification sounds
- Auto-loop or manual control

## 🚀 Quick Start

### Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the `Take-a-Break` folder

### First Use

1. **Click** the extension icon
2. **Toggle** to ACTIVE
3. **Click** gear icon (⚙️) for quick settings
4. **Enable** desired reminders
5. **Done!** Your wellness companion is ready

## 💻 Usage

### Quick Settings (⚙️)

For fast daily adjustments:

- Toggle reminders on/off
- Quick Pomodoro countdown toggle
- View current intervals
- Instant save

### Full Options (🔧)

For detailed configuration:

- Set working hours (e.g., 9:00 AM - 5:00 PM)
- Choose working days (Mon-Fri, custom)
- Adjust break interval (1-5 hours)
- Set break duration (1-60 minutes)
- Configure reminder intervals
- Choose notification type (tab/desktop)
- Enable/disable sounds

### Popup Interface

- **Status message** - Current timer status
- **Countdown timer** - Time until next break (⏱️ format)
- **ACTIVE/INACTIVE** - Toggle timer on/off
- **Start** - Begin break immediately
- **Finish** - End break early
- **Skip** - Skip current break
- **⚙️ Quick Settings** - Fast settings access
- **🔧 Options** - Full configuration page

## 📸 Screenshots

### Popup with Countdown

```
┌──────────────────────────────────┐
│ Next break in: 45m - Duration:   │
│        5m ⏱️ 44:23                │
├──────────────────────────────────┤
│  🎯     [  ACTIVE  ]             │
│        [  Start   ]              │
│        [ Finish   ]              │
│        [  Skip    ]              │
├──────────────────────────────────┤
│  ⚙️  🔧  ❓  ❤️                   │
└──────────────────────────────────┘
```

### Quick Settings Modal

```
┌─────────────────────────────────┐
│ ⚙️ Quick Settings            × │
├─────────────────────────────────┤
│ ⏱️  POMODORO TIMER              │
│ ☑  Show Countdown               │
│                                  │
│ 💧 HEALTH REMINDERS             │
│ ☑  💧 Water            30m  🔘 │
│ ☑  ☕ Coffee            2h  🔘 │
│ ☑  🪑 Posture          20m  🔘 │
│ ☑  🚶 Walking           1h  🔘 │
│ ☑  🌬️  Fresh Air      1.5h  🔘 │
│ ☑  🕌 Salat       5 times  🔘 │
│                                  │
│ 💡 For advanced settings, use   │
│    the full options page         │
└─────────────────────────────────┘
```

## ⚙️ Configuration

### Recommended Presets

**Focused Work (Pomodoro)**

- Break interval: 25 minutes
- Break duration: 5 minutes
- Reminders: Water, Posture only
- Countdown: ON

**Balanced Day**

- Break interval: 60 minutes
- Break duration: 10 minutes
- Reminders: All enabled
- Countdown: ON

**Wellness Focus**

- Break interval: 45 minutes
- Break duration: 5 minutes
- Reminders: Water, Posture, Walking, Fresh Air
- Countdown: ON

## 📋 Default Settings

```javascript
Working Hours: 9:00 AM - 5:00 PM
Working Days: Monday - Friday
Break Interval: 60 minutes
Break Duration: 5 minutes
Notification Type: New Tab
Sound: Enabled
Pomodoro Countdown: Enabled

Reminders:
  💧 Water: Every 30 minutes (enabled)
  ☕ Coffee: Every 2 hours (enabled)
  🪑 Posture: Every 20 minutes (enabled)
  🚶 Walking: Every 1 hour (enabled)
  🌬️  Fresh Air: Every 1.5 hours (enabled)
  🕌 Salat: Fixed times (enabled)
```

## 🎨 Features in Detail

### Countdown Timer

- Updates every second when active
- Shows hours, minutes, and seconds
- Displayed prominently with ⏱️ emoji
- Toggleable via quick settings
- Color-coded status indicator

### Reminder System

- **Independent scheduling** - Each reminder runs on its own timer
- **Custom messages** - Unique notification for each category
- **Flexible intervals** - Adjust to match your routine
- **Smart notifications** - Works with both tab and desktop modes
- **Auto-reschedule** - Continues automatically after each reminder

### Quick Settings Modal

- **Instant access** - One click from popup
- **Toggle switches** - Modern iOS-style controls
- **Visual feedback** - See current intervals
- **Auto-save** - Changes apply immediately
- **Dark mode** - Comfortable in any lighting
- **Smooth animations** - Polished user experience

## 🛠️ Technical Details

### Architecture

- **Manifest V3** - Latest Chrome extension standard
- **Service Worker** - Efficient background processing
- **Chrome Alarms API** - Reliable scheduling
- **Chrome Storage API** - Settings persistence
- **Chrome Notifications API** - Break alerts

### File Structure

```
Take-a-Break/
├── manifest.json          # Extension configuration
├── background.js          # Service worker entry
├── lib/
│   ├── config.js         # Default settings
│   ├── common.js         # Core logic & reminders
│   ├── chrome.js         # Chrome API wrappers
│   └── runtime.js        # Runtime utilities
├── data/
│   ├── popup/
│   │   ├── popup.html    # Popup interface + modal
│   │   ├── popup.js      # Popup logic
│   │   └── popup.css     # Styles + modal CSS
│   ├── options/
│   │   ├── options.html  # Full settings page
│   │   ├── options.js    # Settings logic
│   │   └── options.css   # Settings styles
│   ├── icons/            # Extension icons
│   └── sound/            # Notification sound
├── FEATURES.md           # Detailed feature docs
├── QUICKSTART.md         # User setup guide
├── IMPLEMENTATION.md     # Technical details
└── SUMMARY.md            # Complete overview
```

### Browser Compatibility

- ✅ Google Chrome (recommended)
- ✅ Microsoft Edge
- ✅ Brave Browser
- ✅ Any Chromium-based browser with Manifest V3 support

## 📚 Documentation

- **[FEATURES.md](FEATURES.md)** - Complete feature documentation
- **[QUICKSTART.md](QUICKSTART.md)** - User-friendly setup guide
- **[IMPLEMENTATION.md](IMPLEMENTATION.md)** - Technical implementation details
- **[SUMMARY.md](SUMMARY.md)** - Enhancement overview

## 🐛 Troubleshooting

### Countdown not showing?

- ✅ Enable "Show countdown timer" in quick settings (⚙️)
- ✅ Make sure timer is ACTIVE
- ✅ Reload extension if needed

### Reminders not working?

- ✅ Check reminder is enabled in quick settings
- ✅ Verify working hours and days are configured
- ✅ Make sure timer is ACTIVE
- ✅ Check browser notifications are allowed

### Settings not saving?

- ✅ Changes in quick settings save automatically
- ✅ Full options page saves on change
- ✅ Try toggling the extension off and on

### Salat times incorrect?

- ✅ Times are currently fixed (not location-based)
- ✅ Edit times in `lib/config.js` if needed
- ✅ Future update may add API integration

## 🚧 Future Enhancements

### Planned Features

- [ ] Location-based Salat times (API integration)
- [ ] Custom reminder messages in UI
- [ ] Reminder statistics and history
- [ ] Break activity suggestions
- [ ] Preset configurations (save/load)
- [ ] Interval editing in quick settings modal
- [ ] Export/import settings
- [ ] Multi-language support
- [ ] Sync across devices

### Ideas Welcome!

Have a feature request? Open an issue or contribute!

## 🤝 Contributing

Contributions are welcome! Feel free to:

- 🐛 Report bugs
- 💡 Suggest features
- 📝 Improve documentation
- 🔧 Submit pull requests

## 📄 License

This project follows the original license of the base "Take a Break" extension.

## 🙏 Credits

**Enhanced by**: Advanced Agentic Coding (Google Deepmind)
**Original Extension**: Take a Break by My Browser Addon
**Enhancements**: Pomodoro timer, wellness reminders, quick settings modal

## 📞 Support

### Need Help?

1. Check the [QUICKSTART.md](QUICKSTART.md) guide
2. Read the [FEATURES.md](FEATURES.md) documentation
3. Review troubleshooting section above
4. Open an issue on GitHub

### Feedback

We'd love to hear from you! Share your experience, suggestions, or issues.

---

## 🎯 Quick Reference

### Keyboard Shortcuts

- **Open Popup**: Click extension icon (configure custom shortcut in Chrome)

### Icons Meaning

- 🔵 **Blue border** - Timer running
- 🔴 **Red border** - Break time!
- 🟢 **Green border** - Break in progress
- ⚪ **Gray border** - Timer off

### Toolbar Icons in Popup

- ⚙️ **Gear** - Quick settings modal
- 🔧 **Wrench** - Full options page
- ❓ **Question** - Support page
- ❤️ **Heart** - Make a donation

---

**Stay productive, stay healthy! 🌟**

Version 0.1.7+ Enhanced | Manifest V3 | Made with ❤️ for your wellness
