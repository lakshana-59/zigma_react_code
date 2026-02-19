/* eslint-disable */
import React, { useState, useEffect } from "react";

const API = "http://localhost:5000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [driverName, setDriverName] = useState("");
  const [driverEmail, setDriverEmail] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [driverAadhar, setDriverAadhar] = useState("");
  const [editingDriver, setEditingDriver] = useState(null);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [isRegistering, setIsRegistering] = useState(false);
  const [errors, setErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});

  const showMessage = (msg, type = "info") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 3000);
  };

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  //  Validations 
  const validateEmail = (val) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val);
  const validatePhone = (val) => /^\d{10}$/.test(val);
  const validateAadhar = (val) => /^\d{12}$/.test(val);

  const validateAddForm = () => {
    const e = {};
    if (!driverName.trim()) e.driverName = "Name is required";
    if (!driverEmail.trim()) e.driverEmail = "Email is required";
    else if (!validateEmail(driverEmail)) e.driverEmail = "Enter a valid email";
    if (!driverPhone.trim()) e.driverPhone = "Phone is required";
    else if (!validatePhone(driverPhone)) e.driverPhone = "Phone must be exactly 10 digits";
    if (!driverAadhar.trim()) e.driverAadhar = "Aadhar is required";
    else if (!validateAadhar(driverAadhar)) e.driverAadhar = "Aadhar must be exactly 12 digits";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateEditForm = () => {
    const e = {};
    if (!editingDriver.name.trim()) e.name = "Name is required";
    if (!editingDriver.email.trim()) e.email = "Email is required";
    else if (!validateEmail(editingDriver.email)) e.email = "Enter a valid email";
    if (!editingDriver.phone.trim()) e.phone = "Phone is required";
    else if (!validatePhone(editingDriver.phone)) e.phone = "Phone must be exactly 10 digits";
    if (!editingDriver.aadhar.trim()) e.aadhar = "Aadhar is required";
    else if (!validateAadhar(editingDriver.aadhar)) e.aadhar = "Aadhar must be exactly 12 digits";
    setEditErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateAuthForm = () => {
    const e = {};
    if (!email.trim()) e.email = "Email is required";
    else if (!validateEmail(email)) e.email = "Enter a valid email";
    if (!password.trim()) e.password = "Password is required";
    else if (password.length < 8) e.password = "Password must be at least 8 characters";
    else if (!/[a-zA-Z]/.test(password)) e.password = "Password must contain at least one letter";
    else if (!/[0-9]/.test(password)) e.password = "Password must contain at least one number";
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  //  Auth
  const register = async () => {
    if (!validateAuthForm()) return;
    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    showMessage(data.message, res.ok ? "success" : "error");
    if (res.ok) { setIsRegistering(false); setErrors({}); }
  };

  const login = async () => {
    if (!validateAuthForm()) return;
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
      showMessage("Login Successful!", "success");
      setErrors({});
    } else {
      showMessage(data.message || "Login Failed", "error");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setDrivers([]);
  };

  // Drivers CRUD 
  const fetchDrivers = async () => {
    const res = await fetch(`${API}/drivers`, { headers: authHeaders() });
    const data = await res.json();
    if (Array.isArray(data)) setDrivers(data);
  };

  useEffect(() => {
    if (token) fetchDrivers();
  }, [token]);

  const addDriver = async () => {
    if (!validateAddForm()) return;
    const res = await fetch(`${API}/drivers`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name: driverName, email: driverEmail, phone: driverPhone, aadhar: driverAadhar }),
    });
    const data = await res.json();
    showMessage(data.message, res.ok ? "success" : "error");
    if (res.ok) {
      setDriverName(""); setDriverEmail(""); setDriverPhone(""); setDriverAadhar("");
      setErrors({});
      fetchDrivers();
    }
  };

  const updateDriver = async () => {
    if (!validateEditForm()) return;
    const res = await fetch(`${API}/drivers/${editingDriver.id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ name: editingDriver.name, email: editingDriver.email, phone: editingDriver.phone, aadhar: editingDriver.aadhar }),
    });
    const data = await res.json();
    showMessage(data.message, res.ok ? "success" : "error");
    if (res.ok) { setEditingDriver(null); setEditErrors({}); fetchDrivers(); }
  };

  const deleteDriver = async (id) => {
    if (!window.confirm("Are you sure you want to delete this driver?")) return;
    const res = await fetch(`${API}/drivers/${id}`, { method: "DELETE", headers: authHeaders() });
    const data = await res.json();
    showMessage(data.message, res.ok ? "success" : "error");
    fetchDrivers();
  };

  //  Auth Screen 
  if (!token) {
    return (
      <div style={styles.page}>
        <div style={styles.authBox}>
          <div style={styles.authLogo}>🚗</div>
          <h2 style={styles.authHeading}>{isRegistering ? "Create Account" : "Welcome Back"}</h2>
          <p style={styles.authSubtext}>{isRegistering ? "Register to manage drivers" : "Login to your account"}</p>

          {message && (
            <div style={{ ...styles.message, ...(messageType === "success" ? styles.messageSuccess : styles.messageError) }}>
              {message}
            </div>
          )}

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Email</label>
            <input
              style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: "" }); }}
            />
            {errors.email && <span style={styles.errorText}>{errors.email}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.passwordWrapper}>
              <input
                style={{ ...styles.input, ...styles.passwordInput, ...(errors.password ? styles.inputError : {}) }}
                type={showPassword ? "text" : "password"}
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: "" }); }}
              />
              <span style={styles.eyeIcon} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "⊘" : "👁️"}
              </span>
            </div>
            {errors.password && <span style={styles.errorText}>{errors.password}</span>}
          </div>

          <button style={styles.authBtn} onClick={isRegistering ? register : login}>
            {isRegistering ? "Register" : "Login"}
          </button>

          <p style={styles.toggleText}>
            {isRegistering ? "Already have an account? " : "Don't have an account? "}
            <span style={styles.link} onClick={() => { setIsRegistering(!isRegistering); setErrors({}); }}>
              {isRegistering ? "Login" : "Register"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // Dashboard
  return (
    <div style={styles.dashPage}>

      {/* Navbar */}
      <div style={styles.navbar}>
        <span style={styles.navBrand}>🚗 Drivers Management</span>
        <button style={styles.logoutBtn} onClick={logout}>Logout</button>
      </div>

      <div style={styles.container}>

        {message && (
          <div style={{ ...styles.message, ...(messageType === "success" ? styles.messageSuccess : styles.messageError) }}>
            {message}
          </div>
        )}

        {/* Add Driver Card */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>➕ Add New Driver</h3>
          <div style={styles.formGrid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Full Name</label>
              <input style={{ ...styles.input, ...(errors.driverName ? styles.inputError : {}) }}
                placeholder="Driver Name" value={driverName}
                onChange={(e) => { setDriverName(e.target.value); setErrors({ ...errors, driverName: "" }); }} />
              {errors.driverName && <span style={styles.errorText}>{errors.driverName}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email</label>
              <input style={{ ...styles.input, ...(errors.driverEmail ? styles.inputError : {}) }}
                placeholder="driver@example.com" value={driverEmail}
                onChange={(e) => { setDriverEmail(e.target.value); setErrors({ ...errors, driverEmail: "" }); }} />
              {errors.driverEmail && <span style={styles.errorText}>{errors.driverEmail}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Phone (10 digits)</label>
              <input style={{ ...styles.input, ...(errors.driverPhone ? styles.inputError : {}) }}
                placeholder="9876543210" value={driverPhone} maxLength={10}
                onChange={(e) => { setDriverPhone(e.target.value.replace(/\D/, "")); setErrors({ ...errors, driverPhone: "" }); }} />
              {errors.driverPhone && <span style={styles.errorText}>{errors.driverPhone}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Aadhar (12 digits)</label>
              <input style={{ ...styles.input, ...(errors.driverAadhar ? styles.inputError : {}) }}
                placeholder="123456789012" value={driverAadhar} maxLength={12}
                onChange={(e) => { setDriverAadhar(e.target.value.replace(/\D/, "")); setErrors({ ...errors, driverAadhar: "" }); }} />
              {errors.driverAadhar && <span style={styles.errorText}>{errors.driverAadhar}</span>}
            </div>
          </div>
          <button style={styles.addBtn} onClick={addDriver}>+ Add Driver</button>
        </div>

        {/* Drivers Table */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📋 All Drivers ({drivers.length})</h3>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["ID", "Name", "Email", "Phone", "Aadhar", "Actions"].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {drivers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ ...styles.td, textAlign: "center", color: "#aaa", padding: 32 }}>
                      No drivers found. Add one above!
                    </td>
                  </tr>
                ) : (
                  drivers.map((d, i) => (
                    <tr key={d.id} style={{ background: i % 2 === 0 ? "#fff" : "#f8fafc" }}>
                      <td style={styles.td}>{d.id}</td>
                      <td style={{ ...styles.td, fontWeight: 600 }}>{d.name}</td>
                      <td style={styles.td}>{d.email}</td>
                      <td style={styles.td}>{d.phone}</td>
                      <td style={styles.td}>{d.aadhar}</td>
                      <td style={styles.td}>
                        <button style={styles.editBtn} onClick={() => { setEditingDriver({ ...d }); setEditErrors({}); }}>Edit</button>
                        <button style={styles.deleteBtn} onClick={() => deleteDriver(d.id)}>Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Modal Popup */}
      {editingDriver && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>✏️ Edit Driver</h3>
              <span style={styles.modalClose} onClick={() => { setEditingDriver(null); setEditErrors({}); }}>✕</span>
            </div>

            <div style={styles.formGrid}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Full Name</label>
                <input style={{ ...styles.input, ...(editErrors.name ? styles.inputError : {}) }}
                  value={editingDriver.name}
                  onChange={(e) => { setEditingDriver({ ...editingDriver, name: e.target.value }); setEditErrors({ ...editErrors, name: "" }); }} />
                {editErrors.name && <span style={styles.errorText}>{editErrors.name}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Email</label>
                <input style={{ ...styles.input, ...(editErrors.email ? styles.inputError : {}) }}
                  value={editingDriver.email}
                  onChange={(e) => { setEditingDriver({ ...editingDriver, email: e.target.value }); setEditErrors({ ...editErrors, email: "" }); }} />
                {editErrors.email && <span style={styles.errorText}>{editErrors.email}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Phone (10 digits)</label>
                <input style={{ ...styles.input, ...(editErrors.phone ? styles.inputError : {}) }}
                  value={editingDriver.phone} maxLength={10}
                  onChange={(e) => { setEditingDriver({ ...editingDriver, phone: e.target.value.replace(/\D/, "") }); setEditErrors({ ...editErrors, phone: "" }); }} />
                {editErrors.phone && <span style={styles.errorText}>{editErrors.phone}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Aadhar (12 digits)</label>
                <input style={{ ...styles.input, ...(editErrors.aadhar ? styles.inputError : {}) }}
                  value={editingDriver.aadhar} maxLength={12}
                  onChange={(e) => { setEditingDriver({ ...editingDriver, aadhar: e.target.value.replace(/\D/, "") }); setEditErrors({ ...editErrors, aadhar: "" }); }} />
                {editErrors.aadhar && <span style={styles.errorText}>{editErrors.aadhar}</span>}
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button style={styles.cancelBtn} onClick={() => { setEditingDriver(null); setEditErrors({}); }}>Cancel</button>
              <button style={styles.saveBtn} onClick={updateDriver}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  // Pages 
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    display: "flex", justifyContent: "center", alignItems: "center",
    fontFamily: "Segoe UI, sans-serif",
  },
  dashPage: {
    minHeight: "100vh",
    background: "#f0f4f8",
    fontFamily: "Segoe UI, sans-serif",
  },

  // Navbar
  navbar: {
    background: "#1a1a2e",
    padding: "16px 32px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
  },
  navBrand: { color: "#fff", fontSize: 20, fontWeight: 700, letterSpacing: 0.5 },
  logoutBtn: {
    padding: "8px 20px", background: "#e74c3c", color: "#fff",
    border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600,
  },

  //  Auth Box
  authBox: {
    background: "#fff", padding: "48px 40px", borderRadius: 16,
    boxShadow: "0 20px 60px rgba(0,0,0,0.4)", width: 420,
  },
  authLogo: { fontSize: 48, textAlign: "center", marginBottom: 12 },
  authHeading: { margin: "0 0 4px", color: "#1a1a2e", fontSize: 26, fontWeight: 700, textAlign: "center" },
  authSubtext: { margin: "0 0 28px", color: "#888", fontSize: 14, textAlign: "center" },
  authBtn: {
    width: "100%", padding: "13px", background: "#1a1a2e", color: "#fff",
    border: "none", borderRadius: 10, cursor: "pointer", fontSize: 15,
    fontWeight: 700, marginTop: 8, letterSpacing: 0.5,
  },

  // Container
  container: { maxWidth: 1000, margin: "0 auto", padding: "32px 24px" },

  // Cards
  card: {
    background: "#fff", padding: 28, borderRadius: 16,
    boxShadow: "0 2px 16px rgba(0,0,0,0.08)", marginBottom: 28,
  },
  cardTitle: { margin: "0 0 20px", color: "#1a1a2e", fontSize: 18, fontWeight: 700 },

  //  Form 
  formGrid: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px",
  },
  fieldGroup: { marginBottom: 16 },
  label: { display: "block", fontSize: 13, fontWeight: 600, color: "#555", marginBottom: 6 },
  input: {
    width: "100%", padding: "11px 14px", borderRadius: 8,
    border: "1px solid #ddd", fontSize: 14, outline: "none",
    boxSizing: "border-box", transition: "border 0.2s",
  },
  inputError: { border: "1.5px solid #e74c3c" },
  errorText: { color: "#e74c3c", fontSize: 12, marginTop: 4, display: "block" },
  passwordWrapper: { position: "relative" },
  passwordInput: { paddingRight: 44 },
  eyeIcon: {
    position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
    cursor: "pointer", fontSize: 18, userSelect: "none",
  },

  //  Buttons
  addBtn: {
    marginTop: 8, padding: "11px 28px", background: "#0f3460", color: "#fff",
    border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 700,
  },
  editBtn: {
    padding: "6px 16px", background: "#f39c12", color: "#fff",
    border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13,
    fontWeight: 600, marginRight: 8,
  },
  deleteBtn: {
    padding: "6px 16px", background: "#e74c3c", color: "#fff",
    border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600,
  },
  saveBtn: {
    padding: "10px 28px", background: "#0f3460", color: "#fff",
    border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 700,
  },
  cancelBtn: {
    padding: "10px 28px", background: "#95a5a6", color: "#fff",
    border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14,
    fontWeight: 600, marginRight: 12,
  },

  //  Table 
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    background: "#1a1a2e", color: "#fff", padding: "13px 16px",
    textAlign: "left", fontSize: 13, fontWeight: 600,
  },
  td: { padding: "12px 16px", borderBottom: "1px solid #eee", fontSize: 14, color: "#333" },

  //  Messages 
  message: {
    padding: "12px 18px", borderRadius: 10, marginBottom: 20,
    fontSize: 14, fontWeight: 500,
  },
  messageSuccess: { background: "#eafaf1", border: "1px solid #a9dfbf", color: "#1e8449" },
  messageError: { background: "#fdf2f2", border: "1px solid #f5b7b1", color: "#c0392b" },

  // Modal 
  modalOverlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.6)", display: "flex",
    justifyContent: "center", alignItems: "center", zIndex: 1000,
  },
  modal: {
    background: "#fff", borderRadius: 16, padding: "32px",
    width: 520, boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    maxHeight: "90vh", overflowY: "auto",
  },
  modalHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: 24,
  },
  modalTitle: { margin: 0, color: "#1a1a2e", fontSize: 20, fontWeight: 700 },
  modalClose: {
    fontSize: 20, cursor: "pointer", color: "#888",
    fontWeight: 700, lineHeight: 1,
  },
  modalFooter: { display: "flex", justifyContent: "flex-end", marginTop: 24 },

  // Auth misc
  toggleText: { textAlign: "center", marginTop: 20, fontSize: 14, color: "#555" },
  link: { color: "#0f3460", cursor: "pointer", fontWeight: 700 },
};

export default App;