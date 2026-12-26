# Simple Task Management System

A CRUD task manager built for the assignment using React, Node.js, Express and MongoDB.

## Features
- Create tasks with a required title, optional description and status.
- View all tasks on the home page.
- Edit task details and status.
- Delete tasks after confirmation.
- Search tasks and filter by status.
- Backend validation, error handling and automatic created/updated timestamps.

## Requirements
- Node.js 18 or later
- MongoDB local installation or a MongoDB Atlas database
- npm

## Run locally

### 1. Start MongoDB
Start your local MongoDB service, or create a free MongoDB Atlas cluster and copy its connection string.

### 2. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and update `MONGODB_URI` if needed.
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Frontend
Open another terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env` if you want to change the API URL. Then:
```bash
npm run dev
```
Open the local URL printed by Vite (normally `http://localhost:5173`).

## API endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Get all tasks |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

### Example task JSON
```json
{
  "title": "Complete assignment",
  "description": "Finish the CRUD task manager",
  "status": "In Progress"
}
```

## Project structure
```text
task-management-system/
├── backend/
│   ├── src/
│   │   ├── controllers/taskController.js
│   │   ├── models/Task.js
│   │   └── routes/taskRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   └── package.json
└── README.md
```

## Notes
The MongoDB `createdAt` field is generated automatically by Mongoose on the backend. Never commit your real `.env` file or database credentials to GitHub.
