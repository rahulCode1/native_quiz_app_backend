const User = require("../model/user_model");
const HttpError = require("../utils/http_error");

// GET MY PROFILE
const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userData.userId).select(
      "phone name email",
    );

    if (!user) {
      return next(new HttpError(404, "User not found"));
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

// UPDATE MY PROFILE
const saveUser = async (req, res, next) => {
  try {
    const { name, email } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return next(new HttpError(400, "Name is required"));
    }

    if (
      email !== undefined &&
      email !== null &&
      (typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    ) {
      return next(new HttpError(400, "Enter a valid email"));
    }

    const update = {
      name: name.trim(),
    };

    if (email !== undefined) {
      update.email = email ? email.trim().toLowerCase() : null;
    }

    const user = await User.findByIdAndUpdate(
      req.userData.userId,
      { $set: update },
      {
        new: true,
        runValidators: true,
      },
    ).select("phone name email");

    if (!user) {
      return next(new HttpError(404, "User not found"));
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyProfile,
  saveUser,
};
