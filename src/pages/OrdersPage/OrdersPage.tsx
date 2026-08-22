import { FC, useEffect, useState } from 'react';
import {
  Section,
  Cell,
  List,
  Spinner,
  Placeholder,
  Button,
  SegmentedControl,
  Badge,
} from '@telegram-apps/telegram-ui';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api.service';
import type { Order, OrderStatus } from '@/types/order';

export const OrdersPage: FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);

    const response = await apiService.getOrders();

    if (response.error) {
      setError(response.error.message);
    } else if (response.data) {
      setOrders(response.data.orders);
    }

    setLoading(false);
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const getStatusBadge = (status: OrderStatus) => {
    const statusConfig = {
      active: { label: 'Активный', type: 'number' as const },
      reserved: { label: 'Забронирован', type: 'dot' as const },
      closed: { label: 'Закрыт', type: 'dot' as const },
    };

    return statusConfig[status];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const calculateRevenue = (order: Order) => {
    if (!order.endDate) return 0;
    const days = Math.ceil(
      (new Date(order.endDate).getTime() - new Date(order.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    return days * order.pricePerDay;
  };

  if (loading) {
    return (
      <Placeholder
        header="Загрузка..."
        description="Получаем список заказов"
      >
        <Spinner size="l" />
      </Placeholder>
    );
  }

  if (error) {
    return (
      <Placeholder
        header="Ошибка"
        description={error}
      >
        <Button size="m" onClick={loadOrders}>
          Попробовать снова
        </Button>
      </Placeholder>
    );
  }

  return (
    <List>
      <Section
        header="Заказы"
        footer={`Всего заказов: ${filteredOrders.length}`}
      >
        <Cell>
          <SegmentedControl>
            <SegmentedControl.Item
              selected={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              Все
            </SegmentedControl.Item>
            <SegmentedControl.Item
              selected={filter === 'active'}
              onClick={() => setFilter('active')}
            >
              Активные
            </SegmentedControl.Item>
            <SegmentedControl.Item
              selected={filter === 'reserved'}
              onClick={() => setFilter('reserved')}
            >
              Броня
            </SegmentedControl.Item>
            <SegmentedControl.Item
              selected={filter === 'closed'}
              onClick={() => setFilter('closed')}
            >
              Закрытые
            </SegmentedControl.Item>
          </SegmentedControl>
        </Cell>

        {filteredOrders.length === 0 ? (
          <Placeholder
            header="Нет заказов"
            description="Создайте первый заказ"
          >
            <Button
              size="m"
              onClick={() => navigate('/orders/create')}
            >
              Создать заказ
            </Button>
          </Placeholder>
        ) : (
          filteredOrders.map((order) => (
            <Cell
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              subtitle={`${order.phoneNumber} • ${order.location}`}
              after={
                <Badge type={getStatusBadge(order.status).type}>
                  {getStatusBadge(order.status).label}
                </Badge>
              }
              description={
                <>
                  <div>Начало: {formatDate(order.startDate)}</div>
                  {order.endDate && (
                    <div>Конец: {formatDate(order.endDate)}</div>
                  )}
                  <div>Цена: {order.pricePerDay}₽/день</div>
                  {order.status === 'closed' && (
                    <div>Выручка: {calculateRevenue(order)}₽</div>
                  )}
                </>
              }
            >
              {order.productName}
            </Cell>
          ))
        )}
      </Section>

      <Section>
        <Cell Component="button" onClick={() => navigate('/orders/create')}>
          <Button size="l" stretched>
            Создать новый заказ
          </Button>
        </Cell>
      </Section>
    </List>
  );
};
