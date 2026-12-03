# TaskFlow — Dynamic Productivity Dashboard

A responsive task management dashboard (**TaskFlow**) separated into standalone HTML, CSS, and JavaScript files with client-side persistence, live search, status filtering, and real-time completion statistics.

## Project Structure

```text
Task 2/
├── index.html   # Semantic dashboard markup (header, stats, composer, toolbar, task list)
├── styles.css   # Design tokens (:root variables), component styles, and responsive breakpoints
├── script.js    # Task state management, localStorage persistence, filtering, and DOM updates
└── README.md    # Project documentation
```

## Features & Behavior

Implemented with vanilla HTML, CSS, and JavaScript with no build step or runtime CSS/JS framework dependencies:

- **Dashboard Header & Progress Pill**: Displays the TaskFlow brand mark, subtitle, and a live completion percentage pill (`#header-progress-pill`).
- **Task Statistics Grid**: Three elevated summary cards displaying real-time **Total Tasks** (`#stat-total`), **Pending** (`#stat-pending`), and **Completed** (`#stat-completed`) counts with `tabular-nums`.
- **Add Task Composer (`#add-task-form`)**: Validates non-empty task titles, prepends new tasks with a local `Today, HH:MM` timestamp, saves to `localStorage` (`taskflow_tasks_v1`), and updates the UI.
- **Search & Status Filter Toolbar**:
  - **Search (`#search-task-input`)**: Filters visible tasks case-insensitively by title in real time while preventing form submission reload (`#search-task-form`).
  - **Filter Tabs**: Accessible `role="tablist"` controls (`All`, `Pending`, `Completed`) updating `aria-selected` and `.is-active` states.
- **Task List & Actions (`#task-list`)**:
  - Event delegation handles toggling completion status (`data-action="toggle"`) and deleting tasks (`data-action="delete"`).
  - Escapes task text via `escapeHtml()` before rendering into the DOM.
  - Falls back to 5 default tasks when `localStorage` is empty or unavailable.
- **Contextual Empty State (`#empty-state`)**: Adapts messaging based on whether the full list is empty, a search query returned no matches, or the active filter tab has no tasks.

## Design System

Defined as CSS custom properties in `styles.css`:

- **Light Palette**: Warm paper surfaces (`#FBF9F5`, `#F5F3EF`, `#FFFFFF`), warm terracotta primary actions (`#903F00` / `#B45309`), teal completion accents (`#006A63` / `#99EFE5`), error delete states (`#BA1A1A` / `#FFDAD6`), and subtle outlines (`#DDC1B3`). Reserved dark theme tokens (`--dark-*`) are also defined in `:root`.
- **Typography** (loaded via Google Fonts):
  - `Sora` — display and headline text (`--font-display`, `--font-headline`)
  - `Instrument Sans` — body copy and UI labels (`--font-body`, `--font-label`)
  - `Red Hat Mono` — timestamps and numeric progress indicators (`--font-mono`)
  - `Material Symbols Outlined` — UI icons
- **Responsive Breakpoints**: Mobile-first layout scaling at `640px` (horizontal header, 3-column stats grid, inline composer row, status badges) and `768px` (side-by-side search bar and filter tabs) inside a `56rem` max-width container.

## Previewing Locally

No installation or build tools are required. Open `index.html` directly in a browser, or serve the `Task 2` folder over HTTP:

```powershell
cd "Task 2"
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser. *(Internet access is only required to load Google Fonts and Material Symbols.)*
