console.log("APP JS LOADED");

// Backend API base URL
const API_URL = "http://localhost:3000/tasks"; 

// DOM elements
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");

// Load tasks from DB and render them
async function loadTasks() {
  try {
    const response = await fetch(API_URL);
    const tasks = await response.json();

    list.innerHTML = "";

    tasks.forEach((task) => {
      const taskId = task._id || task.id;

      const li = document.createElement("li");

      // === Checkbox ===
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed === true;

      checkbox.addEventListener("change", async () => {
        await updateTask(taskId, task.title, checkbox.checked);
        loadTasks();
      });

      // === Task title ===
      const span = document.createElement("span");
      span.textContent = task.title;

      if (task.completed) {
        span.style.textDecoration = "line-through";
        span.style.opacity = "0.6";
      }

      // === Buttons container ===
      const actions = document.createElement("div");
      actions.className = "actions";

      // Edit button
      const editButton = document.createElement("button");
      editButton.textContent = "Edit";
      editButton.className = "edit-btn";

      editButton.addEventListener("click", async () => {
        const newTitle = prompt("Enter new title:", task.title);
        if (newTitle && newTitle.trim() !== "") {
          await updateTask(taskId, newTitle.trim(), checkbox.checked);
          loadTasks();
        }
      });

      // Delete button
      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete-btn";

      deleteButton.addEventListener("click", async () => {
        deleteTask(taskId);
      });

      // Add buttons to container
      actions.appendChild(editButton);
      actions.appendChild(deleteButton);

      // Add elements to li
      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(actions);

      list.appendChild(li);
    });
  } catch (err) {
    console.error("Failed to load tasks:", err);
  }
}

// Create new task
async function addTask(event) {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) {
      console.error("Failed to add task");
      return;
    }

    input.value = "";
    await loadTasks();
  } catch (err) {
    console.error("Error while adding task:", err);
  }
}

// Delete task
async function deleteTask(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });

    if (!response.ok) {
      console.error("Failed to delete task");
      return;
    }

    await loadTasks();
  } catch (err) {
    console.error("Error while deleting task:", err);
  }
}

// Update task (title or completed)
async function updateTask(id, title, completed) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, completed }),
    });

    if (!response.ok) {
      console.error("Failed to update task");
    }
  } catch (err) {
    console.error("Error updating task:", err);
  }
}

// Form submit listener
form.addEventListener("submit", addTask);

// Load tasks initially
loadTasks();

// Theme toggle button
const themeBtn = document.getElementById("theme-toggle");

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  // Save preference locally
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");

  themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
});

// Load saved theme on refresh
window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "Light Mode";
  }
});
