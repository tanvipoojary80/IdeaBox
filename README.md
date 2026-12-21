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

## Features

1. Add new ideas
2. View saved ideas
3. Edit idea title and category
4. Mark ideas as completed
5. Delete ideas
6. Search ideas by title or category
7. Dashboard showing total, new and completed ideas
8. Input validation and error handling

## Application Screenshot

### Idea Management Dashboard

![IdeaBox Dashboard](docs/IdeaBox-screenshot.png)

## Project Structure

    IdeaBox/
    ├── backend/
    │   ├── models/
    │   │   └── Idea.js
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

Create a backend/.env file with:

    MONGO_URI=your_mongodb_atlas_connection_string

Never upload the actual .env file to GitHub.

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

## Project Outcomes

- Implemented four REST API operations.
- Integrated React, Express.js and MongoDB.
- Developed three dynamic dashboard counters.
- Implemented search by title and category.
- Implemented persistent database storage.
- Protected database credentials using environment variables.

## Future Enhancements

- User authentication
- Priority-based idea management
- AI-powered idea suggestions
- Cloud deployment

## Author

**Tanvi C P**

MCA — NMAM Institute of Technology

GitHub: https://github.com/tanvipoojary80
