var app = {};

app.error = function () {
  return chrome.runtime.lastError;
};

app.popup = {
  "port": null,
  "message": {},
  "receive": function (id, callback) {
    if (id) {
      app.popup.message[id] = callback;
    }
  },
  "send": function (id, data) {
    if (id) {
      chrome.runtime.sendMessage({"data": data, "method": id, "path": "background-to-popup"}, app.error);
    }
  },
  "post": function (id, data) {
    if (id) {
      if (app.popup.port) {
        app.popup.port.postMessage({"data": data, "method": id, "path": "background-to-popup"});
      }
    }
  }
};

app.options = {
  "port": null,
  "message": {},
  "receive": function (id, callback) {
    if (id) {
      app.options.message[id] = callback;
    }
  },
  "send": function (id, data) {
    if (id) {
      chrome.runtime.sendMessage({"data": data, "method": id, "path": "background-to-options"}, app.error);
    }
  },
  "post": function (id, data) {
    if (id) {
      if (app.options.port) {
        app.options.port.postMessage({"data": data, "method": id, "path": "background-to-options"});
      }
    }
  }
};

app.alarms = {
  "create": function (name, options) {
    if (chrome.alarms) {
      chrome.alarms.create(name, options);
    }
  },
  "reset": function (callback) {
    if (chrome.alarms) {
      chrome.alarms.clearAll(function (e) {
        if (callback) callback(e);
      });
    }
  },
  "clear": function (name, callback) {
    if (name) {
      if (typeof name === "string") {
        if (chrome.alarms) {
          chrome.alarms.clear(name, function (e) {
            if (callback) callback(e);
          });
        }
      }
    }
  }
};

app.tab = {
  "options": function () {
    chrome.runtime.openOptionsPage();
  },
  "remove": function (tabId, callback) {
    chrome.tabs.remove(tabId, function (e) {
      if (callback) callback(e);
    });
  },
  "query": {
    "index": function (callback) {
      chrome.tabs.query({"active": true, "currentWindow": true}, function (tabs) {
        if (tabs && tabs.length) {
          callback(tabs[0].index);
        } else callback(undefined);
      });
    }
  },
  "open": function (url, index, active, callback) {
    const properties = {
      "url": url,
      "active": active !== undefined ? active : true
    };
    /*  */
    if (index !== undefined) {
      if (typeof index === "number") {
        properties.index = index + 1;
      }
    }
    /*  */
    chrome.tabs.create(properties, function (tab) {
      if (callback) callback(tab);
    });
  }
};

app.storage = {
  "local": {},
  "read": function (id) {
    return app.storage.local[id];
  },
  "update": function (callback) {
    if (app.session) app.session.load();
    /*  */
    chrome.storage.local.get(null, function (e) {
      app.storage.local = e;
      if (callback) {
        callback("update");
      }
    });
  },
  "write": function (id, data, callback) {
    let tmp = {};
    tmp[id] = data;
    app.storage.local[id] = data; // Update cache immediately
    /*  */
    chrome.storage.local.set(tmp, function (e) {
      if (chrome.runtime.lastError) {
        console.error(" >> Storage write error:", chrome.runtime.lastError);
      } else {
        console.log(" >> Saved to local storage:", id, "✅");
      }
      if (callback) {
        callback(e);
      }
    });
  },
  "load": function (callback) {
    const keys = Object.keys(app.storage.local);
    if (keys && keys.length) {
      if (callback) {
        callback("cache");
      }
    } else {
      app.storage.update(function () {
        if (callback) callback("disk");
      });
    }
  }
};

app.button = {
  "popup": function (popup, callback) {
    chrome.action.setPopup({"popup": popup}, function (e) {
      if (callback) callback(e);
    });
  },
  "on": {
    "clicked": function (callback) {
      chrome.action.onClicked.addListener(function (e) {
        app.storage.load(function () {
          callback(e);
        });
      });
    }
  },
  "icon": function (tabId, path, callback) {
    if (path && typeof path === "object") {
      const options = {"path": path};
      if (tabId) options["tabId"] = tabId;
      chrome.action.setIcon(options, function (e) {
        if (callback) callback(e);
      });
    } else {
      const options = {
        "path": {
          "16": "../data/icons/" + (path ? path + '/' : '') + "16.png",
          "32": "../data/icons/" + (path ? path + '/' : '') + "32.png",
          "48": "../data/icons/" + (path ? path + '/' : '') + "48.png",
          "64": "../data/icons/" + (path ? path + '/' : '') + "64.png"
        }
      };
      /*  */
      if (tabId) options["tabId"] = tabId;
      chrome.action.setIcon(options, function (e) {
        if (callback) callback(e);
      });
    }
  }
};

app.notifications = {
  "id": "take-a-break-notifications-id",
  "clear": function (id, callback) {
    chrome.notifications.clear(id, function (e) {
      if (callback) callback(e);
    });
  },
  "query": {
    "all": function (callback) {
      if (chrome.notifications) {
        chrome.notifications.getAll(callback);
      }
    }
  },
  "create": function (e, callback) {
    if (chrome.notifications) {
      const id = e.id || app.notifications.id + '-' + Date.now();
      chrome.notifications.create(id, {
        "type": e.type ? e.type : "basic",
        "message": e.message ? e.message : '',
        "title": e.title ? e.title : "Take a Break",
        "iconUrl": e.iconUrl ? chrome.runtime.getURL(e.iconUrl) : chrome.runtime.getURL("/data/icons/64.png"),
        "buttons": e.buttons || []
      }, function (id) {
        if (callback) callback(id);
      });
    }
  },
  "on": {
    "clicked": function (callback) {
      if (chrome.notifications) {
        chrome.notifications.onClicked.addListener(function (id) {
          app.storage.load(function () {
            callback(id);
          });
        });
      }
    },
    "closed": function (callback) {
      if (chrome.notifications && callback) {
        chrome.notifications.onClosed.addListener(function (id, byuser) {
          app.storage.load(function () {
            callback(id, byuser);
          });
        });
      }
    },
    "button": {
      "pressed": function (callback) {
        if (chrome.notifications && callback) {
          chrome.notifications.onButtonClicked.addListener(function (id, index) {
            app.storage.load(function () {
              callback(id, index);
            });
          });
        }
      }
    }
  }
};

app.on = {
  "management": function (callback) {
    chrome.management.getSelf(callback);
  },
  "uninstalled": function (url) {
    chrome.runtime.setUninstallURL(url, function () {});
  },
  "installed": function (callback) {
    chrome.runtime.onInstalled.addListener(function (e) {
      app.storage.load(function () {
        callback(e);
      });
    });
  },
  "startup": function (callback) {
    chrome.runtime.onStartup.addListener(function (e) {
      app.storage.load(function () {
        callback(e);
      });
    });
  },
  "connect": function (callback) {
    chrome.runtime.onConnect.addListener(function (e) {
      app.storage.load(function () {
        if (callback) callback(e);
      });
    });
  },
  "alarm": function (callback) {
    if (chrome.alarms) {
      chrome.alarms.onAlarm.addListener(function (e) {
        app.storage.load(function () {
          if (callback) callback(e);
        });
      });
    }
  },
  "storage": function (callback) {
    chrome.storage.onChanged.addListener(function (changes, namespace) {
      app.storage.update(function () {
        if (callback) {
          callback(changes, namespace);
        }
      });
    });
  },
  "message": function (callback) {
    chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
      app.storage.load(function () {
        callback(request, sender, sendResponse);
      });
      /*  */
      return true;
    });
  }
};
