const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { createAccessToken, createRefreshToken } = require("../utils/tokenUtils");

const refreshTokenHandler = async (req, res) => {
  const token = req.cookies.jid;
  if (!token) return res.status(401).json({ message: "No refresh token" });

  jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid refresh token" });

    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [decoded.id]);
    const user = rows[0];

    if (!user) return res.status(401).json({ message: "User not found" });

    const payload = { id: user.id, name: user.name, email: user.email };

    const newAccessToken = createAccessToken(payload);
    const newRefreshToken = createRefreshToken(payload);

    res.cookie("jid", newRefreshToken, {
      httpOnly: true,
      path: "/api/auth/refresh",
    });

    res.json({ accessToken: newAccessToken, user: payload });
  });
};

module.exports = { refreshTokenHandler };
