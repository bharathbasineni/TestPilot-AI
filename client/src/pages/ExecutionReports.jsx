import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  Loader2,
  Search,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useTestPilot } from '../hooks/useTestPilot';

function formatTimestamp(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ExecutionReports() {
  const { projects, testCases, executions, loading } = useTestPilot();

  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));
  const testCaseMap = Object.fromEntries(testCases.map((tc) => [tc.id, tc]));

  const filteredExecutions = executions.filter((ex) => {
    const tc = testCaseMap[ex.testCaseId];
    const q = search.toLowerCase();
    const matchesSearch =
      (tc?.title || '').toLowerCase().includes(q) ||
      ex.notes.toLowerCase().includes(q) ||
      ex.environment.toLowerCase().includes(q) ||
      ex.executedBy.toLowerCase().includes(q);
    const matchesProj = projectFilter === 'All' || ex.projectId === projectFilter;
    const matchesStatus = statusFilter === 'All' || ex.status === statusFilter;
    return matchesSearch && matchesProj && matchesStatus;
  });

  const passedRuns = filteredExecutions.filter((e) => e.status === 'Passed').length;
  const failedRuns = filteredExecutions.filter((e) => e.status === 'Failed').length;
  const blockedRuns = filteredExecutions.filter((e) => e.status === 'Blocked').length;
  const passRate =
    filteredExecutions.length > 0
      ? Math.round((passedRuns / filteredExecutions.length) * 100)
      : 0;

  const handleExportCsv = () => {
    const headers = [
      'Execution ID',
      'Test Case',
      'Project',
      'Status',
      'Environment',
      'Executed By',
      'Notes',
      'Timestamp',
    ];
    const rows = filteredExecutions.map((ex) => {
      const tc = testCaseMap[ex.testCaseId];
      const proj = projectMap[ex.projectId];
      return [
        ex.id,
        tc ? tc.title : 'Deleted Test Case',
        proj ? proj.key : '',
        ex.status,
        ex.environment,
        ex.executedBy,
        ex.notes,
        ex.executedAt,
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `testpilot-execution-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Test Execution Reports</h2>
          <p className="page-subtitle">
            Audit historical test runs, environment outcomes, and pass-rate trends.
          </p>
        </div>
        {filteredExecutions.length > 0 && (
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={16} />
            Export CSV
          </button>
        )}
      </div>

      <section
        className="stats-grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}
      >
        <StatCard
          label="Total Runs"
          value={loading ? '—' : filteredExecutions.length}
          hint={filteredExecutions.length > 0 ? `${passRate}% pass rate` : 'No runs'}
          icon={BarChart3}
          tone="blue"
        />
        <StatCard label="Passed" value={loading ? '—' : passedRuns} icon={CheckCircle2} tone="green" />
        <StatCard label="Failed" value={loading ? '—' : failedRuns} icon={XCircle} tone="red" />
        <StatCard
          label="Blocked"
          value={loading ? '—' : blockedRuns}
          icon={AlertTriangle}
          tone="amber"
        />
      </section>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by test case, runner, environment, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <select
              className="select-control"
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              aria-label="Filter reports by project"
            >
              <option value="All">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.key} — {p.name}
                </option>
              ))}
            </select>

            <select
              className="select-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter reports by status"
            >
              <option value="All">All Results</option>
              <option value="Passed">Passed</option>
              <option value="Failed">Failed</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">
            <Loader2 size={20} className="spin" />
            <span>Loading execution reports from MongoDB...</span>
          </div>
        ) : filteredExecutions.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title={executions.length === 0 ? 'No execution reports yet' : 'No matching executions'}
            description={
              executions.length === 0
                ? 'Execute a test case from the Test Cases page to generate execution reports.'
                : 'Try adjusting your search or filter selections.'
            }
            action={
              executions.length === 0 && (
                <Link to="/test-cases" className="btn btn-primary">
                  Go to Test Cases
                </Link>
              )
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Test Case</th>
                  <th>Project</th>
                  <th>Result</th>
                  <th>Environment</th>
                  <th>Executed By</th>
                  <th>Notes</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredExecutions.map((ex) => {
                  const tc = testCaseMap[ex.testCaseId];
                  const proj = projectMap[ex.projectId];
                  return (
                    <tr key={ex.id}>
                      <td className="cell-title" style={{ maxWidth: '280px' }}>
                        {tc ? tc.title : 'Deleted Test Case'}
                      </td>
                      <td>{proj ? proj.key : '—'}</td>
                      <td>
                        <StatusBadge value={ex.status} />
                      </td>
                      <td>{ex.environment}</td>
                      <td>{ex.executedBy}</td>
                      <td style={{ maxWidth: '260px', color: 'var(--color-text-secondary)' }}>
                        {ex.notes || '—'}
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--color-text-muted)' }}>
                        {formatTimestamp(ex.executedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
