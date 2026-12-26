/* TaskFlow — Frontend Application Script
 *
 * Connected to Member 1's Flask REST API (/api/tasks).
 */

"use strict";

// ---------------------------------------------------------------------------
// REST API Task Service (matches Member 1's Flask API contract)
// ---------------------------------------------------------------------------
const API_BASE_URL = "/api/tasks";

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data && data.error ? data.error : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

const taskService = {
  async getAll() {
    return apiRequest(API_BASE_URL);
  },

  async create({ title, description }) {
    return apiRequest(API_BASE_URL, {
      method: "POST",
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
      }),
    });
  },

  async update(id, updates) {
    const payload = {};
    if (typeof updates.title === "string") {
      payload.title = updates.title.trim();
    }
    if (typeof updates.description === "string") {
      payload.description = updates.description.trim();
    }
    if (typeof updates.status === "string") {
      payload.status = updates.status;
    }

    return apiRequest(`${API_BASE_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async markComplete(id) {
    return apiRequest(`${API_BASE_URL}/${id}/complete`, {
      method: "PATCH",
    });
  },

  async toggleComplete(id, isCurrentlyCompleted) {
    if (!isCurrentlyCompleted) {
      return this.markComplete(id);
    }
    return this.update(id, { status: "pending" });
  },

  async remove(id) {
    return apiRequest(`${API_BASE_URL}/${id}`, {
      method: "DELETE",
    });
  },
};

// ---------------------------------------------------------------------------
// Application State & DOM Elements
// ---------------------------------------------------------------------------
const state = {
  tasks: [],
  currentFilter: "all",
};

const elements = {
  alertContainer: document.getElementById("alertContainer"),
  totalCount: document.getElementById("totalCount"),
  pendingCount: document.getElementById("pendingCount"),
  completedCount: document.getElementById("completedCount"),
  addTaskForm: document.getElementById("addTaskForm"),
  taskTitle: document.getElementById("taskTitle"),
  taskDescription: document.getElementById("taskDescription"),
  taskList: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  emptyStateTitle: document.getElementById("emptyStateTitle"),
  emptyStateMessage: document.getElementById("emptyStateMessage"),
  filterButtons: document.querySelectorAll(".filter-btn"),
  editTaskModalEl: document.getElementById("editTaskModal"),
  editTaskForm: document.getElementById("editTaskForm"),
  editTaskId: document.getElementById("editTaskId"),
  editTaskTitle: document.getElementById("editTaskTitle"),
  editTaskDescription: document.getElementById("editTaskDescription"),
};

// ---------------------------------------------------------------------------
// Helpers & Rendering
// ---------------------------------------------------------------------------
const HTML_ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

let alertTimerId = null;

function showAlert(message, type = "success") {
  if (alertTimerId) {
    clearTimeout(alertTimerId);
    alertTimerId = null;
  }

  const safeType = type === "danger" ? "danger" : "success";
  const iconClass = safeType === "danger" ? "bi-exclamation-circle" : "bi-check-circle";
  elements.alertContainer.innerHTML = `
    <div class="alert alert-${safeType} alert-dismissible fade show d-flex align-items-center gap-2 mb-0" role="alert">
      <i class="bi ${iconClass}" aria-hidden="true"></i>
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;

  alertTimerId = setTimeout(() => {
    const alertEl = elements.alertContainer.querySelector(".alert");
    if (alertEl) {
      alertEl.classList.remove("show");
      setTimeout(() => {
        elements.alertContainer.innerHTML = "";
      }, 150);
    }
  }, 3500);
}

function updateSummaryCounts() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((task) => task.status === "completed").length;
  const pending = total - completed;

  elements.totalCount.textContent = total;
  elements.pendingCount.textContent = pending;
  elements.completedCount.textContent = completed;
}

function createTaskItemElement(task) {
  const isCompleted = task.status === "completed";
  const li = document.createElement("li");
  li.className = `list-group-item task-item d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2${
    isCompleted ? " is-completed" : ""
  }`;
  li.dataset.taskId = String(task.id);

  const safeTitle = escapeHtml(task.title);
  const safeDescription = task.description ? escapeHtml(task.description) : "";
  const statusClass = isCompleted ? "status-badge-completed" : "status-badge-pending";
  const statusLabel = isCompleted ? "Completed" : "Pending";

  li.innerHTML = `
    <div class="d-flex align-items-start gap-3 flex-grow-1 min-w-0">
      <input
        class="form-check-input task-checkbox flex-shrink-0"
        type="checkbox"
        aria-label="Mark '${safeTitle}' as ${isCompleted ? "pending" : "completed"}"
        ${isCompleted ? "checked" : ""}
        data-action="toggle"
      >
      <div class="min-w-0">
        <div class="task-title">${safeTitle}</div>
        ${safeDescription ? `<div class="task-description mt-1">${safeDescription}</div>` : ""}
      </div>
    </div>
    <div class="task-meta d-flex align-items-center gap-2 flex-shrink-0">
      <span class="status-badge ${statusClass}">${statusLabel}</span>
      <div class="task-actions d-flex align-items-center gap-1">
        <button
          type="button"
          class="btn btn-outline-secondary"
          data-action="edit"
          aria-label="Edit '${safeTitle}'"
          title="Edit task"
        >
          <i class="bi bi-pencil"></i>
          <span class="d-none d-md-inline ms-1">Edit</span>
        </button>
        <button
          type="button"
          class="btn btn-outline-danger"
          data-action="delete"
          aria-label="Delete '${safeTitle}'"
          title="Delete task"
        >
          <i class="bi bi-trash"></i>
          <span class="d-none d-md-inline ms-1">Delete</span>
        </button>
      </div>
    </div>
  `;

  return li;
}

function getFilteredTasks() {
  if (state.currentFilter === "pending") {
    return state.tasks.filter((task) => task.status !== "completed");
  }
  if (state.currentFilter === "completed") {
    return state.tasks.filter((task) => task.status === "completed");
  }
  return state.tasks;
}

function updateEmptyStateMessage() {
  if (state.tasks.length === 0) {
    elements.emptyStateTitle.textContent = "No tasks yet";
    elements.emptyStateMessage.textContent =
      "Add your first task using the form above to get started.";
    return;
  }

  if (state.currentFilter === "pending") {
    elements.emptyStateTitle.textContent = "No pending tasks";
    elements.emptyStateMessage.textContent = "Everything is completed. Great work!";
    return;
  }

  if (state.currentFilter === "completed") {
    elements.emptyStateTitle.textContent = "No completed tasks yet";
    elements.emptyStateMessage.textContent =
      "Check off a task to move it into your completed list.";
    return;
  }

  elements.emptyStateTitle.textContent = "No tasks found";
  elements.emptyStateMessage.textContent = "Try switching filters or add a new task.";
}

function renderTasks() {
  elements.taskList.innerHTML = "";
  updateSummaryCounts();

  const visibleTasks = getFilteredTasks();
  if (visibleTasks.length === 0) {
    updateEmptyStateMessage();
    elements.emptyState.classList.remove("d-none");
    return;
  }

  elements.emptyState.classList.add("d-none");
  const fragment = document.createDocumentFragment();
  visibleTasks.forEach((task) => fragment.appendChild(createTaskItemElement(task)));
  elements.taskList.appendChild(fragment);
}

async function handleAddTask(event) {
  event.preventDefault();

  const title = elements.taskTitle.value.trim();
  const description = elements.taskDescription.value.trim();

  if (!title) {
    elements.taskTitle.classList.add("is-invalid");
    elements.taskTitle.focus();
    showAlert("Task title is required.", "danger");
    return;
  }

  elements.taskTitle.classList.remove("is-invalid");
  const submitBtn = elements.addTaskForm.querySelector("button[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = true;
  }

  try {
    await taskService.create({ title, description });
    elements.addTaskForm.reset();
    await loadTasks();
    showAlert("Task added successfully.", "success");
  } catch (error) {
    showAlert(error.message || "Unable to add task. Please try again.", "danger");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
    }
  }
}

async function loadTasks() {
  try {
    state.tasks = await taskService.getAll();
    renderTasks();
  } catch (error) {
    showAlert(error.message || "Unable to load tasks. Please try again.", "danger");
  }
}

let editTaskModal = null;

function handleTaskListClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) {
    return;
  }

  const listItem = target.closest(".task-item");
  if (!listItem) {
    return;
  }

  const taskId = Number(listItem.dataset.taskId);
  const action = target.dataset.action;

  if (action === "toggle") {
    handleToggleTask(taskId);
  } else if (action === "edit") {
    openEditModal(taskId);
  } else if (action === "delete") {
    handleDeleteTask(taskId);
  }
}

async function handleToggleTask(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) {
    showAlert("Task not found.", "danger");
    return;
  }

  try {
    const updated = await taskService.toggleComplete(taskId, task.status === "completed");
    await loadTasks();
    showAlert(
      updated.status === "completed" ? "Task marked as completed." : "Task marked as pending.",
      "success"
    );
  } catch (error) {
    showAlert(error.message || "Unable to update task status.", "danger");
  }
}

function openEditModal(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) {
    showAlert("Task not found.", "danger");
    return;
  }

  elements.editTaskId.value = String(task.id);
  elements.editTaskTitle.value = task.title;
  elements.editTaskDescription.value = task.description || "";
  elements.editTaskTitle.classList.remove("is-invalid");

  if (!editTaskModal && window.bootstrap) {
    editTaskModal = new window.bootstrap.Modal(elements.editTaskModalEl);
  }
  if (editTaskModal) {
    editTaskModal.show();
  }
}

async function handleEditTaskSubmit(event) {
  event.preventDefault();

  const taskId = Number(elements.editTaskId.value);
  const title = elements.editTaskTitle.value.trim();
  const description = elements.editTaskDescription.value.trim();

  if (!title) {
    elements.editTaskTitle.classList.add("is-invalid");
    elements.editTaskTitle.focus();
    return;
  }

  elements.editTaskTitle.classList.remove("is-invalid");
  const submitBtn = elements.editTaskForm.querySelector("button[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = true;
  }

  try {
    await taskService.update(taskId, { title, description });
    if (editTaskModal) {
      editTaskModal.hide();
    }
    await loadTasks();
    showAlert("Task updated successfully.", "success");
  } catch (error) {
    showAlert("Unable to update task. Please try again.", "danger");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
    }
  }
}

async function handleDeleteTask(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  const label = task ? `"${task.title}"` : "this task";
  if (!window.confirm(`Are you sure you want to delete ${label}?`)) {
    return;
  }

  try {
    await taskService.remove(taskId);
    await loadTasks();
    showAlert("Task deleted.", "success");
  } catch (error) {
    showAlert("Unable to delete task. Please try again.", "danger");
  }
}

function handleFilterClick(event) {
  const filter = event.currentTarget.dataset.filter;
  if (!filter || filter === state.currentFilter) {
    return;
  }

  state.currentFilter = filter;
  elements.filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
  renderTasks();
}

function bindEvents() {
  elements.addTaskForm.addEventListener("submit", handleAddTask);
  elements.taskTitle.addEventListener("input", () => {
    if (elements.taskTitle.value.trim()) {
      elements.taskTitle.classList.remove("is-invalid");
    }
  });
  elements.taskList.addEventListener("click", handleTaskListClick);
  elements.editTaskForm.addEventListener("submit", handleEditTaskSubmit);
  elements.editTaskTitle.addEventListener("input", () => {
    if (elements.editTaskTitle.value.trim()) {
      elements.editTaskTitle.classList.remove("is-invalid");
    }
  });
  elements.editTaskModalEl.addEventListener("shown.bs.modal", () => {
    elements.editTaskTitle.focus();
  });
  elements.filterButtons.forEach((btn) => {
    btn.addEventListener("click", handleFilterClick);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  loadTasks();
});
