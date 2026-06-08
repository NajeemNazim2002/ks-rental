const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id       SERIAL PRIMARY KEY,
      name     TEXT NOT NULL,
      email    TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone    TEXT,
      license  TEXT,
      role     TEXT NOT NULL DEFAULT 'customer',
      verified BOOLEAN NOT NULL DEFAULT false,
      joined   TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS vehicles (
      id        SERIAL PRIMARY KEY,
      name      TEXT NOT NULL,
      type      TEXT NOT NULL,
      category  TEXT NOT NULL,
      price     NUMERIC NOT NULL,
      status    TEXT NOT NULL DEFAULT 'available',
      plate     TEXT UNIQUE NOT NULL,
      fuel      TEXT,
      seats     INTEGER,
      year      INTEGER,
      rating    NUMERIC DEFAULT 5.0,
      trips     INTEGER DEFAULT 0,
      image_url TEXT
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id             TEXT PRIMARY KEY,
      customer_id    INTEGER REFERENCES users(id),
      customer_name  TEXT,
      vehicle_id     INTEGER REFERENCES vehicles(id),
      vehicle_name   TEXT,
      start_date     TEXT,
      end_date       TEXT,
      days           INTEGER,
      total          NUMERIC,
      status         TEXT DEFAULT 'upcoming',
      pickup         TEXT,
      dropoff        TEXT,
      notes          TEXT,
      payment_status TEXT DEFAULT 'pending',
      payment_method TEXT DEFAULT '',
      gps_location   TEXT,
      lat            NUMERIC,
      lng            NUMERIC,
      created_at     TEXT
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id            SERIAL PRIMARY KEY,
      customer_id   INTEGER REFERENCES users(id),
      customer_name TEXT,
      vehicle_id    INTEGER REFERENCES vehicles(id),
      vehicle_name  TEXT,
      rating        INTEGER,
      comment       TEXT,
      date          TEXT,
      approved      BOOLEAN DEFAULT false
    );
  `);
}
initSchema().catch(err => console.error("Schema init error:", err));

const first = r => r.rows[0] || null;
const rows  = r => r.rows;

const db = {
  // Users
  findUserByEmail: async (email) => first(await pool.query("SELECT * FROM users WHERE email=$1", [email])),
  findUserById:    async (id)    => first(await pool.query("SELECT * FROM users WHERE id=$1", [id])),
  getAllUsers:     async ()      => rows(await pool.query("SELECT * FROM users ORDER BY id")),
  insertUser: async (u) => first(await pool.query(
    `INSERT INTO users (name,email,password,phone,license,role,verified,joined)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [u.name, u.email, u.password, u.phone||null, u.license||null, u.role||"customer", u.verified||false, u.joined]
  )),
  updateUser: async (id, upd) => {
    const keys = Object.keys(upd);
    if (!keys.length) return db.findUserById(id);
    const sets = keys.map((k,i) => `${k}=$${i+2}`).join(",");
    return first(await pool.query(`UPDATE users SET ${sets} WHERE id=$1 RETURNING *`, [id, ...keys.map(k=>upd[k])]));
  },

  // Vehicles
  getAllVehicles: async (filter={}) => {
    let q = "SELECT * FROM vehicles WHERE 1=1"; const p=[];
    if (filter.type)   { p.push(filter.type);   q+=` AND type=$${p.length}`; }
    if (filter.status) { p.push(filter.status); q+=` AND status=$${p.length}`; }
    return rows(await pool.query(q+" ORDER BY id", p));
  },
  findVehicleById:    async (id)    => first(await pool.query("SELECT * FROM vehicles WHERE id=$1",    [id])),
  findVehicleByPlate: async (plate) => first(await pool.query("SELECT * FROM vehicles WHERE plate=$1", [plate])),
  insertVehicle: async (v) => first(await pool.query(
    `INSERT INTO vehicles (name,type,category,price,status,plate,fuel,seats,year,rating,trips,image_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,5.0,0,$10) RETURNING *`,
    [v.name,v.type,v.category,v.price,v.status||"available",v.plate,v.fuel||null,v.seats||null,v.year||null,v.image_url||null]
  )),
  updateVehicle: async (id, upd) => {
    const keys = Object.keys(upd);
    if (!keys.length) return db.findVehicleById(id);
    const sets = keys.map((k,i)=>`${k}=$${i+2}`).join(",");
    return first(await pool.query(`UPDATE vehicles SET ${sets} WHERE id=$1 RETURNING *`,[id,...keys.map(k=>upd[k])]));
  },
  deleteVehicle: async (id) => { const r=await pool.query("DELETE FROM vehicles WHERE id=$1",[id]); return r.rowCount>0; },

  // Bookings
  getAllBookings:     async ()    => rows(await pool.query("SELECT * FROM bookings ORDER BY created_at DESC")),
  getBookingsByUser: async (uid) => rows(await pool.query("SELECT * FROM bookings WHERE customer_id=$1 ORDER BY created_at DESC",[uid])),
  findBookingById:   async (id)  => first(await pool.query("SELECT * FROM bookings WHERE id=$1",[id])),
  insertBooking: async (b) => first(await pool.query(
    `INSERT INTO bookings (id,customer_id,customer_name,vehicle_id,vehicle_name,start_date,end_date,days,total,status,pickup,dropoff,notes,payment_status,payment_method,gps_location,lat,lng,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) RETURNING *`,
    [b.id,b.customer_id,b.customer_name,b.vehicle_id,b.vehicle_name,b.start_date,b.end_date,b.days,b.total,b.status||"upcoming",b.pickup,b.dropoff,b.notes||null,b.payment_status||"pending",b.payment_method||"",b.gps_location||null,b.lat||null,b.lng||null,b.created_at]
  )),
  updateBooking: async (id, upd) => {
    const keys = Object.keys(upd);
    if (!keys.length) return db.findBookingById(id);
    const sets = keys.map((k,i)=>`${k}=$${i+2}`).join(",");
    return first(await pool.query(`UPDATE bookings SET ${sets} WHERE id=$1 RETURNING *`,[id,...keys.map(k=>upd[k])]));
  },
  countBookings: async () => { const r=await pool.query("SELECT COUNT(*) FROM bookings"); return parseInt(r.rows[0].count,10); },

  // Reviews
  getAllReviews:      async ()    => rows(await pool.query("SELECT * FROM reviews ORDER BY id DESC")),
  getApprovedReviews: async (vid) => vid
    ? rows(await pool.query("SELECT * FROM reviews WHERE approved=true AND vehicle_id=$1 ORDER BY id DESC",[Number(vid)]))
    : rows(await pool.query("SELECT * FROM reviews WHERE approved=true ORDER BY id DESC")),
  findReviewById: async (id) => first(await pool.query("SELECT * FROM reviews WHERE id=$1",[id])),
  insertReview: async (r) => first(await pool.query(
    `INSERT INTO reviews (customer_id,customer_name,vehicle_id,vehicle_name,rating,comment,date,approved)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [r.customer_id,r.customer_name,r.vehicle_id,r.vehicle_name,r.rating,r.comment,r.date,r.approved||false]
  )),
  updateReview: async (id, upd) => {
    const keys = Object.keys(upd);
    if (!keys.length) return db.findReviewById(id);
    const sets = keys.map((k,i)=>`${k}=$${i+2}`).join(",");
    return first(await pool.query(`UPDATE reviews SET ${sets} WHERE id=$1 RETURNING *`,[id,...keys.map(k=>upd[k])]));
  },
  deleteReview: async (id) => { const r=await pool.query("DELETE FROM reviews WHERE id=$1",[id]); return r.rowCount>0; },

  // Stats
  getStats: async () => {
    const [v,b,u,rv] = await Promise.all([
      pool.query("SELECT status, COUNT(*) as c FROM vehicles GROUP BY status"),
      pool.query("SELECT status, COALESCE(SUM(total),0) as s FROM bookings GROUP BY status"),
      pool.query("SELECT COUNT(*) as c FROM users WHERE role='customer'"),
      pool.query("SELECT COUNT(*) as c FROM reviews WHERE approved=false"),
    ]);
    const vMap = Object.fromEntries(v.rows.map(r=>[r.status,parseInt(r.c)]));
    const bMap = Object.fromEntries(b.rows.map(r=>[r.status,parseFloat(r.s)]));
    return {
      totalVehicles:     Object.values(vMap).reduce((a,n)=>a+n,0),
      availableVehicles: vMap["available"]||0,
      activeBookings:    (bMap["active"]||0)+(bMap["upcoming"]||0),
      totalRevenue:      bMap["completed"]||0,
      totalCustomers:    parseInt(u.rows[0].c,10),
      pendingReviews:    parseInt(rv.rows[0].c,10),
    };
  },
};

module.exports = db;
