const User = require('../models/model')
const Company = require("../models/companymodel");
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

    const { email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });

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

        if (!isMatch && password !== existingUser.password) {
            return res.status(401).json({ message: "Password is incorrect" });
        }

        // Normalize legacy "app users" role to "user"
        const rawRole = (existingUser.role || "user").toLowerCase().trim();
        const normalizedRole = rawRole === "app users" ? "user" : rawRole;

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
            if (profile || rawRole === "app users") {
                await existingUser.save();
            }

            const token = jwt.sign(
                { userMail: existingUser.email, role: normalizedRole },
                process.env.jwtKey,
                { expiresIn: "365d" }
            );

            res.status(200).json({ message: "Login succefully", existingUser, token });

        } else {
            // New user — save Google profile URL directly
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new User({ email, profile, password: hashedPassword, username });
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

        const { username, email: newEmail, phone } = req.body;
        if (username) user.username = username;
        if (newEmail) user.email = newEmail;
        if (phone) user.phone = phone;

        // handle profile image
        if (req.file) {
            if (user.profile) {
                const oldPath = path.join(__dirname, "..", "uploads", user.profile);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            user.profile = req.file.filename;
        }

        await user.save();
        res.status(200).json({ message: "Profile updated successfully", data: user });
    } catch (err) {
        console.error("Update user error:", err);
        res.status(500).json({ message: "Server error" });
    }
};


// *for company register

// *admin block

// **postman correct
exports.updateAdmin = async (req, res) => {
    console.log("inside update Admin");

    const { username, password, bio } = req.body
    const email = req.payload; //* from middleware

    console.log("File uploaded:", req.file);
    console.log("Body received:", req.body);


    let updateProfile = undefined;

    if (req.file) {
        updateProfile = req.file.filename;  // *image name
    }

    try {
        const updateFields = { username, password, bio };

        if (updateProfile) {
            updateFields.profile = updateProfile;
        }

        const updatedAdmin = await User.findOneAndUpdate(
            { email },
            { $set: updateFields },
            { new: true }
        );

        if (!updatedAdmin) {
            return res.status(404).json("Admin not found");
        }

        res.status(200).json({
            message: "Updated Successfully",
            updatedAdmin
        });

    } catch (err) {
        console.log(err);
        res.status(500).json("Error: " + err);
    }
};


// *postman correct
// *get Update Admin
exports.getAdmin = async (req, res) => {
    try {
        const admin = await User.findOne({ email: req.payload }).select("-password").lean();
        if (!admin) return res.status(404).json("Admin not found");

        res.status(200).json(admin);
    } catch (err) {
        res.status(500).json("Error: " + err);
    }
};

// ** get users

// *payment
exports.buyProduct = async (req, res) => {

    try {
        const { FormDetails, totalAmount } = req.body;
        const amount = totalAmount * 100;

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
            // ✅ Fixed — use environment variable + HashRouter format
            success_url: `${process.env.CLIENT_URL}/#/payment-success`,
            cancel_url: `${process.env.CLIENT_URL}/#/payment-cancel`,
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

