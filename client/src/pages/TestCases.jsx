import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Play,
  Plus,
  Search,
  TestTube2,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useTestPilot } from '../hooks/useTestPilot';

const EMPTY_TEST_CASE = {
  projectId: '',
  title: '',
  description: '',
  priority: 'High',
  expectedResult: '',
};

export default function TestCases() {
  const { projects, testCases, loading, createTestCase, deleteTestCase, executeTestCase } =
    useTestPilot();

  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_TEST_CASE);
  const [errors, setErrors] = useState({});
  const [createError, setCreateError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [execTarget, setExecTarget] = useState(null);
  const [execStatus, setExecStatus] = useState('Passed');
  const [execEnv, setExecEnv] = useState('Staging');
  const [execBy, setExecBy] = useState('QA Engineer');
  const [execNotes, setExecNotes] = useState('');
  const [execError, setExecError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));

  const filteredCases = testCases.filter((tc) => {
    const q = search.toLowerCase();
    const matchesSearch =
      tc.title.toLowerCase().includes(q) ||
      tc.description.toLowerCase().includes(q) ||
      tc.expectedResult.toLowerCase().includes(q);
    const matchesProj = projectFilter === 'All' || tc.projectId === projectFilter;
    const matchesPriority = priorityFilter === 'All' || tc.priority === priorityFilter;
    const matchesStatus = statusFilter === 'All' || tc.lastStatus === statusFilter;
    return matchesSearch && matchesProj && matchesPriority && matchesStatus;
  });

  const openCreate = () => {
    setForm({
      ...EMPTY_TEST_CASE,
      projectId: projects[0]?.id || '',
    });
    setErrors({});
    setCreateError('');
    setCreateOpen(true);
  };

  const validateCreate = () => {
    const next = {};
    if (!form.projectId) next.projectId = 'Select a project.';
    if (!form.title.trim()) next.title = 'Test case title is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.expectedResult.trim()) next.expectedResult = 'Expected result is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!validateCreate()) return;

    setSubmitting(true);
    setCreateError('');
    try {
      await createTestCase(form);
      setCreateOpen(false);
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openExecute = (tc) => {
    setExecTarget(tc);
    setExecStatus('Passed');
    setExecEnv('Staging');
    setExecBy('QA Engineer');
    setExecNotes('');
    setExecError('');
  };

  const handleExecuteSubmit = async (e) => {
    e.preventDefault();
    if (!execTarget) return;

    setSubmitting(true);
    setExecError('');
    try {
      await executeTestCase({
        testCaseId: execTarget.id,
        status: execStatus,
        environment: execEnv,
        executedBy: execBy,
        notes: execNotes,
      });
      setExecTarget(null);
    } catch (err) {
      setExecError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTestCase(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Test Cases</h2>
          <p className="page-subtitle">
            Author test scenarios, define expected outcomes, and execute runs.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          New Test Case
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search test cases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <select
              className="select-control"
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              aria-label="Filter by project"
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
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              className="select-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by last status"
            >
              <option value="All">All Statuses</option>
              <option value="Passed">Passed</option>
              <option value="Failed">Failed</option>
              <option value="Blocked">Blocked</option>
              <option value="Not Run">Not Run</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-state">
            <Loader2 size={20} className="spin" />
            <span>Loading test cases from MongoDB...</span>
          </div>
        ) : filteredCases.length === 0 ? (
          <EmptyState
            icon={TestTube2}
            title={testCases.length === 0 ? 'No test cases yet' : 'No matching test cases'}
            description={
              projects.length === 0
                ? 'Create a project first, then add test cases to it.'
                : testCases.length === 0
                  ? 'Add your first test case with title, priority, and expected result.'
                  : 'Try clearing or adjusting your search and filter criteria.'
            }
            action={
              projects.length > 0 && (
                <button type="button" className="btn btn-primary" onClick={openCreate}>
                  <Plus size={16} />
                  Create Test Case
                </button>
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
                  <th>Priority</th>
                  <th>Expected Result</th>
                  <th>Last Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((tc) => {
                  const project = projectMap[tc.projectId];
                  return (
                    <tr key={tc.id}>
                      <td style={{ maxWidth: '300px' }}>
                        <div className="cell-title">{tc.title}</div>
                        <div className="cell-sub">{tc.description}</div>
                      </td>
                      <td>{project ? project.key : '—'}</td>
                      <td>
                        <StatusBadge value={tc.priority} />
                      </td>
                      <td style={{ maxWidth: '280px', color: 'var(--color-text-secondary)' }}>
                        {tc.expectedResult}
                      </td>
                      <td>
                        <StatusBadge value={tc.lastStatus} />
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openExecute(tc)}
                          >
                            <Play size={13} />
                            Execute
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            onClick={() => setDeleteTarget(tc)}
                            aria-label={`Delete ${tc.title}`}
                            title="Delete test case"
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

      {/* Create Test Case Modal */}
      <Modal
        isOpen={createOpen}
        title="Create Test Case"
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
            <button type="submit" form="create-tc-form" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Test Case'}
            </button>
          </>
        }
      >
        <form
          id="create-tc-form"
          onSubmit={handleCreateSubmit}
          className="modal-body"
          style={{ padding: 0 }}
        >
          {createError && <div className="alert-banner alert-error">{createError}</div>}

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="tc-project">
                Project <span className="required">*</span>
              </label>
              <select
                id="tc-project"
                className={`form-select ${errors.projectId ? 'has-error' : ''}`}
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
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
              <label className="form-label" htmlFor="tc-priority">
                Priority
              </label>
              <select
                id="tc-priority"
                className="form-select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tc-title">
              Title <span className="required">*</span>
            </label>
            <input
              id="tc-title"
              type="text"
              className={`form-input ${errors.title ? 'has-error' : ''}`}
              placeholder="e.g. Validate password reset token expiration"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tc-desc">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="tc-desc"
              rows={3}
              className={`form-textarea ${errors.description ? 'has-error' : ''}`}
              placeholder="Preconditions and steps to execute..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="tc-expected">
              Expected Result <span className="required">*</span>
            </label>
            <textarea
              id="tc-expected"
              rows={2}
              className={`form-textarea ${errors.expectedResult ? 'has-error' : ''}`}
              placeholder="Expected system behavior and assertions..."
              value={form.expectedResult}
              onChange={(e) => setForm({ ...form, expectedResult: e.target.value })}
            />
            {errors.expectedResult && <span className="form-error">{errors.expectedResult}</span>}
          </div>
        </form>
      </Modal>

      {/* Execute Test Case Modal */}
      <Modal
        isOpen={Boolean(execTarget)}
        title="Execute Test Case"
        onClose={() => !submitting && setExecTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setExecTarget(null)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" form="execute-tc-form" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Recording...' : 'Record Execution'}
            </button>
          </>
        }
      >
        {execTarget && (
          <form
            id="execute-tc-form"
            onSubmit={handleExecuteSubmit}
            className="modal-body"
            style={{ padding: 0 }}
          >
            {execError && <div className="alert-banner alert-error">{execError}</div>}

            <div>
              <div className="cell-title">{execTarget.title}</div>
              <div className="cell-sub" style={{ marginTop: '0.25rem' }}>
                Expected: {execTarget.expectedResult}
              </div>
            </div>

            <div className="form-field">
              <span className="form-label">Execution Result</span>
              <div className="status-options">
                {[
                  { value: 'Passed', icon: CheckCircle2 },
                  { value: 'Failed', icon: XCircle },
                  { value: 'Blocked', icon: AlertTriangle },
                ].map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    className={`status-option-btn ${execStatus === value ? `selected-${value}` : ''}`}
                    onClick={() => setExecStatus(value)}
                  >
                    <Icon size={18} />
                    <span>{value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label className="form-label" htmlFor="exec-env">
                  Environment
                </label>
                <select
                  id="exec-env"
                  className="form-select"
                  value={execEnv}
                  onChange={(e) => setExecEnv(e.target.value)}
                >
                  <option value="Staging">Staging</option>
                  <option value="QA-US">QA-US</option>
                  <option value="QA-EU">QA-EU</option>
                  <option value="Local">Local</option>
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="exec-by">
                  Executed By
                </label>
                <input
                  id="exec-by"
                  type="text"
                  className="form-input"
                  value={execBy}
                  onChange={(e) => setExecBy(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="exec-notes">
                Execution Notes
              </label>
              <textarea
                id="exec-notes"
                rows={3}
                className="form-textarea"
                placeholder="Observations, error codes, or blocker details..."
                value={execNotes}
                onChange={(e) => setExecNotes(e.target.value)}
              />
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Test Case"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}"? Associated execution history for this test case will also be removed.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
