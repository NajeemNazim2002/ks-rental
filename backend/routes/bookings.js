const express = require("express");
const db      = require("../db");
const { authMiddleware, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role === "admin") return res.json(await db.getAllBookings());
    res.json(await db.getBookingsByUser(req.user.id));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const b = await db.findBookingById(req.params.id);
    if (!b) return res.status(404).json({ error: "Not found" });
    if (req.user.role !== "admin" && b.customer_id !== req.user.id)
      return res.status(403).json({ error: "Forbidden" });
    res.json(b);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { vehicle_id, start_date, end_date, pickup, dropoff } = req.body;
    if (!vehicle_id || !start_date || !end_date)
      return res.status(400).json({ error: "vehicle_id, start_date, end_date required" });

    const vehicle = await db.findVehicleById(Number(vehicle_id));
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
    if (vehicle.status !== "available") return res.status(409).json({ error: "Vehicle not available" });

    const days  = Math.max(1, Math.floor((new Date(end_date) - new Date(start_date)) / 86400000));
    const total = days * vehicle.price;
    const count = await db.countBookings();
    const id    = `BK${String(count + 1).padStart(3, "0")}`;

    const booking = await db.insertBooking({
      id, customer_id: req.user.id, customer_name: req.user.name,
      vehicle_id: vehicle.id, vehicle_name: vehicle.name,
      start_date, end_date, days, total,
      status: "upcoming", pickup: pickup || "Main Office", dropoff: dropoff || "Main Office",
      payment_status: "pending", payment_method: "",
      gps_location: null, lat: null, lng: null,
      created_at: new Date().toISOString()
    });

    await db.updateVehicle(vehicle.id, { status: "rented" });
    res.status(201).json(booking);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch("/:id/pay", authMiddleware, async (req, res) => {
  try {
    const { payment_method } = req.body;
    if (!payment_method) return res.status(400).json({ error: "payment_method required" });
    const b = await db.findBookingById(req.params.id);
    if (!b) return res.status(404).json({ error: "Not found" });
    if (req.user.role !== "admin" && b.customer_id !== req.user.id)
      return res.status(403).json({ error: "Forbidden" });
    res.json(await db.updateBooking(req.params.id, { payment_status: "paid", payment_method, status: "upcoming" }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch("/:id/status", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["active","completed","cancelled","upcoming"];
    if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status" });

    const b = await db.findBookingById(req.params.id);
    if (!b) return res.status(404).json({ error: "Not found" });

    const updates = { status };
    if (status === "completed") updates.payment_status = "paid";
    const updated = await db.updateBooking(req.params.id, updates);

    if (status === "completed" || status === "cancelled")
      await db.updateVehicle(b.vehicle_id, { status: "available" });
    if (status === "active")
      await db.updateVehicle(b.vehicle_id, { status: "rented" });

    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
