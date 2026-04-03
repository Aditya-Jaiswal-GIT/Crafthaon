import * as XLSX from 'xlsx';

interface ParseResult<T> {
  rows: T[];
  errors: Array<{ row: number; message: string }>;
}

export function parseExcel<T extends object>(
  buffer: Buffer,
  requiredColumns: string[],
  rowMapper: (row: Record<string, any>, index: number) => T | null
): ParseResult<T> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  if (rawRows.length === 0) {
    return { rows: [], errors: [{ row: 0, message: 'File is empty' }] };
  }

  // Validate columns
  const actualCols = Object.keys(rawRows[0] || {});
  const missing = requiredColumns.filter(c => !actualCols.includes(c));
  if (missing.length > 0) {
    throw new Error(`Missing required columns: ${missing.join(', ')}`);
  }

  const rows: T[] = [];
  const errors: ParseResult<T>['errors'] = [];

  rawRows.forEach((raw: any, idx) => {
    try {
      const result = rowMapper(raw, idx + 2); // +2 for header row + 1-indexed
      if (result) {
        rows.push(result);
      } else {
        errors.push({ row: idx + 2, message: 'Missing essential data in row' });
      }
    } catch (err: any) {
      errors.push({ row: idx + 2, message: err.message || 'Error parsing row' });
    }
  });

  return { rows, errors };
}
