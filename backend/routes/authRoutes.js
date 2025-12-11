const express = require("express");
const router = express.Router();

const { registerUser, loginUser } = require("../controllers/authController");
const { refreshTokenHandler } = require("../controllers/refreshController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshTokenHandler);

module.exports = router;
