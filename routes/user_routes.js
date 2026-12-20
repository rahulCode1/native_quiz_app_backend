const express = require("express");
const router = express.Router();

const { getMyProfile, saveUser } = require("../controller/user_controller");

const authCheck = require("../middleware/auth/auth_check");

// GET PROFILE
router.get("/me", authCheck, getMyProfile);

// UPDATE PROFILE
router.put("/me", authCheck, saveUser);

module.exports = router;
