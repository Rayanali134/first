const { body } = require("express-validator");

// ========== LOGIN VALIDATION ==========
const login = [
    body("username")
        .trim()
        .notEmpty().withMessage("Username is required")
        .matches(/^\S+$/)
        .isEmail().withMessage("Username must be a valid email"),
    body("password")
        .trim()
        .notEmpty().withMessage("Password is required")
        .isLength({ min: 6, max: 20 }).withMessage("Password must be 6–20 characters")
        .matches(/^\S+$/).withMessage("Password must not contain spaces")
];

// ========== USER VALIDATION ==========
const uservalidation = [
    body("fullname")
        .trim()
        .notEmpty().withMessage("Fullname is required")
        .isLength({ min: 4, max: 30 }).withMessage("Fullname must be between 4 and 30 characters"),
    body("username")
        .trim()
        .notEmpty().withMessage("Username is required")
        .matches(/^\S+$/)
        .isEmail().withMessage("Username must be a valid email"),
    body("password")
        .trim()
        .notEmpty().withMessage("Password is required")
        .isLength({ min: 6, max: 20 }).withMessage("Password must be 6–20 characters")
        .matches(/^\S+$/).withMessage("Password must not contain spaces"),
    body("role")
        .notEmpty().withMessage("Role is required")
        .isIn(["admin", "author"]).withMessage("Role must be either admin or author")
];

const userupdatevalidation = [
    body("fullname")
        .trim()
        .notEmpty().withMessage("Fullname is required")
        .isLength({ min: 4, max: 30 }).withMessage("Fullname must be between 4 and 30 characters"),
    body("password")
        .optional({ checkFalsy: true })
        .isLength({ min: 6, max: 20 }).withMessage("Password must be 6–20 characters")
        .matches(/^\S+$/).withMessage("Password must not contain spaces"),
    body("role")
        .trim()
        .notEmpty().withMessage("Role is required")
        .isIn(["admin", "author"]).withMessage("Role must be either admin or author")
];

// ========== CATEGORY VALIDATION ==========
const categoryvalidation = [
    body("name")
        .trim()
        .notEmpty().withMessage("Category name is required")
        .isLength({ min: 3, max: 30 }).withMessage("Category name must be between 3 and 30 characters"),
    body("description")
        .isLength({ max: 10 }).withMessage("Description must be maximum 10 characters")
];

const categoryupdatevalidation = [
    body("name")
        .trim()
        .notEmpty().withMessage("Category name is required")
        .isLength({ min: 3, max: 30 }).withMessage("Category name must be between 3 and 30 characters"),
    body("description")
        .isLength({ max: 10 }).withMessage("Description must be maximum 10 characters")
];

// ========== ARTICLE VALIDATION ==========
const articlevalidation = [
    body("title")
        .trim()
        .notEmpty().withMessage("Title is required")
        .isLength({ min: 5, max: 100 }).withMessage("Title must be between 5 and 100 characters"),
    body("content")
        .trim()
        .isLength({ min: 20 }).withMessage("Content must be at least 20 characters"),
    body("category")
        .notEmpty().withMessage("Category is required")
        .isMongoId().withMessage("Category must be a valid ID")
];

const articleupdatevalidation = [
    body("title")
        .isLength({ min: 5, max: 100 }).withMessage("Title must be between 5 and 100 characters"),
    body("content")
        
        .isLength({ min: 20 }).withMessage("Content must be at least 20 characters"),
    body("category")
        .notEmpty().withMessage("Category is required")
        .isMongoId().withMessage("Category must be a valid ID")
];

module.exports = {
    login,
    uservalidation,
    userupdatevalidation,
    categoryvalidation,
    categoryupdatevalidation,
    articlevalidation,
    articleupdatevalidation
};
