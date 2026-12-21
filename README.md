
# 💡 IdeaBox — AI-Powered Idea Management System

## Project Description

IdeaBox is a full-stack web application that allows users to capture, organize, search and manage their ideas through an interactive dashboard.

The application is developed using the MERN stack with REST API integration, persistent database storage and Generative AI capabilities.

The AI Idea Assistant uses the Google Gemini API to transform simple ideas into structured project descriptions, suggested features, recommended technology stacks and implementation plans.

## Technologies Used

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| Node.js | Server runtime |
| Express.js | Backend framework |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| Vite | Frontend development tool |
| CSS | User interface styling |
| Google Gemini API | Generative AI integration |
| Git and GitHub | Version control |

## Features

- Add new ideas with titles and categories.
- View saved ideas.
- Edit existing ideas.
- Mark ideas as completed.
- Delete unwanted ideas.
- Search ideas by title or category.
- Dynamic dashboard displaying total, new and completed ideas.
- AI-powered idea generation and enhancement.
- Input validation and error handling.
- Persistent database storage.

## AI Idea Assistant

The AI Idea Assistant helps users develop their initial ideas into structured project plans using the Google Gemini API.

For each idea, the assistant generates:

- An improved project description.
- Five suggested project features.
- A recommended technology stack.
- Five implementation steps.

Users can also regenerate the AI response to explore alternative suggestions.

## Application Screenshots

### 1. IdeaBox Dashboard

![IdeaBox Dashboard](docs/dashboard.png)

### 2. Idea Management

![Idea Management](docs/idea-management.png)

### 3. AI Idea Assistant

![AI Idea Assistant](docs/ai-assistant.png)

### 4. AI-Generated Technology Stack and Implementation Plan

![AI Implementation Plan](docs/ai-implementation.png)

## System Architecture

```text
User
  |
React Frontend
  |
Express.js REST API
  |
Node.js Backend
  |
  |----------------------|
  |                      |
MongoDB Atlas       Google Gemini API
```

The React frontend communicates with the Express backend through REST APIs. MongoDB Atlas stores the user ideas, while the Gemini API generates structured AI recommendations.

## Project Structure

```text
IdeaBox/
├── backend/
│   ├── models/
│   │   └── Idea.js
│   ├── .env.example
│   ├── .gitignore
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── dashboard.png
│   ├── idea-management.png
│   ├── ai-assistant.png
│   └── ai-implementation.png
├── .gitignore
└── README.md
```

## Prerequisites

Before running the application, ensure that you have:

- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/tanvipoojary80/IdeaBox.git
cd IdeaBox
```

### 2. Environment Configuration

Create a `.env` file inside the `backend` folder.

You can use the provided `.env.example` file as a reference.

```env
MONGO_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

The Gemini model can optionally be configured using the `GEMINI_MODEL` environment variable. Use a model supported by your API key.

Never upload the actual `.env` file to GitHub.

### 3. Obtain a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in using your Google account.
3. Create a Gemini API key.
4. Copy the generated API key.
5. Add it to the `backend/.env` file.
6. Restart the backend server.

Keep the API key private and never expose it in the React frontend.

### 4. Start the Backend

Open a terminal from the project root:

```bash
cd backend
npm install
node server.js
```

The backend runs at:

http://localhost:5000

### 5. Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the URL displayed in the terminal, typically:

http://localhost:5173

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ideas | Create a new idea |
| GET | /api/ideas | Retrieve all ideas |
| PUT | /api/ideas/:id | Update an idea or its status |
| DELETE | /api/ideas/:id | Delete an idea |
| POST | /api/ideas/generate | Generate AI-powered project recommendations |

## How the AI Feature Works

1. The user creates an idea with a title and category.
2. The user clicks the AI Assistant button.
3. The frontend sends the idea details to the backend.
4. The backend communicates with the Google Gemini API using the `@google/genai` SDK.
5. Gemini generates structured project recommendations.
6. The backend returns the generated response to the frontend.
7. The AI-generated content is displayed in an interactive modal.

## Security and Error Handling

- Database credentials are stored in environment variables.
- The Gemini API key is managed on the backend.
- Sensitive `.env` files are excluded from Git version control.
- Input validation is implemented.
- Loading states are displayed during AI generation.
- Error messages are displayed when API requests fail.

## Project Outcomes

- Implemented five REST API endpoints, including AI generation.
- Integrated React, Express.js, Node.js and MongoDB Atlas.
- Integrated Google Gemini API for Generative AI capabilities.
- Developed three dynamic dashboard counters.
- Implemented four core CRUD operations.
- Developed search functionality using title and category.
- Generated four structured AI recommendation sections.
- Implemented persistent database storage.
- Added environment-based credential management.

## Future Enhancements

- User authentication and authorization.
- Priority-based idea management.
- Saving AI-generated plans to the database.
- Exporting project plans as PDF documents.
- Cloud deployment.
- Improved mobile responsiveness.

## Conclusion

IdeaBox demonstrates the integration of full-stack web development and Generative AI to solve a practical idea management problem.

The project combines CRUD operations, REST APIs, database connectivity and AI-powered recommendations within a single application.

## Author

**Tanvi C P**

MCA — NMAM Institute of Technology

GitHub: [tanvipoojary80](https://github.com/tanvipoojary80)
