const BASE = "/api";

function getToken() {
  return localStorage.getItem("ks_token");
}

function headers(extra = {}) {
  const h = { "Content-Type": "application/json", ...extra };
  const t = getToken();
  if (t) h["Authorization"] = `Bearer ${t}`;
  return h;
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  // Auth
  login:    (email, password)  => request("POST", "/auth/login",    { email, password }),
  register: (data)             => request("POST", "/auth/register",  data),

  // Vehicles
  getVehicles: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request("GET", `/vehicles${q ? "?" + q : ""}`);
  },
  getVehicle:    (id)   => request("GET",    `/vehicles/${id}`),
  addVehicle:    (data) => request("POST",   "/vehicles", data),
  updateVehicle: (id, data) => request("PATCH", `/vehicles/${id}`, data),
  deleteVehicle: (id)   => request("DELETE", `/vehicles/${id}`),

  // Bookings
  getBookings:     ()        => request("GET",   "/bookings"),
  getBooking:      (id)      => request("GET",   `/bookings/${id}`),
  createBooking:   (data)    => request("POST",  "/bookings", data),
  payBooking:      (id, method) => request("PATCH", `/bookings/${id}/pay`, { payment_method: method }),
  updateBookingStatus: (id, status) => request("PATCH", `/bookings/${id}/status`, { status }),

  // Reviews
  getReviews:   (vehicle_id) => request("GET", `/reviews${vehicle_id ? "?vehicle_id=" + vehicle_id : ""}`),
  getMyReviews: ()           => request("GET", "/reviews/mine"),
  getAllReviews: ()           => request("GET", "/reviews/all"),
  addReview:    (data)       => request("POST", "/reviews", data),
  approveReview:(id)         => request("PATCH", `/reviews/${id}/approve`),
  deleteReview: (id)         => request("DELETE", `/reviews/${id}`),

  // Users
  getMe:     ()     => request("GET",   "/users/me"),
  updateMe:  (data) => request("PATCH", "/users/me", data),
  getUsers:  ()     => request("GET",   "/users"),
  getStats:  ()     => request("GET",   "/users/stats"),
};

export function saveToken(token) {
  localStorage.setItem("ks_token", token);
}
export function clearToken() {
  localStorage.removeItem("ks_token");
}
export function hasToken() {
  return !!localStorage.getItem("ks_token");
}
