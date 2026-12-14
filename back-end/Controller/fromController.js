const Application = require('../models/forms');
const Job = require("../models/jobs");
const Company = require("../models/companymodel");
const User = require("../models/model");

// *postman correct

// * add user details in the company form
exports.applyJob = async (req, res) => {
  const jwtRole = (req.user?.role || "").toLowerCase().trim();
  const allowedRoles = ["user", "app users"];
  if (jwtRole === "company" || jwtRole === "admin") {
    return res.status(403).json({
      message: "Only users can apply for jobs"
    });
  }
  if (!allowedRoles.includes(jwtRole)) {
    const existingUser = await User.findOne({ email: req.user?.userMail }).select("role").lean();
    const dbRole = (existingUser?.role || "").toLowerCase().trim();
    if (!existingUser || (dbRole && !allowedRoles.includes(dbRole))) {
      return res.status(403).json({
        message: "Only users can apply for jobs"
      });
    }
  }
  try {

    const { name, location, portfolio, coverletter, jobId } = req.body;

    const usermail = req.user.userMail;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.status && job.status !== "Published" && job.status !== "Active") {
      return res.status(400).json({
        message: `This job is currently ${job.status.toLowerCase()} and no longer accepting applications.`
      });
    }

    const resume = req.files
      ? req.files.map((file) => file.filename)
      : [];

    const existingApplication = await Application.findOne({
      jobId,
      usermail
    });

    if (existingApplication) {
      return res.status(400).json({ message: "You already applied for this job" });
    }

    const newApplication = new Application({
      jobId,
      companyEmail: job.companyEmail,
      companyName: job.companyName,
      usermail,
      name,
      location,
      portfolio,
      coverletter,
      resume
    });

    await newApplication.save();

    res.status(200).json({
      success: true,
      message: "Application submitted successfully"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// **postman correct

exports.getCompanyApplicants = async (req, res) => {
  try {

    const companyEmail = req.user.userMail;

    const applicants = await Application
      .find({ companyEmail })
      .sort({ createdAt: -1 })
      .populate("jobId")
      .lean();

    res.status(200).json({
      success: true,
      data: applicants
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// GET SINGLE APPLICANT
exports.getSingleApplicant = async (req, res) => {

  try {

    const { id } = req.params;

    const applicant = await Application
      .findById(id)
      .populate("jobId")
      .lean();

    if (!applicant) {
      return res.status(404).json("Applicant not found");
    }

    res.status(200).json(applicant);

  } catch (err) {

    res.status(500).json(err.message);

  }

};
exports.getMyApplications = async (req, res) => {
  try {

    const email = req.user.userMail;

    const applications = await Application
      .find({ usermail: email })
      .sort({ createdAt: -1 })
      .populate("jobId")
      .lean();

    res.status(200).json({
      success: true,
      data: applications
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

exports.withdrawApplication = async (req, res) => {
  try {

    const { id } = req.params;
    const email = req.user.userMail;

    const application = await Application.findOneAndDelete({
      _id: id,
      usermail: email
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Application withdrawn successfully"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

