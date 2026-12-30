import type { ReportCell, ReportColumn, ReportExportData, ReportExportFormat, ReportSummaryItem } from '@/types/report.types';
import { parseDateInput } from '@/utils/dateRange';
import { downloadCsv } from '@/utils/export/csv';
import { downloadPdf } from '@/utils/export/pdf';
import { downloadXlsx } from '@/utils/export/xlsx';
import { formatDate, formatNumber } from '@/utils/formatters';

export const EXPORT_FORMAT_LABELS: Record<ReportExportFormat, string> = { csv: 'CSV', xlsx: 'Excel', pdf: 'PDF' };

const EXTENSION: Record<ReportExportFormat, string> = { csv: 'csv', xlsx: 'xlsx', pdf: 'pdf' };

/** A cell as the table and the PDF show it. Dates read as "Nov 7, 2026". */
export function displayCell(column: ReportColumn, value: ReportCell | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  if (column.kind === 'date') {
    const date = parseDateInput(String(value));
    return date ? formatDate(date) : String(value);
  }
  if (column.kind === 'number' && typeof value === 'number') return formatNumber(value);
  return String(value);
}

export function summaryText(item: ReportSummaryItem): string {
  const value = typeof item.value === 'number' ? formatNumber(item.value) : item.value;
  if (item.change === undefined || item.change === null) return value;
  const sign = item.change > 0 ? '+' : '';
  return `${value} (${sign}${formatNumber(item.change)}% vs previous)`;
}

/** Makes the file and hands it to the browser. The PDF writer loads only when someone asks for a PDF. */
export async function saveReport(format: ReportExportFormat, data: ReportExportData): Promise<void> {
  const filename = `${data.filename}.${EXTENSION[format]}`;
  const headers = data.columns.map((column) => column.label);
  // CSV and Excel keep dates as yyyy-mm-dd and numbers as numbers, so they sort and calculate.
  const raw = data.rows.map((row) => data.columns.map((column) => row[column.key] ?? ''));

  if (format === 'csv') {
    downloadCsv(filename, headers, raw);
    return;
  }
  if (format === 'xlsx') {
    downloadXlsx(filename, [{ name: data.title.slice(0, 31), headers, rows: raw }]);
    return;
  }
  await downloadPdf(filename, {
    title: `${data.title} report`,
    subtitle: 'HIREDEX admin portal',
    filters: data.filters,
    summary: data.summary.map((item) => ({ label: item.label, value: summaryText(item) })),
    headers,
    rows: data.rows.map((row) => data.columns.map((column) => displayCell(column, row[column.key]))),
    note: 'Sample data',
  });
}
