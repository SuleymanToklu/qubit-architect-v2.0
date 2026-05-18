// CSV parsing and data preprocessing utilities

export interface DataColumn {
  name: string;
  type: 'numeric' | 'categorical';
  uniqueValues?: string[];
  missingCount: number;
  mean?: number;
  median?: number;
  mode?: string | number;
  min?: number;
  max?: number;
  std?: number;
}

export interface ParsedData {
  headers: string[];
  rows: (string | number | null)[][];
  columns: DataColumn[];
  rowCount: number;
  columnCount: number;
}

export function parseCSV(content: string): ParsedData {
  const lines = (content ?? '').split('\n').filter((l: string) => l?.trim?.());
  if ((lines?.length ?? 0) < 2) {
    return { headers: [], rows: [], columns: [], rowCount: 0, columnCount: 0 };
  }
  
  const headers = (lines?.[0] ?? '').split(',').map((h: string) => h?.trim?.()?.replace(/^"|"$/g, '') ?? '');
  const rows: (string | number | null)[][] = [];
  
  for (let i = 1; i < (lines?.length ?? 0); i++) {
    const line = lines?.[i] ?? '';
    const values = parseCSVLine(line);
    const row: (string | number | null)[] = values?.map?.((v: string) => {
      if (!v || v?.trim?.() === '' || v?.toLowerCase?.() === 'nan' || v?.toLowerCase?.() === 'null') return null;
      const num = Number(v);
      return isNaN(num) ? v?.trim?.() ?? '' : num;
    }) ?? [];
    rows.push(row);
  }
  
  const columns: DataColumn[] = headers?.map?.((name: string, idx: number) => {
    const colValues = rows?.map?.((r: any) => r?.[idx]) ?? [];
    const nonNull = colValues?.filter?.((v: any) => v !== null && v !== undefined) ?? [];
    const isNumeric = nonNull?.every?.((v: any) => typeof v === 'number') ?? false;
    
    const col: DataColumn = {
      name,
      type: isNumeric ? 'numeric' : 'categorical',
      missingCount: (colValues?.length ?? 0) - (nonNull?.length ?? 0),
    };
    
    if (isNumeric) {
      const nums = nonNull as number[];
      col.mean = nums?.reduce?.((a: number, b: number) => a + b, 0) / (nums?.length ?? 1);
      const sorted = [...(nums ?? [])].sort((a: number, b: number) => a - b);
      col.median = sorted?.[Math.floor((sorted?.length ?? 0) / 2)] ?? 0;
      col.min = sorted?.[0] ?? 0;
      col.max = sorted?.[(sorted?.length ?? 1) - 1] ?? 0;
      const mean = col.mean ?? 0;
      col.std = Math.sqrt(nums?.reduce?.((sum: number, v: number) => sum + (v - mean) ** 2, 0) / (nums?.length ?? 1));
    } else {
      const freq: Record<string, number> = {};
      nonNull?.forEach?.((v: any) => { freq[String(v)] = (freq[String(v)] ?? 0) + 1; });
      col.uniqueValues = Object.keys(freq ?? {});
      col.mode = Object.entries(freq ?? {}).sort((a: any, b: any) => (b?.[1] ?? 0) - (a?.[1] ?? 0))?.[0]?.[0] ?? '';
    }
    
    return col;
  }) ?? [];
  
  return { headers, rows, columns, rowCount: rows?.length ?? 0, columnCount: headers?.length ?? 0 };
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < (line?.length ?? 0); i++) {
    const char = line?.[i] ?? '';
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

// Normalization
export function normalizeData(data: number[][], method: string): { normalized: number[][]; params: any } {
  const rows = data?.length ?? 0;
  const cols = data?.[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return { normalized: [], params: {} };
  
  if (method === 'minmax') {
    const mins: number[] = [];
    const maxs: number[] = [];
    for (let j = 0; j < cols; j++) {
      let min = Infinity, max = -Infinity;
      for (let i = 0; i < rows; i++) {
        const v = data?.[i]?.[j] ?? 0;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      mins.push(min);
      maxs.push(max);
    }
    const normalized = data?.map?.((row: number[]) => 
      row?.map?.((v: number, j: number) => {
        const range = (maxs?.[j] ?? 0) - (mins?.[j] ?? 0);
        return range === 0 ? 0 : ((v ?? 0) - (mins?.[j] ?? 0)) / range;
      }) ?? []
    ) ?? [];
    return { normalized, params: { mins, maxs, method: 'minmax' } };
  }
  
  // Standard scaling (z-score)
  const means: number[] = [];
  const stds: number[] = [];
  for (let j = 0; j < cols; j++) {
    let sum = 0;
    for (let i = 0; i < rows; i++) sum += data?.[i]?.[j] ?? 0;
    const mean = sum / rows;
    let variance = 0;
    for (let i = 0; i < rows; i++) variance += ((data?.[i]?.[j] ?? 0) - mean) ** 2;
    const std = Math.sqrt(variance / rows);
    means.push(mean);
    stds.push(std);
  }
  const normalized = data?.map?.((row: number[]) =>
    row?.map?.((v: number, j: number) => {
      const std = stds?.[j] ?? 1;
      return std === 0 ? 0 : ((v ?? 0) - (means?.[j] ?? 0)) / std;
    }) ?? []
  ) ?? [];
  return { normalized, params: { means, stds, method: 'standard' } };
}

// Handle missing data
export function handleMissingData(rows: (string | number | null)[][], columns: DataColumn[], strategy: string): (string | number | null)[][] {
  if (strategy === 'drop') {
    return rows?.filter?.((row: any) => row?.every?.((v: any) => v !== null && v !== undefined)) ?? [];
  }
  
  return rows?.map?.((row: any) => {
    return row?.map?.((v: any, j: number) => {
      if (v !== null && v !== undefined) return v;
      const col = columns?.[j];
      if (!col) return 0;
      
      if (strategy === 'mean' && col?.type === 'numeric') return col?.mean ?? 0;
      if (strategy === 'median' && col?.type === 'numeric') return col?.median ?? 0;
      if (strategy === 'mode') return col?.mode ?? 0;
      return col?.type === 'numeric' ? (col?.mean ?? 0) : (col?.mode ?? '');
    }) ?? [];
  }) ?? [];
}

// Extract numeric matrix from rows
export function extractNumericMatrix(rows: (string | number | null)[][], featureIndices: number[]): number[][] {
  return rows?.map?.((row: any) => 
    featureIndices?.map?.((idx: number) => {
      const v = row?.[idx];
      return typeof v === 'number' ? v : 0;
    }) ?? []
  ) ?? [];
}

// Label encode
export function labelEncode(rows: (string | number | null)[][], targetIdx: number): { labels: number[]; classes: string[] } {
  const values = rows?.map?.((r: any) => String(r?.[targetIdx] ?? '')) ?? [];
  const uniqueClasses = [...new Set(values)]?.sort?.() ?? [];
  const classMap: Record<string, number> = {};
  uniqueClasses?.forEach?.((c: string, i: number) => { classMap[c] = i; });
  const labels = values?.map?.((v: string) => classMap?.[v] ?? 0) ?? [];
  return { labels, classes: uniqueClasses };
}
