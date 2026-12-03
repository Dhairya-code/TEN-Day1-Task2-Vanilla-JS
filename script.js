(function () {
  'use strict';

  const STORAGE_KEY = 'taskflow_tasks_v1';
  const DEFAULT_TASKS = [
    { id: 't1', title: 'Finalize Q4 onboarding flow', completed: false, createdAt: 'Today, 09:15' },
    { id: 't2', title: 'Audit mobile checkout contrast', completed: true, createdAt: 'Today, 10:30' },
    { id: 't3', title: 'Sync with backend on API pagination', completed: false, createdAt: 'Today, 11:45' },
    { id: 't4', title: 'Publish updated design tokens', completed: true, createdAt: 'Yesterday' },
    { id: 't5', title: 'Review usability test recordings', completed: false, createdAt: 'Yesterday' }
  ];

  let tasks = loadTasks();
  let currentFilter = 'all';
  let searchQuery = '';
  let idCounter = 0;

  const addForm = document.getElementById('add-task-form');
  const newTaskInput = document.getElementById('new-task-input');
  const searchForm = document.getElementById('search-task-form');
  const searchInput = document.getElementById('search-task-input');
  const taskListEl = document.getElementById('task-list');
  const emptyStateEl = document.getElementById('empty-state');
  const emptyTitleEl = document.getElementById('empty-state-title');
  const emptySubtitleEl = document.getElementById('empty-state-subtitle');
  const statTotalEl = document.getElementById('stat-total');
  const statPendingEl = document.getElementById('stat-pending');
  const statCompletedEl = document.getElementById('stat-completed');
  const progressPillEl = document.getElementById('header-progress-pill');
  const filterTabs = document.querySelectorAll('.filter-tab');

  /** Load persisted tasks from localStorage, falling back to default tasks. */
  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      // Sandboxed iframe or storage-restricted fallback
    }
    return DEFAULT_TASKS.slice();
  }

  /** Persist current task list to localStorage when available. */
  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      // Sandboxed iframe or storage-restricted fallback
    }
  }

  /** Format the current local time as "Today, HH:MM". */
  function formatTimeNow() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return 'Today, ' + hh + ':' + mm;
  }

  /** Escape HTML special characters before interpolating user text into markup. */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Update total, pending, completed, and percentage counters. */
  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(function (task) { return task.completed; }).length;
    const pending = total - completed;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

    statTotalEl.textContent = String(total);
    statPendingEl.textContent = String(pending);
    statCompletedEl.textContent = String(completed);
    progressPillEl.textContent = pct + '% done';
  }

  /** Build markup for a single task card. */
  function createTaskMarkup(task) {
    const isDone = Boolean(task.completed);
    const cardClass = isDone ? 'task-card is-completed' : 'task-card';
    const checkIcon = isDone
      ? '<span class="material-symbols-outlined task-check-icon" aria-hidden="true">check</span>'
      : '';
    const badgeId = isDone ? 'badge-status-completed' : 'badge-status-pending';
    const badgeVariant = isDone ? 'success' : 'status';
    const badgeLabel = isDone ? 'Completed' : 'Pending';
    const toggleLabel = isDone ? 'Mark task pending' : 'Mark task completed';

    return (
      '<article data-component-id="card-action" data-component-type="card" data-component-variant="action" data-task-id="' + escapeHtml(task.id) + '" class="' + cardClass + '">' +
        '<div class="task-content">' +
          '<button type="button" data-action="toggle" aria-label="' + toggleLabel + '" aria-pressed="' + (isDone ? 'true' : 'false') + '" class="task-toggle-btn">' +
            checkIcon +
          '</button>' +
          '<div class="task-meta">' +
            '<p class="task-title" data-design-text-token="body-lg">' + escapeHtml(task.title) + '</p>' +
            '<span class="task-timestamp" data-design-text-token="mono-md">' + escapeHtml(task.createdAt || 'Today') + '</span>' +
          '</div>' +
        '</div>' +
        '<footer class="task-actions">' +
          '<span data-component-id="' + badgeId + '" data-component-type="badge" data-component-variant="' + badgeVariant + '" role="status" class="status-badge">' +
            '<span data-design-text-token="label-sm">' + badgeLabel + '</span>' +
          '</span>' +
          '<button data-component-id="button-icon" data-component-type="button" data-component-variant="icon" type="button" data-action="delete" aria-label="Delete task" class="task-delete-btn">' +
            '<span class="material-symbols-outlined delete-icon" aria-hidden="true">delete</span>' +
          '</button>' +
        '</footer>' +
      '</article>'
    );
  }

  /** Render filtered tasks or contextual empty state alongside updated statistics. */
  function renderTasks() {
    updateStats();

    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter(function (task) {
      const matchesFilter =
        currentFilter === 'all' ||
        (currentFilter === 'pending' && !task.completed) ||
        (currentFilter === 'completed' && task.completed);
      const matchesSearch = !query || task.title.toLowerCase().indexOf(query) !== -1;
      return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
      taskListEl.innerHTML = '';
      emptyStateEl.classList.remove('hidden');

      if (tasks.length === 0) {
        emptyTitleEl.textContent = 'Your task list is empty';
        emptySubtitleEl.textContent = 'Add your first task above to start tracking your day.';
      } else if (query) {
        emptyTitleEl.textContent = 'No matching tasks';
        emptySubtitleEl.textContent = 'No tasks matched "' + searchQuery.trim() + '" in this view.';
      } else {
        emptyTitleEl.textContent = 'No ' + currentFilter + ' tasks';
        emptySubtitleEl.textContent = 'Switch filters or add a new task above.';
      }
      return;
    }

    emptyStateEl.classList.add('hidden');
    taskListEl.innerHTML = filtered.map(createTaskMarkup).join('');
  }

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const title = newTaskInput.value.trim();
    if (!title) return;

    tasks.unshift({
      id: 't_' + Date.now() + '_' + (++idCounter),
      title: title,
      completed: false,
      createdAt: formatTimeNow()
    });
    newTaskInput.value = '';
    saveTasks();
    renderTasks();
  });

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
  });

  searchInput.addEventListener('input', function (e) {
    searchQuery = e.target.value;
    renderTasks();
  });

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      currentFilter = tab.getAttribute('data-filter');
      filterTabs.forEach(function (btn) {
        const active = btn === tab;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.classList.toggle('is-active', active);
      });
      renderTasks();
    });
  });

  taskListEl.addEventListener('click', function (e) {
    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const card = actionBtn.closest('[data-task-id]');
    if (!card) return;

    const id = card.getAttribute('data-task-id');
    const action = actionBtn.getAttribute('data-action');

    if (action === 'toggle') {
      tasks = tasks.map(function (task) {
        return task.id === id ? Object.assign({}, task, { completed: !task.completed }) : task;
      });
      saveTasks();
      renderTasks();
    } else if (action === 'delete') {
      tasks = tasks.filter(function (task) { return task.id !== id; });
      saveTasks();
      renderTasks();
    }
  });

  renderTasks();
})();
