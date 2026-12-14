const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({


  companyName: {
    type: String,
    required: true
  },
  companyEmail: {
    type: String,
    required: true
  },

  title: {
    type: String,
    
    required: true
  },

  department: {
    type: String,
    required: true
  },

  location: {
    type: String,
    required: true
  },

  salary: {
    type: String,
    required: true
  },

  experience: {
    type: String,
    default: ""
  },

  type: {
    type: String,
    default: ""
  },

  workMode: {
    type: String,
    default: ""
  },

  vacancies: {
    type: Number,
    default: 1,
    min: 1
  },

  qualification: {
    type: String,
    default: ""
  },

  salaryType: {
    type: String,
    default: "Fixed Salary"
  },

  skills: {
    type: [String],
    default: []
  },

  benefits: {
    type: [String],
    default: []
  },

  applicationDeadline: {
    type: String,
    default: ""
  },

  description: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    enum: ["Draft", "Published", "Closed", "Paused", "Active"],
    default: "Published"
  }

}, { timestamps: true });

module.exports = mongoose.model("Job", jobSchema);
