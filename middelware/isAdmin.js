const isAdmin = (req, res, next) => {
    if (!req.role) {
        return res.redirect("/admin");
    }

    if (req.role !== "admin") {
        // 🚫 author ko dashboard par wapas mat bhejo
        return res.redirect("/admin/article");
    }

    next(); // ✅ admin allowed
};

module.exports = isAdmin;
