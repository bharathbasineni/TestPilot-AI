export default function PassRateChart({ passed, failed, blocked, notRun }) {
  const executedTotal = passed + failed + blocked;
  const totalCases = executedTotal + notRun;
  const passRate = executedTotal > 0 ? Math.round((passed / executedTotal) * 100) : 0;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const passedArc = executedTotal > 0 ? (passed / executedTotal) * circumference : 0;
  const failedArc = executedTotal > 0 ? (failed / executedTotal) * circumference : 0;
  const blockedArc = executedTotal > 0 ? (blocked / executedTotal) * circumference : 0;

  const passedPct = totalCases > 0 ? (passed / totalCases) * 100 : 0;
  const failedPct = totalCases > 0 ? (failed / totalCases) * 100 : 0;
  const blockedPct = totalCases > 0 ? (blocked / totalCases) * 100 : 0;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Test Pass-Rate Overview</h2>
          <p className="card-subtitle">
            {executedTotal > 0
              ? `Based on ${executedTotal} executed test case${executedTotal === 1 ? '' : 's'}`
              : 'Execute test cases to calculate pass rate'}
          </p>
        </div>
      </div>

      <div className="pass-rate-wrap">
        <div className="donut-container">
          <svg width="150" height="150" viewBox="0 0 150 150" aria-label={`Pass rate ${passRate}%`}>
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="14"
            />
            {executedTotal > 0 && (
              <>
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="14"
                  strokeDasharray={`${passedArc} ${circumference}`}
                  strokeDashoffset="0"
                  transform="rotate(-90 75 75)"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="14"
                  strokeDasharray={`${failedArc} ${circumference}`}
                  strokeDashoffset={-passedArc}
                  transform="rotate(-90 75 75)"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="14"
                  strokeDasharray={`${blockedArc} ${circumference}`}
                  strokeDashoffset={-(passedArc + failedArc)}
                  transform="rotate(-90 75 75)"
                />
              </>
            )}
          </svg>
          <div className="donut-center">
            <span className="donut-percent">{executedTotal > 0 ? `${passRate}%` : '—'}</span>
            <span className="donut-label">Pass Rate</span>
          </div>
        </div>

        <div className="pass-breakdown">
          <div className="breakdown-row">
            <span className="breakdown-label">
              <span className="swatch" style={{ background: '#16a34a' }} />
              Passed
            </span>
            <span className="breakdown-value">{passed}</span>
          </div>
          <div className="breakdown-row">
            <span className="breakdown-label">
              <span className="swatch" style={{ background: '#dc2626' }} />
              Failed
            </span>
            <span className="breakdown-value">{failed}</span>
          </div>
          <div className="breakdown-row">
            <span className="breakdown-label">
              <span className="swatch" style={{ background: '#d97706' }} />
              Blocked
            </span>
            <span className="breakdown-value">{blocked}</span>
          </div>
          <div className="breakdown-row">
            <span className="breakdown-label">
              <span className="swatch" style={{ background: '#cbd5e1' }} />
              Not Run
            </span>
            <span className="breakdown-value">{notRun}</span>
          </div>
        </div>
      </div>

      <div className="progress-track" aria-hidden="true">
        <div style={{ width: `${passedPct}%`, background: '#16a34a' }} />
        <div style={{ width: `${failedPct}%`, background: '#dc2626' }} />
        <div style={{ width: `${blockedPct}%`, background: '#d97706' }} />
      </div>
    </div>
  );
}
