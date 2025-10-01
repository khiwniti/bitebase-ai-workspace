import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AppLayout } from '../layout/AppLayout';

// Mock the child components to avoid complex rendering
jest.mock('../layout/Sidebar', () => ({
  Sidebar: ({ appMode, onModeChange, onViewModeToggle, onChatToggle }: any) => (
    <div data-testid="sidebar">
      <button onClick={() => onModeChange('lab')}>Lab Mode</button>
      <button onClick={() => onModeChange('notebook')}>Notebook Mode</button>
      <button onClick={onViewModeToggle}>Toggle View</button>
      <button onClick={onChatToggle}>Toggle Chat</button>
      <span>Current mode: {appMode}</span>
    </div>
  )
}));

jest.mock('../layout/ChatSidebar', () => ({
  ChatSidebar: () => <div data-testid="chat-sidebar">Chat Sidebar</div>
}));

jest.mock('../layout/WorkspaceArea', () => ({
  WorkspaceArea: ({ mode }: any) => (
    <div data-testid="workspace-area">Workspace: {mode}</div>
  )
}));

describe('AppLayout', () => {
  it('renders the main layout components', () => {
    render(<AppLayout />);
    
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('chat-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-area')).toBeInTheDocument();
  });

  it('switches between lab and notebook modes', () => {
    render(<AppLayout />);
    
    // Default should be lab mode
    expect(screen.getByText('Workspace: lab')).toBeInTheDocument();
    
    // Switch to notebook mode
    fireEvent.click(screen.getByText('Notebook Mode'));
    expect(screen.getByText('Workspace: notebook')).toBeInTheDocument();
    
    // Switch back to lab mode
    fireEvent.click(screen.getByText('Lab Mode'));
    expect(screen.getByText('Workspace: lab')).toBeInTheDocument();
  });

  it('toggles chat sidebar visibility', () => {
    render(<AppLayout />);
    
    // Chat should be visible by default
    expect(screen.getByTestId('chat-sidebar')).toBeInTheDocument();
    
    // Toggle chat off
    fireEvent.click(screen.getByText('Toggle Chat'));
    expect(screen.queryByTestId('chat-sidebar')).not.toBeInTheDocument();
    
    // Toggle chat back on
    fireEvent.click(screen.getByText('Toggle Chat'));
    expect(screen.getByTestId('chat-sidebar')).toBeInTheDocument();
  });
});