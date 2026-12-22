import { recommendChart } from '../utils/chartRecommender';

describe('Chart Recommender Unit Tests', () => {
  test('recommends Line chart for time-series data', () => {
    const columns = [
      { name: 'order_date', dataType: 'date' },
      { name: 'total_sales', dataType: 'decimal' }
    ];
    const rows = [
      { order_date: '2023-01-01', total_sales: 150 },
      { order_date: '2023-01-02', total_sales: 200 },
      { order_date: '2023-01-03', total_sales: 250 }
    ];

    const result = recommendChart({ columns, rows });
    expect(result.recommendedType).toBe('Line');
    expect(result.dimensions).toContain('order_date');
    expect(result.measures).toContain('total_sales');
  });

  test('recommends Bar chart for category sums and comparisons', () => {
    const columns = [
      { name: 'category', dataType: 'varchar' },
      { name: 'revenue', dataType: 'int' }
    ];
    const rows = [
      { category: 'Electronics', revenue: 5000 },
      { category: 'Clothing', revenue: 3200 },
      { category: 'Home', revenue: 4100 },
      { category: 'Sports', revenue: 2800 },
      { category: 'Books', revenue: 1500 },
      { category: 'Toys', revenue: 900 },
      { category: 'Beauty', revenue: 1200 }
    ];

    const result = recommendChart({ columns, rows });
    expect(result.recommendedType).toBe('Bar');
    expect(result.dimensions).toContain('category');
    expect(result.measures).toContain('revenue');
  });

  test('recommends Pie chart for small number of categorical positive values', () => {
    const columns = [
      { name: 'status', dataType: 'varchar' },
      { name: 'count', dataType: 'int' }
    ];
    const rows = [
      { status: 'Active', count: 40 },
      { status: 'Pending', count: 10 },
      { status: 'Closed', count: 5 }
    ];

    const result = recommendChart({ columns, rows });
    expect(result.recommendedType).toBe('Pie');
    expect(result.dimensions).toContain('status');
    expect(result.measures).toContain('count');
  });

  test('recommends Table when no numeric measures exist', () => {
    const columns = [
      { name: 'first_name', dataType: 'varchar' },
      { name: 'last_name', dataType: 'varchar' }
    ];
    const rows = [
      { first_name: 'Alice', last_name: 'Smith' },
      { first_name: 'Bob', last_name: 'Jones' }
    ];

    const result = recommendChart({ columns, rows });
    expect(result.recommendedType).toBe('Table');
    expect(result.measures.length).toBe(0);
  });
});
