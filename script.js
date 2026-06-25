let tasks = [];
let currentUser = localStorage.getItem("currentUser");
let currentAlarmTaskId = null;

const sounds = {
  alarm: "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg",
  beep: "https://actions.google.com/sounds/v1/alarms/beep_short.ogg",
  bell: "https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg"
};

const loginSection = document.getElementById("loginSection");
const todoSection = document.getElementById("todoSection");
const usernameInput = document.getElementById("usernameInput");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const welcomeText = document.getElementById("welcomeText");

const taskTemplate = document.getElementById("taskTemplate");
const taskInput = document.getElementById("taskInput");
const notesInput = document.getElementById("notesInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const hourInput = document.getElementById("hourInput");
const minuteInput = document.getElementById("minuteInput");
const ampmInput = document.getElementById("ampmInput");
const repeatInput = document.getElementById("repeatInput");
const soundInput = document.getElementById("soundInput");
const favoriteInput = document.getElementById("favoriteInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const notificationBtn = document.getElementById("notificationBtn");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const progressFill = document.getElementById("progressFill");

const darkModeBtn = document.getElementById("darkModeBtn");
const alarmSound = document.getElementById("alarmSound");
const alarmPopup = document.getElementById("alarmPopup");
const alarmTaskText = document.getElementById("alarmTaskText");

const stopAlarmBtn = document.getElementById("stopAlarmBtn");
const snooze5Btn = document.getElementById("snooze5Btn");
const snooze10Btn = document.getElementById("snooze10Btn");
const snooze15Btn = document.getElementById("snooze15Btn");

fillTimeDropdowns();

if (currentUser) showTodoApp();

if (localStorage.getItem("darkMode") === "enabled") {
  document.body.classList.add("dark");
}

loginBtn.addEventListener("click", login);
logoutBtn.addEventListener("click", logout);
addTaskBtn.addEventListener("click", addTask);
darkModeBtn.addEventListener("click", toggleDarkMode);
notificationBtn.addEventListener("click", enableNotifications);

searchInput.addEventListener("input", renderTasks);
filterCategory.addEventListener("change", renderTasks);
filterStatus.addEventListener("change", renderTasks);

stopAlarmBtn.addEventListener("click", stopAlarm);
snooze5Btn.addEventListener("click", () => snoozeAlarm(5));
snooze10Btn.addEventListener("click", () => snoozeAlarm(10));
snooze15Btn.addEventListener("click", () => snoozeAlarm(15));

taskTemplate.addEventListener("change", function () {
  if (this.value !== "") taskInput.value = this.value;
});

usernameInput.addEventListener("keypress", e => {
  if (e.key === "Enter") login();
});

taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

function fillTimeDropdowns() {
  hourInput.innerHTML = `<option value="">Hour</option>`;
  minuteInput.innerHTML = `<option value="">Minute</option>`;

  for (let h = 1; h <= 12; h++) {
    hourInput.innerHTML += `<option value="${h}">${String(h).padStart(2, "0")}</option>`;
  }

  for (let m = 0; m < 60; m += 5) {
    minuteInput.innerHTML += `<option value="${m}">${String(m).padStart(2, "0")}</option>`;
  }
}

function login() {
  const username = usernameInput.value.trim();

  if (!username) {
    alert("Please enter your name.");
    return;
  }

  localStorage.setItem("currentUser", username);
  currentUser = username;
  showTodoApp();
}

function logout() {
  const ok = confirm("Reminder alarms stop after logout. Do you still want to logout?");
  if (!ok) return;

  stopAlarmOnly();
  localStorage.removeItem("currentUser");
  location.reload();
}

function showTodoApp() {
  loginSection.classList.add("hidden");
  todoSection.classList.remove("hidden");
  welcomeText.textContent = `Welcome, ${currentUser}`;
  loadTasks();
  fixOldTasks();
  renderTasks();
}

function getStorageKey() {
  return `tasks_${currentUser}`;
}

function loadTasks() {
  tasks = JSON.parse(localStorage.getItem(getStorageKey())) || [];
}

function saveTasks() {
  localStorage.setItem(getStorageKey(), JSON.stringify(tasks));
}

function fixOldTasks() {
  tasks = tasks.map(task => ({
    priority: "Low",
    category: "Personal",
    repeat: "None",
    sound: "alarm",
    favorite: false,
    notes: "",
    alarmActive: false,
    completed: false,
    ...task
  }));

  saveTasks();
}

function convertTo24Hour(hour, minute, ampm) {
  let h = Number(hour);
  const m = String(minute).padStart(2, "0");

  if (ampm === "PM" && h !== 12) h += 12;
  if (ampm === "AM" && h === 12) h = 0;

  return `${String(h).padStart(2, "0")}:${m}`;
}

function formatTime12(time24) {
  if (!time24) return "No reminder";

  let [hour, minute] = time24.split(":").map(Number);
  const ampm = hour >= 12 ? "PM" : "AM";

  hour = hour % 12;
  if (hour === 0) hour = 12;

  return `${hour}:${String(minute).padStart(2, "0")} ${ampm}`;
}

function addTask() {
  const title = taskInput.value.trim();

  if (!title) {
    alert("Please enter a task.");
    return;
  }

  let reminder = "";

  if (hourInput.value && minuteInput.value !== "") {
    reminder = convertTo24Hour(hourInput.value, minuteInput.value, ampmInput.value);
  }

  const task = {
    id: Date.now(),
    title,
    notes: notesInput.value.trim(),
    category: categoryInput.value,
    priority: priorityInput.value,
    dueDate: dueDateInput.value,
    reminder,
    repeat: repeatInput.value,
    sound: soundInput.value,
    favorite: favoriteInput.checked,
    completed: false,
    alarmActive: false
  };

  tasks.push(task);
  saveTasks();
  clearForm();
  renderTasks();
}

function clearForm() {
  taskTemplate.value = "";
  taskInput.value = "";
  notesInput.value = "";
  dueDateInput.value = "";
  hourInput.value = "";
  minuteInput.value = "";
  ampmInput.value = "AM";
  repeatInput.value = "None";
  soundInput.value = "alarm";
  favoriteInput.checked = false;
  categoryInput.value = "Personal";
  priorityInput.value = "Low";
}

function renderTasks() {
  taskList.innerHTML = "";
  updateDashboard();

  const searchText = searchInput.value.trim().toLowerCase();
  const selectedCategory = filterCategory.value;
  const selectedStatus = filterStatus.value;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      task.category.toLowerCase().includes(searchText) ||
      task.priority.toLowerCase().includes(searchText) ||
      task.notes.toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "All" || task.category === selectedCategory;

    const matchesStatus =
      selectedStatus === "All" ||
      (selectedStatus === "Pending" && !task.completed) ||
      (selectedStatus === "Completed" && task.completed) ||
      (selectedStatus === "Favorite" && task.favorite);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `<p class="empty-message">No tasks found.</p>`;
    return;
  }

  filteredTasks.forEach(task => {
    const li = document.createElement("li");

    li.classList.add(
      task.priority === "High"
        ? "priority-high"
        : task.priority === "Medium"
        ? "priority-medium"
        : "priority-low"
    );

    li.innerHTML = `
      <div class="task-title ${task.completed ? "completed" : ""}">
        ${task.favorite ? '<span class="favorite-star">⭐</span>' : ""}
        ${task.title}
      </div>

      <div class="task-info">
        Category: ${task.category}<br>
        Priority: ${task.priority}<br>
        Due Date: ${task.dueDate || "No due date"}<br>
        Reminder: ${formatTime12(task.reminder)}<br>
        Repeat: ${task.repeat}<br>
        Notes: ${task.notes || "No notes"}<br>
        Status: ${task.completed ? "Completed" : "Pending"}
      </div>

      <div class="actions">
        <button class="complete-btn" onclick="toggleComplete(${task.id})">
          ${task.completed ? "Undo" : "Complete"}
        </button>

        <button class="favorite-btn" onclick="toggleFavorite(${task.id})">
          ${task.favorite ? "Unfavorite" : "Favorite"}
        </button>

        <button class="delete-btn" onclick="deleteTask(${task.id})">
          Delete
        </button>
      </div>
    `;

    taskList.appendChild(li);
  });
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalTasks.textContent = total;
  pendingTasks.textContent = pending;
  completedTasks.textContent = completed;
  progressFill.style.width = progress + "%";
}

function toggleComplete(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      task.completed = !task.completed;
      if (task.completed && currentAlarmTaskId === id) stopAlarmOnly();
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function toggleFavorite(id) {
  tasks = tasks.map(task => {
    if (task.id === id) task.favorite = !task.favorite;
    return task;
  });

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  if (currentAlarmTaskId === id) stopAlarmOnly();

  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "darkMode",
    document.body.classList.contains("dark") ? "enabled" : "disabled"
  );
}

function enableNotifications() {
  if (!("Notification" in window)) {
    alert("Browser notifications are not supported.");
    return;
  }

  Notification.requestPermission().then(permission => {
    alert(permission === "granted" ? "Notifications enabled!" : "Notifications not allowed.");
  });
}

setInterval(checkReminders, 5000);

function checkReminders() {
  const now = new Date();

  tasks.forEach(task => {
    if (!task.dueDate || !task.reminder || task.completed || task.alarmActive) return;

    const reminderDateTime = new Date(task.dueDate + "T" + task.reminder);

    if (now >= reminderDateTime) startAlarm(task);
  });
}

function startAlarm(task) {
  currentAlarmTaskId = task.id;

  tasks = tasks.map(item => {
    if (item.id === task.id) item.alarmActive = true;
    return item;
  });

  saveTasks();

  alarmTaskText.textContent = task.title;
  alarmPopup.classList.remove("hidden");
  alarmPopup.classList.add("show");

  alarmSound.src = sounds[task.sound] || sounds.alarm;
  alarmSound.currentTime = 0;
  alarmSound.play().catch(() => {
    console.log("Browser blocked sound until user interacts with page.");
  });

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("⏰ Task Reminder", {
      body: task.title
    });
  }

  renderTasks();
}

function stopAlarm() {
  const id = currentAlarmTaskId;
  stopAlarmOnly();

  tasks = tasks.map(task => {
    if (task.id === id) {
      task.alarmActive = false;

      if (task.repeat === "None") {
        task.completed = true;
      } else {
        moveRepeatTask(task);
      }
    }

    return task;
  });

  currentAlarmTaskId = null;
  saveTasks();
  renderTasks();
}

function stopAlarmOnly() {
  alarmSound.pause();
  alarmSound.currentTime = 0;
  alarmPopup.classList.remove("show");
  alarmPopup.classList.add("hidden");
}

function snoozeAlarm(minutes) {
  const id = currentAlarmTaskId;
  stopAlarmOnly();

  tasks = tasks.map(task => {
    if (task.id === id) {
      const newTime = new Date(Date.now() + minutes * 60000);
      setTaskDateTime(task, newTime);
      task.alarmActive = false;
      task.completed = false;
    }

    return task;
  });

  currentAlarmTaskId = null;
  saveTasks();
  renderTasks();
}

function moveRepeatTask(task) {
  const date = new Date(task.dueDate + "T" + task.reminder);

  if (task.repeat === "Daily") {
    date.setDate(date.getDate() + 1);
  } else if (task.repeat === "Weekly") {
    date.setDate(date.getDate() + 7);
  } else if (task.repeat === "Monthly") {
    date.setMonth(date.getMonth() + 1);
  }

  setTaskDateTime(task, date);
  task.completed = false;
  task.alarmActive = false;
}

function setTaskDateTime(task, date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  task.dueDate = `${year}-${month}-${day}`;
  task.reminder = `${hours}:${minutes}`;
}