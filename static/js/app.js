const PANEL_TITLES = {
  dashboard: "Dashboard",
  calculator: "Calculator",
  notes: "Notes",
  timer: "Timer",
  converter: "Unit Converter",
  organizer: "File Organizer",
  logger: "CSV Logger",
};

let timerInterval = null;
let timerRemaining = 0;

function showPanel(panelId) {
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));

  document.getElementById(`panel-${panelId}`)?.classList.add("active");
  document.querySelector(`.nav-item[data-panel="${panelId}"]`)?.classList.add("active");
  document.getElementById("page-title").textContent = PANEL_TITLES[panelId] || panelId;

  if (panelId === "notes") loadNotes();
  if (panelId === "logger") loadLogs();
}

document.querySelectorAll(".nav-item, .tool-card").forEach((el) => {
  el.addEventListener("click", () => showPanel(el.dataset.panel));
});

function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.remove("hidden");
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.add("hidden"), 3000);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Calculator
document.getElementById("calc-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const a = document.getElementById("calc-a").value;
  const b = document.getElementById("calc-b").value;
  const operation = document.getElementById("calc-op").value;

  try {
    const data = await api("/api/calculate", {
      method: "POST",
      body: JSON.stringify({ a, b, operation }),
    });
    document.getElementById("calc-result-value").textContent = data.result;
    document.getElementById("calc-result").classList.remove("hidden");
  } catch (err) {
    showToast(err.message, true);
  }
});

// Notes
async function loadNotes() {
  try {
    const data = await api("/api/notes");
    const list = document.getElementById("notes-list");
    list.innerHTML = "";

    if (!data.notes.length) {
      list.innerHTML = '<li class="empty">No notes yet. Add one above.</li>';
      return;
    }

    data.notes.forEach((note, i) => {
      const li = document.createElement("li");
      li.textContent = `${i + 1}. ${note}`;
      list.appendChild(li);
    });
  } catch (err) {
    showToast(err.message, true);
  }
}

document.getElementById("notes-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const note = document.getElementById("note-input").value.trim();
  if (!note) return;

  try {
    await api("/api/notes", {
      method: "POST",
      body: JSON.stringify({ note }),
    });
    document.getElementById("note-input").value = "";
    showToast("Note saved!");
    loadNotes();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById("refresh-notes").addEventListener("click", loadNotes);

// Timer (client-side)
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateTimerDisplay() {
  const display = document.getElementById("timer-display");
  display.textContent = formatTime(timerRemaining);
  display.classList.toggle("urgent", timerRemaining > 0 && timerRemaining <= 10);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

document.getElementById("timer-form").addEventListener("submit", (e) => {
  e.preventDefault();
  stopTimer();

  timerRemaining = parseInt(document.getElementById("timer-seconds").value, 10);
  if (timerRemaining < 1) return;

  document.getElementById("timer-status").textContent = "Timer running…";
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timerRemaining -= 1;
    updateTimerDisplay();

    if (timerRemaining <= 0) {
      stopTimer();
      document.getElementById("timer-status").textContent = "Time's up!";
      showToast("Time's up!");
    }
  }, 1000);
});

document.getElementById("timer-reset").addEventListener("click", () => {
  stopTimer();
  timerRemaining = 0;
  document.getElementById("timer-display").textContent = "00:00";
  document.getElementById("timer-display").classList.remove("urgent");
  document.getElementById("timer-status").textContent = "Set a duration and press Start.";
});

// Unit Converter
document.getElementById("convert-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const meters = document.getElementById("meters-input").value;

  try {
    const data = await api("/api/convert", {
      method: "POST",
      body: JSON.stringify({ meters }),
    });
    document.getElementById("convert-result-value").textContent = data.kilometers;
    document.getElementById("convert-result").classList.remove("hidden");
  } catch (err) {
    showToast(err.message, true);
  }
});

// File Organizer
document.getElementById("organize-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const folder = document.getElementById("folder-input").value.trim();
  const resultEl = document.getElementById("organize-result");

  try {
    const data = await api("/api/organize", {
      method: "POST",
      body: JSON.stringify({ folder }),
    });
    resultEl.textContent = data.moved?.length
      ? `${data.message} Moved: ${data.moved.join(", ")}`
      : data.message;
    resultEl.className = "message success";
    resultEl.classList.remove("hidden");
    showToast(data.message);
  } catch (err) {
    resultEl.textContent = err.message;
    resultEl.className = "message error";
    resultEl.classList.remove("hidden");
    showToast(err.message, true);
  }
});

// CSV Logger
async function loadLogs() {
  try {
    const data = await api("/api/logs");
    const tbody = document.querySelector("#logs-table tbody");
    tbody.innerHTML = "";

    const rows = data.logs.length > 1 ? data.logs.slice(1) : [];
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="2" style="color:var(--text-muted);text-align:center">No logs yet.</td></tr>';
      return;
    }

    rows.forEach(([action, activity]) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${action}</td><td>${activity}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    showToast(err.message, true);
  }
}

document.getElementById("log-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const activity = document.getElementById("activity-input").value.trim();
  if (!activity) return;

  try {
    await api("/api/logs", {
      method: "POST",
      body: JSON.stringify({ activity }),
    });
    document.getElementById("activity-input").value = "";
    showToast("Activity logged!");
    loadLogs();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById("refresh-logs").addEventListener("click", loadLogs);
