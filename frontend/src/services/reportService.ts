import { AUDIT_ACTION, AUDIT_CATEGORY, AUDIT_TARGET } from '@/constants/auditConstants';
import { PERMISSION } from '@/constants/permissions';
import { REPORT_DESCRIPTIONS, REPORT_TYPE_ORDER, type ReportTypeId } from '@/constants/reportConstants';
import type { TrendRow } from '@/types/analytics.types';
import type { ReportExportData, ReportExportFormat, ReportOption, ReportQuery, ReportResult, ReportTypeInfo } from '@/types/report.types';
import { ApiError } from '@/utils/errors';
import { formatDate } from '@/utils/formatters';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import { buildView, parsePeriod, sliceRange } from './mockData/analyticsCore';
import { db } from './mockData/db';
import { paginate } from './mockData/queryHelpers';
import { REPORT_DEFINITIONS, type BuiltReport, type ReportContext } from './mockData/reportBuilders';
import { recordAudit, requirePermission } from './mockData/serverEffects';

/**
 * Admin reports. The report list describes what each report is so the screen can build its filters
 * from it. Running a report returns one page of rows plus the figures and chart for the whole period.
 * The ASP.NET API will answer the same questions from SQL.
 */

export const REPORT_TYPES: ReportTypeInfo[] = REPORT_TYPE_ORDER.map((id) => {
  const definition = REPORT_DEFINITIONS[id];
  return {
    id,
    label: definition.label,
    description: REPORT_DESCRIPTIONS[id],
    companyFilter: definition.companyFilter,
    statusLabel: definition.statusLabel,
    statusOptions: definition.statusOptions,
  };
});

export function getReportType(id: ReportTypeId): ReportTypeInfo {
  const found = REPORT_TYPES.find((type) => type.id === id);
  if (!found) throw ApiError.notFound('That report does not exist.');
  return found;
}

function build(query: ReportQuery): { built: BuiltReport; context: ReportContext; info: ReportTypeInfo } {
  const info = getReportType(query.type);
  const { range, previous } = parsePeriod(query);
  const now = Date.now();
  if (query.status && !info.statusOptions.some((option) => option.value === query.status)) {
    throw ApiError.validation('Choose one of the listed statuses.', { status: 'Choose one of the listed statuses.' });
  }
  const context: ReportContext = {
    now,
    range,
    previous,
    slicing: sliceRange(range, now),
    companyId: info.companyFilter ? query.companyId || undefined : undefined,
    status: info.statusLabel ? query.status || undefined : undefined,
  };
  return { built: REPORT_DEFINITIONS[query.type].build(context), context, info };
}

function describeFilters(info: ReportTypeInfo, context: ReportContext): string[] {
  const lines = [`Period: ${formatDate(context.range.from)} to ${formatDate(context.range.to)}`];
  if (context.companyId) lines.push(`Company: ${db.companies.find((company) => company.id === context.companyId)?.name ?? context.companyId}`);
  if (context.status) lines.push(`${info.statusLabel}: ${info.statusOptions.find((option) => option.value === context.status)?.label ?? context.status}`);
  return lines;
}

function chartOf(built: BuiltReport, context: ReportContext): ReportResult['chart'] {
  const view = buildView(
    {
      id: 'report',
      label: built.chartTitle,
      title: built.chartTitle,
      description: built.chartDescription,
      unit: built.unit,
      series: built.series,
    },
    context.slicing,
    context.range,
    context.previous
  );
  const rows: TrendRow[] = view.rows;
  return { title: view.title, description: view.description, unit: view.unit, series: view.series, rows };
}

export function runReport(query: ReportQuery): Promise<ReportResult> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.REPORTS_VIEW);
      const { built, context, info } = build(query);
      const page = paginate(built.rows, query.page ?? 1, query.pageSize ?? 10);
      return {
        type: query.type,
        title: info.label,
        period: { from: context.range.from.toISOString(), to: context.range.to.toISOString() },
        generatedAt: new Date().toISOString(),
        summary: built.summary,
        chart: chartOf(built, context),
        columns: built.columns,
        rows: page.items,
        total: page.total,
        page: page.page,
        pageSize: page.pageSize,
        filters: describeFilters(info, context),
      } satisfies ReportResult;
    },
    live: () => apiClient.get<ReportResult>(ENDPOINTS.ADMIN.REPORT_DATA(query.type), { params: query }),
    delay: 450,
  });
}

/** Every row of a report, for a download. A real API streams this. */
export function getReportExport(query: ReportQuery): Promise<ReportExportData> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.REPORTS_EXPORT);
      const { built, context, info } = build(query);
      const day = new Date().toISOString().slice(0, 10);
      return {
        title: info.label,
        filename: `hiredex-${query.type.replace(/_/g, '-')}-${day}`,
        summary: built.summary,
        filters: describeFilters(info, context),
        columns: built.columns,
        rows: built.rows,
        generatedAt: new Date().toISOString(),
      } satisfies ReportExportData;
    },
    live: () => apiClient.get<ReportExportData>(ENDPOINTS.ADMIN.REPORT_DATA(query.type), { params: { ...query, all: true } }),
    delay: 700,
  });
}

/** Writes the export into the audit log once the file has been made. The API does this when it serves the data. */
export function recordReportExport(type: ReportTypeId, format: ReportExportFormat, rowCount: number): Promise<void> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.REPORTS_EXPORT);
      const info = getReportType(type);
      recordAudit({
        action: AUDIT_ACTION.REPORT_EXPORTED,
        category: AUDIT_CATEGORY.REPORT,
        targetType: AUDIT_TARGET.REPORT,
        targetId: type,
        targetLabel: info.label,
        newValue: `${format.toUpperCase()}, ${rowCount} ${rowCount === 1 ? 'row' : 'rows'}`,
      });
    },
    live: () => apiClient.post<void>(`${ENDPOINTS.ADMIN.REPORT_DATA(type)}/exports`, { format, rowCount }),
    delay: 150,
  });
}

/** Companies for the filter, in name order. */
export function getReportCompanyOptions(): Promise<ReportOption[]> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.REPORTS_VIEW);
      return db.companies.map((company) => ({ value: company.id, label: company.name })).sort((a, b) => a.label.localeCompare(b.label));
    },
    live: () => apiClient.get<ReportOption[]>(`${ENDPOINTS.ADMIN.REPORT_DATA('company-options')}`),
    delay: 200,
  });
}
