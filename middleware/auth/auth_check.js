const jwt = require("jsonwebtoken");
const HttpError = require("../../utils/http_error");

const checkAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return next(new HttpError(401, "Authentication required"));
    }

    const token = authHeader.slice(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.userId) {
      return next(new HttpError(401, "Invalid authentication token"));
    }

    req.userData = {
      userId: decoded.userId,
      email: decoded.email, 
    };

    next();
  } catch (err) {
    if (
      err instanceof jwt.JsonWebTokenError ||
      err instanceof jwt.TokenExpiredError
    ) {
      return next(new HttpError(401, "Invalid or expired token"));
    }

    next(err);
  }
};

module.exports = checkAuth;
