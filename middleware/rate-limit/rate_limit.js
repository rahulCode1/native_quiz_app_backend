const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,

    message: {
        success: false,
        message: "Too many authentication attempts. Try again later."
    },

    standardHeaders: "draft-8",
    legacyHeaders: false,
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    },

    standardHeaders: "draft-8",
    legacyHeaders: false,
});

module.exports = {
    authLimiter,
    apiLimiter
};