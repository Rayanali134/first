const isAuthorOrAdmin = (req, res, next) => {
    if (!req.role) {
        return res.redirect("/admin");
    }

    if (req.role === "admin" || req.role === "author") {
        return next();
    }

    return res.redirect("/admin/dashboard");
};

module.exports = isAuthorOrAdmin;
