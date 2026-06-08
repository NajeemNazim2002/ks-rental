require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const { Pool } = require("pg");
const bcrypt   = require("bcryptjs");

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

async function seed() {
  console.log("🌱 Seeding database...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL, phone TEXT, license TEXT,
      role TEXT NOT NULL DEFAULT 'customer', verified BOOLEAN NOT NULL DEFAULT false, joined TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS vehicles (
      id SERIAL PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, category TEXT NOT NULL,
      price NUMERIC NOT NULL, status TEXT NOT NULL DEFAULT 'available', plate TEXT UNIQUE NOT NULL,
      fuel TEXT, seats INTEGER, year INTEGER, rating NUMERIC DEFAULT 5.0, trips INTEGER DEFAULT 0, image_url TEXT
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY, customer_id INTEGER REFERENCES users(id), customer_name TEXT,
      vehicle_id INTEGER REFERENCES vehicles(id), vehicle_name TEXT,
      start_date TEXT, end_date TEXT, days INTEGER, total NUMERIC, status TEXT DEFAULT 'upcoming',
      pickup TEXT, dropoff TEXT, notes TEXT, payment_status TEXT DEFAULT 'pending',
      payment_method TEXT DEFAULT '', gps_location TEXT, lat NUMERIC, lng NUMERIC, created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY, customer_id INTEGER REFERENCES users(id), customer_name TEXT,
      vehicle_id INTEGER REFERENCES vehicles(id), vehicle_name TEXT,
      rating INTEGER, comment TEXT, date TEXT, approved BOOLEAN DEFAULT false
    );
  `);

  await pool.query("DELETE FROM reviews");
  await pool.query("DELETE FROM bookings");
  await pool.query("DELETE FROM vehicles");
  await pool.query("DELETE FROM users");
  await pool.query("ALTER SEQUENCE IF EXISTS users_id_seq    RESTART WITH 1");
  await pool.query("ALTER SEQUENCE IF EXISTS vehicles_id_seq RESTART WITH 1");
  await pool.query("ALTER SEQUENCE IF EXISTS reviews_id_seq  RESTART WITH 1");

  const adminPw = bcrypt.hashSync("admin123", 10);
  const custPw  = bcrypt.hashSync("cust123",  10);
  const pass123 = bcrypt.hashSync("pass123",  10);

  const users = [
    ["Admin",         "admin@ks.com",    adminPw,"+94 11 000 0000","ADMIN",    "admin",    true,  "2024-01-01"],
    ["Demo Customer", "customer@ks.com", custPw, "+94 771 000 000","B1234567", "customer", true,  "2026-01-01"],
    ["Priya Sharma",  "priya@email.com", pass123,"+94 771 234 567","B9876543", "customer", true,  "2025-09-15"],
    ["Amal Perera",   "amal@email.com",  pass123,"+94 777 654 321","C1122334", "customer", true,  "2025-11-20"],
    ["Ravi Kumar",    "ravi@email.com",  pass123,"+94 712 345 678","D4455667", "customer", true,  "2026-02-10"],
    ["Nisha Fernando","nisha@email.com", pass123,"+94 761 987 654","E7788990", "customer", false, "2026-03-05"],
  ];
  for (const u of users) {
    await pool.query(
      "INSERT INTO users (name,email,password,phone,license,role,verified,joined) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      u
    );
  }

  const vehicles = [
    ["Toyota Camry","car","Sedan",45,"available","KS-1021","Petrol",5,2022,4.8,34],
    ["Honda Civic","car","Sedan",38,"available","KS-1035","Petrol",5,2021,4.6,28],
    ["Ford Explorer","car","SUV",75,"rented","KS-2010","Diesel",7,2023,4.9,19],
    ["BMW X5","car","SUV",110,"available","KS-2055","Petrol",5,2023,4.9,12],
    ["Tesla Model 3","car","Electric",95,"maintenance","KS-3001","Electric",5,2023,4.7,8],
    ["Yamaha MT-15","bike","Sport",18,"available","KS-B101","Petrol",2,2022,4.5,41],
    ["Honda CB500","bike","Cruiser",22,"available","KS-B102","Petrol",2,2021,4.7,22],
    ["Royal Enfield Bullet","bike","Cruiser",25,"rented","KS-B103","Petrol",2,2022,4.8,30],
    ["Kawasaki Ninja","bike","Sport",30,"available","KS-B104","Petrol",2,2023,4.6,17],
    ["Toyota Fortuner","car","SUV",85,"available","KS-2088","Diesel",7,2022,4.9,23],
  ];
  for (const v of vehicles) {
    await pool.query(
      "INSERT INTO vehicles (name,type,category,price,status,plate,fuel,seats,year,rating,trips) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
      v
    );
  }

  const bookings = [
    ["BK001",3,"Priya Sharma",3,"Ford Explorer","2026-05-28","2026-06-02",5,375,"active","Airport","City Center","paid","card","Colombo Fort",6.934,79.850,"2026-05-20T10:00:00Z"],
    ["BK002",4,"Amal Perera",8,"Royal Enfield Bullet","2026-06-01","2026-06-03",2,50,"active","Main Office","Main Office","paid","card","Galle Road",6.897,79.861,"2026-05-25T09:00:00Z"],
    ["BK003",3,"Priya Sharma",1,"Toyota Camry","2026-04-10","2026-04-13",3,135,"completed","Main Office","Main Office","paid","paypal",null,null,null,"2026-04-05T08:00:00Z"],
    ["BK004",5,"Ravi Kumar",4,"BMW X5","2026-05-20","2026-05-22",2,220,"completed","Hotel Galle","Hotel Galle","paid","card",null,null,null,"2026-05-15T11:00:00Z"],
    ["BK005",6,"Nisha Fernando",6,"Yamaha MT-15","2026-06-10","2026-06-12",2,36,"upcoming","Main Office","Main Office","pending","",null,null,null,"2026-06-01T14:00:00Z"],
  ];
  for (const b of bookings) {
    await pool.query(
      "INSERT INTO bookings (id,customer_id,customer_name,vehicle_id,vehicle_name,start_date,end_date,days,total,status,pickup,dropoff,payment_status,payment_method,gps_location,lat,lng,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)",
      b
    );
  }

  const reviews = [
    [3,"Priya Sharma",3,"Ford Explorer",5,"Absolutely amazing experience! Spotless car and top-notch service.","2026-04-14",true],
    [5,"Ravi Kumar",4,"BMW X5",5,"Luxury at an unbeatable price. The BMW was immaculate. Will rent again!","2026-05-23",true],
    [4,"Amal Perera",7,"Honda CB500",4,"Great bike, smooth ride. Pickup was quick and staff were helpful.","2026-05-10",true],
  ];
  for (const r of reviews) {
    await pool.query(
      "INSERT INTO reviews (customer_id,customer_name,vehicle_id,vehicle_name,rating,comment,date,approved) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      r
    );
  }

  console.log("✅ Database seeded successfully!");
  await pool.end();
}

seed().catch(err => { console.error("❌ Seed failed:", err.message); process.exit(1); });
