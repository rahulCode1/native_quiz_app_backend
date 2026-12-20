const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function createTokens(userId, sessionId) {
  const accessToken = jwt.sign(
    {
      userId: userId.toString(),
      sessionId,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
    },
  );

  const refreshToken = jwt.sign(
    {
      userId: userId.toString(),
      sessionId,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
      jwtid: crypto.randomUUID(),
    },
  );

  return {
    accessToken,
    refreshToken,
  };
}

module.exports = {
  hashToken,
  createTokens,
};
