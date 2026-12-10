import { Bug, Eye, Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useTestPilot } from '../hooks/useTestPilot';

const EMPTY_BUG = {
  projectId: '',
  testCaseId: '',
  title: '',
  severity: 'High',
  status: 'Open',
  reproductionSteps: '',
};

export default function BugReports() {
  const { projects, testCases, bugs, loading, createBug, updateBugStatus, deleteBug } =
    useTestPilot();

  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_BUG);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [viewBug, setViewBug] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));
  const testCaseMap = Object.fromEntries(testCases.map((tc) => [tc.id, tc]));

  const filteredBugs = bugs.filter((b) => {
    const q = search.toLowerCase();
    const matchesSearch =
      b.title.toLowerCase().includes(q) || b.reproductionSteps.toLowerCase().includes(q);
    const matchesProj = projectFilter === 'All' || b.projectId === projectFilter;
    const matchesSeverity = severityFilter === 'All' || b.severity === severityFilter;
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchesSearch && matchesProj && matchesSeverity && matchesStatus;
  });

  const openCreate = () => {
    setForm({
      ...EMPTY_BUG,
      projectId: projects[0]?.id || '',
    });
    setErrors({});
    setSubmitError('');
    setCreateOpen(true);
  };

  const validate = () => {
    const next = {};
    if (!form.projectId) next.projectId = 'Select a project.';
    if (!form.title.trim()) next.title = 'Bug title is required.';
    if (!form.reproductionSteps.trim()) {
      next.reproductionSteps = 'Reproduction steps are required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await createBug(form);
      setCreateOpen(false);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (bugId, nextStatus) => {
    try {
      await updateBugStatus(bugId, nextStatus);
    } catch {
      // Error notification is handled by context
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBug(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      setDeleteTarget(null);
    }
  };

  const projectTestCases = testCases.filter((tc) => tc.projectId === form.projectId);

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Bug Reports</h2>
          <p className="page-subtitle">
            Log defects with reproduction steps, track severity, and update resolution status.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          Report Bug
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search bug title or reproduction steps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <select
              className="select-control"
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              aria-label="Filter bugs by project"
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
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              aria-label="Filter bugs by severity"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              className="select-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter bugs by status"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">
            <Loader2 size={20} className="spin" />
            <span>Loading bug reports from MongoDB...</span>
          </div>
        ) : filteredBugs.length === 0 ? (
          <EmptyState
            icon={Bug}
            title={bugs.length === 0 ? 'No bug reports logged' : 'No matching bug reports'}
            description={
              projects.length === 0
                ? 'Create a project first before logging bug reports.'
                : bugs.length === 0
                  ? 'Log a defect when a test case fails or an issue is discovered.'
                  : 'Try adjusting your search or filter selections.'
            }
            action={
              projects.length > 0 && (
                <button type="button" className="btn btn-primary" onClick={openCreate}>
                  <Plus size={16} />
                  Report Bug
                </button>
              )
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bug Title</th>
                  <th>Project</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBugs.map((bug) => {
                  const proj = projectMap[bug.projectId];
                  const linkedTc = bug.testCaseId ? testCaseMap[bug.testCaseId] : null;
                  return (
                    <tr key={bug.id}>
                      <td style={{ maxWidth: '340px' }}>
                        <div className="cell-title">{bug.title}</div>
                        {linkedTc && <div className="cell-sub">Linked: {linkedTc.title}</div>}
                      </td>
                      <td>{proj ? proj.key : '—'}</td>
                      <td>
                        <StatusBadge value={bug.severity} />
                      </td>
                      <td>
                        <StatusBadge value={bug.status} />
                      </td>
                      <td>
                        <select
                          className="select-control"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
                          value={bug.status}
                          onChange={(e) => handleStatusChange(bug.id, e.target.value)}
                          aria-label={`Update status for ${bug.title}`}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => setViewBug(bug)}
                            title="View reproduction steps"
                            aria-label={`View details for ${bug.title}`}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            onClick={() => setDeleteTarget(bug)}
                            title="Delete bug report"
                            aria-label={`Delete ${bug.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Bug Modal */}
      <Modal
        isOpen={createOpen}
        title="Report New Bug"
        onClose={() => !submitting && setCreateOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCreateOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" form="create-bug-form" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Bug Report'}
            </button>
          </>
        }
      >
        <form
          id="create-bug-form"
          onSubmit={handleSubmit}
          className="modal-body"
          style={{ padding: 0 }}
        >
          {submitError && <div className="alert-banner alert-error">{submitError}</div>}

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="bug-project">
                Project <span className="required">*</span>
              </label>
              <select
                id="bug-project"
                className={`form-select ${errors.projectId ? 'has-error' : ''}`}
                value={form.projectId}
                onChange={(e) =>
                  setForm({ ...form, projectId: e.target.value, testCaseId: '' })
                }
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.key} — {p.name}
                  </option>
                ))}
              </select>
              {errors.projectId && <span className="form-error">{errors.projectId}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="bug-tc">
                Linked Test Case (Optional)
              </label>
              <select
                id="bug-tc"
                className="form-select"
                value={form.testCaseId}
                onChange={(e) => setForm({ ...form, testCaseId: e.target.value })}
              >
                <option value="">None</option>
                {projectTestCases.map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    {tc.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="bug-title">
              Bug Title <span className="required">*</span>
            </label>
            <input
              id="bug-title"
              type="text"
              className={`form-input ${errors.title ? 'has-error' : ''}`}
              placeholder="e.g. Checkout crashes when discount code is expired"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="bug-severity">
                Severity
              </label>
              <select
                id="bug-severity"
                className="form-select"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="bug-status">
                Initial Status
              </label>
              <select
                id="bug-status"
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="bug-steps">
              Reproduction Steps <span className="required">*</span>
            </label>
            <textarea
              id="bug-steps"
              rows={4}
              className={`form-textarea ${errors.reproductionSteps ? 'has-error' : ''}`}
              placeholder="1. Navigate to...&#10;2. Click...&#10;3. Observe..."
              value={form.reproductionSteps}
              onChange={(e) => setForm({ ...form, reproductionSteps: e.target.value })}
            />
            {errors.reproductionSteps && (
              <span className="form-error">{errors.reproductionSteps}</span>
            )}
          </div>
        </form>
      </Modal>

      {/* View Bug Details Modal */}
      <Modal
        isOpen={Boolean(viewBug)}
        title="Bug Report Details"
        onClose={() => setViewBug(null)}
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setViewBug(null)}>
            Close
          </button>
        }
      >
        {viewBug && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <StatusBadge value={viewBug.severity} />
              <StatusBadge value={viewBug.status} />
            </div>
            <div>
              <div className="form-label">Title</div>
              <p style={{ marginTop: '0.2rem', fontSize: '0.95rem' }}>{viewBug.title}</p>
            </div>
            <div>
              <div className="form-label">Reproduction Steps</div>
              <pre
                style={{
                  marginTop: '0.35rem',
                  padding: '0.85rem',
                  background: 'var(--color-bg-subtle)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  fontSize: '0.875rem',
                  lineHeight: 1.55,
                }}
              >
                {viewBug.reproductionSteps}
              </pre>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Bug Report"
        message={
          deleteTarget ? `Delete bug report "${deleteTarget.title}"? This action cannot be undone.` : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
