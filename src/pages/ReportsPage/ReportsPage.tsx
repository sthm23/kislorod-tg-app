import { FC, useEffect, useState } from 'react';
import {
  Spinner,
  Button,
} from '@telegram-apps/telegram-ui';
import { apiService } from '@/services/api.service';
import type { ReportData } from '@/types/order';
import './ReportsPage.css';

export const ReportsPage: FC = () => {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const report = await apiService.getReport();
      setReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось получить отчёт');
    }

    setLoading(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="reports-page__loader">
        <Spinner size="l" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="reports-page">
        <div className="reports-page__error">
          <div className="reports-page__error-title">Ошибка</div>
          <div className="reports-page__error-description">
            {error || 'Не удалось получить отчёт'}
          </div>
          <Button size="m" onClick={loadReport}>
            Попробовать снова
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="reports-page__revenue-card">
        <div className="reports-page__revenue-label">Общая выручка</div>
        <div className="reports-page__revenue-amount">
          {formatCurrency(report.totalRevenue)}
        </div>
        <div className="reports-page__average">
          <span className="reports-page__average-label">Средний чек:</span>
          <span className="reports-page__average-value">
            {formatCurrency(report.averageOrderValue)}
          </span>
        </div>
      </div>

      <div className="reports-page__stats-header">Заказы по статусам</div>

      <div className="reports-page__stats-grid">
        <div className="reports-page__stat-card">
          <div className="reports-page__stat-header">
            <div className="reports-page__stat-icon reports-page__stat-icon--total">
              📊
            </div>
          </div>
          <div className="reports-page__stat-label">Всего заказов</div>
          <div className="reports-page__stat-count">{report.totalOrders}</div>
        </div>

        <div className="reports-page__stat-card">
          <div className="reports-page__stat-header">
            <div className="reports-page__stat-icon reports-page__stat-icon--active">
              ✅
            </div>
            <div className="reports-page__stat-percentage">
              {report.totalOrders > 0
                ? ((report.activeOrders / report.totalOrders) * 100).toFixed(0)
                : 0}%
            </div>
          </div>
          <div className="reports-page__stat-label">Активных</div>
          <div className="reports-page__stat-count">{report.activeOrders} заказов</div>
        </div>

        <div className="reports-page__stat-card">
          <div className="reports-page__stat-header">
            <div className="reports-page__stat-icon reports-page__stat-icon--reserved">
              📅
            </div>
            <div className="reports-page__stat-percentage">
              {report.totalOrders > 0
                ? ((report.reservedOrders / report.totalOrders) * 100).toFixed(0)
                : 0}%
            </div>
          </div>
          <div className="reports-page__stat-label">Забронировано</div>
          <div className="reports-page__stat-count">{report.reservedOrders} заказов</div>
        </div>

        <div className="reports-page__stat-card">
          <div className="reports-page__stat-header">
            <div className="reports-page__stat-icon reports-page__stat-icon--closed">
              ✔️
            </div>
            <div className="reports-page__stat-percentage">
              {report.totalOrders > 0
                ? ((report.closedOrders / report.totalOrders) * 100).toFixed(0)
                : 0}%
            </div>
          </div>
          <div className="reports-page__stat-label">Закрыто</div>
          <div className="reports-page__stat-count">{report.closedOrders} заказов</div>
        </div>
      </div>

      <div className="reports-page__refresh-button">
        <Button size="l" stretched onClick={loadReport}>
          🔄 Обновить отчёт
        </Button>
      </div>
    </div>
  );
};
