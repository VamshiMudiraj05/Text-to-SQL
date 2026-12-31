import { render, fireEvent } from '@testing-library/react';
import { DashboardView } from '../components/DashboardView';

describe('DashboardView', () => {
  test('renders empty state correctly', () => {
    const { getByText } = render(<DashboardView />);
    expect(getByText(/No widgets pinned yet/i)).toBeDefined();
  });

  test('removes widget on click', () => {
    const mockWidgets = [{ id: '1', type: 'metric', title: 'Test', x: 0, y: 0, w: 4, h: 2 }];
    localStorage.setItem('clarify_sql_dashboard', JSON.stringify(mockWidgets));
    
    const { getByLabelText } = render(<DashboardView />);
    const removeBtn = getByLabelText('Remove widget');
    fireEvent.click(removeBtn);
    
    expect(localStorage.getItem('clarify_sql_dashboard')).toBe('[]');
  });
});