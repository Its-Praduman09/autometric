import React, { useEffect, useState } from "react";
import axios from "axios";

interface Vehicle {
  id: number;
  make: string;
  model: string;
  year: number;
  ownerName: string;
  createdAt: string;
}

function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    ownerName: "",
    make: "",
    model: "",
    year: 2026,
  });

  const fetchVehicles = async () => {
    try {
      const response = await axios.get("http://localhost:3000/vehicles");
      setVehicles(response.data);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post("http://localhost:3000/vehicles", formData);
      setFormData({ ownerName: "", make: "", model: "", year: 2026 });
      await fetchVehicles();
    } catch (error) {
      alert("Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Confirm Deletion?")) {
      try {
        await axios.delete(`http://localhost:3000/vehicles/${id}`);
        fetchVehicles();
      } catch (error) {
        alert("Delete failed");
      }
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.make.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.statusGroup}>
          <h1 style={styles.title}>
            AutoMetric <span style={styles.version}>PRO</span>
          </h1>
          <div style={styles.indicator}>
            <span style={styles.dot}></span> System Live | Surat, IN
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {/* STATS SECTION */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Total Registry</span>
            <span style={styles.statValue}>{vehicles.length} Units</span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Latest Activity</span>
            <span style={styles.statValue}>
              {vehicles[0]?.make || "Waiting..."}
            </span>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Service Status</span>
            {/* Merged Style Fix Here */}
            <span style={{ ...styles.statValue, color: "#10b981" }}>
              Operational
            </span>
          </div>
        </div>

        {/* REGISTRATION FORM */}
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Vehicle Onboarding</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              style={styles.input}
              placeholder="Owner Name"
              value={formData.ownerName}
              onChange={(e) =>
                setFormData({ ...formData, ownerName: e.target.value })
              }
              required
            />
            <input
              style={styles.input}
              placeholder="Make"
              value={formData.make}
              onChange={(e) =>
                setFormData({ ...formData, make: e.target.value })
              }
              required
            />
            <input
              style={styles.input}
              placeholder="Model"
              value={formData.model}
              onChange={(e) =>
                setFormData({ ...formData, model: e.target.value })
              }
              required
            />
            <button type="submit" style={styles.button} disabled={isSubmitting}>
              {isSubmitting ? "Connecting..." : "Register"}
            </button>
          </form>
        </section>

        {/* REGISTRY TABLE */}
        <section style={styles.card}>
          <div style={styles.tableHeader}>
            <h2 style={styles.sectionTitle}>Live Workshop Registry</h2>
            <input
              style={styles.searchInput}
              placeholder="🔎 Search by owner or make..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading ? (
            <p style={styles.textCenter}>Synchronizing with PostgreSQL...</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>OWNER</th>
                  <th style={styles.th}>VEHICLE</th>
                  <th style={styles.th}>TIMESTAMP</th>
                  <th style={styles.th}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((v) => (
                  <tr key={v.id} style={styles.tr}>
                    <td style={styles.td}>#{v.id}</td>
                    <td style={styles.td}>
                      <strong>{v.ownerName}</strong>
                    </td>
                    <td style={styles.td}>
                      {v.year} {v.make} {v.model}
                    </td>
                    <td style={styles.td}>
                      {new Date(v.createdAt).toLocaleTimeString()}
                    </td>
                    <td style={styles.td}>
                      <button
                        onClick={() => handleDelete(v.id)}
                        style={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: "#020202",
    color: "#fafafa",
    minHeight: "100vh",
    padding: "40px 20px",
    fontFamily: "'Inter', sans-serif",
  },
  header: {
    maxWidth: "1100px",
    margin: "0 auto 40px",
    borderBottom: "1px solid #111",
    paddingBottom: "20px",
  },
  statusGroup: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    margin: 0,
    fontWeight: 900,
    fontSize: "28px",
    letterSpacing: "-1.5px",
  },
  version: {
    fontSize: "10px",
    background: "#3b82f6",
    color: "white",
    padding: "2px 10px",
    borderRadius: "20px",
    marginLeft: "8px",
  },
  indicator: {
    color: "#10b981",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  dot: {
    width: "8px",
    height: "8px",
    backgroundColor: "#10b981",
    borderRadius: "50%",
    boxShadow: "0 0 10px #10b981",
  },
  main: {
    maxWidth: "1100px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "30px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },
  statCard: {
    backgroundColor: "#0a0a0a",
    border: "1px solid #151515",
    padding: "25px",
    borderRadius: "16px",
  },
  statLabel: {
    color: "#555",
    fontSize: "11px",
    textTransform: "uppercase",
    fontWeight: 600,
  },
  statValue: {
    fontSize: "24px",
    fontWeight: 800,
    color: "#fff",
    marginTop: "8px",
    display: "block",
  },
  card: {
    backgroundColor: "#0a0a0a",
    border: "1px solid #151515",
    borderRadius: "16px",
    padding: "30px",
  },
  sectionTitle: {
    fontSize: "12px",
    textTransform: "uppercase",
    color: "#444",
    letterSpacing: "2px",
    fontWeight: 700,
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },
  searchInput: {
    backgroundColor: "#111",
    border: "1px solid #222",
    color: "white",
    padding: "10px 20px",
    borderRadius: "30px",
    width: "280px",
    outline: "none",
  },
  form: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr auto",
    gap: "15px",
    marginTop: "20px",
  },
  input: {
    backgroundColor: "#111",
    border: "1px solid #222",
    color: "white",
    padding: "14px",
    borderRadius: "8px",
    outline: "none",
  },
  button: {
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    padding: "0 30px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
  },
  deleteBtn: {
    backgroundColor: "transparent",
    color: "#666",
    border: "1px solid #222",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "11px",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  theadRow: { textAlign: "left", borderBottom: "1px solid #111" },
  th: { padding: "15px", color: "#333", fontSize: "11px" },
  td: {
    padding: "20px 15px",
    fontSize: "14px",
    borderBottom: "1px solid #080808",
  },
  tr: { transition: "0.2s" },
  textCenter: { textAlign: "center", color: "#555" },
};

export default App;
