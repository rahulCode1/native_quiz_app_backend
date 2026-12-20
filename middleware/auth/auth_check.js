const jwt = require("jsonwebtoken");
const HttpError = require("../../utils/http_error");
const Session = require("../../model/session_model");

const checkAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return next(new HttpError(401, "Authentication required"));
    }

    const token = authHeader.slice(7);

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    if (!decoded.userId || !decoded.sessionId) {
      return next(new HttpError(401, "Invalid authentication token"));
    }

    const session = await Session.findOne({
      userId: decoded.userId,
      sessionId: decoded.sessionId,
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).select("_id userId");

    if (!session) {
      return next(
        new HttpError(401, "Session expired or logged in on another device"),
      );
    }

    req.userData = {
      userId: decoded.userId,
      sessionId: decoded.sessionId,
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
