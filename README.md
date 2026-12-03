# StudyDesk — College Study Planner

StudyDesk is a responsive, student-focused Study Planner web application built with React and CSS (Tailwind CSS). It helps college students organize coursework, assignments, lab reports, and exam prep in a clean dashboard with full CRUD operations and automatic browser `localStorage` persistence—requiring no backend, database, or API keys.

## Features

- **Complete Task CRUD**:
  - **Create**: Add study tasks with a task title, subject/course, due date, and priority level (`High`, `Medium`, `Low`).
  - **Read**: View all tasks in a clean, structured list showing due-date urgency (`Overdue`, `Due today`, `Due tomorrow`, or upcoming days), subject, and priority.
  - **Update**: Edit any existing task's title, subject, due date, or priority, or toggle completion status between **Pending** and **Completed**.
  - **Delete**: Delete individual tasks or clear all completed tasks with an accessible confirmation dialog.
- **Dashboard Summary Cards**: Real-time summary cards displaying **Total Tasks**, **Pending Tasks** (with high-priority and overdue counts), and **Completed Tasks** (with completion percentage and progress bar).
- **Filtering, Search & Sorting**:
  - Filter tasks by status (**All**, **Pending**, **Completed**).
  - Filter by course/subject from the sidebar or toolbar.
  - Live search across task titles and subjects.
  - Sort tasks by **Due Date**, **Priority**, or **Newest**.
- **Form Validation**: Validates all required fields (`Task Title`, `Subject / Course`, `Due Date`, and `Priority`) with clear, friendly inline messages.
- **Automatic Local Persistence**: Saves all tasks automatically in browser `localStorage` (`studydesk_tasks_v1`) so your schedule remains intact across page refreshes and browser restarts.
- **Responsive Design**: Adapts cleanly from mobile viewports (with a slide-out navigation drawer) to wide desktop monitors.

## Technologies Used

- **React 19** — Functional components, hooks (`useState`, `useEffect`, `useMemo`), and modular architecture
- **TypeScript / JavaScript** — Type-safe state management and utilities compiled by Vite
- **Tailwind CSS v4** — Utility-first responsive styling and custom typography variables
- **Lucide React** — Crisp UI icons for functional affordances
- **Vite** — Fast local development server and production bundler

## Project Structure

```text
src/
├── components/
│   ├── ConfirmDialog.tsx    # Accessible delete/clear confirmation modal
│   ├── Sidebar.tsx          # Responsive navigation and subject filter sidebar
│   ├── SummaryCards.tsx     # Total, Pending, and Completed metric cards
│   ├── TaskFilters.tsx      # Status tabs, live search, subject & sort controls
│   ├── TaskFormModal.tsx    # Reusable Add/Edit modal with field validation
│   ├── TaskItem.tsx         # Individual study task row with toggle & actions
│   └── TaskList.tsx         # Responsive task list with contextual empty states
├── types/
│   └── task.ts              # Task interfaces, enums, and filter types
├── utils/
│   ├── storage.ts           # localStorage read/write and initial sample data
│   └── taskHelpers.ts       # Validation, due-date formatting, and sorting logic
├── App.tsx                  # Root dashboard state and layout
├── index.css                # Tailwind CSS configuration and font setup
└── main.tsx                 # React entry point
```

## How to Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open the local URL printed in your terminal (for example, `http://localhost:3000`).

3. **Build for production**:
   ```bash
   npm run build
   ```
   To preview the production build locally:
   ```bash
   npm run preview
   ```
