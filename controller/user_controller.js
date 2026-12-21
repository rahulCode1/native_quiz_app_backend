const User = require("../model/user_model");
const formatUser = require("../utils/format_user.js");
const HttpError = require("../utils/http_error.js");

const verifyLogin = async (req, res, next) => {
  try {
    const { userId } = req.userData;
    const user = await User.findById(userId);
    if (!user) {
      return next(new HttpError("User not found.", 404));
    }
    return res.status(200).json({ user: formatUser(user) });
  } catch (error) {
    console.error("GetMe Error:", error.message);
    next(error);
  }
};

// UPDATE MY PROFILE
const saveUser = async (req, res, next) => {
  try {
    const { name } = req.body || {};
    const { userId } = req.userData;

    if (typeof name !== "string" || !name.trim()) {
      return next(new HttpError( "Name is required", 400));
    }

   
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { name: name.trim() } },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!user) {
      return next(new HttpError("User not found", 404));
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { verifyLogin, saveUser };
