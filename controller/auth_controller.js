const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../model/user_model");
const formatUser = require("../utils/format_user");
const HttpError = require("../utils/http_error");

const client = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

// Verify user Login or sign up

const userSignin = async (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return next(new HttpError("idToken required.", 404));
  }

  try {
    const { idToken } = req.body || {};

    if (typeof idToken !== "string" || !idToken.trim()) {
      return next(new HttpError("idToken is missing.", 400));
    }

    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_WEB_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return next(new HttpError("Invalid or expired Google token", 401));
    }

    if (!payload || !payload.sub || !payload.email) {
      return next(new HttpError("Incomplete Google account payload", 401));
    }

    if (!payload.email_verified) {
      return next(new HttpError("Google account email is not verified", 403));
    }

    const {
      sub: googleId,
      email,
      name,
      given_name: givenName,
      picture,
    } = payload;

    const displayName = name || givenName || email.split("@")[0];

    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.create({
        googleId,
        email,
        name: displayName,
        avatar: picture || "",
      });
    } else {
      user.email = email;
      user.name = displayName;
      user.avatar = picture || user.avatar;
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id, email },
      process.env.JWT_SECRET,
      {
        expiresIn: "30d",
      },
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { userSignin };
