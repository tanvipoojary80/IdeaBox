const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Idea = require("./models/Idea");

const app = express();

app.use(cors());
app.use(express.json());


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((error) => console.log(error));


app.get("/", (req, res) => {
  res.send("IdeaBox Server is Running!");
});


app.post("/api/ideas", async (req, res) => {
  const idea = new Idea(req.body);
  await idea.save();
  res.json(idea);
});


app.get("/api/ideas", async (req, res) => {
  const ideas = await Idea.find();
  res.json(ideas);
});


app.put("/api/ideas/:id", async (req, res) => {
  const idea = await Idea.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(idea);
});


app.delete("/api/ideas/:id", async (req, res) => {
  await Idea.findByIdAndDelete(req.params.id);
  res.json({ message: "Idea deleted" });
});


app.listen(5000, () => {
  console.log("Server running on port 5000");
});