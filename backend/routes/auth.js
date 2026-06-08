const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const db      = require("../db");
const { JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    const user = await db.findUserByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    if (!bcrypt.compareSync(password, user.password))
      return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET, { expiresIn: "7d" }
    );
    const { password: _pw, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (e) {
    console.error("Login error:", e.message);
    res.status(500).json({ error: e.message });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, license } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: "Name, email and password required" });

    const existing = await db.findUserByEmail(email);
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const newUser = await db.insertUser({
      name, email,
      password: bcrypt.hashSync(password, 10),
      phone: phone || "",
      license: license || "",
      role: "customer",
      verified: false,
      joined: new Date().toISOString().split("T")[0]
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET, { expiresIn: "7d" }
    );
    const { password: _pw, ...safeUser } = newUser;
    res.status(201).json({ token, user: safeUser });
  } catch (e) {
    console.error("Register error:", e.message);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
