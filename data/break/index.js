var background = {
  "send": function (id, data) {
    chrome.runtime.sendMessage({
      "method": id,
      "data": data,
      "path": "popup-to-background"
    });
  },
  "load": function () {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");

    // Customize UI based on break type
    if (type) {
      const titles = {
        "water": "Hydration Break 💧",
        "posture": "Posture Check 🪑",
        "walking": "Walk Break 🚶",
        "coffee": "Coffee Break ☕",
        "freshair": "Fresh Air 🌬️",
        "salat": "Prayer Time 🕌"
      };

      const messages = {
        "water": "Time to drink a glass of water to stay hydrated!",
        "posture": "Sit up straight and stretch your back.",
        "walking": "Take a short walk to keep your blood flowing.",
        "coffee": "Enjoy a warm cup of coffee or tea.",
        "freshair": "Step outside for a breath of fresh air.",
        "salat": "It's time for Salat. Take a break to pray."
      };

      const titleEl = document.querySelector(".header h1"); // Assuming header > h1 structure
      const msgEl = document.querySelector(".message"); // Assuming .message class

      if (titleEl && titles[type]) titleEl.textContent = titles[type];
      if (msgEl && messages[type]) msgEl.textContent = messages[type];
    }

    /*  */
    const close = document.getElementById("close");
    if (close) close.addEventListener("click", background.send);
    /*  */
    window.removeEventListener("load", background.load, false);
    /*  */
    // Play sound if enabled
    // ... logic for sound ...
  }
};

const timerEl = document.getElementById('timer');
const skipBtn = document.getElementById('skip');
const finishBtn = document.getElementById('finish');
const alarmSound = document.getElementById('alarm-sound');
const stretchImg = document.getElementById('stretch-img');
const stretchName = document.getElementById('stretch-name');

const stretches = [
    { name: "Cross Body Stretch", file: "stretch-cross-body-C2c2E9sf.webp" },
    { name: "Goalpost Stretch", file: "stretch-goalpost-DSHaRaIS.webp" },
    { name: "Neck Extension", file: "stretch-neck-extension-B9JdnSLy.webp" },
    { name: "Neck Flexion", file: "stretch-neck-flexion-DmkOQEv8.webp" },
    { name: "Neck Lateral Stretch", file: "stretch-neck-lateral-BsL6cD3L.webp" },
    { name: "Neck Rotation", file: "stretch-neck-rotation-D8TZg3kk.webp" },
    { name: "Overhead Reach", file: "stretch-overhead-reach-DvFOPCPr.webp" },
    { name: "Overhead Tricep Stretch", file: "stretch-overhead-tricep-EhHa08I7.webp" },
    { name: "Shoulder Shrug", file: "stretch-shoulder-shrug-BLRxLLL7.webp" },
    { name: "Shoulder Squeeze", file: "stretch-shoulder-squeeze-BO1RWJiA.webp" },
    { name: "Side Reach", file: "stretch-side-reach-BZ9ffHqm.webp" },
    { name: "Wrist Extension", file: "stretch-wrist-extension-BR3Cq-Ox.webp" },
    { name: "Wrist Flexion", file: "stretch-wrist-flexion-ZLaA0Ewv.webp" }
];

function showRandomStretch() {
    const random = stretches[Math.floor(Math.random() * stretches.length)];
    if (stretchImg) {
        stretchImg.src = "../assets/" + random.file;
        stretchImg.style.display = "block";
    }
    if (stretchName) {
        stretchName.textContent = random.name;
    }
}

let duration = 5 * 60; // Default 5 mins

// Sync with settings
chrome.runtime.sendMessage({method: "get-settings"}, (response) => {
    if (response && response.break) {
        duration = (response.break.duration || 5) * 60;
        startTimer(duration);
        showRandomStretch();
    }
});

// Since background might send updates via storage or ports
chrome.runtime.onMessage.addListener((request) => {
    if (request.method === "storage" && request.data) {
        if (request.data.countdown > 0) {
            updateDisplay(request.data.countdown);
        }
    }
});

function updateDisplay(seconds) {
    const mm = Math.floor(seconds / 60);
    const ss = seconds % 60;
    timerEl.textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function startTimer(seconds) {
    let current = seconds;
    updateDisplay(current);

    // Play sound if enabled
    chrome.storage.local.get("options", (res) => {
        if (res.options && res.options.sound) {
            alarmSound.play().catch(e => console.log("Sound play failed:", e));
        }
    });

    const interval = setInterval(() => {
        current--;
        if (current <= 0) {
            clearInterval(interval);
            timerEl.textContent = "00:00";
            // Maybe auto finish
        } else {
            updateDisplay(current);
        }
    }, 1000);
}

skipBtn.addEventListener('click', () => {
    background.send("skip");
    window.close();
});

finishBtn.addEventListener('click', () => {
    background.send("finish");
    window.close();
});

// Initial load request
background.send("load");
