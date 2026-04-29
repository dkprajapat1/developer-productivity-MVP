import { useEffect, useState } from "react";

const API_BASE = "http://localhost:4000/api";

export default function Dashboard() {
  const [developers, setDevelopers] = useState([]);
  const [months, setMonths] = useState([]);
  const [selectedDeveloper, setSelectedDeveloper] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load filter options on mount
  useEffect(() => {
    fetch(`${API_BASE}/developers`)
      .then((r) => r.json())
      .then(setDevelopers)
      .catch(() => setError("Failed to load developers."));

    fetch(`${API_BASE}/months`)
      .then((r) => r.json())
      .then((m) => {
        setMonths(m);
        setSelectedMonth(m[m.length - 1] || "");
        setSelectedDeveloper("ALL");
      })
      .catch(() => setError("Failed to load months."));
  }, []);

  // Fetch dashboard data when filters change
  useEffect(() => {
    if (!selectedDeveloper || !selectedMonth) return;

    setLoading(true);
    setError("");

    const url =
      selectedDeveloper === "ALL"
        ? `${API_BASE}/dashboard/all?month=${selectedMonth}`
        : `${API_BASE}/dashboard?developer_id=${selectedDeveloper}&month=${selectedMonth}`;

    fetch(url)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Failed to load dashboard."))
      .finally(() => setLoading(false));
  }, [selectedDeveloper, selectedMonth]);

  const fmt = (v) => Number(v).toFixed(2).replace(/\.?0+$/, "");

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h2>Developer Productivity Dashboard</h2>

      {/* Filters */}
      <div style={{ marginBottom: 16 }}>
        <select value={selectedDeveloper} onChange={(e) => setSelectedDeveloper(e.target.value)}>
          <option value="ALL">All Developers</option>
          {developers.map((d) => (
            <option key={d.developer_id} value={d.developer_id}>
              {d.developer_name}
            </option>
          ))}
        </select>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          style={{ marginLeft: 8 }}
        >
          {months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* All developers view */}
      {!loading && Array.isArray(data) &&
        data.map((item) => (
          <div key={item.developer.developer_id} style={{ border: "1px solid #ccc", padding: 12, marginBottom: 12 }}>
            <p><strong>{item.developer.developer_name}</strong> — {item.developer.team_name} — {item.month}</p>
            <Metrics m={item.metrics} fmt={fmt} />
            <p><em>{item.patternHint}</em></p>
          </div>
        ))}

      {/* Single developer view */}
      {!loading && data && !Array.isArray(data) && (
        <div style={{ border: "1px solid #ccc", padding: 12 }}>
          <p><strong>{data.developer.developer_name}</strong> — {data.developer.team_name} — {data.month}</p>
          <Metrics m={data.metrics} fmt={fmt} />
          <p><em>{data.patternHint}</em></p>

          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            <div>
              <strong>Insights</strong>
              <ul>{data.insights.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
            <div>
              <strong>Suggestions</strong>
              <ul>{data.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Metrics({ m, fmt }) {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "8px 0" }}>
      <span>Lead Time: {fmt(m.leadTimeDays)} days</span>
      <span>Cycle Time: {fmt(m.cycleTimeDays)} days</span>
      <span>PR Throughput: {m.prThroughput}</span>
      <span>Deploy Freq: {m.deploymentFrequency}</span>
      <span>Bug Rate: {fmt(m.bugRate)}%</span>
    </div>
  );
}
