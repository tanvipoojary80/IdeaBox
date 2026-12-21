
import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [search, setSearch] = useState("");

  
  const [editingIdea, setEditingIdea] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [aiIdea, setAiIdea] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState("");
  const aiAbortControllerRef = useRef(null);

 
  const getIdeas = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/ideas"
      );

      if (!response.ok) {
        throw new Error("Failed to load ideas");
      }

      const data = await response.json();
      setIdeas(data);
    } catch (error) {
      console.error("Error getting ideas:", error);
    }
  };

 
  useEffect(() => {
    let ignore = false;

    const loadInitialIdeas = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/ideas");

        if (!response.ok) {
          throw new Error("Failed to load ideas");
        }

        const data = await response.json();
        if (!ignore) {
          setIdeas(data);
        }
      } catch (error) {
        console.error("Error getting ideas:", error);
      }
    };

    loadInitialIdeas();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!aiIdea) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (aiAbortControllerRef.current) {
          aiAbortControllerRef.current.abort();
          aiAbortControllerRef.current = null;
        }
        setAiLoading(false);
        setAiIdea(null);
        setAiResult(null);
        setAiError("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [aiIdea]);

 
  const addIdea = async () => {
    if (!title.trim() || !category.trim()) {
      alert("Please enter idea and category");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/ideas",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            category: category.trim(),
            status: "New",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add idea");
      }

      await getIdeas();

      setTitle("");
      setCategory("");

      alert("Idea added successfully!");
    } catch (error) {
      console.error(error);
      alert("Could not add idea");
    }
  };

  
  const editIdea = (idea) => {
    setEditingIdea(idea);
    setEditTitle(idea.title);
    setEditCategory(idea.category);
  };

  
  const closeEdit = () => {
    if (!savingEdit) {
      setEditingIdea(null);
      setEditTitle("");
      setEditCategory("");
    }
  };

  
  const saveEditedIdea = async () => {
    if (!editingIdea) {
      return;
    }

    if (!editTitle.trim() || !editCategory.trim()) {
      alert("Please fill in both fields");
      return;
    }

    setSavingEdit(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/ideas/${editingIdea._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: editTitle.trim(),
            category: editCategory.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update idea");
      }

      await getIdeas();

      setEditingIdea(null);
      setEditTitle("");
      setEditCategory("");
    } catch (error) {
      console.error(error);
      alert("Could not update idea");
    } finally {
      setSavingEdit(false);
    }
  };

  
  const changeStatus = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/ideas/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "Completed",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to change status");
      }

      await getIdeas();
    } catch (error) {
      console.error(error);
      alert("Could not change status");
    }
  };

  
  const deleteIdea = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/ideas/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete idea");
      }

      await getIdeas();
    } catch (error) {
      console.error(error);
      alert("Could not delete idea");
    }
  };

  const closeAiModal = () => {
    if (aiAbortControllerRef.current) {
      aiAbortControllerRef.current.abort();
      aiAbortControllerRef.current = null;
    }

    setAiLoading(false);
    setAiIdea(null);
    setAiResult(null);
    setAiError("");
  };

  const generateIdeaInsights = async (idea) => {
    if (aiLoading) {
      return;
    }

    if (aiAbortControllerRef.current) {
      aiAbortControllerRef.current.abort();
    }

    const controller = new AbortController();
    aiAbortControllerRef.current = controller;

    setAiIdea(idea);
    setAiResult(null);
    setAiError("");
    setAiLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/ideas/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: idea.title,
            category: idea.category,
          }),
          signal: controller.signal,
        }
      );

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(
          data?.error || "Failed to generate AI suggestions. Please try again."
        );
      }

      if (
        !data ||
        typeof data.improvedDescription !== "string" ||
        !Array.isArray(data.suggestedFeatures) ||
        !Array.isArray(data.techStack) ||
        !Array.isArray(data.implementationSteps)
      ) {
        throw new Error("Received an invalid response format from the server.");
      }

      setAiResult(data);
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }

      console.error("Error generating AI suggestions:", error);
      setAiError(
        error.message ||
          "Could not connect to the AI Assistant service. Please make sure the backend is running."
      );
    } finally {
      if (aiAbortControllerRef.current === controller) {
        aiAbortControllerRef.current = null;
        setAiLoading(false);
      }
    }
  };

 
  const filteredIdeas = ideas.filter((idea) => {
    const searchText = search.toLowerCase().trim();

    return (
      idea.title.toLowerCase().includes(searchText) ||
      idea.category.toLowerCase().includes(searchText)
    );
  });


  const totalIdeas = ideas.length;

  const newIdeas = ideas.filter(
    (idea) => idea.status === "New"
  ).length;

  const completedIdeas = ideas.filter(
    (idea) => idea.status === "Completed"
  ).length;

  return (
    <div className="container">
      <h1>💡 IdeaBox</h1>

      <p>
        A simple place to capture and manage your ideas.
      </p>

      {}
      <div className="form-box">
        <input
          type="text"
          placeholder="What's your idea?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <button
          className="add-btn"
          onClick={addIdea}
        >
          + Add Idea
        </button>
      </div>

      
      <div className="dashboard">
        <div className="dashboard-card">
          <h3>💡 Total Ideas</h3>
          <h2>{totalIdeas}</h2>
        </div>

        <div className="dashboard-card">
          <h3>✨ New Ideas</h3>
          <h2>{newIdeas}</h2>
        </div>

        <div className="dashboard-card">
          <h3>✅ Completed</h3>
          <h2>{completedIdeas}</h2>
        </div>
      </div>

      <h2>My Ideas</h2>

      {}
      <div className="search-box">
        <input
          type="text"
          placeholder="🔍 Search ideas by title or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {}
      <div className="ideas-list">
        {filteredIdeas.length === 0 ? (
          <p className="empty">
            {ideas.length === 0
              ? "No ideas yet. Add your first idea!"
              : "No matching ideas found."}
          </p>
        ) : (
          filteredIdeas.map((idea) => (
            <div
              className="idea-card"
              key={idea._id}
            >
              <h3>💡 {idea.title}</h3>

              <p>
                <strong>Category:</strong>{" "}
                {idea.category}
              </p>

              <span className="status">
                {idea.status}
              </span>

              <div className="buttons">
                <button
                  className="ai-btn"
                  onClick={() => generateIdeaInsights(idea)}
                  disabled={aiLoading}
                >
                  {aiLoading && aiIdea?._id === idea._id
                    ? "Generating..."
                    : "AI Assistant"}
                </button>

                <button
                  className="edit-btn"
                  onClick={() => editIdea(idea)}
                >
                  ✏️ Edit
                </button>

                <button
                  className="complete-btn"
                  onClick={() =>
                    changeStatus(idea._id)
                  }
                >
                  ✓ Complete
                </button>

                <button
                  className="delete-btn"
                  onClick={() =>
                    deleteIdea(idea._id)
                  }
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {}
      {editingIdea && (
        <div className="edit-overlay">
          <div
            className="edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-heading"
          >
            <h2 id="edit-heading">
              ✏️ Edit Idea
            </h2>

            <label htmlFor="edit-title">
              Idea Title
            </label>

            <input
              id="edit-title"
              type="text"
              value={editTitle}
              onChange={(e) =>
                setEditTitle(e.target.value)
              }
            />

            <label htmlFor="edit-category">
              Category
            </label>

            <input
              id="edit-category"
              type="text"
              value={editCategory}
              onChange={(e) =>
                setEditCategory(e.target.value)
              }
            />

            <div className="edit-actions">
              <button
                className="cancel-btn"
                onClick={closeEdit}
                disabled={savingEdit}
              >
                Cancel
              </button>

              <button
                className="save-btn"
                onClick={saveEditedIdea}
                disabled={savingEdit}
              >
                {savingEdit
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {aiIdea && (
        <div
          className="ai-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeAiModal();
            }
          }}
        >
          <div
            className="ai-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-heading"
          >
            <div className="ai-modal-header">
              <div>
                <h2 id="ai-heading">AI Idea Assistant</h2>
                <p className="ai-idea-meta">
                  <strong>{aiIdea.title}</strong> · {aiIdea.category}
                </p>
              </div>

              <button
                type="button"
                className="ai-close-icon"
                onClick={closeAiModal}
                aria-label="Close AI Assistant"
              >
                ×
              </button>
            </div>

            {aiLoading && (
              <div className="ai-loading" role="status" aria-live="polite">
                <div className="ai-spinner" aria-hidden="true" />
                <p>Generating description, features, tech stack, and steps...</p>
              </div>
            )}

            {!aiLoading && aiError && (
              <div className="ai-error" role="alert">
                <p>{aiError}</p>
              </div>
            )}

            {!aiLoading && aiResult && (
              <div className="ai-sections">
                <div className="ai-section">
                  <h3>Improved Description</h3>
                  <p>{aiResult.improvedDescription}</p>
                </div>

                <div className="ai-section">
                  <h3>Suggested Features</h3>
                  <ul className="ai-list">
                    {aiResult.suggestedFeatures.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                </div>

                <div className="ai-section">
                  <h3>Recommended Tech Stack</h3>
                  <ul className="ai-list">
                    {aiResult.techStack.map((tech, index) => (
                      <li key={index}>{tech}</li>
                    ))}
                  </ul>
                </div>

                <div className="ai-section">
                  <h3>Implementation Steps</h3>
                  <ol className="ai-steps">
                    {aiResult.implementationSteps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            <div className="ai-actions">
              {!aiLoading && (aiError || aiResult) && (
                <button
                  type="button"
                  className="save-btn"
                  onClick={() => generateIdeaInsights(aiIdea)}
                  disabled={aiLoading}
                >
                  Regenerate
                </button>
              )}

              <button
                type="button"
                className="cancel-btn"
                onClick={closeAiModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
