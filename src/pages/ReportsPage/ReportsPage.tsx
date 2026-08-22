import { FC, useEffect, useState } from 'react';
import {
  Section,
  Cell,
  List,
  Spinner,
  Placeholder,
  Button,
  Card,
} from '@telegram-apps/telegram-ui';
import { apiService } from '@/services/api.service';
import type { ReportData } from '@/types/order';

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

    const response = await apiService.getReport();

    if (response.error) {
      setError(response.error.message);
    } else if (response.data) {
      setReport(response.data);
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
      <Placeholder header="Загрузка..." description="Получаем отчёт">
        <Spinner size="l" />
      </Placeholder>
    );
  }

  if (error || !report) {
    return (
      <Placeholder
        header="Ошибка"
        description={error || 'Не удалось получить отчёт'}
      >
        <Button size="m" onClick={loadReport}>
          Попробовать снова
        </Button>
      </Placeholder>
    );
  }

  return (
    <List>
      <Section header="Общая статистика">
        <Card style={{ padding: '16px', marginBottom: '16px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '14px',
                  color: 'var(--tgui--hint_color)',
                  marginBottom: '4px',
                }}
              >
                Общая выручка
              </div>
              <div
                style={{
                  fontSize: '28px',
                  fontWeight: '600',
                  color: 'var(--tgui--accent_text_color)',
                }}
              >
                {formatCurrency(report.totalRevenue)}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '14px',
                  color: 'var(--tgui--hint_color)',
                  marginBottom: '4px',
                }}
              >
                Средний чек
              </div>
              <div
                style={{
                  fontSize: '20px',
                  fontWeight: '500',
                }}
              >
                {formatCurrency(report.averageOrderValue)}
              </div>
            </div>
          </div>
        </Card>
      </Section>

      <Section header="Заказы по статусам">
        <Cell subtitle="Всего заказов">{report.totalOrders}</Cell>
        <Cell
          subtitle="Активных"
          description={`${report.activeOrders} заказов`}
        >
          {((report.activeOrders / report.totalOrders) * 100).toFixed(0)}%
        </Cell>
        <Cell
          subtitle="Забронировано"
          description={`${report.reservedOrders} заказов`}
        >
          {((report.reservedOrders / report.totalOrders) * 100).toFixed(0)}%
        </Cell>
        <Cell
          subtitle="Закрыто"
          description={`${report.closedOrders} заказов`}
        >
          {((report.closedOrders / report.totalOrders) * 100).toFixed(0)}%
        </Cell>
      </Section>

      <Section>
        <Cell Component="button">
          <Button size="l" stretched onClick={loadReport}>
            Обновить отчёт
          </Button>
        </Cell>
      </Section>
    </List>
  );
};
