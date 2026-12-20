const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");

const User = require("../model/user_model");
const Otp = require("../model/otp_model");
const Session = require("../model/session_model");

const HttpError = require("../utils/http_error");

const { sendSms, checkOtp } = require("../utils/twoFactor");

const { createTokens, hashToken } = require("../utils/token");

const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);

// PHONE VALIDATION
function checkPhone(req, res, next) {
  const phone = req.body?.phone;

  if (typeof phone !== "string" || !/^[6-9]\d{9}$/.test(phone)) {
    return next(new HttpError(400, "Enter a valid 10 digit mobile number"));
  }

  next();
}

// SEND OTP
const handleSendOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;

    const sessionId = await sendSms(phone);

    await Otp.findOneAndUpdate(
      { phone },
      {
        $set: {
          sessionId,
          attempts: 0,
          createdAt: new Date(),
        },
      },
      {
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    res.json({
      message: "OTP sent successfully",
    });
  } catch (err) {
    next(err);
  }
};

// VERIFY OTP
const verifyOtp = async (req, res, next) => {
  try {
    const { phone, otp, deviceId, deviceName } = req.body;

    // Validate OTP
    if (typeof otp !== "string" || !/^\d{4,6}$/.test(otp)) {
      return next(new HttpError(400, "Enter a valid OTP"));
    }

    // Validate device ID
    if (
      typeof deviceId !== "string" ||
      deviceId.length < 8 ||
      deviceId.length > 128
    ) {
      return next(new HttpError(400, "Invalid device ID"));
    }

    if (
      deviceName !== undefined &&
      (typeof deviceName !== "string" || deviceName.length > 100)
    ) {
      return next(new HttpError(400, "Invalid device name"));
    }

    // Atomically increment OTP attempts.
    // Maximum 5 attempts.
    const record = await Otp.findOneAndUpdate(
      {
        phone,
        attempts: { $lt: 5 },
        createdAt: {
          $gt: new Date(Date.now() - 10 * 60 * 1000),
        },
      },
      {
        $inc: { attempts: 1 },
      },
    );

    if (!record) {
      return next(
        new HttpError(
          400,
          "OTP expired or maximum attempts reached. Request a new OTP.",
        ),
      );
    }

    // Verify through 2Factor
    const isCorrect = await checkOtp(record.sessionId, otp);

    if (!isCorrect) {
      return next(new HttpError(400, "Wrong or expired OTP"));
    }

    // Delete OTP atomically.
    // Only one concurrent verification can succeed.
    const deleted = await Otp.deleteOne({
      _id: record._id,
      sessionId: record.sessionId,
    });

    if (deleted.deletedCount !== 1) {
      return next(new HttpError(400, "OTP already used"));
    }

    // Find existing user or create new user.
    let user = await User.findOne({ phone });

    if (!user) {
      try {
        user = await User.create({ phone });
      } catch (err) {
        // Handle concurrent registration.
        if (err.code !== 11000) {
          throw err;
        }

        user = await User.findOne({ phone });

        if (!user) {
          throw err;
        }
      }
    }

    // Generate a completely new session ID.
    // This invalidates access tokens from the previous login.
    const sessionId = crypto.randomUUID();

    const tokens = createTokens(user._id, sessionId);

    const expiresAt = new Date(
      Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    );

    const sessionData = {
      sessionId,
      refreshTokenHash: hashToken(tokens.refreshToken),
      deviceId,
      deviceName: deviceName?.trim() || "Unknown device",
      isActive: true,
      expiresAt,
      lastUsedAt: new Date(),
    };

    // One session document per user.
    // Replacing sessionId invalidates the old device.
    try {
      await Session.findOneAndUpdate(
        { userId: user._id },
        {
          $set: sessionData,
          $setOnInsert: {
            userId: user._id,
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );
    } catch (err) {
      // Handle simultaneous upsert attempts.
      if (err.code !== 11000) {
        throw err;
      }

      await Session.findOneAndUpdate(
        { userId: user._id },
        { $set: sessionData },
        {
          new: true,
          runValidators: true,
        },
      );
    }

    res.json({
      message: "Login successful",

      accessToken: tokens.accessToken,

      refreshToken: tokens.refreshToken,

      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
};

// REFRESH ACCESS TOKEN
const getNewToken = async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken;

    if (typeof refreshToken !== "string" || !refreshToken) {
      return next(new HttpError(401, "Refresh token required"));
    }

    let decoded;

    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return next(new HttpError(401, "Invalid or expired refresh token"));
    }

    const { userId, sessionId } = decoded;

    if (!userId || !sessionId) {
      return next(new HttpError(401, "Invalid refresh token"));
    }

    // Generate replacement tokens.
    const tokens = createTokens(userId, sessionId);

    const now = new Date();

    const expiresAt = new Date(
      Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    );

    // Atomic token rotation.
    // Only the currently stored refresh token can be used.
    const session = await Session.findOneAndUpdate(
      {
        userId,
        sessionId,
        isActive: true,
        expiresAt: { $gt: now },
        refreshTokenHash: hashToken(refreshToken),
      },
      {
        $set: {
          refreshTokenHash: hashToken(tokens.refreshToken),
          expiresAt,
          lastUsedAt: now,
        },
      },
      {
        new: true,
      },
    );

    if (!session) {
      return next(
        new HttpError(
          401,
          "Refresh token invalid or session expired. Please login again.",
        ),
      );
    }

    res.json(tokens);
  } catch (err) {
    next(err);
  }
};

// LOGOUT
const logOut = async (req, res, next) => {
  try {
    await Session.updateOne(
      {
        userId: req.userData.userId,
        sessionId: req.userData.sessionId,
        isActive: true,
      },
      {
        $set: {
          isActive: false,
          refreshTokenHash: null,
        },
      },
    );

    res.json({
      message: "Logged out successfully",
    });
  } catch (err) {
    next(err);
  }
};

// SIGNUP USER
const signup = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const { name, email } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return next(new HttpError("Email already registered", 409));
    }

    const user = new User({
      name,
      email,
    });

    await user.save();

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "3d" },
    );

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(new HttpError("Email already registered", 409));
    }

    next(err);
  }
};

// LOGIN USER
const login = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return next(new HttpError("User not found. Please signup.", 404));
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "3d" },
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  signup,
  login,
  checkPhone,
  handleSendOtp,
  verifyOtp,
  getNewToken,
  logOut,
};
