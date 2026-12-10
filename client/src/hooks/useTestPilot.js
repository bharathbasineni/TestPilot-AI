import { createContext, useContext } from 'react';

export const TestPilotContext = createContext(null);

export function useTestPilot() {
  const ctx = useContext(TestPilotContext);
  if (!ctx) {
    throw new Error('useTestPilot must be used within a TestPilotProvider');
  }
  return ctx;
}
