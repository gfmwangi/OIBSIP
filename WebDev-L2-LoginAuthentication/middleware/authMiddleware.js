function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/index.html");
    }

    res.set("Cache-Control", "no-store");
    next();
}

module.exports = requireAuth;
