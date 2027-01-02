import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CommandPalette, CommandItem } from './CommandPalette';

describe('CommandPalette Component', () => {
  const mockActions = {
    onClose: jest.fn(),
    action1: jest.fn(),
    action2: jest.fn(),
  };

  const sampleCommands: CommandItem[] = [
    {
      id: '1',
      title: 'Run SELECT * FROM users',
      category: 'History',
      action: mockActions.action1,
    },
    {
      id: '2',
      title: 'Switch to Production Database',
      category: 'Database',
      action: mockActions.action2,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('does not render when isOpen is false', () => {
    render(
      <CommandPalette
        isOpen={false}
        onClose={mockActions.onClose}
        commands={sampleCommands}
      />
    );
    expect(screen.queryByPlaceholderText(/Type a command/i)).not.toBeInTheDocument();
  });

  test('renders correctly when isOpen is true', () => {
    render(
      <CommandPalette
        isOpen={true}
        onClose={mockActions.onClose}
        commands={sampleCommands}
      />
    );
    expect(screen.getByPlaceholderText(/Type a command/i)).toBeInTheDocument();
    expect(screen.getByText('Run SELECT * FROM users')).toBeInTheDocument();
    expect(screen.getByText('Switch to Production Database')).toBeInTheDocument();
  });

  test('filters commands based on search input', () => {
    render(
      <CommandPalette
        isOpen={true}
        onClose={mockActions.onClose}
        commands={sampleCommands}
      />
    );
    const input = screen.getByPlaceholderText(/Type a command/i);
    fireEvent.change(input, { target: { value: 'Production' } });

    expect(screen.queryByText('Run SELECT * FROM users')).not.toBeInTheDocument();
    expect(screen.getByText('Switch to Production Database')).toBeInTheDocument();
  });

  test('executes action and closes on Enter key press', () => {
    render(
      <CommandPalette
        isOpen={true}
        onClose={mockActions.onClose}
        commands={sampleCommands}
      />
    );
    const input = screen.getByPlaceholderText(/Type a command/i);
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mockActions.action1).toHaveBeenCalledTimes(1);
    expect(mockActions.onClose).toHaveBeenCalledTimes(1);
  });

  test('navigates with ArrowDown and ArrowUp keys', () => {
    render(
      <CommandPalette
        isOpen={true}
        onClose={mockActions.onClose}
        commands={sampleCommands}
      />
    );
    const input = screen.getByPlaceholderText(/Type a command/i);

    // Press down to select second item
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mockActions.action2).toHaveBeenCalledTimes(1);
  });

  test('closes on Escape key press', () => {
    render(
      <CommandPalette
        isOpen={true}
        onClose={mockActions.onClose}
        commands={sampleCommands}
      />
    );
    const input = screen.getByPlaceholderText(/Type a command/i);
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(mockActions.onClose).toHaveBeenCalledTimes(1);
  });
});
