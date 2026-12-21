const express = require("express");
const router = express.Router();

const { verifyLogin } = require("../controller/user_controller");
const { saveUser } = require("../controller/user_controller");

const authCheck = require("../middleware/auth/auth_check");

// GET PROFILE
router.get("/me", authCheck, verifyLogin);

// UPDATE PROFILE
router.put("/me", authCheck, saveUser);

module.exports = router;