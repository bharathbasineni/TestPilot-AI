import { useCallback, useEffect, useState } from 'react';
import { TestPilotContext } from '../hooks/useTestPilot';
import {
  checkApiHealth,
  createBugApi,
  createExecutionApi,
  createProjectApi,
  createTestCaseApi,
  deleteBugApi,
  deleteProjectApi,
  deleteTestCaseApi,
  extractApiError,
  fetchBugs,
  fetchExecutions,
  fetchProjects,
  fetchTestCases,
  updateBugApi,
  updateProjectApi,
} from '../services/api';

export function TestPilotProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [testCases, setTestCases] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [bugs, setBugs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [healthStatus, setHealthStatus] = useState({
    apiOnline: false,
    database: 'unknown',
  });

  const notify = useCallback((type, message) => {
    setNotification({ type, message, id: Date.now() });
  }, []);

  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification]);

  const fetchAllEntities = useCallback(async () => {
    const health = await checkApiHealth();
    setHealthStatus({
      apiOnline: health.ok,
      database: health.database,
    });

    try {
      const [projData, tcData, bugData, execData] = await Promise.all([
        fetchProjects(),
        fetchTestCases(),
        fetchBugs(),
        fetchExecutions(),
      ]);

      setProjects(projData);
      setTestCases(tcData);
      setBugs(bugData);
      setExecutions(execData);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load data from MongoDB.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    await fetchAllEntities();
  }, [fetchAllEntities]);

  useEffect(() => {
    let active = true;
    async function init() {
      if (active) {
        await fetchAllEntities();
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [fetchAllEntities]);

  // Projects CRUD
  const createProject = async (projectInput) => {
    try {
      const created = await createProjectApi({
        key: projectInput.key.trim().toUpperCase(),
        name: projectInput.name.trim(),
        description: projectInput.description.trim(),
        owner: projectInput.owner.trim() || 'QA Team',
        status: projectInput.status || 'Active',
      });
      setProjects((prev) => [created, ...prev]);
      notify('success', `Project "${created.name}" created.`);
      return created;
    } catch (err) {
      const msg = extractApiError(err, 'Failed to create project.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const updateProject = async (id, updates) => {
    try {
      const updated = await updateProjectApi(id, {
        key: updates.key.trim().toUpperCase(),
        name: updates.name.trim(),
        description: updates.description.trim(),
        owner: updates.owner.trim() || 'QA Team',
        status: updates.status,
      });
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      notify('success', `Project "${updated.name}" updated.`);
      return updated;
    } catch (err) {
      const msg = extractApiError(err, 'Failed to update project.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const deleteProject = async (id) => {
    try {
      await deleteProjectApi(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setTestCases((prev) => prev.filter((tc) => tc.projectId !== id));
      setExecutions((prev) => prev.filter((ex) => ex.projectId !== id));
      setBugs((prev) => prev.filter((b) => b.projectId !== id));
      notify('success', 'Project and linked records deleted.');
    } catch (err) {
      const msg = extractApiError(err, 'Failed to delete project.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  // Test Cases CRUD & Execution
  const createTestCase = async (tcInput) => {
    try {
      const created = await createTestCaseApi({
        projectId: tcInput.projectId,
        title: tcInput.title.trim(),
        description: tcInput.description.trim(),
        priority: tcInput.priority,
        expectedResult: tcInput.expectedResult.trim(),
      });
      setTestCases((prev) => [created, ...prev]);
      notify('success', `Test case "${created.title}" created.`);
      return created;
    } catch (err) {
      const msg = extractApiError(err, 'Failed to create test case.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const deleteTestCase = async (id) => {
    try {
      await deleteTestCaseApi(id);
      setTestCases((prev) => prev.filter((tc) => tc.id !== id));
      setExecutions((prev) => prev.filter((ex) => ex.testCaseId !== id));
      notify('success', 'Test case deleted.');
    } catch (err) {
      const msg = extractApiError(err, 'Failed to delete test case.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const executeTestCase = async ({ testCaseId, status, environment, notes, executedBy }) => {
    try {
      const createdExec = await createExecutionApi({
        testCaseId,
        status,
        environment: environment || 'Staging',
        executedBy: executedBy?.trim() || 'QA Engineer',
        notes: notes?.trim() || '',
      });
      setTestCases((prev) =>
        prev.map((tc) => (tc.id === testCaseId ? { ...tc, lastStatus: createdExec.status } : tc))
      );
      setExecutions((prev) => [createdExec, ...prev]);
      notify('success', `Execution recorded as ${createdExec.status}.`);
      return createdExec;
    } catch (err) {
      const msg = extractApiError(err, 'Failed to record test execution.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  // Bug Reports CRUD & Status Update
  const createBug = async (bugInput) => {
    try {
      const created = await createBugApi({
        projectId: bugInput.projectId,
        testCaseId: bugInput.testCaseId || null,
        title: bugInput.title.trim(),
        severity: bugInput.severity,
        status: bugInput.status || 'Open',
        reproductionSteps: bugInput.reproductionSteps.trim(),
      });
      setBugs((prev) => [created, ...prev]);
      notify('success', `Bug report "${created.title}" submitted.`);
      return created;
    } catch (err) {
      const msg = extractApiError(err, 'Failed to submit bug report.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const updateBugStatus = async (id, status) => {
    try {
      const updated = await updateBugApi(id, { status });
      setBugs((prev) => prev.map((b) => (b.id === id ? updated : b)));
      notify('success', `Bug status updated to ${updated.status}.`);
      return updated;
    } catch (err) {
      const msg = extractApiError(err, 'Failed to update bug status.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const deleteBug = async (id) => {
    try {
      await deleteBugApi(id);
      setBugs((prev) => prev.filter((b) => b.id !== id));
      notify('success', 'Bug report deleted.');
    } catch (err) {
      const msg = extractApiError(err, 'Failed to delete bug report.');
      notify('error', msg);
      throw new Error(msg);
    }
  };

  const value = {
    projects,
    testCases,
    executions,
    bugs,
    loading,
    error,
    notification,
    healthStatus,
    refreshData: loadAllData,
    dismissNotification,
    createProject,
    updateProject,
    deleteProject,
    createTestCase,
    deleteTestCase,
    executeTestCase,
    createBug,
    updateBugStatus,
    deleteBug,
  };

  return <TestPilotContext.Provider value={value}>{children}</TestPilotContext.Provider>;
}
