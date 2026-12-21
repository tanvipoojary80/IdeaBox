const mongoose = require("mongoose");

const ideaSchema = new mongoose.Schema({
  title: String,
  category: String,
  status: String
});

module.exports = mongoose.model("Idea", ideaSchema);