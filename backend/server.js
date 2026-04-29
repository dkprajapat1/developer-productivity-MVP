const express = require("express");
const cors = require("cors");

//data
const pullRequests = require("../data/Fact_Pull_Requests.json");
const jiraIssues = require("../data/Fact_Jira_Issues.json");
const deployments = require("../data/Fact_CI_Deployments.json");
const bugReports = require("../data/Fact_Bug_Reports.json");
const developers = require("../data/Dim_Developers.json");

const { calculateMetrics } = require("./metrics");
const { generateInsightsAndSuggestions } = require("./insights");

const app = express();
app.use(cors());
app.use(express.json());

// Filter records by developer and month
const filter = (records, devId, month, field) =>
  records.filter((r) => r.developer_id === devId && r[field] === month);

// Build data + metrics for one developer
const buildDevData = (developer, month) => {
  const data = {
    pullRequests: filter(pullRequests, developer.developer_id, month, "month_merged"),
    jiraIssues: filter(jiraIssues, developer.developer_id, month, "month_done"),
    deployments: filter(deployments, developer.developer_id, month, "month_deployed"),
    bugReports: filter(bugReports, developer.developer_id, month, "month_found"),
  };

  const metrics = calculateMetrics(data);
  const analysis = generateInsightsAndSuggestions(metrics);

  return {
    developer: {
      developer_id: developer.developer_id,
      developer_name: developer.developer_name,
      team_name: developer.team_name,
      level: developer.level,
    },
    month,
    metrics,
    ...analysis,
  };
};

app.get("/api/developers", (_req, res) => res.json(developers));

app.get("/api/months", (_req, res) => {
  const months = new Set([
    ...pullRequests.map((r) => r.month_merged),
    ...jiraIssues.map((r) => r.month_done),
    ...deployments.map((r) => r.month_deployed),
    ...bugReports.map((r) => r.month_found),
  ]);
  res.json([...months].sort());
});

app.get("/api/dashboard", (req, res) => {
  const { developer_id, month } = req.query;
  if (!developer_id || !month)
    return res.status(400).json({ message: "developer_id and month are required." });

  const developer = developers.find((d) => d.developer_id === developer_id);
  if (!developer)
    return res.status(404).json({ message: "Developer not found." });

  res.json(buildDevData(developer, month));
});

app.get("/api/dashboard/all", (req, res) => {
  const { month } = req.query;

  if (!month)
    return res.status(400).json({ message: "month is required." });

  res.json(developers.map((d) => buildDevData(d, month)));
});

app.listen(4000, () => console.log("Backend running on http://localhost:4000"));