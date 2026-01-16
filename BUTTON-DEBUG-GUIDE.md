# 🔧 Button Debug Guide

## ⚠️ যদি বাটনগুলো কাজ না করে

### 📋 **স্টেপ 1: Extension Reload**

1. `chrome://extensions/` এ যান
2. "Take a Break" খুঁজুন
3. **🔄 Reload** বাটন ক্লিক করুন

---

### 📋 **স্টেপ 2: Console Check**

1. পপআপ ওপেন করুন
2. পপআপের যেকোনো জায়গায় **Right Click** → **Inspect**
3. **Console** ট্যাবে যান
4. এখন যেকোনো বাটন ক্লিক করুন (OK, Skip, Finish)

---

### ✅ **যদি সব ঠিক থাকে, তাহলে দেখবেন:**

```
>> Attaching listener to: ok
>> Attaching listener to: skip
>> Attaching listener to: toggle
>> Attaching listener to: finish
```

এরপর বাটন ক্লিক করলে:

```
>> Button clicked: ok
>> Popup sending message: ok
>> Message sent successfully: ok
```

Background Console এ (Service Worker):

```
>> Background received popup message: ok
>> Calling handler for: ok
```

---

### ❌ **যদি Error দেখেন:**

#### 1. "Button not found: ok"

**সমাধান:** HTML ফাইল সঠিকভাবে load হয়নি। Extension reload করুন।

#### 2. "Message send error"

**সমাধান:** Background service worker crash হয়েছে। Extension reload করুন।

#### 3. কোনো console log নেই

**সমাধান:**

- **F12** চাপুন (DevTools)
- **Console** clear করুন (🚫 icon)
- আবার বাটন টেস্ট করুন

---

### 🔍 **Background Service Worker Console দেখার নিয়ম:**

1. `chrome://extensions/` → "Take a Break"
2. **"service worker"** লিংকে ক্লিক করুন (নীল রঙের)
3. একটি নতুন DevTools window খুলবে
4. এখানে background logs দেখবেন

---

### 🎯 **Expected Behavior:**

- **OK (▶):** Break শুরু হবে, color সবুজ (#92C755)
- **Skip (⏭):** Session restart হবে
- **Finish (⏹):** Session stop হয়ে idle mode যাবে

---

### 📝 **Console Commands (Advanced):**

পপআপ console এ টাইপ করুন:

```javascript
// Test button existence
document.getElementById("ok");
document.getElementById("skip");
document.getElementById("finish");

// Manually trigger
background.send("ok");
background.send("skip");
background.send("finish");
```

---

**Last Updated:** 2026-01-16 05:37
