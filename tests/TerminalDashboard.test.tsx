import { render, screen, fireEvent } from '@testing-library/react';
import TerminalDashboard from '../src/components/TerminalDashboard';

describe('TerminalDashboard Navigation', () => {
  test('CONSULT menu item should exist and be selectable', () => {
    render(<TerminalDashboard />);
    
    // Check if the old item 'Buy_Me_Time' is gone (should be replaced)
    const oldMenuItem = screen.queryByText(/~\/buy_me_time/i);
    expect(oldMenuItem).not.toBeInTheDocument();
    
    // Check if new menu item exists
    const newMenuItem = screen.getByText(/~\/consult/i);
    expect(newMenuItem).toBeInTheDocument();
    
    // Attempt to select CONSULT
    fireEvent.click(newMenuItem);
    
    // Verify state transition (the workspace label updates to the active tab)
    const activeWorkspace = screen.getByText(/~\/CONSULT/i);
    expect(activeWorkspace).toBeInTheDocument();
  });
});
