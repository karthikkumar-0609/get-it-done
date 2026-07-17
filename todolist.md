# Product Requirements Document: To-Do List Web App  

## Executive Summary  
This project is a cloud-based full-stack To-Do List application aimed at helping users manage tasks with minimal friction. It will allow users to sign in via Google (Firebase OAuth), then create, edit, complete, and schedule tasks. The app will include features like a calendar view, one-click task completion (moving tasks to a “Completed” list), task reminders (via browser notifications), and a dashboard with productivity statistics (e.g. streaks, on-time vs late completions). The frontend will be a React+Tailwind SPA deployed on Vercel; the backend will be a Python FastAPI service (with an async MongoDB ODM) deployed on a cloud PaaS. The system is designed for simple, intuitive use (minimal UI with Anthropic Sans font) while ensuring security, scalability, and accessibility.  

## Vision & Objectives  
- **Vision:** Build a clean, intuitive task management app that helps users **stay organized and productive** without unnecessary complexity. The UI will be minimalistic (light/dark modes, sidebar navigation) and focus users on their tasks. The app will sync seamlessly to the cloud so users can access tasks from anywhere.  
- **Objectives:** Enable users to easily add, update, and remove tasks; mark tasks as done; schedule tasks by date/time; set one reminder per task; and view tasks on a calendar. Provide meaningful analytics (completion streak, average completion time, on-time vs late counts, most productive day/category). Ensure responsive performance, reliable operation under load, and secure data handling.  

## Target Users  
- **Busy Professionals & Students:** People who need to track tasks and deadlines (work projects, assignments).  
- **Habit-Trackers:** Users who want streak counts (e.g. daily meditation or exercise tasks).  
- **General Productivity Seekers:** Anyone wanting a simple, no-frills to-do list with the above features.  
These users expect fast UI interactions (React’s component model) and straightforward UX (Tailwind CSS utility classes for a clean design).  

## Functional Requirements  
1. **User Authentication:** Login/signup via Google OAuth (using Firebase Auth). Users must sign in to access the app.  
2. **Task CRUD:** Each user can Create, Read, Update, and Delete tasks. Each task has:
   - **Title** (string, required)
   - **Description/Notes** (string, optional)
   - **Due date & time** (datetime, optional) – the deadline for the task.
   - **Category** (string, optional) – exactly *one* category per task. The user can pick or create a category (see questions).  
   - **Priority** (enum: High/Medium/Low or numeric) – for sorting.  
   - **Reminder time** (datetime, optional) – exactly one reminder per task. By default it may equal the due time, but users should be able to adjust it.  
   - **Status** (enum: Pending or Completed).  
   - **Recurring type** (enum: none/daily/weekly/monthly). If non-none, there may be an extra field: 
       - For **weekly** recurrence: a day-of-week (0–6) or weekday name.  
       - For **monthly** recurrence: a day-of-month (1–31). In months with fewer days, the system will use the last day.  
3. **Mark Complete:** A button “Complete” on each pending task marks it as completed. This action moves the task to the Completed list (status change, store completed timestamp). If a task is recurring, **the backend will automatically create the next occurrence** when one is completed. For example, a daily task done today will get a copy due tomorrow; a weekly task gets a copy 7 days later; a monthly task moves to the next month (adjusted for month length).  
4. **Edit Completed:** A completed task can be edited and marked back to pending if needed. (Editing flows through the same update API.)  
5. **Search & Filter:** Users can search tasks by text (in title/description) and filter by status (Pending/Completed), due date (today, upcoming, overdue), priority, or category.  
6. **Calendar View:** A monthly calendar (using a library like FullCalendar) shows tasks on their due dates. The calendar is view-only (no drag-and-drop between dates). Clicking a date may show tasks for that day or allow quick task creation.  
7. **Dashboard Widgets:** On a sidebar or dashboard page, display summary counts:
   - Total tasks, Pending tasks, Completed tasks, Overdue tasks, Due today.  
   - Statistics: **Completion Streak** (days in a row with ≥1 completed task), **Average Completion Time** (average time tasks took from creation to completion), **On-Time vs Late Counts** (how many tasks were completed before/after their due date), **Most Productive Day** (weekday with most completions), and **Most Productive Category** (category with most completions). Custom date-range filters should apply to stats (users can pick a range – not just fixed “week/month”).  
8. **Notifications:** Use the browser’s Notification API to fire a reminder at each task’s reminder time (this requires user permission). Reminders will only appear when the browser is open. There is only *one* reminder per task (no multiple alerts).  
9. **Themes:** Support both Light and Dark modes with a user toggle (Tailwind’s dark mode utilities). The user’s choice is saved.  
10. **User Profile/Settings:** Include a profile menu (top-right) showing user info (name/email from Firebase) and theme toggle. Sidebar includes navigation to Task Lists (All/Pending/Completed), Calendar, and Statistics. No complex settings needed beyond theme, display preferences.  
11. **No Trash Bin:** Deleting a task means permanent removal (no trash/recycle bin).  
12. **Recurring Tasks:** Only fixed intervals (daily, weekly, monthly) as above. Custom intervals (e.g. every 10 days) are *not* supported.  
13. **Data Sync:** All user data is synced to the cloud in real-time. If internet is available, tasks automatically save to MongoDB Atlas. (Offline usage is out of scope; assume browser online.)  

## Non-Functional Requirements  
- **Performance:** The UI should be snappy (React client-side updates) and API responses under ~200ms. Use efficient queries and indexes on MongoDB. Cache static assets (e.g. with Vercel CDN).  
- **Scalability:** Backend is stateless; it can be scaled horizontally. Use MongoDB Atlas (auto-scaling clusters) so the DB grows with usage.  
- **Reliability:** Deploy on reputable cloud hosting. Frontend on Vercel (global edge network), backend on a PaaS like Render or Railway (both have reliable uptime). Keep daily DB backups (Atlas has built-in backups).  
- **Security:**  
  - **Authentication/Authorization:** All API endpoints require a valid Firebase JWT in the Authorization header. The backend will verify tokens via Firebase’s Admin SDK.  
  - **Data Security:** Use HTTPS everywhere. Store no sensitive secrets in frontend code; use environment variables for keys (Firebase config, Mongo URI).  
  - **Input Validation:** Backend validates and sanitizes all inputs (use Pydantic models in FastAPI for type-safe data).  
  - **Rate Limiting:** Implement basic rate limiting on critical APIs (e.g. at most 100 requests per minute per user).  
  - **CORS:** Configure CORS to allow only the frontend origin.  
- **Accessibility:** Conform to WCAG 2.1 guidelines. Ensure sufficient color contrast, keyboard navigation (focusable buttons/links), and ARIA labels where needed (e.g. for the calendar). Provide alt text for any non-decorative icons.  
- **Maintainability:** Code should be modular and documented. Use linting (ESLint for JS, flake8/black for Python) and automated formatting.  
- **Monitoring & Logging:** Integrate error logging (e.g. Sentry or log aggregation) on both frontend and backend. Backend logs errors/responses (to STDOUT). Use health check endpoints.  

## Tech Stack  
- **Frontend:** React (latest, hooks-based). **Styling:** Tailwind CSS for a utility-first approach. UI fonts use Anthropic Sans (custom loaded), clean minimalist components.  
- **Backend:** Python 3.11+ with FastAPI (high-performance API framework). FastAPI auto-generates OpenAPI docs and data models via Pydantic.  
- **Database:** MongoDB Atlas (cloud-hosted MongoDB) with an async ODM. We will use **Beanie** (an async Python ODM built on Pydantic). (Beanie lets us define document models similar to Mongoose schemas, but in Python.)  
- **Authentication:** Firebase Authentication (Google sign-in). The frontend uses Firebase JS SDK to handle OAuth; the backend will verify the ID token for each request.  
- **Hosting:**  
  - **Frontend**: Vercel (Hobby plan is free and supports React SPAs). The free Hobby plan allows ~1,000,000 function invocations and modest bandwidth, which suits our frontend needs.  
  - **Backend**: Compare PaaS options:  
    - **Render:** Offers free hosting for web services (including Python). Good reliability and easy SSL.  
    - **Railway:** Provides $5 free credit (30 days) then $1/month minimum, with limited resources. Very easy deploy (git-connected).  
    - **Fly.io:** Usage-based (~$2+/mo) with no more free tier. Good for global apps but complex and more expensive in practice.  
    - **Vercel (Serverless):** Not suitable for Python (Node-only).  
  - Based on these, **Render** or **Railway** is recommended (both support Python, Postgres if needed, etc). Render has a simple free tier for hobby apps, so we may choose Render.  
- **CI/CD:** Use GitHub Actions (or similar) for continuous integration: run tests and lint on each PR. On merge to main, auto-deploy the frontend to Vercel and the backend to the chosen PaaS.  
- **Development Tools:** Node.js/npm for frontend, Python/Poetry or pipenv for backend. Use Prettier/ESLint for JS, black/flake8 for Python.  

## System Architecture  
The high-level architecture is a **client-server model** with clear separation of frontend (React) and backend (FastAPI).  

```mermaid
flowchart LR
  subgraph Client
    BROWSER[Browser (React/Tailwind)]
  end
  subgraph Server
    APISERVER[FastAPI Backend]
    DB[(MongoDB Atlas)]
    FIREBASE[Firebase Auth Service]
  end
  BROWSER -->|HTTPS API calls / Fetch| APISERVER
  APISERVER -->|CRUD Operations| DB
  BROWSER -->|OAuth Redirects| FIREBASE
  APISERVER -->|Token Verification| FIREBASE
```
- **Login flow:** The browser initiates Google sign-in via Firebase SDK. After the user authenticates, Firebase returns an ID token. The frontend sends this token in each API request. The FastAPI server verifies it with Firebase to authenticate the user.  
- **Task operations:** The React UI calls FastAPI endpoints (e.g. `POST /tasks`). FastAPI handles the business logic (create, update, complete tasks) and reads/writes to MongoDB via Beanie.  
- **Data flow:** All task data (pending/completed status) lives in MongoDB Atlas. The client never touches the database directly.  

## Frontend Architecture (React + Tailwind)  
- **Component Structure:** We will use functional React components (with hooks). Key components include: `TaskList`, `TaskForm`, `CalendarView`, `DashboardStats`, `SearchBar`, etc. We’ll use React Router (or a similar routing solution) for navigation between pages (e.g. `/calendar`, `/dashboard`).  
- **State Management:** Use React Context or a lightweight state (e.g. Zustand) to store user and task data globally. Fetch user tasks from backend on load and store in context.  
- **Styling:** Tailwind CSS provides utility classes for layout and styling. We will use Tailwind’s dark mode class prefix (`dark:`) to implement theme switching. The UI will use minimal design and Anthropic Sans for typography.  
- **Calendar UI:** Integrate **FullCalendar React** component for the calendar view. It supports month/week views and is highly customizable (we’ll feed it our tasks as events).  
- **Folder/Sidebar Layout:** A fixed sidebar (left) will list navigation items: All Tasks, Pending, Completed, Calendar, Statistics, Settings. The top bar (right side) shows user info (avatar) and a theme toggle.  
- **Sample Frontend Folder Structure:**  
  ```
  frontend/
    public/          # static assets
    src/
      components/    # React components (TaskCard, Calendar, etc.)
      pages/         # Page-level components (Dashboard, Calendar, Stats, etc.)
      context/       # React contexts (Auth, Tasks)
      services/      # API client (e.g. using fetch or axios)
      styles/        # Tailwind config, global styles
      App.js
      index.js
  ```  

## Backend Architecture (FastAPI + Beanie + MongoDB)  
- **API Layer:** FastAPI app (`main.py`) with routers for tasks and categories. Each endpoint will be an async function returning JSON. We use Pydantic models for request/response validation.  
- **Database Models:** Using Beanie, each collection is a `Document` class (Pydantic-based). For example:  

  ```python
  from beanie import Document
  from pydantic import BaseModel, Field
  from datetime import datetime
  from typing import Optional

  class Task(Document):
      title: str
      description: Optional[str]
      user_id: str          # Firebase UID (string)
      category: Optional[str]
      priority: int = Field(default=0)
      due_date: Optional[datetime]
      reminder_time: Optional[datetime]
      status: str = Field(default="pending")  # or "completed"
      recurring: Optional[str]   # "daily"/"weekly"/"monthly" or None
      recurring_day: Optional[int]  # weekday (0-6) or day-of-month (1-31)
      created_at: datetime = Field(default_factory=datetime.utcnow)
      completed_at: Optional[datetime] = None

  class Category(Document):
      user_id: str
      name: str

  class User(Document):
      firebase_uid: str    # unique ID from Firebase
      name: str
      email: str
      avatar: Optional[str]
      created_at: datetime = Field(default_factory=datetime.utcnow)
  ```  

- **Endpoints:**  
  - **GET /tasks:** Get all tasks for the authenticated user (with optional query params `status`, `search`, `category`, etc.).  
  - **POST /tasks:** Create a new task (expects a JSON payload with `title`, `due_date`, etc.).  
  - **GET /tasks/{taskId}:** Get a single task (maybe not needed if we show all in list).  
  - **PATCH /tasks/{taskId}:** Update task fields (title, description, priority, due_date, etc.).  
  - **PATCH /tasks/{taskId}/complete:** Mark task completed. (Sets `status="completed"`, `completed_at=now`. If `recurring` is set, also **creates a new Task** for the next interval automatically.)  
  - **DELETE /tasks/{taskId}:** Permanently deletes the task.  
  - **GET /categories:** List user’s categories.  
  - **POST /categories:** Create a new category.  
  - **DELETE /categories/{id}:** Delete a category (or set tasks’ category to null).  

- **Sample API Payload (JSON):**  
  ```json
  POST /tasks
  {
    "title": "Buy groceries",
    "description": "Milk, Eggs, Bread",
    "due_date": "2026-08-01T18:00:00Z",
    "reminder_time": "2026-08-01T17:50:00Z",
    "category": "Personal",
    "priority": 1,
    "recurring": "weekly",
    "recurring_day": 2
  }
  ```  
  **Response (201 Created):**  
  ```json
  {
    "id": "64abf54a8e6f0b0012345678",
    "title": "Buy groceries",
    "due_date": "2026-08-01T18:00:00Z",
    "status": "pending",
    ...
  }
  ```  
  (All date-times in ISO 8601.)  

- **Example Database Document (MongoDB JSON):**  
  ```jsonc
  {
    "_id": "64abf54a8e6f0b0012345678",
    "user_id": "firebase-uid-12345",
    "title": "Buy groceries",
    "description": "Milk, Eggs, Bread",
    "due_date": "2026-08-01T18:00:00Z",
    "reminder_time": "2026-08-01T17:50:00Z",
    "category": "Personal",
    "priority": 1,
    "status": "pending",
    "recurring": "weekly",
    "recurring_day": 2,
    "created_at": "2026-07-01T12:00:00Z",
    "completed_at": null
  }
  ```  

- **Database Indexes:**  
  | Collection | Indexed Fields           | Notes                          |
  |------------|--------------------------|--------------------------------|
  | `Task`     | `user_id`, `due_date`    | Filter by user, query by due date range. |
  | `Task`     | `status` (non-unique)    | Filter pending vs completed.   |
  | `Category` | `user_id`, `name` (unique per user) | Ensure fast lookup of a user’s categories. |
  | `User`     | `firebase_uid` (unique)  | Identify users by their Google UID. |

## Key Workflows / Sequence Diagrams  
### 1. Authentication Flow  
```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant F as Firebase Auth
    participant S as FastAPI Server
    U->>B: Click "Login with Google"
    B->>F: Open Google OAuth (redirect)
    F->>B: Returns ID token after user auth
    B->>S: POST /auth/verify with ID token
    S->>F: Verify token via Firebase Admin SDK
    F-->>S: Token valid + user info (email, name, uid)
    S->>DB: (beanie) Find or create User(firebse_uid)
    S-->>B: Return session (e.g. HTTP-only cookie or success)
```

### 2. Task Creation Flow  
```mermaid
sequenceDiagram
    U->>B: Fills "New Task" form and submits
    B->>S: POST /tasks (task data JSON, includes auth token)
    S->>DB: Insert new Task document
    S-->>B: Respond 201 with created task data
    B->>U: Update UI (show new task in list)
```

### 3. Complete Recurring Task Flow  
```mermaid
sequenceDiagram
    U->>B: Click "Complete" on task
    B->>S: PATCH /tasks/{id}/complete
    S->>DB: Update Task.status="completed", set completed_at=now
    alt if task.recurring is set
      S->>DB: Create new Task with same details and due_date += interval
      S-->>B: Return updated old task + new task ID
    else no recurring
      S-->>B: Return updated task only
    end
    B->>U: Update UI (remove from pending list, add to completed list)
```

### 4. Dashboard Stats Calculation (Example)  
- **Completion Streak:** Computed in backend by counting consecutive days up to today where the user completed ≥1 task.  
- **On-Time vs Late:** Backend compares each task’s `completed_at` to `due_date`. For example, a MongoDB aggregation could count `completed_at <= due_date` vs `> due_date`.  
- **Most Productive Day:** Backend groups tasks by weekday of `completed_at` (e.g. using `$dayOfWeek` in MongoDB) and finds the max count.  
- **Average Completion Time:** Calculate average of `(completed_at – created_at)` across tasks.  

No diagram needed here, but these can be done via queries on MongoDB or in-app logic. (For example, MongoDB aggregation pipelines or simple Python loops.)

## System Architecture (Diagram)  
```mermaid
graph TD
    subgraph Browser
      ReactUI([React SPA])
    end
    subgraph Cloud
      AuthService([Firebase Auth])
      APIServer([FastAPI API Service])
      MongoDBAtlas[(MongoDB Atlas Cluster)]
    end
    ReactUI -- HTTPS --> APIServer
    ReactUI -- OAuth --> AuthService
    APIServer -- verify token --> AuthService
    APIServer -- read/write --> MongoDBAtlas
```
- *Frontend* (React/Tailwind) lives on Vercel’s CDN. It talks to *Backend* via HTTPS.  
- *Firebase Auth* is used for login; its SDK runs in the browser. The backend also calls Firebase to verify tokens.  
- *MongoDB Atlas* holds the data; it’s accessed only by the FastAPI service.  

## Detailed Feature Specifications  
- **Task List UI:** Shows pending tasks with title, due time, category, priority. Each task has Edit, Complete, Delete buttons. Completed tasks toggle can view that folder.  
- **Add Task:** A form (modal or page) where user enters title, description, due date/time (via date/time picker), selects one category or “None”, selects priority, sets recurring option (radio button or dropdown), and sets reminder time (via picker).  
- **Edit Task:** Similar form pre-filled. Editing a pending or completed task is allowed. Editing a recurring task should prompt whether to apply change to this occurrence only or all future ones (this needs clarification).  
- **Delete Task:** A warning prompt ("Permanently delete?"). Deletes from the database immediately.  
- **Complete Task:** Moves task to Completed folder. The UI may show a “Completed” tab.  
- **Task Filtering/Search:** At the top of the task list, a text search box and filters (dropdowns or toggles) for status, category, priority, and date-range.  
- **Calendar View:** Monthly calendar with days as cells. Dates with tasks are highlighted. Hovering or clicking a day shows tasks for that day (or takes the user to a list filtered by that date). This is strictly read-only positioning – no drag-and-drop.  
- **Statistics Sidebar:** Accessible under “Statistics”. Shows visuals or lists of:  
  - Completion streak (e.g. “You’ve completed tasks X days in a row!”).  
  - Average completion time (e.g. “Avg. completion: 3h 15m before due”).  
  - On-time vs Late (pie chart or numbers: “70% on-time, 30% late”).  
  - Most productive weekday (e.g. “Tuesday – 12 tasks”).  
  - Most used category (e.g. “Work – 25 tasks”).  
  These stats update as data changes.  

## Non-Functional Details  
- **Performance:** FastAPI + Uvicorn (or Hypercorn) for backend. Use MongoDB indexes on frequent queries (`user_id`, date). Tailwind’s CSS utilities are compiled in build for minimal CSS size.  
- **Accessibility:** Follow [WCAG 2.1](https://www.w3.org/TR/WCAG21/) guidelines. Example checks: All images/icons have `alt` or `aria-label`; color contrast meets minimum (sufficient in both light/dark modes); all features are keyboard-accessible (e.g. tabbing can complete a task). Use semantic HTML.  
- **Security:** See above. Additionally, store only Firebase UID in our DB (no passwords to handle). Keep all secrets (Firebase service account key, Mongo URI) in backend environment variables. Enable CORS only for the deployed frontend domain.  
- **Scalability:** Since MongoDB Atlas is cloud-managed, it can auto-scale compute and storage. The stateless FastAPI can run multiple instances behind a load balancer if needed.  
- **Logging & Monitoring:**  
  - *Backend:* Log all API errors with stack traces; expose `/health` endpoint. Use a logging library (e.g. Python `logging`) to log to STDOUT (captured by host).  
  - *Frontend:* Catch errors in production and report to an analytics service (e.g. Sentry).  
  - *Metrics:* Optionally instrument an uptime monitoring (e.g. Pingdom).  

## Database Schema (Collections/Tables)  

| Collection | Fields (type)                                 | Indexes                  |
|------------|----------------------------------------------|--------------------------|
| **User**   | `_id` (ObjectId, PK)<br>`firebase_uid` (string, unique)<br>`name` (string)<br>`email` (string)<br>`avatar` (string, URL)<br>`created_at` (datetime)  | `firebase_uid` (unique)  |
| **Task**   | `_id` (ObjectId, PK)<br>`user_id` (ObjectId FK to User)<br>`title` (string)<br>`description` (string, optional)<br>`due_date` (datetime, optional)<br>`reminder_time` (datetime, optional)<br>`priority` (int)<br>`category` (string or ref)`<br>`status` (string: "pending"/"completed")<br>`recurring` (string: "daily"/"weekly"/"monthly"/null")<br>`recurring_day` (int: 0–6 or 1–31, optional)<br>`created_at` (datetime)<br>`completed_at` (datetime, null if pending) | Compound: `user_id`, `due_date`<br>`status`         |
| **Category** | `_id` (ObjectId, PK)<br>`user_id` (ObjectId FK)<br>`name` (string)  | Compound: (`user_id`, `name`) unique |

*Example:* A task document as shown above. We use Beanie’s Pydantic models to enforce schema.  

## API Design (Endpoints)  

- **Authentication**  
  - *Verify Token:* (Implicit via dependency in FastAPI). No public `/login` needed; frontend uses Firebase SDK.  
- **Tasks**  
  - `GET /tasks`: Returns all tasks for the user (accepts query params `status`, `search`, `category`, etc.).  
  - `POST /tasks`: Create a task. Body: `{title, description?, due_date?, reminder_time?, priority?, category?, recurring?, recurring_day?}`.  
  - `PATCH /tasks/{id}`: Update fields of a task. Payload can include any updatable field.  
  - `PATCH /tasks/{id}/complete`: Mark as complete. (No body needed.) Returns updated task and possibly the new recurring task.  
  - `DELETE /tasks/{id}`: Delete task.  
- **Categories**  
  - `GET /categories`: List categories.  
  - `POST /categories`: Create category. Body: `{name}`.  
  - `DELETE /categories/{id}`: Delete a category (optional: ask user if tasks should lose category).  

*Sample API JSON (patch complete):*  
```json
PATCH /tasks/64abf54a8e6f0b0012345678/complete
Response:
{
  "id": "64abf54a8e6f0b0012345678",
  "status": "completed",
  "completed_at": "2026-08-01T18:05:00Z",
  "new_task_id": "64abf89b8e6f0b0012345679" // if created
}
```  

## Recurring Tasks Logic  
When a task with `recurring` set is completed, the backend will auto-create a new task as follows:  
- **Daily:** New task with `due_date` = tomorrow at the same time.  
- **Weekly:** New task = one week later, same weekday/time.  
- **Monthly:** New task = same day number next month. *If the month is shorter* (e.g. scheduled 31st but month has 30 days), use the *last day of that month*.  
All other fields (title, etc.) carry over. The streak counter updates because a task was completed each day.  

## Overdue Logic  
A pending task is considered *overdue* if the current date/time is past its `due_date` (and time, if set) and it is not completed. In other words, as soon as the due date/time is exceeded and the task remains “pending”, it is marked overdue. (This logic will be implemented on the backend by comparing `now` vs `due_date`; frontend can also visually highlight overdue tasks.)  

## Testing Strategy  
- **Backend Tests:** Use PyTest (with `pytest-asyncio`) to unit test each FastAPI endpoint and data model. Mock the database (Beanie with a test Mongo instance or use a test collection). Test authentication (mock Firebase verification), input validation, and recurring logic.  
- **Frontend Tests:** Use React Testing Library and Jest. Write unit tests for key components (`TaskForm`, `TaskList`, etc.) and integration tests for flows (e.g. creating a task, marking complete). Optionally, use Cypress for end-to-end tests (automation clicks through the UI).  
- **CI Pipeline:** On each push, run lint and tests (`npm test`, `pytest`). Fail the build on errors. On merging to main, run a production build (`npm run build`) and deploy.  

## CI/CD & Deployment  
- **Frontend (Vercel):** Connect the GitHub repo to Vercel. On every push to `main`, Vercel will build the React app (via `npm run build`) and deploy to a public URL.  
- **Backend (Render or Railway):** Connect the GitHub repo or use CLI. On push to `main`, the service auto-deploys a new Docker (or virtualenv) build. Define environment variables on the platform for `MONGO_URI`, `FIREBASE_CREDENTIALS_JSON` (service account), etc.  
- **Environment Variables:** Store secrets securely:  
  - `MONGO_URI`: MongoDB Atlas connection string.  
  - `FIREBASE_TYPE`, `FIREBASE_PROJECT_ID`, etc.: Firebase service account credentials (for verifying tokens).  
  - `FRONTEND_URL`: e.g. `https://myapp.vercel.app`.  
- **Backup & Sync:** MongoDB Atlas has automated snapshot backups (can restore if needed). For extra safety, we can trigger periodic `mongodump` to cloud storage. Data is always synced in real-time when online (no manual sync required).  

## Security Considerations  
- Verify all JWTs from Firebase. Reject requests with invalid or missing tokens.  
- Ensure HTTPS on frontend and backend (Render comes with free SSL; Vercel is HTTPS by default).  
- Sanitize any user-generated content (though task titles/notes are plain text).  
- Protect against excessive usage (rate-limit endpoints per user IP or token).  
- CORS: Only allow requests from the Vercel-hosted domain (`vercel.app`) and any needed subdomains.  

## Monitoring & Logging  
- **Logging:** Backend logs (info and error level) go to console. Use structured logs (JSON or similar) for errors.  
- **Error Tracking:** Optionally integrate Sentry or LogRocket for uncaught exceptions (backend) and client-side errors (frontend).  
- **Metrics:** Track basic uptime/response metrics via Vercel/Render dashboard. Use health check endpoints (`GET /health`) that return 200 OK.  
- **Alerts:** (Optional) Set up alerts on high error rates or downtime.

## Development Milestones & Timeline  
```mermaid
timeline
    title Development Timeline
    2026-08-01 : Project Kickoff & Detailed Design
    2026-09-01 : Set up CI/CD, Frontend scaffold, Auth integration
    2026-10-01 : Backend scaffold, Task CRUD APIs, Database schema
    2026-11-01 : Recurring tasks logic, Calendar view, Notifications
    2026-12-01 : Dashboard stats, Filters, Polish UI/UX
    2027-01-01 : Testing & QA, Final bug-fixing
    2027-02-01 : Deployment to Production & Launch
```

## Folder Structure (Example)  
```
/frontend
  package.json
  tailwind.config.js
  /src
    index.js
    App.js
    /components
      TaskList.js
      TaskForm.js
      CalendarView.js
      StatsDashboard.js
      ...
    /services
      api.js         # Axios or fetch wrappers
    /styles
      (Tailwind CSS files)
/backend
  requirements.txt
  main.py          # FastAPI app
  /app
    /routers
      tasks.py
      categories.py
    /models
      task.py
      category.py
      user.py
    /services
      auth.py       # Firebase verification
      recurrence.py
  /tests
    test_tasks.py
    test_categories.py
    ...
```

## Acceptance Criteria  
- Users must be able to sign in with Google and not access the app without login.  
- Tasks can be created, viewed, updated, completed, and deleted correctly, respecting all specified fields (date/time, reminder, category, etc.).  
- Completed tasks must move to a Completed list, and editing a completed task works.  
- Calendar shows tasks on correct dates (no drag/drop).  
- Statistics show accurate counts (streak, on-time vs late, etc.) based on task data.  
- Reminders fire as browser notifications at the correct time for each task.  
- Theme toggle correctly switches between light/dark and persists user choice.  
- The UI uses React and Tailwind (checked via build output) and is responsive.  
- All API endpoints validate the Firebase token and return proper errors for unauthorized access.  
- The system handles edge cases (e.g. monthly recurrences on short months).  
- Performance: typical page loads under 1 second; API endpoints respond <200ms under normal load.  
- Security: No vulnerabilities like XSS or SQL injection (Mongo queries only via ODM). HTTPS and CORS rules in place.  
- The app is deployed: frontend accessible at its Vercel URL, backend at its hosting URL. Health checks pass.  

## References  
- React docs: *“React lets you build user interfaces out of individual pieces called components.”*  
- Tailwind CSS: *“Utility-first CSS framework”* for rapid UI development (supports easy dark mode with `dark:` prefix).  
- FastAPI docs: *“FastAPI is a modern, fast (high-performance) web framework for building APIs with Python”*.  
- Beanie ODM: *“Beanie is an asynchronous Python ODM for MongoDB. Data models are based on Pydantic.”*  
- Firebase Auth: *“Firebase Authentication provides ... backend services, easy-to-use SDKs,... it leverages OAuth2.0... and can be easily integrated with your custom backend.”*  
- FullCalendar: *“FullCalendar provides a highly performant React component that accepts JSX for rendering nested content.”*  
- Render hosting: *“You can deploy certain Render service types free of charge: Web services (web apps in Node.js, Python, Rails, etc.), [and] Render Postgres databases”*.  
- Railway hosting: *“Free: Start with a 30-day free trial with $5 credits, then $1 per month; Up to 1 vCPU/0.5GB RAM per service”*.  
- Fly.io changes: *“The free tier disappeared for new accounts... Machines bill by the second.”* (Fly.io is now pay-as-you-go only).  
- Vercel Hobby plan: *“Function Invocations: First 1,000,000; Active CPU: 4 CPU-hrs; Provisioned Memory: 360 GB-hrs.”* (free for personal projects).  
- Recurring logic: *“If the task is set for the 31st, and the month has 30, 29 or 28 days, use the last available day of that month.”*  
- Accessibility: *“WCAG 2.1 covers a wide range of recommendations for making web content more accessible.”*  

## Questions / Clarifications Needed  
1. **Overdue Logic:** Should a task be considered overdue *immediately after its due date/time passes*, or only at end-of-day? (E.g. if due at 3pm, is it overdue at 3:01pm that same day?)  
2. **Reminder Timing:** Do reminders always fire at the task’s specified reminder time, or should we allow a user-selected offset (like “15 minutes before due”)? In other words, is the reminder time absolute or relative?  
3. **Recurring Tasks – Auto-Schedule:** When a recurring task is marked complete, should the next occurrence be created automatically by the system (we assume yes), or only when the user re-enters it?  
4. **Editing Recurring Tasks:** If the user edits a recurring task’s details (e.g. changes title or due date), should the change apply only to this one occurrence, to all future occurrences, or should the user be asked each time?  
5. **Categories:** Should categories be user-defined (any name) or is there a fixed set of categories? Can users create and rename categories arbitrarily?  

Please confirm or clarify these points so we can finalize the design.