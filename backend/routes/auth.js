import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const signToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const sanitizeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar
});

// Register with email + password
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "Name, email and password are required" });
    }

    try {
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ error: "An account with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword });

        const token = signToken(user._id);
        res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to register user" });
    }
});

// Login with email + password
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !user.password) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const token = signToken(user._id);
        res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to log in" });
    }
});

// Google Sign-In: frontend sends the Firebase/Google ID token
router.post("/google", async (req, res) => {
    const { idToken } = req.body;

    if (!idToken) {
        return res.status(400).json({ error: "idToken is required" });
    }

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        const { sub: googleId, email, name, picture } = payload;

        let user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            user = await User.create({ 
                name: name || email.split("@")[0], 
                email, 
                googleId, 
                avatar: picture 
            });
        } else if (!user.googleId) {
            // Link existing account to Google
            user.googleId = googleId;
            user.avatar = user.avatar || picture;
            await user.save();
        }

        const token = signToken(user._id);
        res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
        console.log(err);
        res.status(401).json({ error: "Invalid Google credentials" });
    }
});

// Get current logged-in user
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json({ user: sanitizeUser(user) });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

export default router;
