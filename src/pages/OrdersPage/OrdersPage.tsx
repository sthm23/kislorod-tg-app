import { FC, useEffect, useState } from 'react';
import {
  Spinner,
  Button,
  SegmentedControl,
} from '@telegram-apps/telegram-ui';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/services/api.service';
import type { Order, OrderStatus } from '@/types/order';
import './OrdersPage.css';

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

    try {
      const orders = await apiService.getMyOrders();
      setOrders(orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить заказы');
    }

    setLoading(false);
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const getStatusLabel = (status: OrderStatus) => {
    const statusConfig = {
      ACTIVE: 'Активный',
      RESERVED: 'Забронирован',
      CLOSED: 'Закрыт',
    };

    return statusConfig[status];
  };

  const getStatusColor = (status: OrderStatus) => {
    const colorConfig = {
      ACTIVE: '#34D399',
      RESERVED: '#60A5FA',
      CLOSED: '#94A3B8',
    };

    return colorConfig[status];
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
      <div className="orders-page__loader">
        <Spinner size="l" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-page">
        <div className="orders-page__empty">
          <div className="orders-page__empty-title">Ошибка</div>
          <div className="orders-page__empty-description">{error}</div>
          <Button size="m" onClick={loadOrders}>
            Попробовать снова
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-page__filters">
        <SegmentedControl>
          <SegmentedControl.Item
            selected={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            Все
          </SegmentedControl.Item>
          <SegmentedControl.Item
            selected={filter === 'ACTIVE'}
            onClick={() => setFilter('ACTIVE')}
          >
            Активные
          </SegmentedControl.Item>
          <SegmentedControl.Item
            selected={filter === 'RESERVED'}
            onClick={() => setFilter('RESERVED')}
          >
            Броня
          </SegmentedControl.Item>
          <SegmentedControl.Item
            selected={filter === 'CLOSED'}
            onClick={() => setFilter('CLOSED')}
          >
            Закрытые
          </SegmentedControl.Item>
        </SegmentedControl>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="orders-page__empty">
          <div className="orders-page__empty-title">Нет заказов</div>
          <div className="orders-page__empty-description">
            Создайте первый заказ через таб "Создать"
          </div>
        </div>
      ) : (
        <div className="orders-page__cards">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="order-card"
              onClick={() => navigate(`/orders/${order.id}`)}
            >
              <div className="order-card__header">
                <h3 className="order-card__title">{order.productName}</h3>
                <span
                  className="order-card__badge"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {getStatusLabel(order.status)}
                </span>
              </div>

              <div className="order-card__info">
                <div className="order-card__info-item">
                  📞 {order.phoneNumber}
                </div>
                <div className="order-card__info-item">
                  📍 {order.location}
                </div>
                <div className="order-card__info-item">
                  📅 {formatDate(order.startDate)}
                  {order.endDate && ` - ${formatDate(order.endDate)}`}
                </div>
              </div>

              <div className="order-card__footer">
                <div className="order-card__price">{order.pricePerDay}₽/день</div>
                {order.status === 'CLOSED' && (
                  <div className="order-card__revenue">
                    Выручка: {calculateRevenue(order)}₽
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
