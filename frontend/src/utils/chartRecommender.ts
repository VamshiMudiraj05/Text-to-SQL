export type ChartType = 'Table' | 'Bar' | 'Line' | 'Area' | 'Pie';

export interface ColumnSchema {
  name: string;
  dataType: string;
}

export interface RecommendChartInput {
  columns: ColumnSchema[];
  rows: Record<string, any>[];
}

export interface ChartRecommendation {
  recommendedType: ChartType;
  dimensions: string[];
  measures: string[];
  reason: string;
}

export function recommendChart(input: RecommendChartInput): ChartRecommendation {
  const { columns, rows } = input;

  if (!columns || columns.length === 0 || !rows) {
    return {
      recommendedType: 'Table',
      dimensions: [],
      measures: [],
      reason: 'No schema or data available to recommend a chart.'
    };
  }

  const rowCount = rows.length;

  // Classify columns into dimensions and measures
  const dimensions: string[] = [];
  const measures: string[] = [];
  const temporalCols: string[] = [];
  const categoricalCols: string[] = [];

  const numericTypeKeywords = ['int', 'float', 'double', 'decimal', 'number', 'numeric', 'real', 'count', 'sum', 'avg'];
  const temporalTypeKeywords = ['date', 'time', 'year', 'timestamp', 'datetime'];

  for (const col of columns) {
    const typeLower = col.dataType.toLowerCase();
    const nameLower = col.name.toLowerCase();

    const isNumeric = numericTypeKeywords.some(kw => typeLower.includes(kw));
    const isTemporal = temporalTypeKeywords.some(kw => typeLower.includes(kw)) ||
                         temporalTypeKeywords.some(kw => nameLower.includes(kw));

    if (isTemporal) {
      temporalCols.push(col.name);
      dimensions.push(col.name);
    } else if (isNumeric) {
      measures.push(col.name);
    } else {
      categoricalCols.push(col.name);
      dimensions.push(col.name);
    }
  }

  // Fallback if we have no clear measures or dimensions
  if (dimensions.length === 0 && measures.length === 0) {
    return {
      recommendedType: 'Table',
      dimensions: [],
      measures: [],
      reason: 'Could not categorize columns into dimensions or measures.'
    };
  }

  if (measures.length === 0) {
    return {
      recommendedType: 'Table',
      dimensions: dimensions,
      measures: [],
      reason: 'Table recommended because no numeric measures were found for aggregation.'
    };
  }

  // Rule 1: Time-series data maps to Line charts (or Area if multiple measures and adequate points)
  if (temporalCols.length > 0 && measures.length > 0 && rowCount > 1) {
    const primaryTemporal = temporalCols[0];
    if (measures.length >= 2 && rowCount > 5) {
      return {
        recommendedType: 'Area',
        dimensions: [primaryTemporal],
        measures: measures,
        reason: 'Time-series data with multiple measures detected; Area chart recommended for trend visualization.'
      };
    }
    return {
      recommendedType: 'Line',
      dimensions: [primaryTemporal],
      measures: measures,
      reason: 'Time-series data detected; Line chart recommended for chronological trends.'
    };
  }

  // Rule 2: Category sums / discrete categories with numeric values map to Bar charts
  if (categoricalCols.length > 0 && measures.length > 0) {
    const primaryCategory = categoricalCols[0];
    // If few categories and single measure, Pie chart might be suitable
    if (rowCount <= 6 && measures.length === 1 && rowCount > 1) {
      // Check if values can form a percentage (all positive)
      const primaryMeasure = measures[0];
      const allPositive = rows.every(r => Number(r[primaryMeasure]) >= 0);
      if (allPositive) {
        return {
          recommendedType: 'Pie',
          dimensions: [primaryCategory],
          measures: [primaryMeasure],
          reason: 'Categorical data with a small number of rows and positive values; Pie chart recommended for proportions.'
        };
      }
    }

    return {
      recommendedType: 'Bar',
      dimensions: [primaryCategory],
      measures: measures,
      reason: 'Categorical dimensions and numeric measures detected; Bar chart recommended for comparison.'
    };
  }

  // Default fallback
  return {
    recommendedType: 'Table',
    dimensions,
    measures,
    reason: 'Standard tabular display recommended based on schema configuration.'
  };
}
