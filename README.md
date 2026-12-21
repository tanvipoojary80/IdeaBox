# 💡 IdeaBox — MERN Stack Project

## Project Description

IdeaBox is a full-stack web application that allows users to capture, organize, search and manage their ideas through an interactive dashboard.

It is developed using the MERN stack with REST API integration and persistent database storage.

## Technologies Used

- MongoDB Atlas — Database
- Mongoose — Database modeling
- Express.js — Backend framework
- React.js — Frontend
- Node.js — Server runtime
- Vite — Frontend development tool
- CSS — User interface styling
- Google Gemini API (`@google/genai`) — Generative AI integration

## Features

1. Add new ideas
2. View saved ideas
3. Edit idea title and category
4. Mark ideas as completed
5. Delete ideas
6. Search ideas by title or category
7. Dashboard showing total, new and completed ideas
8. AI Idea Assistant (generates an improved description, 5 suggested features, recommended tech stack, and 5 implementation steps using Gemini)
9. Input validation and error handling

## Application Screenshot

### Idea Management Dashboard

![IdeaBox Dashboard](docs/IdeaBox-screenshot.png)

## Project Structure

    IdeaBox/
    ├── backend/
    │   ├── models/
    │   │   └── Idea.js
    │   ├── .env.example
    │   ├── server.js
    │   └── package.json
    ├── frontend/
    │   ├── src/
    │   │   ├── App.jsx
    │   │   ├── App.css
    │   │   └── index.css
    │   └── package.json
    ├── docs/
    │   └── IdeaBox-screenshot.png
    ├── .gitignore
    └── README.md

## Environment Configuration

Create a `backend/.env` file (you can copy `backend/.env.example`) with:

    MONGO_URI=your_mongodb_atlas_connection_string
    GEMINI_API_KEY=your_gemini_api_key

Optional: you can also set `GEMINI_MODEL=gemini-3.1-flash-lite` (otherwise the backend defaults to `gemini-3.1-flash-lite` with automatic Flash model fallback).

Never upload the actual `.env` file to GitHub. Both `.gitignore` and `backend/.gitignore` exclude `.env` from version control.

### How to Obtain and Configure a Gemini API Key

1. Open [Google AI Studio](https://aistudio.google.com/) and sign in with your Google account.
2. Click **Get API key** (or **Create API key**), choose or create a Google Cloud project, and copy the generated key.
3. Open `backend/.env` and paste your key as the value of `GEMINI_API_KEY`:

       GEMINI_API_KEY=your_actual_api_key_here

4. Save `backend/.env` and restart the backend server (`node server.js`) so it loads the updated environment variable.
5. Keep your key private on the server side only — never put `GEMINI_API_KEY` inside the React frontend.

## How to Run

### Backend

Open a terminal from the project root:

    cd backend
    npm install
    node server.js

The backend runs at:
http://localhost:5000

### Frontend

Open another terminal from the project root:

    cd frontend
    npm install
    npm run dev

Open the URL displayed in the terminal, typically:
http://localhost:5173

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ideas | Create an idea |
| GET | /api/ideas | Retrieve all ideas |
| PUT | /api/ideas/:id | Update idea or status |
| DELETE | /api/ideas/:id | Delete an idea |
| POST | /api/ideas/generate | Generate AI description, 5 features, tech stack, and 5 implementation steps for an idea |

## Project Outcomes

- Implemented five REST API endpoints including Gemini AI generation.
- Integrated React, Express.js, MongoDB, and the official `@google/genai` SDK.
- Developed three dynamic dashboard counters.
- Implemented search by title and category.
- Added an AI Idea Assistant modal with loading state, structured sections, and error handling.
- Implemented persistent database storage.
- Protected database and API credentials using server-side environment variables.

## Future Enhancements

- User authentication
- Priority-based idea management
- Saving AI-generated plans directly to ideas
- Cloud deployment

## Author

**Tanvi C P**

MCA — NMAM Institute of Technology

GitHub: https://github.com/tanvipoojary80
