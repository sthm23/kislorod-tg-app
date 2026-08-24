import { FC, useEffect, useState } from 'react';
import {
  Spinner,
  Button,
} from '@telegram-apps/telegram-ui';
import { useNavigate, useParams } from 'react-router-dom';
import { apiService } from '@/services/api.service';
import type { Order } from '@/types/order';
import './OrderDetailPage.css';

export const OrderDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadOrder(id);
    }
  }, [id]);

  const loadOrder = async (orderId: string) => {
    setLoading(true);
    setError(null);

    try {
      const order = await apiService.getOrderById(orderId);
      setOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить заказ');
    }

    setLoading(false);
  };

  const handleCloseOrder = async () => {
    if (!order || !id) return;

    try {
      const updatedOrder = await apiService.updateOrder(id, {
        status: 'CLOSED',
        endDate: new Date().toISOString(),
      });
      setOrder(updatedOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось закрыть заказ');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const calculateRevenue = () => {
    if (!order || !order.endDate) return 0;
    const days = Math.ceil(
      (new Date(order.endDate).getTime() - new Date(order.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    return days * order.pricePerDay;
  };

  if (loading) {
    return (
      <div className="order-detail-page__loader">
        <Spinner size="l" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-detail-page">
        <div className="order-detail-page__error">
          <div className="order-detail-page__error-title">Ошибка</div>
          <div className="order-detail-page__error-description">
            {error || 'Заказ не найден'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      <div className="order-detail-page__info">
        <div className="order-detail-page__info-item">
          <div className="order-detail-page__info-label">Название продукта</div>
          <div className="order-detail-page__info-value">{order.productName}</div>
        </div>

        <div className="order-detail-page__info-item">
          <div className="order-detail-page__info-label">Номер телефона</div>
          <div className="order-detail-page__info-value">{order.phoneNumber}</div>
        </div>

        <div className="order-detail-page__info-item">
          <div className="order-detail-page__info-label">Локация</div>
          <div className="order-detail-page__info-value">{order.location}</div>
        </div>

        <div className="order-detail-page__info-item">
          <div className="order-detail-page__info-label">Дата начала</div>
          <div className="order-detail-page__info-value">{formatDate(order.startDate)}</div>
        </div>

        {order.endDate && (
          <div className="order-detail-page__info-item">
            <div className="order-detail-page__info-label">Дата конца</div>
            <div className="order-detail-page__info-value">{formatDate(order.endDate)}</div>
          </div>
        )}

        <div className="order-detail-page__info-item">
          <div className="order-detail-page__info-label">Цена за день</div>
          <div className="order-detail-page__info-value">{order.pricePerDay}₽</div>
        </div>

        <div className="order-detail-page__info-item">
          <div className="order-detail-page__info-label">Статус</div>
          <div className={`order-detail-page__status order-detail-page__status--${order.status.toLowerCase()}`}>
            {order.status === 'ACTIVE' && 'Активный'}
            {order.status === 'RESERVED' && 'Забронирован'}
            {order.status === 'CLOSED' && 'Закрыт'}
          </div>
        </div>

        {order.status === 'CLOSED' && (
          <div className="order-detail-page__info-item">
            <div className="order-detail-page__info-label">Выручка</div>
            <div className="order-detail-page__info-value">{calculateRevenue()}₽</div>
          </div>
        )}
      </div>

      {order.status !== 'CLOSED' && (
        <div className="order-detail-page__actions">
          <Button
            size="l"
            stretched
            onClick={() => navigate(`/orders/${id}/edit`)}
          >
            Редактировать
          </Button>
          <Button
            size="l"
            stretched
            mode="filled"
            style={{ backgroundColor: '#DC2626', color: 'white' }}
            onClick={handleCloseOrder}
          >
            Закрыть заказ
          </Button>
        </div>
      )}
    </div>
  );
};
