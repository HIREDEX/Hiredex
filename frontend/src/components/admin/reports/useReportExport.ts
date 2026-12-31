import { useCallback, useEffect, useRef, useState } from 'react';
import { saveReport } from './exportReport';
import { getReportExport, recordReportExport } from '@/services/reportService';
import type { ReportExportFormat, ReportQuery } from '@/types/report.types';
import { getErrorMessage } from '@/utils/errors';

export type ExportPhase = 'collecting' | 'building' | 'recording' | 'done' | 'failed';

export interface ExportState {
  format: ReportExportFormat;
  phase: ExportPhase;
  progress: number;
  error: string | null;
}

export interface UseReportExportResult {
  state: ExportState | null;
  exportReport: (format: ReportExportFormat, query: ReportQuery) => Promise<void>;
  close: () => void;
  retry: () => Promise<void>;
}

interface ExportRequest {
  format: ReportExportFormat;
  query: ReportQuery;
}

export function useReportExport(): UseReportExportResult {
  const [state, setState] = useState<ExportState | null>(null);
  const activeRequest = useRef<ExportRequest | null>(null);
  const operation = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      operation.current += 1;
      activeRequest.current = null;
    };
  }, []);

  const updateState = useCallback((next: ExportState) => {
    if (mounted.current) setState(next);
  }, []);

  const exportReport = useCallback(async (format: ReportExportFormat, query: ReportQuery) => {
    const request = { format, query };
    activeRequest.current = request;
    const operationId = ++operation.current;

    updateState({ format, phase: 'collecting', progress: 10, error: null });

    try {
      const data = await getReportExport(query);
      if (!mounted.current || operation.current !== operationId) return;

      updateState({ format, phase: 'building', progress: 55, error: null });
      await saveReport(format, data);
      if (!mounted.current || operation.current !== operationId) return;

      updateState({ format, phase: 'recording', progress: 85, error: null });
      await recordReportExport(query.type, format, data.rows.length);
      if (!mounted.current || operation.current !== operationId) return;

      updateState({ format, phase: 'done', progress: 100, error: null });
    } catch (failure) {
      if (!mounted.current || operation.current !== operationId) return;
      updateState({
        format,
        phase: 'failed',
        progress: 0,
        error: getErrorMessage(failure, 'We could not export this report. Try again.'),
      });
    }
  }, [updateState]);

  const close = useCallback(() => {
    operation.current += 1;
    activeRequest.current = null;
    if (mounted.current) setState(null);
  }, []);

  const retry = useCallback(async () => {
    const request = activeRequest.current;
    if (request) await exportReport(request.format, request.query);
  }, [exportReport]);

  return { state, exportReport, close, retry };
}

export default useReportExport;
