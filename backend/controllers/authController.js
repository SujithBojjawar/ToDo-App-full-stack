const db = require("../config/db");
const bcrypt = require("bcrypt");
const { createAccessToken, createRefreshToken } = require("../utils/tokenUtils");

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const [exists] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

    if (exists.length > 0)
      return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashed]
    );

    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error", err });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = rows[0];

    if (!user) return res.status(400).json({ message: "Invalid email" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid password" });

    const payload = { id: user.id, name: user.name, email: user.email };

    const accessToken = createAccessToken(payload);
    const refreshToken = createRefreshToken(payload);

    res.cookie("jid", refreshToken, {
      httpOnly: true,
      path: "/api/auth/refresh",
    });

    res.json({ accessToken, user: payload });
  } catch (err) {
    res.status(500).json({ message: "Server Error", err });
  }
};

module.exports = { registerUser, loginUser };
