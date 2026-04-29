const safeAverage = (values) => {
  if (!values.length) return 0;
  const total = values.reduce((sum, value) => sum + value, 0);
  return total / values.length;
};

const calculateMetrics = ({ pullRequests, jiraIssues, deployments, bugReports }) => {
  const mergedPrs = pullRequests.filter((pr) => pr.status === "merged");
  const successfulDeployments = deployments.filter(
    (deployment) => deployment.status === "success"
  );

  const deploymentLeadTime = safeAverage(
    successfulDeployments.map((deployment) => deployment.lead_time_days)
  );
  const prLeadTime = safeAverage(mergedPrs.map((pr) => pr.merge_time_hours / 24));

  // Use CI deployment lead time as primary source when available.
  const leadTimeDays = deploymentLeadTime || prLeadTime;
  const cycleTimeDays = safeAverage(jiraIssues.map((issue) => issue.cycle_time_days));
  const bugRateDenominator = mergedPrs.length;
  const bugRate = bugRateDenominator > 0 ? (bugReports.length / bugRateDenominator) * 100 : 0;

  return {
    leadTimeDays,
    cycleTimeDays,
    bugRate,
    deploymentFrequency: successfulDeployments.length,
    prThroughput: mergedPrs.length,
    supportingSignals: {
      avgReviewWaitHours: safeAverage(mergedPrs.map((pr) => pr.review_wait_hours)),
      avgPrSizeLines: safeAverage(mergedPrs.map((pr) => pr.lines_changed)),
      avgReviewRounds: safeAverage(mergedPrs.map((pr) => pr.review_rounds)),
    },
    calculationDetails: {
      leadTimeSource: deploymentLeadTime > 0 ? "ci_deployments.lead_time_days" : "pull_requests.merge_time_hours/24",
      leadTimeRecordCount: deploymentLeadTime > 0 ? successfulDeployments.length : mergedPrs.length,
      cycleTimeRecordCount: jiraIssues.length,
      bugRateFormula: "bug_reports / merged_prs * 100",
      bugCount: bugReports.length,
      bugRateDenominator,
    },
  };
};

module.exports = {
  calculateMetrics,
};
