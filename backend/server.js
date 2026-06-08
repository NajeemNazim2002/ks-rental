const express = require("express");
const cors    = require("cors");

const authRoutes    = require("./routes/auth");
const vehicleRoutes = require("./routes/vehicles");
const bookingRoutes = require("./routes/bookings");
const { reviewsRouter, usersRouter } = require("./routes/other");

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

app.use("/api/auth",     authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews",  reviewsRouter);
app.use("/api/users",    usersRouter);

app.get("/api/health", (_, res) => res.json({ status: "ok", time: new Date().toISOString() }));

app.use((err, req, res, next) => {
  console.error("ERROR:", err.message);
  res.status(500).json({ error: err.message || "Internal server error" });
});

// Local dev only
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`KS Rental API → http://localhost:${PORT}`));
}

module.exports = app;
