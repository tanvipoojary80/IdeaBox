const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { GoogleGenAI, Type } = require("@google/genai");

const Idea = require("./models/Idea");

const app = express();
const PORT = process.env.PORT || 5000;
const FALLBACK_GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
];
const CONFIGURED_GEMINI_MODEL = process.env.GEMINI_MODEL
  ? process.env.GEMINI_MODEL.trim()
  : "";

app.use(cors());
app.use(express.json());


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((error) => console.error("MongoDB connection error:", error.message));

mongoose.connection.on("error", (error) => {
  console.error("MongoDB runtime error:", error.message);
});


app.get("/", (req, res) => {
  res.send("IdeaBox Server is Running!");
});


app.post("/api/ideas", async (req, res) => {
  try {
    const { title, category, status } = req.body || {};

    if (
      typeof title !== "string" ||
      typeof category !== "string" ||
      !title.trim() ||
      !category.trim()
    ) {
      return res.status(400).json({
        error: "Both idea title and category are required.",
      });
    }

    const idea = new Idea({
      title: title.trim(),
      category: category.trim(),
      status: typeof status === "string" && status.trim() ? status.trim() : "New",
    });

    await idea.save();
    return res.status(201).json(idea);
  } catch (error) {
    console.error("Error creating idea:", error.message);
    return res.status(500).json({ error: "Failed to create idea." });
  }
});


app.get("/api/ideas", async (req, res) => {
  try {
    const ideas = await Idea.find();
    return res.json(ideas);
  } catch (error) {
    console.error("Error fetching ideas:", error.message);
    return res.status(500).json({ error: "Failed to load ideas." });
  }
});


app.put("/api/ideas/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid idea ID." });
    }

    const idea = await Idea.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after" }
    );

    if (!idea) {
      return res.status(404).json({ error: "Idea not found." });
    }

    return res.json(idea);
  } catch (error) {
    console.error("Error updating idea:", error.message);
    return res.status(500).json({ error: "Failed to update idea." });
  }
});


app.delete("/api/ideas/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid idea ID." });
    }

    const deleted = await Idea.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Idea not found." });
    }

    return res.json({ message: "Idea deleted" });
  } catch (error) {
    console.error("Error deleting idea:", error.message);
    return res.status(500).json({ error: "Failed to delete idea." });
  }
});


const aiResponseSchema = {
  type: Type.OBJECT,
  properties: {
    improvedDescription: {
      type: Type.STRING,
      description: "A clear, improved 2 to 3 sentence description of the idea.",
    },
    suggestedFeatures: {
      type: Type.ARRAY,
      description: "Exactly five practical, distinct features for the idea.",
      items: { type: Type.STRING },
    },
    techStack: {
      type: Type.ARRAY,
      description: "Four to six recommended technologies with brief roles (e.g. 'Frontend: React.js').",
      items: { type: Type.STRING },
    },
    implementationSteps: {
      type: Type.ARRAY,
      description: "Exactly five simple, sequential implementation steps.",
      items: { type: Type.STRING },
    },
  },
  required: [
    "improvedDescription",
    "suggestedFeatures",
    "techStack",
    "implementationSteps",
  ],
};


function cleanStringList(list, limit) {
  if (!Array.isArray(list)) {
    return [];
  }

  const cleaned = list
    .filter((item) => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());

  return typeof limit === "number" ? cleaned.slice(0, limit) : cleaned;
}


function mapGeminiError(error) {
  const status = error?.status;
  const message = typeof error?.message === "string" ? error.message : "";
  const lowerMessage = message.toLowerCase();

  if (
    status === 429 ||
    lowerMessage.includes("429") ||
    lowerMessage.includes("resource_exhausted") ||
    lowerMessage.includes("rate limit") ||
    lowerMessage.includes("quota")
  ) {
    return {
      statusCode: 429,
      error: "Gemini API rate limit or quota exceeded. Please wait a moment and try again.",
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    lowerMessage.includes("api key") ||
    lowerMessage.includes("api_key_invalid") ||
    lowerMessage.includes("unauthorized") ||
    lowerMessage.includes("permission")
  ) {
    return {
      statusCode: 502,
      error: "Invalid or unauthorized Gemini API key. Check GEMINI_API_KEY in backend/.env.",
    };
  }

  if (
    status === 503 ||
    lowerMessage.includes("unavailable") ||
    lowerMessage.includes("high demand")
  ) {
    return {
      statusCode: 503,
      error: "The Gemini AI model is temporarily busy. Please try again in a moment.",
    };
  }

  if (
    error?.name === "APIConnectionError" ||
    error?.name === "AbortError" ||
    error?.name === "TimeoutError" ||
    lowerMessage.includes("fetch failed") ||
    lowerMessage.includes("network") ||
    lowerMessage.includes("timeout") ||
    lowerMessage.includes("enotfound") ||
    lowerMessage.includes("econnrefused") ||
    lowerMessage.includes("etimedout") ||
    lowerMessage.includes("econnreset")
  ) {
    return {
      statusCode: 503,
      error: "Could not reach the Gemini AI service. Please check your internet connection and try again.",
    };
  }

  if (status === 400 || status === 404) {
    return {
      statusCode: 502,
      error: "The Gemini API rejected the request or model configuration. Check GEMINI_MODEL in backend/.env.",
    };
  }

  return {
    statusCode: 500,
    error: "Failed to generate AI suggestions. Please try again later.",
  };
}


async function generateWithFallbackModels(ai, prompt) {
  const modelsToTry = CONFIGURED_GEMINI_MODEL
    ? [CONFIGURED_GEMINI_MODEL]
    : FALLBACK_GEMINI_MODELS;

  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      return await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          abortSignal: AbortSignal.timeout(20000),
          responseMimeType: "application/json",
          responseSchema: aiResponseSchema,
        },
      });
    } catch (error) {
      lastError = error;
      const msg = typeof error?.message === "string" ? error.message.toLowerCase() : "";
      const isRetryableWithFallbackModel =
        error?.status === 404 ||
        error?.status === 503 ||
        msg.includes("not found") ||
        msg.includes("unavailable") ||
        msg.includes("high demand");

      if (isRetryableWithFallbackModel && !CONFIGURED_GEMINI_MODEL) {
        continue;
      }

      throw error;
    }
  }

  throw lastError;
}


app.post("/api/ideas/generate", async (req, res) => {
  const { title, category } = req.body || {};

  if (
    typeof title !== "string" ||
    typeof category !== "string" ||
    !title.trim() ||
    !category.trim()
  ) {
    return res.status(400).json({
      error: "Both idea title and category are required.",
    });
  }

  const cleanTitle = title.trim();
  const cleanCategory = category.trim();

  if (cleanTitle.length > 200 || cleanCategory.length > 100) {
    return res.status(400).json({
      error: "Idea title or category is too long.",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : "";
  if (!apiKey || apiKey === "your_gemini_api_key") {
    return res.status(500).json({
      error: "Gemini API key is missing. Add GEMINI_API_KEY to backend/.env and restart the backend server.",
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 20000,
        retryOptions: { attempts: 1 },
      },
    });
    const prompt = [
      "You are a helpful software product and engineering assistant.",
      `Analyze the following project idea and respond in clear, beginner-friendly language.`,
      `Idea Title: ${cleanTitle}`,
      `Category: ${cleanCategory}`,
      "",
      "Provide:",
      "1. improvedDescription: A clear, refined 2 to 3 sentence description of the idea.",
      "2. suggestedFeatures: Exactly 5 practical features for this idea.",
      "3. techStack: 4 to 6 recommended technologies with their short role (e.g., 'Frontend: React.js').",
      "4. implementationSteps: Exactly 5 simple, step-by-step instructions to start building it.",
    ].join("\n");

    const response = await generateWithFallbackModels(ai, prompt);

    if (!response || typeof response.text !== "string" || !response.text.trim()) {
      return res.status(502).json({
        error: "The AI service returned an empty response. Please try again.",
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(response.text);
    } catch {
      return res.status(502).json({
        error: "The AI service returned an invalid JSON response. Please try again.",
      });
    }

    const improvedDescription =
      typeof parsed?.improvedDescription === "string"
        ? parsed.improvedDescription.trim()
        : "";
    const suggestedFeatures = cleanStringList(parsed?.suggestedFeatures, 5);
    const techStack = cleanStringList(parsed?.techStack, 6);
    const implementationSteps = cleanStringList(parsed?.implementationSteps, 5);

    if (
      !improvedDescription ||
      suggestedFeatures.length === 0 ||
      techStack.length === 0 ||
      implementationSteps.length === 0
    ) {
      return res.status(502).json({
        error: "The AI response was incomplete. Please try again.",
      });
    }

    return res.json({
      improvedDescription,
      suggestedFeatures,
      techStack,
      implementationSteps,
    });
  } catch (error) {
    console.error("AI generation error:", error?.message || error);
    const mapped = mapGeminiError(error);
    return res.status(mapped.statusCode).json({ error: mapped.error });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
