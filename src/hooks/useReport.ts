import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/services/api.service';
import type { ReportData } from '@/types/order';

/**
 * Hook for managing report data
 * Provides report statistics and refresh functionality
 */
export function useReport() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiService.getReport();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const refresh = () => {
    fetchReport();
  };

  return {
    report,
    loading,
    error,
    refresh,
  };
}
