# Frontend — MERN To-Do List

A modern, responsive To-Do List application frontend built with **React 19, TypeScript, Vite, and Tailwind CSS v4**.

This repository contains the frontend application only. The backend is maintained separately and communicates with the frontend through a REST API.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Axios
- React Router
- dnd-kit (drag and drop)
- Vitest (testing)

## Prerequisites

Before getting started, make sure you have:

- [Node.js](https://nodejs.org/) 20 or later
- npm
- A running instance of the Todo Backend

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/muhammad-arsalan-07/todo-frontend.git
```

### 2. Navigate to the project directory

```bash
cd todo-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file from the example:

**macOS / Linux:**

```bash
cp .env.example .env
```

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure the backend API URL:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

Make sure the backend is running and its configured port matches this URL.

### 5. Start the development server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Runs TypeScript checks and creates a production build |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | Checks TypeScript types |
| `npm run lint` | Runs ESLint |
| `npm run format` | Formats the code |
| `npm run test` | Runs tests with Vitest |

## Environment Configuration

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend REST API | `http://localhost:4000/api` |

The API base URL is configured centrally in:

```text
src/services/api.ts
```

**Important:** Vite embeds `VITE_*` environment variables into the frontend at build time. If you change environment variables, restart the development server or rebuild the application.

## Production Build

To create an optimized production build:

```bash
npm run build
```

The generated files will be available in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

The preview server normally runs at:

```text
http://localhost:4173
```

Make sure the backend allows the frontend origin through its CORS configuration.

For production deployment, configure `VITE_API_BASE_URL` with your production backend API URL before running the build.

## Features

### Authentication

- User registration and login
- Session management using HTTP-only cookies
- Protected routes
- Automatic handling of unauthorized API responses

### Task Management

- Create, edit, complete, and delete tasks
- Separate Personal and Professional task lists
- Clear completed tasks
- Set due dates for tasks

### Search, Filters, and Sorting

- Debounced task search
- Filter tasks by All, Pending, and Completed
- Multiple sorting options
- Reset search, status, and sorting preferences

### Drag and Drop

- Reorder tasks using drag and drop
- Mouse, touch, and keyboard support
- Task reordering is available when using My order sorting, with no active search and the All status filter

### Dashboard

- Overview of task statistics
- Task counts and progress information

## Application Routes

| Route | Description | Access |
|---|---|---|
| `/signup` | User registration | Public |
| `/login` | User login | Public |
| `/` | Personal and Professional task lists | Protected |
| `/dashboard` | Task statistics and overview | Protected |

## Authentication and Security

The frontend uses HTTP-only cookies for authentication.

- Authentication tokens are not stored in `localStorage` or `sessionStorage`.
- The frontend does not read authentication tokens directly.
- Axios requests use `withCredentials: true` to send cookies.
- The backend manages authentication and session validation.
- Unauthorized API responses are handled globally and redirect users to the login page.

For production, the backend should use secure cookies over HTTPS. Secure cookies will not normally be sent over plain HTTP, so production deployments must use HTTPS.

## Styling

The application uses **Tailwind CSS v4** with the Vite plugin.

- Global styles and design tokens are maintained in `src/styles/global.css`.
- Component styling primarily uses Tailwind utility classes.
- No separate Tailwind configuration or PostCSS configuration is required.

## Testing

Run frontend tests using:

```bash
npm run test
```

The frontend tests cover utility and other frontend-specific behavior. API and backend behavior are tested in the backend repository.

## Troubleshooting

### 1. API Connection Errors

- Make sure the backend server is running.
- Verify `VITE_API_BASE_URL` in your `.env` file.
- Confirm that the API URL ends with `/api`.

### 2. CORS Errors

- Check the backend's `CLIENT_ORIGIN` configuration.
- Make sure the frontend origin is allowed.
- For local development, the frontend normally runs on port `5173`.
- For preview builds, the default port is `4173`.

### 3. Login or Session Issues

- Check that the backend is running and authentication cookies are enabled.
- Verify that Axios requests include credentials.
- Check the backend cookie configuration, especially when using HTTPS or a production domain.

### 4. Drag-and-Drop Handles Are Not Visible

Task reordering is only available when:

- Sorting is set to My order.
- No search query is active.
- Status is set to All.

## Project Notes

This repository is responsible only for the frontend application. Backend APIs, database operations, authentication validation, and server-side business logic are maintained separately.