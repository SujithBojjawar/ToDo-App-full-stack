const express = require("express");
const router = express.Router();
const { verifyAccessToken } = require("../middleware/authMiddleware");

router.get("/profile", verifyAccessToken, (req, res) => {
  res.json({
    message: "Protected route accessed!",
    user: req.user
  });
});

module.exports = router;
