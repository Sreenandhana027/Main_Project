const User = require('../models/model')
const Company = require("../models/companymodel");
const Job = require("../models/jobs");
const Application = require("../models/forms");
const AptitudeQuestion = require("../models/AptitudeQuestion");
const Video = require("../models/Video");
const Product = require("../models/Product");
const fs = require("fs");
const path = require("path");
// *import jwt token
const jwt = require('jsonwebtoken')
const stripe = require('stripe')(process.env.paymentKey);
const bcrypt = require("bcrypt");
// logic for register
// ***postman correct
exports.userRegister = async (req, res) => {
    console.log("Inside register function");

    const { username, email, password } = req.body;
    const profile = req.file ? req.file.filename : "";

    // Password validation
    const validatePassword = (pwd) =>
        /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/.test(pwd);

    if (!validatePassword(password)) {
        return res.status(400).json({
            message: "Password must contain at least 6 characters, one uppercase letter, one number, and one special character."
        });
    }

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        // Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword,  // ✅ save hashed password
            profile
        });

        await newUser.save();

        res.status(200).json({ message: "Register successfully", newUser });

    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};


// ======================================================
// USER LOGIN
// ======================================================
exports.userLogin = async (req, res) => {
    console.log("Inside login function");

    const cleanEmail = String(req.body?.email || "").trim();
    const password = String(req.body?.password || "");

    try {
        const escaped = cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const existingUser = await User.findOne({
            email: { $regex: new RegExp(`^${escaped}$`, "i") }
        });

        if (!existingUser) {
            return res.status(401).json({ message: "User not found" });
        }

        // ✅ Compare hashed password
        let isMatch = false;
        try {
             if (existingUser.password) {
                 isMatch = await bcrypt.compare(password, existingUser.password);
             }
        } catch (e) {
             console.log("bcrypt compare error, checking plain text");
        }

        if (
            !isMatch &&
            password !== existingUser.password &&
            password.trim() !== String(existingUser.password || "").trim()
        ) {
            return res.status(401).json({ message: "Password is incorrect" });
        }

        // Normalize legacy "app users" role to "user"
        const rawRole = (existingUser.role || "user").toLowerCase().trim();
        const normalizedRole = rawRole === "app users" ? "user" : rawRole;

        // Update lastLoginAt timestamp
        existingUser.lastLoginAt = new Date();
        await existingUser.save();

        // Generate token
        const token = jwt.sign(
            { userMail: existingUser.email, role: normalizedRole },
            process.env.jwtKey,
            { expiresIn: "365d" }
        );

        return res.status(200).json({
            message: "Login successfully",
            existingUser,
            token
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.GoogleLogin = async (req, res) => {
    console.log("inside google login");
    const { email, profile, password, username } = req.body;

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {

            // ✅ SIMPLE RULE: update profile only if current profile is NOT a local uploaded file
            // Local files are saved as plain filenames like "abc123.jpg"
            // Google URLs start with "https://"
            // So: update if profile is empty OR is already a Google URL OR is an old local file
            if (profile) {
                existingUser.profile = profile; // always update with latest Google photo
            }
            const rawRole = (existingUser.role || "user").toLowerCase().trim();
            const normalizedRole = rawRole === "app users" ? "user" : rawRole;
            if (rawRole === "app users") {
                existingUser.role = "user";
            }
            existingUser.lastLoginAt = new Date();
            await existingUser.save();

            const token = jwt.sign(
                { userMail: existingUser.email, role: normalizedRole },
                process.env.jwtKey,
                { expiresIn: "365d" }
            );

            res.status(200).json({ message: "Login succefully", existingUser, token });

        } else {
            // New user — save Google profile URL directly
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new User({ email, profile, password: hashedPassword, username, lastLoginAt: new Date() });
            await newUser.save();

            const token = jwt.sign(
                { userMail: newUser.email, role: newUser.role || "user" },
                process.env.jwtKey,
                { expiresIn: "365d" }
            );

            res.status(200).json({ existingUser: newUser, token });
        }

    } catch (error) {
        res.status(500).json(error);
    }
};


// * for company module
// **companyRegister
exports.companyRegister = async (req, res) => {
    console.log("Inside company register function");

    const { companyName, email, password } = req.body;

    const validatePassword = (pwd) => /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/.test(pwd);
    if (!validatePassword(password)) {
        return res.status(400).json("Password must contain at least 6 characters, one uppercase letter, one number, and one special character.");
    }
    try {
        const existingCompany = await Company.findOne({ email });

        if (existingCompany) {
            return res.status(401).json("Company already exists");
        } else {
            const hashedPassword = await bcrypt.hash(password, 10);
            const newCompany = new Company({
                companyName,
                email,
                password: hashedPassword,
                role: "company"
            });


            await newCompany.save();

            res.status(200).json({
                message: "Company Registered Successfully",
                newCompany
            });
        }

    } catch (error) {
        res.status(500).json(error);
    }
};


exports.companyLogin = async (req, res) => {
    console.log("Inside company login function");
    console.log(req.body);


    const { email, password } = req.body;

    try {
        const existingCompany = await Company.findOne({ email });

        if (existingCompany) {

            let isMatch = false;
            try {
                if (existingCompany.password) {
                    isMatch = await bcrypt.compare(password, existingCompany.password);
                }
            } catch(e) {
                console.log("bcrypt error in company");
            }

            if (isMatch || password === existingCompany.password) {
                existingCompany.lastLoginAt = new Date();
                await existingCompany.save();

                const token = jwt.sign(
                    {
                        userMail: existingCompany.email,
                        role: existingCompany.role
                    },
                    process.env.jwtKey,
                    { expiresIn: "1d" }
                );

                res.status(200).json({
                    message: "Company Login Successfully",
                    existingCompany,
                    token
                });

            } else {
                res.status(401).json({
                    message: "Password is incorrect"
                });
            }

        } else {
            res.status(401).json({
                message: "Company not found"
            });
        }

    } catch (error) {
        console.error("COMPANY LOGIN ERROR:", error);
        res.status(500).json(error);
    }
};

// ================= GET COMPANY PROFILE =================
exports.getCompanyProfile = async (req, res) => {
    try {
        const email = req.user.userMail;
        const company = await Company.findOne({ email }).select("-password").lean();
        
        if (company) {
            res.status(200).json({ success: true, data: company });
        } else {
            res.status(404).json({ success: false, message: "Company not found" });
        }
    } catch (error) {
        console.error("GET COMPANY PROFILE ERROR:", error);
        res.status(500).json({ success: false, error });
    }
};
// ================= GET USER PROFILE =================
exports.getUserProfile = async (req, res) => {
    try {
        const email = req.user.userMail;

        const user = await User.findOne({ email }).select("-password").lean();

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user);

    } catch (err) {
        console.error("Get user error:", err);
        res.status(500).json({ message: "Server error" });
    }
};


// ================= UPDATE USER PROFILE =================

exports.updateUserProfile = async (req, res) => {
    try {
        const email = req.user.userMail; // from JWT
        const user = await User.findOne({ email }); // find by email
        if (!user) return res.status(404).json({ message: "User not found" });

        const { username, email: newEmail, phone, removeProfile } = req.body;
        if (username) user.username = username;
        if (newEmail) user.email = newEmail;
        if (phone !== undefined) user.phone = phone;

        const shouldRemoveProfile = removeProfile === "true" || removeProfile === true;

        // handle profile image
        if (req.file) {
            if (user.profile && !String(user.profile).startsWith("http")) {
                const oldPath = path.join(__dirname, "..", "uploads", user.profile);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            user.profile = req.file.filename;
        } else if (shouldRemoveProfile) {
            if (user.profile && !String(user.profile).startsWith("http")) {
                const oldPath = path.join(__dirname, "..", "uploads", user.profile);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            user.profile = "";
        }

        await user.save();
        const safeUser = user.toObject();
        delete safeUser.password;
        res.status(200).json({ message: "Profile updated successfully", data: safeUser });
    } catch (err) {
        console.error("Update user error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

// ================= SHOPPING PROFILE (GET & UPDATE) =================
exports.getShoppingProfile = async (req, res) => {
    try {
        const email = req.user.userMail;
        const user = await User.findOne({ email }).select("-password").lean();
        if (!user) return res.status(404).json({ message: "User not found" });

        const saved = user.shoppingProfile || {};
        res.status(200).json({
            name: saved.name || user.username || "",
            email: saved.email || user.email || "",
            phone: saved.phone || user.phone || "",
            address: saved.address || "",
            landmark: saved.landmark || "",
            city: saved.city || "",
            state: saved.state || "",
            zip: saved.zip || "",
            addressLabel: saved.addressLabel || "Home",
            deliveryPreference: saved.deliveryPreference || "standard",
            deliveryNotes: saved.deliveryNotes || "",
        });
    } catch (err) {
        console.error("Get shopping profile error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateShoppingProfile = async (req, res) => {
    try {
        const email = req.user.userMail;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        const allowedLabels = ["Home", "Office", "Campus"];
        const allowedDelivery = ["standard", "express"];
        const body = req.body || {};

        const clean = (val) => (typeof val === "string" ? val.trim() : "");

        user.shoppingProfile = {
            name: clean(body.name) || user.username || "",
            email: clean(body.email) || user.email || "",
            phone: clean(body.phone),
            address: clean(body.address),
            landmark: clean(body.landmark),
            city: clean(body.city),
            state: clean(body.state),
            zip: clean(body.zip),
            addressLabel: allowedLabels.includes(body.addressLabel) ? body.addressLabel : "Home",
            deliveryPreference: allowedDelivery.includes(body.deliveryPreference)
                ? body.deliveryPreference
                : "standard",
            deliveryNotes: clean(body.deliveryNotes),
        };

        if (user.shoppingProfile.phone && !user.phone) {
            user.phone = user.shoppingProfile.phone;
        }

        await user.save();
        res.status(200).json({
            message: "Shopping profile saved",
            shoppingProfile: user.shoppingProfile,
        });
    } catch (err) {
        console.error("Update shopping profile error:", err);
        res.status(500).json({ message: "Server error" });
    }
};


// *for company register

// *admin block

// **postman correct
exports.updateAdmin = async (req, res) => {
    console.log("inside update Admin");

    const { username, password, bio, removeProfile } = req.body;
    const email = req.payload; //* from middleware

    console.log("File uploaded:", req.file);
    console.log("Body received:", req.body);

    const updateProfile = req.file ? req.file.filename : undefined;
    const shouldRemoveProfile = removeProfile === "true" || removeProfile === true;

    try {
        let existingAdmin =
            (await User.findOne({ email })) ||
            (await User.findOne({ role: "admin" }));

        let hashedPassword;
        if (password && String(password).trim()) {
            hashedPassword = await bcrypt.hash(String(password).trim(), 10);
        }

        if (!existingAdmin) {
            const fallbackPassword =
                hashedPassword || (await bcrypt.hash("admin123", 10));
            const createdAdmin = new User({
                email: email || "admin@prepvault.com",
                username: (username && username.trim()) || "Admin",
                password: fallbackPassword,
                bio: bio || "",
                profile: updateProfile || "",
                role: "admin",
            });
            await createdAdmin.save();
            const safeAdmin = createdAdmin.toObject();
            delete safeAdmin.password;

            return res.status(200).json({
                message: "Admin Profile Created & Updated Successfully",
                updatedAdmin: safeAdmin,
            });
        }

        if (username !== undefined && String(username).trim()) {
            existingAdmin.username = String(username).trim();
        }
        if (bio !== undefined) {
            existingAdmin.bio = bio;
        }
        if (hashedPassword) {
            existingAdmin.password = hashedPassword;
        }
        if (updateProfile) {
            if (existingAdmin.profile && !String(existingAdmin.profile).startsWith("http")) {
                const oldPath = path.join(__dirname, "..", "uploads", existingAdmin.profile);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            existingAdmin.profile = updateProfile;
        } else if (shouldRemoveProfile) {
            if (existingAdmin.profile && !String(existingAdmin.profile).startsWith("http")) {
                const oldPath = path.join(__dirname, "..", "uploads", existingAdmin.profile);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            existingAdmin.profile = "";
        }

        await existingAdmin.save();
        const safeAdmin = existingAdmin.toObject();
        delete safeAdmin.password;

        res.status(200).json({
            message: "Updated Successfully",
            updatedAdmin: safeAdmin,
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Error: " + err.message });
    }
};


// *postman correct
// *get Update Admin
exports.getAdmin = async (req, res) => {
    try {
        const admin =
            (await User.findOne({ email: req.payload }).select("-password").lean()) ||
            (await User.findOne({ role: "admin" }).select("-password").lean());

        if (!admin) {
            return res.status(200).json({
                username: "Admin",
                email: req.payload || "admin@prepvault.com",
                bio: "",
                profile: "",
                role: "admin",
            });
        }

        res.status(200).json(admin);
    } catch (err) {
        res.status(500).json({ message: "Error: " + err.message });
    }
};

// ** get users

// *payment
exports.buyProduct = async (req, res) => {

    try {
        const { FormDetails, totalAmount } = req.body;
        const amount = totalAmount * 100;

        // Return Stripe back to the frontend origin that started checkout (dev localhost or live deploy)
        const allowedOrigins = new Set([
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
            "https://main-project-no53.onrender.com",
            ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL.replace(/\/+$/, "")] : []),
        ]);
        const requestOrigin = (req.get("origin") || "").replace(/\/+$/, "");
        const clientBaseUrl = allowedOrigins.has(requestOrigin)
            ? requestOrigin
            : (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            customer_email: FormDetails.email,
            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: { name: "Product Purchase" },
                        unit_amount: amount,
                    },
                    quantity: 1,
                },
            ],
            success_url: `${clientBaseUrl}/#/payment-success`,
            cancel_url: `${clientBaseUrl}/#/payment-error`,
        });

        res.status(200).json({
            success: true,
            checkoutUrl: session.url,
        });

    } catch (err) {
        console.error("Stripe error:", err);
        res.status(500).json({ error: err.message });
    }
};


// *postman correct
// *admin side
exports.getUsers = async (req, res) => {
    try {
        const getUser = await User.find({ role: { $ne: "admin" } }).select("-password").lean();

        res.status(200).json(getUser);

    } catch (err) {
        console.error("error", err);
        res.status(500).json({ error: err.message });
    }
};

exports.getCompanies = async (req, res) => {
    try {
        const companies = await Company.find()
            .select("-password")
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json(companies);
    } catch (err) {
        console.error("Get companies error:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.getAdminOverview = async (req, res) => {
    try {
        const [
            usersCount,
            companiesCount,
            questionsCount,
            jobsCount,
            productsCount,
            videosCount,
            recentUsers,
            recentCompanies,
        ] = await Promise.all([
            User.countDocuments({ role: { $ne: "admin" } }),
            Company.countDocuments(),
            AptitudeQuestion.countDocuments(),
            Job.countDocuments(),
            Product.countDocuments(),
            Video.countDocuments(),
            User.find({ role: { $ne: "admin" } })
                .select("username email lastLoginAt createdAt")
                .sort({ lastLoginAt: -1, createdAt: -1, _id: -1 })
                .limit(6)
                .lean(),
            Company.find()
                .select("companyName email lastLoginAt createdAt")
                .sort({ lastLoginAt: -1, createdAt: -1, _id: -1 })
                .limit(6)
                .lean(),
        ]);

        const resolveActivityDate = (doc) => {
            if (doc.lastLoginAt) return doc.lastLoginAt;
            if (doc.createdAt) return doc.createdAt;
            const hex = String(doc._id || "").slice(0, 8);
            if (/^[0-9a-fA-F]{8}$/.test(hex)) {
                return new Date(parseInt(hex, 16) * 1000);
            }
            return new Date();
        };

        const activities = [
            ...recentUsers.map((u) => ({
                id: `user-${u._id}`,
                title: u.lastLoginAt ? "User logged in" : "New user registered",
                sub: u.username ? `${u.username} — ${u.email}` : (u.email || "User"),
                createdAt: resolveActivityDate(u),
                dot: "#60a5fa",
            })),
            ...recentCompanies.map((c) => ({
                id: `company-${c._id}`,
                title: c.lastLoginAt ? "Company logged in" : "Company registered",
                sub: `${c.companyName || "Company"} — ${c.email}`,
                createdAt: resolveActivityDate(c),
                dot: "#2dd4bf",
            })),
        ]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 6);

        res.status(200).json({
            stats: {
                users: usersCount,
                companies: companiesCount,
                questions: questionsCount,
                jobs: jobsCount,
                products: productsCount,
                videos: videosCount,
            },
            activities,
        });
    } catch (err) {
        console.error("Admin overview error:", err);
        res.status(500).json({ error: err.message });
    }
};

