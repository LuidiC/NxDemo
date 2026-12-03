const fs = require('node:fs');
const categories = process.argv.slice(2);
if (
  categories.includes('unit') &&
  !fs.existsSync('coverage/unit/coverage-summary.json')
)
  throw new Error('Missing coverage report');
let summary = `## Results for ${process.env.GITHUB_SHA}\n\n`;
for (const category of categories) {
  const report = JSON.parse(fs.readFileSync(`reports/${category}.json`));
  if (
    !Number.isInteger(report.numTotalTests) ||
    !Number.isInteger(report.numPassedTests) ||
    !Number.isInteger(report.numFailedTests) ||
    !Number.isInteger(report.numPendingTests) ||
    report.numPassedTests !== report.numTotalTests ||
    !report.success ||
    report.numTotalTests === 0 ||
    report.numFailedTests ||
    report.numPendingTests
  )
    throw new Error('Invalid required report: ' + category);
  summary += `- ${category}: ${report.numPassedTests}/${report.numTotalTests} passed; ${report.numFailedTests} failed; ${report.numPendingTests} ignored\n`;
}
if (fs.existsSync('coverage/unit/coverage-summary.json'))
  summary +=
    '\nCoverage: ' +
    JSON.stringify(
      JSON.parse(fs.readFileSync('coverage/unit/coverage-summary.json')).total,
    );
if (process.env.GITHUB_STEP_SUMMARY)
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
console.log(summary);
