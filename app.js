(function () {
  "use strict";

  const startTime = Date.now();

  const el = {
    statusDot: document.getElementById("statusDot"),
    statusText: document.getElementById("statusText"),
    statusDetail: document.getElementById("statusDetail"),
    checkStatus: document.getElementById("checkStatus"),
    clickCount: document.getElementById("clickCount"),
    clickBtn: document.getElementById("clickBtn"),
    resetBtn: document.getElementById("resetBtn"),
    uptime: document.getElementById("uptime"),
    genOne: document.getElementById("genOne"),
    toggleStream: document.getElementById("toggleStream"),
    clearLogs: document.getElementById("clearLogs"),
    logList: document.getElementById("logList")
  };

  let clicks = 0;
  let streamTimer = null;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function formatTime(date) {
    return pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds());
  }

  function addLog(level, message) {
    const li = document.createElement("li");
    const cls = "log-" + level.toLowerCase();

    const time = document.createElement("span");
    time.className = "log-time";
    time.textContent = formatTime(new Date());

    const lvl = document.createElement("span");
    lvl.className = "log-level " + cls;
    lvl.textContent = level;

    const msg = document.createElement("span");
    msg.className = "log-msg";
    msg.textContent = message;

    li.append(time, lvl, msg);
    el.logList.prepend(li);

    while (el.logList.children.length > 100) {
      el.logList.removeChild(el.logList.lastChild);
    }
  }

  function updateUptime() {
    const total = Math.floor((Date.now() - startTime) / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    el.uptime.textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  el.clickBtn.addEventListener("click", function () {
    clicks += 1;
    el.clickCount.textContent = String(clicks);
    if (clicks % 5 === 0) {
      addLog("INFO", "Достигнуто " + clicks + " кликов");
    } else {
      addLog("INFO", "Клик #" + clicks);
    }
  });

  el.resetBtn.addEventListener("click", function () {
    clicks = 0;
    el.clickCount.textContent = "0";
    addLog("WARN", "Счётчик кликов сброшен");
  });

  el.checkStatus.addEventListener("click", function () {
    el.statusText.textContent = "Проверка...";
    el.statusDot.className = "dot dot-wait";
    el.statusDetail.textContent = "Выполняется проверка сервиса.";

    const started = performance.now();

    fetch(window.location.href, { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        const latency = Math.round(performance.now() - started);
        const ok = res.ok;
        el.statusDot.className = "dot dot-" + (ok ? "ok" : "err");
        el.statusText.textContent = ok ? "Сервис работает" : "Ошибка статуса";
        el.statusDetail.textContent =
          "HTTP " + res.status + " · задержка " + latency + " мс";
        addLog(ok ? "INFO" : "ERROR", "Проверка статуса: HTTP " + res.status + " (" + latency + " мс)");
      })
      .catch(function (err) {
        el.statusDot.className = "dot dot-err";
        el.statusText.textContent = "Сервис недоступен";
        el.statusDetail.textContent = String(err.message || err);
        addLog("ERROR", "Проверка статуса не удалась: " + (err.message || err));
      });
  });

  const sampleEvents = [
    ["INFO", "Получен запрос на обработку задачи"],
    ["INFO", "Событие успешно обработано агентом"],
    ["WARN", "Повышенная задержка ответа"],
    ["INFO", "Синхронизация состояния завершена"],
    ["WARN", "Повторная попытка подключения"],
    ["ERROR", "Тестовая ошибка: таймаут шлюза"],
    ["INFO", "Метрики отправлены в коллектор"]
  ];

  function emitRandomEvent() {
    const pick = sampleEvents[Math.floor(Math.random() * sampleEvents.length)];
    const id = Math.floor(Math.random() * 9000 + 1000);
    addLog(pick[0], pick[1] + " [#" + id + "]");
  }

  el.genOne.addEventListener("click", function () {
    emitRandomEvent();
  });

  el.toggleStream.addEventListener("click", function () {
    if (streamTimer) {
      clearInterval(streamTimer);
      streamTimer = null;
      el.toggleStream.textContent = "Старт потока";
      addLog("WARN", "Поток событий остановлен");
      return;
    }

    addLog("INFO", "Поток событий запущен");
    el.toggleStream.textContent = "Стоп потока";
    streamTimer = setInterval(emitRandomEvent, 1500);
  });

  el.clearLogs.addEventListener("click", function () {
    el.logList.innerHTML = "";
    addLog("INFO", "Журнал очищен");
  });

  setInterval(updateUptime, 1000);
  updateUptime();
  addLog("INFO", "Интерфейс загружен, мониторинг активен");
})();
