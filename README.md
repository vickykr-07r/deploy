# TaskFlow — Mini full-stack task manager

A small local project using HTML, CSS, JavaScript and the built-in Node.js HTTP module. No external dependencies or database setup.

## Run
1. Install Node.js 18 or newer if not already installed.
2. Open this folder in VS Code.
3. In the terminal run `npm start`.
4. Open http://localhost:3000 in your browser. Stop with Ctrl+C.

## Features
Add tasks, mark complete or pending, delete tasks, filter, and view counters. Data is stored in backend/tasks.json and persists after refresh/restart.

## API
- GET /api/tasks — list tasks
- POST /api/tasks — create task with JSON {"title":"Study Java"}
- PATCH /api/tasks/:id — update completion with JSON {"completed":true}
- DELETE /api/tasks/:id — delete task

This is a local learning project, without login, authentication, or a production database. Do not expose it directly to the internet.
