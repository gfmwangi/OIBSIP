const express = require("express");
const bcrypt = require("bcryptjs");
const database = require("../database/database");

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bcryptWorkFactor = 12;

router.post("/register", async function(req, res, next) {
    const body = req.body || {};
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!fullName || !email || !password) {
        return res.status(400).json({ message: "Please fill in every field." });
    }

    if (fullName.length > 100) {
        return res.status(400).json({ message: "Full name must be 100 characters or fewer." });
    }

    if (email.length > 254 || !emailPattern.test(email)) {
        return res.status(400).json({ message: "Enter a valid email address." });
    }

    if (password.length < 8 || !/\d/.test(password)) {
        return res.status(400).json({
            message: "Password must be at least 8 characters and contain at least one number."
        });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({ message: "Password must be 72 bytes or fewer." });
    }

    try {
        const existingUser = database.prepare("SELECT id FROM users WHERE email = ?").get(email);
        if (existingUser) {
            return res.status(409).json({ message: "An account with that email already exists." });
        }

        const passwordHash = await bcrypt.hash(password, bcryptWorkFactor);
        database.prepare(
            "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)"
        ).run(fullName, email, passwordHash);

        return res.status(201).json({ message: "Account created. You can now log in." });
    } catch (error) {
        if (error.code === "ERR_SQLITE_ERROR" && /UNIQUE constraint failed/.test(error.message)) {
            return res.status(409).json({ message: "An account with that email already exists." });
        }

        return next(error);
    }
});

router.post("/login", async function(req, res, next) {
    const body = req.body || {};
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
        return res.status(400).json({ message: "Enter your email and password." });
    }

    try {
        const user = database.prepare(
            "SELECT id, password_hash FROM users WHERE email = ?"
        ).get(email);

        const passwordMatches = user
            ? await bcrypt.compare(password, user.password_hash)
            : false;

        if (!passwordMatches) {
            return res.status(401).json({ message: "Email or password is incorrect." });
        }

        req.session.regenerate(function(error) {
            if (error) {
                return next(error);
            }

            req.session.userId = user.id;
            req.session.save(function(saveError) {
                if (saveError) {
                    return next(saveError);
                }

                return res.json({ message: "Login successful." });
            });
        });
    } catch (error) {
        return next(error);
    }
});

router.get("/me", function(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ message: "Please log in to continue." });
    }

    try {
        const user = database.prepare(
            "SELECT id, full_name AS fullName, email FROM users WHERE id = ?"
        ).get(req.session.userId);

        if (!user) {
            return req.session.destroy(function(error) {
                if (error) {
                    return next(error);
                }

                return res.status(401).json({ message: "Please log in to continue." });
            });
        }

        return res.json({ user: user });
    } catch (error) {
        return next(error);
    }
});

router.post("/logout", function(req, res, next) {
    req.session.destroy(function(error) {
        if (error) {
            return next(error);
        }

        res.clearCookie("auth.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/"
        });
        return res.json({ message: "You have been logged out." });
    });
});

module.exports = router;
