let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const prioritySelect = document.getElementById("prioritySelect");
const taskContainer = document.getElementById("taskContainer");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

function renderTasks() {
  taskContainer.innerHTML = "";
  tasks.forEach((task, index) => {
    const card = document.createElement("div");
    card.className = "task-card";
    if (task.completed) card.classList.add("completed");

    // Task header
    const header = document.createElement("div");
    header.className = "task-header";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const priority = document.createElement("span");
    priority.className = `priority-tag priority-${task.priority}`;
    priority.textContent = task.priority;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";
    deleteBtn.addEventListener("click", () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    header.appendChild(checkbox);
    header.appendChild(priority);
    header.appendChild(deleteBtn);

    // Task name
    const taskName = document.createElement("span");
    taskName.textContent = task.name;
    taskName.style.fontWeight = "bold";
    taskName.contentEditable = true;
    taskName.addEventListener("blur", () => {
      task.name = taskName.textContent.trim();
      saveTasks();
    });

    // Subtask list
    const subtaskContainer = document.createElement("div");
    subtaskContainer.className = "subtasks";
  if (!task.subtasks) task.subtasks=[];

    task.subtasks.forEach((sub, sIndex) => {
      const subItem = document.createElement("div");
      subItem.className = "subtask-item";

      const subCheck = document.createElement("input");
      subCheck.type = "checkbox";
      subCheck.checked = sub.completed;
      subCheck.addEventListener("change", () => {
        sub.completed = subCheck.checked;
        saveTasks();
        renderTasks();
      });

      const subName = document.createElement("span");
      subName.textContent = sub.name;

      const subDelete = document.createElement("button");
      subDelete.textContent = "❌";
      subDelete.style.fontSize = "12px";
      subDelete.addEventListener("click", () => {
        task.subtasks.splice(sIndex, 1);
        saveTasks();
        renderTasks();
      });

      subItem.appendChild(subCheck);
      subItem.appendChild(subName);
      subItem.appendChild(subDelete);
      subtaskContainer.appendChild(subItem);
    });

    // Add new subtask input
    const subInput = document.createElement("input");
    subInput.type = "text";
    subInput.placeholder = "Add subtask";
    subInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && subInput.value.trim() !== "") {
        task.subtasks.push({ name: subInput.value.trim(), completed: false });
        subInput.value = "";
        saveTasks();
        renderTasks();
      }
    });

    subtaskContainer.appendChild(subInput);

    // Per-task progress bar
    const progressInner = document.createElement("div");
    progressInner.className = "progress-inner";
    const progressFill = document.createElement("div");
    progressFill.className = "progress-fill";

    let completedSub = task.subtasks.filter(s => s.completed).length;
    let pct = task.subtasks.length
      ? (completedSub / task.subtasks.length) * 100
      : (task.completed ? 100 : 0);

    progressFill.style.width =`${pct}%`;
    progressInner.appendChild(progressFill);

    // Assemble card
    card.appendChild(header);
    card.appendChild(taskName);
    card.appendChild(progressInner);
    card.appendChild(subtaskContainer);
    taskContainer.appendChild(card);
  });

  updateGlobalProgress();
}

function addTask() {
  const taskName = taskInput.value.trim();
  if (!taskName) {
    alert("Please enter a task!");
    return;
  }

  // ✅ THIS LINE IS CORRECT, NOTICE THE COMMAS
  tasks.push({
    name: taskName,
    completed: false,
    priority: prioritySelect.value,
    subtasks: []
  });

  taskInput.value = "";
  saveTasks();
  renderTasks();
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateGlobalProgress() {
  let total = 0, done = 0;

  tasks.forEach(task => {
    if (task.subtasks && task.subtasks.length > 0) {
      total += task.subtasks.length;
      done += task.subtasks.filter(s => s.completed).length;
    } else {
      total++;
      if (task.completed) done++;
    }
  });

  const pct = total ? (done / total) * 100 : 0;

  // ✅ Proper template literals here
  progressBar.style.width = `${pct}%`;
  progressText.textContent = `${Math.round(pct)}% Completed`;
}

addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

renderTasks();