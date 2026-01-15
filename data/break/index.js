var background = {
  "send": function (id, data) {
    chrome.runtime.sendMessage({
      "method": id,
      "data": data,
      "path": "popup-to-background"
    });
  }
};

const timerEl = document.getElementById('timer');
const skipBtn = document.getElementById('skip');
const finishBtn = document.getElementById('finish');
const alarmSound = document.getElementById('alarm-sound');

let duration = 5 * 60; // Default 5 mins

// Sync with settings
chrome.runtime.sendMessage({method: "get-settings"}, (response) => {
    if (response && response.break) {
        duration = (response.break.duration || 5) * 60;
        startTimer(duration);
    } else {
        // Fallback or wait for port communication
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
