# Frontend — MERN To-Do List

A responsive task management application built with React, TypeScript, and Tailwind CSS. It allows authenticated users to organize Personal and Professional tasks, track progress, and manage their daily activities.

## Features

- User registration and login.
- Secure cookie-based authentication.
- Personal and Professional task organization.
- Create, edit, and delete tasks.
- Mark tasks as completed or pending.
- Search tasks.
- Filter tasks by All, Completed, and Pending status.
- Sort tasks using available sorting options.
- Drag-and-drop task reordering.
- Clear completed tasks.
- Dashboard with task progress overview.
- Responsive interface for desktop, tablet, and mobile.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Axios
- React Router
- dnd-kit
- Vitest

## Project Structure

```text
todo-frontend/
├── docs/
│   └── PRD.md
├── public/
├── src/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*The structure above highlights the main project areas; additional configuration and source files may exist.*

## Prerequisites

- Node.js
- npm
- Running instance of the backend API

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/muhammad-arsalan-07/todo-frontend.git
cd todo-frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the frontend root directory:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

| Variable | Required | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Yes for API connectivity | `http://localhost:4000/api` |

Set the URL to the backend API address. For production, configure the production API URL before building the application.

**Note:** Vite embeds environment variables into the frontend bundle at build time. Configure the correct value before running the build command.

### 4. Start the Development Server

```bash
npm run dev
```

The frontend development server is normally available at:

```text
http://localhost:5173
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the production application |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run lint checks |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |

## Backend Integration

The frontend communicates with a separate Express REST API.

- API communication is handled using Axios.
- The API base URL is configured through `VITE_API_BASE_URL`.
- HTTP-only cookie authentication is supported through credential-enabled requests.
- The backend is responsible for authentication, authorization, validation, and persistent data storage.

## Authentication and Security

- Authentication is handled by the backend.
- JWT authentication uses HTTP-only cookies.
- The frontend sends credentials with relevant API requests.
- Authentication secrets must never be stored in frontend environment variables.
- Production deployments should use HTTPS.

## Testing

Run the frontend test suite using:

```bash
npm test
```

For watch mode:

```bash
npm run test:watch
```

## Documentation

For detailed product requirements, application functionality, user interactions, and frontend behavior, see:

- [Frontend Product Requirements Document (PRD)](./docs/PRD.md)

## Project Status

**Completed**

The frontend application is implemented and ready to run with the corresponding backend API.

## License

This project is provided for evaluation and demonstration purposes.