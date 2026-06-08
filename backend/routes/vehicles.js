const express = require("express");
const db      = require("../db");
const { authMiddleware, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type)   filter.type   = type;
    if (status) filter.status = status;
    res.json(await db.getAllVehicles(filter));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const v = await db.findVehicleById(Number(req.params.id));
    if (!v) return res.status(404).json({ error: "Vehicle not found" });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, price, plate, type, category, fuel, seats, year, status, image_url } = req.body;
    if (!name || !price || !plate)
      return res.status(400).json({ error: "name, price and plate are required" });

    const existing = await db.findVehicleByPlate(plate);
    if (existing) return res.status(409).json({ error: "A vehicle with this plate already exists" });

    const newVehicle = await db.insertVehicle({
      name: String(name), type: type || "car", category: category || "Sedan",
      price: Number(price), plate: String(plate), fuel: fuel || "Petrol",
      seats: Number(seats) || 5, year: Number(year) || 2024,
      status: status || "available", image_url: image_url || "",
    });
    res.status(201).json(newVehicle);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const v = await db.updateVehicle(Number(req.params.id), req.body);
    if (!v) return res.status(404).json({ error: "Vehicle not found" });
    res.json(v);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const ok = await db.deleteVehicle(Number(req.params.id));
    if (!ok) return res.status(404).json({ error: "Vehicle not found" });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
