import type { AuditCategory } from '@/constants/auditConstants';
import type { ReportTypeId } from '@/constants/reportConstants';
import type { PeriodQuery, TrendRow, TrendSeriesInfo } from './analytics.types';
import type { ISODateString } from './common.types';

export type ReportExportFormat = 'csv' | 'xlsx' | 'pdf';

export type ReportCell = string | number | null;

/** One row of a report. Every row has an `id`; the other keys match the report's columns. */
export type ReportRow = Record<string, ReportCell>;

export interface ReportColumn {
  key: string;
  label: string;
  align?: 'left' | 'right';
  /** How the table shows the value. `status` gets a badge. */
  kind?: 'text' | 'number' | 'date' | 'status';
}

export interface ReportOption {
  value: string;
  label: string;
}

/** What a report is and which filters it understands. The screen builds its filter bar from this. */
export interface ReportTypeInfo {
  id: ReportTypeId;
  label: string;
  description: string;
  /** Whether the company filter narrows this report. */
  companyFilter: boolean;
  /** Name of the status filter, or null when the report has none. */
  statusLabel: string | null;
  statusOptions: ReportOption[];
}

export type ReportQuery = PeriodQuery & {
  type: ReportTypeId;
  companyId?: string;
  status?: string;
  page?: number;
  pageSize?: number;
};

export type ReportSummaryItem = {
  label: string;
  value: number | string;
  /** Change against the period before, as a percentage. Absent when the figure has no such comparison. */
  change?: number | null;
  /** For a figure where a fall is good news. */
  lowerIsBetter?: boolean;
  note?: string;
};

export type ReportChart = {
  title: string;
  description: string;
  unit: string;
  series: TrendSeriesInfo[];
  rows: TrendRow[];
};

export type ReportResult = {
  type: ReportTypeId;
  title: string;
  period: PeriodQuery;
  generatedAt: ISODateString;
  summary: ReportSummaryItem[];
  chart: ReportChart;
  columns: ReportColumn[];
  rows: ReportRow[];
  total: number;
  page: number;
  pageSize: number;
  /** Plain sentences for what the report covers, used in exports too. */
  filters: string[];
};

/** Every row, for a download. The API streams this on the server. */
export type ReportExportData = {
  title: string;
  filename: string;
  summary: ReportSummaryItem[];
  filters: string[];
  columns: ReportColumn[];
  rows: ReportRow[];
  generatedAt: ISODateString;
};

export type ReportAuditCategory = Extract<AuditCategory, 'company' | 'user' | 'permission' | 'authentication'>;
