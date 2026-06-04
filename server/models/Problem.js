const mongoose = require("mongoose");

const TestSchema = new mongoose.Schema({
  input: String,
  output: String,
});

const ProblemSchema = new mongoose.Schema({
  title: String,
  description: String,
  starterCode: {
    python: String,
    javascript: String,
    java: String,
    cpp: String,
  },
  samples: [TestSchema],
  tests: [TestSchema],
});

module.exports = mongoose.model("Problem", ProblemSchema);