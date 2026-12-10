import {
  ArrowRight,
  Bug,
  CheckCircle2,
  FolderKanban,
  Loader2,
  TestTube2,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import PassRateChart from '../components/PassRateChart';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useTestPilot } from '../hooks/useTestPilot';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Dashboard() {
  const { projects, testCases, executions, bugs, loading } = useTestPilot();

  const passedCount = testCases.filter((tc) => tc.lastStatus === 'Passed').length;
  const failedCount = testCases.filter((tc) => tc.lastStatus === 'Failed').length;
  const blockedCount = testCases.filter((tc) => tc.lastStatus === 'Blocked').length;
  const notRunCount = testCases.filter((tc) => tc.lastStatus === 'Not Run').length;
  const openBugsCount = bugs.filter((b) => b.status === 'Open' || b.status === 'In Progress').length;

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));
  const testCaseMap = Object.fromEntries(testCases.map((tc) => [tc.id, tc]));
  const recentExecutions = executions.slice(0, 6);

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Quality Overview</h2>
          <p className="page-subtitle">
            Monitor test coverage, execution health, and active defects across your projects.
          </p>
        </div>
        <div className="filter-group">
          <Link to="/test-cases" className="btn btn-secondary">
            Manage Test Cases
          </Link>
          <Link to="/projects" className="btn btn-primary">
            View Projects
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <section className="stats-grid" aria-label="Key metrics">
        <StatCard
          label="Total Projects"
          value={loading ? '—' : projects.length}
          hint={`${projects.filter((p) => p.status === 'Active').length} active`}
          icon={FolderKanban}
          tone="blue"
        />
        <StatCard
          label="Total Test Cases"
          value={loading ? '—' : testCases.length}
          hint={`${notRunCount} not run yet`}
          icon={TestTube2}
          tone="violet"
        />
        <StatCard
          label="Passed Tests"
          value={loading ? '—' : passedCount}
          hint="Latest test case status"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Failed Tests"
          value={loading ? '—' : failedCount}
          hint={`${blockedCount} blocked`}
          icon={XCircle}
          tone="red"
        />
        <StatCard
          label="Open Bugs"
          value={loading ? '—' : openBugsCount}
          hint={`${bugs.length} total reported`}
          icon={Bug}
          tone="amber"
        />
      </section>

      <section className="dashboard-grid">
        <PassRateChart
          passed={passedCount}
          failed={failedCount}
          blocked={blockedCount}
          notRun={notRunCount}
        />

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Test Executions</h2>
              <p className="card-subtitle">Latest recorded test runs across all environments</p>
            </div>
            <Link to="/reports" className="btn btn-secondary btn-sm">
              Full Report
            </Link>
          </div>

          {loading ? (
            <div className="loading-state">
              <Loader2 size={20} className="spin" />
              <span>Loading executions from MongoDB...</span>
            </div>
          ) : recentExecutions.length === 0 ? (
            <EmptyState
              icon={TestTube2}
              title="No executions recorded"
              description="Run a test case from the Test Cases page to see execution history here."
              action={
                <Link to="/test-cases" className="btn btn-primary btn-sm">
                  Go to Test Cases
                </Link>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Test Case</th>
                    <th>Project</th>
                    <th>Env</th>
                    <th>Status</th>
                    <th>Executed</th>
                  </tr>
                </thead>
                <tbody>
                  {recentExecutions.map((exec) => {
                    const tc = testCaseMap[exec.testCaseId];
                    const proj = projectMap[exec.projectId];
                    return (
                      <tr key={exec.id}>
                        <td>
                          <div className="cell-title">{tc ? tc.title : 'Deleted Test Case'}</div>
                          {exec.notes && <div className="cell-sub">{exec.notes}</div>}
                        </td>
                        <td>{proj ? proj.key : '—'}</td>
                        <td>{exec.environment}</td>
                        <td>
                          <StatusBadge value={exec.status} />
                        </td>
                        <td style={{ whiteSpace: 'nowrap', color: 'var(--color-text-muted)' }}>
                          {formatDateTime(exec.executedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
