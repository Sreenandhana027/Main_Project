const Job = require("../models/jobs");
const Application = require("../models/forms");
const Company = require("../models/companymodel");
const Notification = require("../models/Notification");

const VALID_JOB_STATUSES = ["Draft", "Published", "Closed", "Paused", "Active"];

const toStringArray = (val) => {
    if (Array.isArray(val)) {
        return [...new Set(val.map((item) => String(item || "").trim()).filter(Boolean))];
    }
    if (typeof val === "string") {
        return [...new Set(val.split(",").map((item) => item.trim()).filter(Boolean))];
    }
    return [];
};

const normalizeJobPayload = (body = {}) => {
    const rawStatus = String(body.status || "Published").trim();
    const status = VALID_JOB_STATUSES.includes(rawStatus) ? rawStatus : "Published";
    const parsedVacancies = Number(body.vacancies);
    return {
        title: String(body.title || "").trim(),
        department: String(body.department || "").trim(),
        location: String(body.location || "").trim(),
        salary: String(body.salary || "").trim(),
        salaryType: String(body.salaryType || "Fixed Salary").trim(),
        experience: String(body.experience || "").trim(),
        type: String(body.type || "").trim(),
        workMode: String(body.workMode || "").trim(),
        vacancies: Number.isFinite(parsedVacancies) && parsedVacancies >= 1 ? Math.floor(parsedVacancies) : 1,
        qualification: String(body.qualification || "").trim(),
        skills: toStringArray(body.skills),
        benefits: toStringArray(body.benefits),
        applicationDeadline: String(body.applicationDeadline || "").trim(),
        description: String(body.description || "").trim(),
        status,
    };
};

const notifyNewPublishedJob = async (job, companyName, createdByRole = "company") => {
    if (!job || (job.status !== "Published" && job.status !== "Active")) return;
    try {
        await Notification.create({
            title: `New Job Posted: ${job.title}`,
            message: `${companyName} is hiring for ${job.title}${job.type ? ` (${job.type})` : ""}${job.location ? ` in ${job.location}` : ""}.`,
            jobId: job._id,
            companyName,
            location: job.location,
            type: job.type,
            salary: job.salary,
            createdByRole,
        });
    } catch (notifErr) {
        console.log("Notification create error:", notifErr.message);
    }
};

//  ADD JOB (Company Panel)
exports.addJob = async (req, res) => {
    try {
        const payload = normalizeJobPayload(req.body);
        const isDraft = payload.status === "Draft";

        if (isDraft) {
            if (!payload.title) {
                return res.status(400).json({ message: "Job Title is required to save a draft." });
            }
        } else if (
            !payload.title ||
            !payload.department ||
            !payload.location ||
            !payload.salary ||
            !payload.experience ||
            !payload.type ||
            !payload.description
        ) {
            return res.status(400).json({ message: "All required job fields must be filled before publishing." });
        }

        //  Get company details from DB
        const company = await Company.findOne({ email: req.user.userMail });

        if (!company) {
            return res.status(404).json({ message: "Company not found" });
        }

        const newJob = new Job({
            companyEmail: req.user.userMail,
            companyName: company.companyName,
            ...payload,
        });

        await newJob.save();

        await notifyNewPublishedJob(newJob, company.companyName, "company");

        res.status(200).json({
            message: isDraft ? "Job saved as draft" : "Job published successfully",
            newJob
        });

    } catch (error) {
        console.log("Add job error:", error);
        res.status(500).json({ message: error.message });
    }
};


// UPDATE COMPANY JOB (Edit fields, publish draft, pause, or close job)
exports.updateCompanyJob = async (req, res) => {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({ message: "Invalid job ID" });
    }

    try {
        const existingJob = await Job.findById(id);
        if (!existingJob) {
            return res.status(404).json({ message: "Job not found" });
        }
        if (existingJob.companyEmail !== req.user.userMail) {
            return res.status(403).json({ message: "Unauthorized to edit this job" });
        }

        const merged = {
            title: req.body.title !== undefined ? req.body.title : existingJob.title,
            department: req.body.department !== undefined ? req.body.department : existingJob.department,
            location: req.body.location !== undefined ? req.body.location : existingJob.location,
            salary: req.body.salary !== undefined ? req.body.salary : existingJob.salary,
            salaryType: req.body.salaryType !== undefined ? req.body.salaryType : existingJob.salaryType,
            experience: req.body.experience !== undefined ? req.body.experience : existingJob.experience,
            type: req.body.type !== undefined ? req.body.type : existingJob.type,
            workMode: req.body.workMode !== undefined ? req.body.workMode : existingJob.workMode,
            vacancies: req.body.vacancies !== undefined ? req.body.vacancies : existingJob.vacancies,
            qualification: req.body.qualification !== undefined ? req.body.qualification : existingJob.qualification,
            skills: req.body.skills !== undefined ? req.body.skills : existingJob.skills,
            benefits: req.body.benefits !== undefined ? req.body.benefits : existingJob.benefits,
            applicationDeadline:
                req.body.applicationDeadline !== undefined
                    ? req.body.applicationDeadline
                    : existingJob.applicationDeadline,
            description: req.body.description !== undefined ? req.body.description : existingJob.description,
            status: req.body.status !== undefined ? req.body.status : existingJob.status,
        };

        const payload = normalizeJobPayload(merged);
        const isDraft = payload.status === "Draft";

        if (isDraft) {
            if (!payload.title) {
                return res.status(400).json({ message: "Job Title is required." });
            }
        } else if (
            payload.status === "Published" &&
            (!payload.title ||
                !payload.department ||
                !payload.location ||
                !payload.salary ||
                !payload.experience ||
                !payload.type ||
                !payload.description)
        ) {
            return res.status(400).json({ message: "All required job fields must be filled before publishing." });
        }

        const wasUnpublished = existingJob.status === "Draft";
        Object.assign(existingJob, payload);
        await existingJob.save();

        if (wasUnpublished && payload.status === "Published") {
            await notifyNewPublishedJob(existingJob, existingJob.companyName, "company");
        }

        res.status(200).json({
            message:
                payload.status === "Closed"
                    ? "Job closed successfully"
                    : payload.status === "Paused"
                    ? "Job paused successfully"
                    : payload.status === "Draft"
                    ? "Draft updated successfully"
                    : "Job updated successfully",
            job: existingJob,
        });
    } catch (error) {
        console.log("Update job error:", error);
        res.status(500).json({ message: error.message });
    }
};


// GET COMPANY JOBS (Only logged company jobs)
exports.getCompanyJobs = async (req, res) => {

    try {

        const jobs = await Job.find({
            companyEmail: req.user.userMail
        }).sort({ createdAt: -1 }).lean();

        res.status(200).json(jobs);

    } catch (error) {
        res.status(500).json(error);
    }
};



// ADMIN ADD JOB (Admin Panel) + Notify Users
exports.adminAddJob = async (req, res) => {
    try {
        const { companyName, title, department, location, salary, experience, type, description } = req.body;

        if (!title || !department || !location || !salary || !experience || !type || !description) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const resolvedCompanyName = (companyName || "PrepVault Partner").trim();
        const newJob = new Job({
            companyEmail: req.payload || "admin@prepvault.com",
            companyName: resolvedCompanyName,
            title,
            department,
            location,
            salary,
            experience,
            type,
            description,
        });

        await newJob.save();

        await Notification.create({
            title: `New Job Posted: ${title}`,
            message: `${resolvedCompanyName} posted a new ${type} opening for ${title} in ${location}.`,
            jobId: newJob._id,
            companyName: resolvedCompanyName,
            location,
            type,
            salary,
            createdByRole: "admin",
        });

        res.status(200).json({
            message: "Job Added & Users Notified Successfully",
            newJob,
        });
    } catch (error) {
        console.log("Admin add job error:", error);
        res.status(500).json({ message: error.message });
    }
};

// GET ALL JOBS (User Panel - only published/active jobs)
exports.getAllJobs = async (req, res) => {

    try {

        const jobs = await Job.find({
            status: { $in: ["Published", "Active"] }
        }).sort({ createdAt: -1 }).lean();

        res.status(200).json(jobs);

    } catch (error) {
        res.status(500).json(error);
    }
};



// GET SINGLE JOB (Job Details Page)
exports.getSingleJob = async (req, res) => {

    const { id } = req.params;

    try {

        const job = await Job.findById(id).lean();

        if (!job) {
            return res.status(404).json("Job not found");
        }

        res.status(200).json(job);

    } catch (error) {
        res.status(500).json(error);
    }
};


// DELETE JOB
exports.deleteJob = async (req, res) => {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({ message: "Invalid job ID" });
    }

    try {
        const deleted = await Job.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Job not found" });
        }

        res.status(200).json({ message: "Job Deleted Successfully" });
    } catch (error) {
        console.log("Delete job error:", error);
        res.status(500).json({ message: "Server error" });
    }
};


exports.updateApplicationStatus = async (req, res) => {

    if (req.user.role !== "company") {
        return res.status(403).json({
            success: false,
            message: "Only company can update status"
        });
    }

    try {

        const { id } = req.params;
        const { status } = req.body;

        const updated = await Application.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        res.status(200).json({
            success: true,
            data: updated
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};
