require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("node:path");
const authRoutes = require("./routes/auth");
const requireAuth = require("./middleware/authMiddleware");

const app = express();
const port = Number(process.env.PORT) || 3000;
const sessionSecret = process.env.SESSION_SECRET;
const publicDirectory = path.join(__dirname, "public");
const cookieSettings = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 1000
};

if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("Set SESSION_SECRET in your .env file to a random value of at least 32 characters.");
}

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use(session({
    name: "auth.sid",
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: cookieSettings
}));

app.use("/api/auth", authRoutes);

app.get("/", function(req, res) {
    if (req.session.userId) {
        return res.redirect("/dashboard");
    }

    return res.sendFile(path.join(publicDirectory, "index.html"));
});

app.get("/dashboard", requireAuth, function(req, res) {
    res.sendFile(path.join(publicDirectory, "dashboard.html"));
});

app.get("/dashboard.html", requireAuth, function(req, res) {
    res.sendFile(path.join(publicDirectory, "dashboard.html"));
});

app.use(express.static(publicDirectory, {
    index: false,
    setHeaders: function(res) {
        res.setHeader("X-Content-Type-Options", "nosniff");
    }
}));

app.use(function(req, res) {
    res.status(404).send("Page not found.");
});

app.use(function(error, req, res, next) {
    console.error(error);
    if (res.headersSent) {
        return next(error);
    }

    return res.status(500).json({ message: "Something went wrong. Please try again." });
});

if (require.main === module) {
    app.listen(port, function() {
        console.log("Authentication app is running at http://localhost:" + port);
    });
}

module.exports = app;
