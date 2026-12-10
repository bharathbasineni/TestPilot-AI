import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { TestPilotProvider } from './context/TestPilotContext';
import BugReports from './pages/BugReports';
import Dashboard from './pages/Dashboard';
import ExecutionReports from './pages/ExecutionReports';
import Projects from './pages/Projects';
import TestCases from './pages/TestCases';

export default function App() {
  return (
    <TestPilotProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/test-cases" element={<TestCases />} />
            <Route path="/bugs" element={<BugReports />} />
            <Route path="/reports" element={<ExecutionReports />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TestPilotProvider>
  );
}
