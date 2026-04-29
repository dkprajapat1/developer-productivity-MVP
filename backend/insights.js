const buildPatternHint = (metrics) => {
  if (metrics.bugRate >= 40) return "Quality Watch";
  if (metrics.leadTimeDays > 4 || metrics.cycleTimeDays > 5) return "Flow Risk";
  if (metrics.deploymentFrequency <= 1) return "Release Slowdown";
  return "Healthy Flow";
};

const generateInsightsAndSuggestions = (metrics) => {
  const insights = [];
  const suggestions = [];

  if (metrics.leadTimeDays > 4) {
    insights.push("Lead time is high, so delivery to production is slower than expected.");
    suggestions.push("Reduce PR size so changes can move through review and merge faster.");
  }

  if (metrics.cycleTimeDays > 5) {
    insights.push("Cycle time is high, which suggests work items may be too large.");
    suggestions.push("Break work into smaller Jira issues with clearer completion scope.");
  }

  if (metrics.bugRate >= 30) {
    insights.push("Bug rate is high, which indicates quality risk in released work.");
    suggestions.push("Improve testing depth before deployment (unit, integration, and edge cases).");
  }

  if (metrics.deploymentFrequency <= 1) {
    insights.push("Deployment frequency is low, so value reaches users less often.");
    suggestions.push("Adopt smaller and more frequent releases to reduce batch size.");
  }

  if (metrics.prThroughput <= 1) {
    insights.push("PR throughput is low for the month, limiting delivery momentum.");
    suggestions.push("Split large PRs into smaller independent changes.");
  }

  if (metrics.supportingSignals.avgReviewWaitHours > 18) {
    insights.push("Review wait time is high, and this is delaying merge completion.");
    suggestions.push("Agree on review SLAs and request reviewers earlier in the day.");
  }

  if (metrics.supportingSignals.avgPrSizeLines > 450) {
    insights.push("Average PR size is large, increasing review complexity and risk.");
    suggestions.push("Target PRs under ~300 lines changed where practical.");
  }

  if (!insights.length) {
    insights.push("Metrics are stable this month with no major delivery or quality red flags.");
    suggestions.push("Keep current workflow and track trend changes month over month.");
  }

  return {
    patternHint: buildPatternHint(metrics),
    insights,
    suggestions: [...new Set(suggestions)],
  };
};

module.exports = {
  generateInsightsAndSuggestions,
};
