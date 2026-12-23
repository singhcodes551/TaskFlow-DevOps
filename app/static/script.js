/* TaskFlow — Frontend Application Script
 *
 * Uses temporary in-memory mock data until Member 1 finalizes the Flask API contract.
 * When the backend contract is ready, replace only the methods inside `taskService`
 * with `fetch()` calls to the confirmed endpoints.
 */

"use strict";

// ---------------------------------------------------------------------------
// Temporary Mock Data Service (to be swapped for Flask API in Phase 4)
// ---------------------------------------------------------------------------
const taskService = {
  _nextId: 4,
  _tasks: [
    {
      id: 1,
      title: "Finalize REST API contract",
      description: "Confirm endpoint URLs and JSON schema with Member 1.",
      completed: false,
    },
    {
      id: 2,
      title: "Build responsive TaskFlow dashboard",
      description: "Create HTML, CSS, and Bootstrap 5 layout for desktop and mobile.",
      completed: true,
    },
    {
      id: 3,
      title: "Prepare Dockerfile and CI checks",
      description: "Coordinate with Member 4 once frontend and backend are integrated.",
      completed: false,
    },
  ],

  getAll() {
    return this._tasks.map((task) => ({ ...task }));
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
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function updateSummaryCounts() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  elements.totalCount.textContent = total;
  elements.pendingCount.textContent = pending;
  elements.completedCount.textContent = completed;
}

function createTaskItemElement(task) {
  const li = document.createElement("li");
  li.className = `list-group-item task-item d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2${
    task.completed ? " is-completed" : ""
  }`;
  li.dataset.taskId = String(task.id);

  const safeTitle = escapeHtml(task.title);
  const safeDescription = task.description ? escapeHtml(task.description) : "";
  const statusClass = task.completed ? "status-badge-completed" : "status-badge-pending";
  const statusLabel = task.completed ? "Completed" : "Pending";

  li.innerHTML = `
    <div class="d-flex align-items-start gap-3 flex-grow-1 min-w-0">
      <input
        class="form-check-input task-checkbox flex-shrink-0"
        type="checkbox"
        aria-label="Mark '${safeTitle}' as ${task.completed ? "pending" : "completed"}"
        ${task.completed ? "checked" : ""}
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

function renderTasks() {
  elements.taskList.innerHTML = "";
  updateSummaryCounts();

  if (state.tasks.length === 0) {
    elements.emptyState.classList.remove("d-none");
    return;
  }

  elements.emptyState.classList.add("d-none");
  const fragment = document.createDocumentFragment();
  state.tasks.forEach((task) => fragment.appendChild(createTaskItemElement(task)));
  elements.taskList.appendChild(fragment);
}

function loadTasks() {
  state.tasks = taskService.getAll();
  renderTasks();
}

document.addEventListener("DOMContentLoaded", loadTasks);
