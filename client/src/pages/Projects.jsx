import { FolderKanban, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useTestPilot } from '../hooks/useTestPilot';

const EMPTY_FORM = {
  key: '',
  name: '',
  description: '',
  owner: '',
  status: 'Active',
};

export default function Projects() {
  const { projects, testCases, bugs, loading, createProject, updateProject, deleteProject } =
    useTestPilot();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredProjects = projects.filter((proj) => {
    const matchesSearch =
      proj.name.toLowerCase().includes(search.toLowerCase()) ||
      proj.key.toLowerCase().includes(search.toLowerCase()) ||
      proj.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || proj.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitError('');
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingId(project.id);
    setForm({
      key: project.key,
      name: project.name,
      description: project.description,
      owner: project.owner,
      status: project.status,
    });
    setErrors({});
    setSubmitError('');
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.key.trim()) {
      nextErrors.key = 'Project key is required (e.g., TP-API).';
    } else if (!/^[A-Za-z0-9-]{2,12}$/.test(form.key.trim())) {
      nextErrors.key = 'Use 2–12 letters, numbers, or hyphens.';
    }
    if (!form.name.trim()) {
      nextErrors.name = 'Project name is required.';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Provide a brief project description.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      if (editingId) {
        await updateProject(editingId, form);
      } else {
        await createProject(form);
      }
      setModalOpen(false);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Projects</h2>
          <p className="page-subtitle">
            Organize applications, services, and QA test suites in one place.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} />
          New Project
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search projects by name, key, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select
              className="select-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter projects by status"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card">
          <div className="loading-state">
            <Loader2 size={20} className="spin" />
            <span>Loading projects from MongoDB...</span>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FolderKanban}
            title={projects.length === 0 ? 'No projects yet' : 'No matching projects'}
            description={
              projects.length === 0
                ? 'Create your first project to start adding test cases and tracking bug reports.'
                : 'Try adjusting your search query or status filter.'
            }
            action={
              projects.length === 0 ? (
                <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                  <Plus size={16} />
                  Create Project
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                  }}
                >
                  Clear Filters
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => {
            const caseCount = testCases.filter((tc) => tc.projectId === project.id).length;
            const openBugCount = bugs.filter(
              (b) => b.projectId === project.id && (b.status === 'Open' || b.status === 'In Progress')
            ).length;

            return (
              <article key={project.id} className="project-card">
                <div className="project-card-top">
                  <div>
                    <span className="project-key">{project.key}</span>
                    <h3 className="project-name">{project.name}</h3>
                  </div>
                  <StatusBadge value={project.status} />
                </div>

                <p className="project-desc">{project.description}</p>

                <div className="project-meta">
                  <span>
                    {caseCount} test case{caseCount === 1 ? '' : 's'} · {openBugCount} open bug
                    {openBugCount === 1 ? '' : 's'}
                  </span>
                  <div className="actions-cell">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => openEditModal(project)}
                      aria-label={`Edit ${project.name}`}
                      title="Edit project"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon danger"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Delete ${project.name}`}
                      title="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        title={editingId ? 'Edit Project' : 'Create New Project'}
        onClose={() => !submitting && setModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" form="project-form" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
            </button>
          </>
        }
      >
        <form id="project-form" onSubmit={handleSubmit} className="modal-body" style={{ padding: 0 }}>
          {submitError && <div className="alert-banner alert-error">{submitError}</div>}

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="proj-key">
                Project Key <span className="required">*</span>
              </label>
              <input
                id="proj-key"
                type="text"
                className={`form-input ${errors.key ? 'has-error' : ''}`}
                placeholder="e.g. TP-CORE"
                value={form.key}
                onChange={(e) => setForm({ ...form, key: e.target.value })}
              />
              {errors.key && <span className="form-error">{errors.key}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="proj-status">
                Status
              </label>
              <select
                id="proj-status"
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="proj-name">
              Project Name <span className="required">*</span>
            </label>
            <input
              id="proj-name"
              type="text"
              className={`form-input ${errors.name ? 'has-error' : ''}`}
              placeholder="e.g. Customer Portal v2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="proj-owner">
              Owner / Squad
            </label>
            <input
              id="proj-owner"
              type="text"
              className="form-input"
              placeholder="e.g. Platform QA"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="proj-desc">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              className={`form-textarea ${errors.description ? 'has-error' : ''}`}
              placeholder="Describe the scope of testing for this project..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Project"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}" (${deleteTarget.key})? All linked test cases, execution logs, and bug reports for this project will also be removed.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
