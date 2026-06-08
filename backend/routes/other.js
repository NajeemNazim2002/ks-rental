const express = require("express");
const db      = require("../db");
const { authMiddleware, adminOnly } = require("../middleware/auth");

// ── Reviews ──
const reviewsRouter = express.Router();

reviewsRouter.get("/", async (req, res) => {
  try { res.json(await db.getApprovedReviews(req.query.vehicle_id)); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

reviewsRouter.get("/all", authMiddleware, adminOnly, async (req, res) => {
  try { res.json(await db.getAllReviews()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

reviewsRouter.get("/mine", authMiddleware, async (req, res) => {
  try {
    const all = await db.getAllReviews();
    res.json(all.filter(r => r.customer_id === req.user.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

reviewsRouter.post("/", authMiddleware, async (req, res) => {
  try {
    const { vehicle_id, vehicle_name, rating, comment } = req.body;
    if (!vehicle_id || !rating || !comment)
      return res.status(400).json({ error: "vehicle_id, rating, comment required" });
    res.status(201).json(await db.insertReview({
      customer_id: req.user.id, customer_name: req.user.name,
      vehicle_id: Number(vehicle_id), vehicle_name: vehicle_name || "",
      rating: Number(rating), comment,
      date: new Date().toISOString().split("T")[0],
      approved: false
    }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

reviewsRouter.patch("/:id/approve", authMiddleware, adminOnly, async (req, res) => {
  try {
    const r = await db.updateReview(Number(req.params.id), { approved: true });
    if (!r) return res.status(404).json({ error: "Not found" });
    res.json(r);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

reviewsRouter.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ok = await db.deleteReview(Number(req.params.id));
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Users ──
const usersRouter = express.Router();

usersRouter.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: "Not found" });
    const { password: _pw, ...safe } = user;
    res.json(safe);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

usersRouter.patch("/me", authMiddleware, async (req, res) => {
  try {
    const { name, phone, license } = req.body;
    const updated = await db.updateUser(req.user.id, {
      ...(name    && { name }),
      ...(phone   && { phone }),
      ...(license && { license }),
    });
    if (!updated) return res.status(404).json({ error: "Not found" });
    const { password: _pw, ...safe } = updated;
    res.json(safe);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

usersRouter.get("/stats", authMiddleware, adminOnly, async (req, res) => {
  try { res.json(await db.getStats()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

usersRouter.get("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await db.getAllUsers();
    res.json(users.map(({ password: _pw, ...u }) => u));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = { reviewsRouter, usersRouter };
