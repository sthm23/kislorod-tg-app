import { FC, useEffect, useState } from 'react';
import {
  Section,
  Cell,
  List,
  Spinner,
  Placeholder,
  Button,
} from '@telegram-apps/telegram-ui';
import { useNavigate, useParams } from 'react-router-dom';
import { apiService } from '@/services/api.service';
import type { Order } from '@/types/order';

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

    const response = await apiService.getOrderById(orderId);

    if (response.error) {
      setError(response.error.message);
    } else if (response.data) {
      setOrder(response.data.order);
    }

    setLoading(false);
  };

  const handleCloseOrder = async () => {
    if (!order || !id) return;

    const response = await apiService.updateOrder(id, {
      status: 'closed',
      endDate: new Date().toISOString(),
    });

    if (response.error) {
      setError(response.error.message);
    } else if (response.data) {
      setOrder(response.data.order);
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
      <Placeholder header="Загрузка..." description="Получаем информацию о заказе">
        <Spinner size="l" />
      </Placeholder>
    );
  }

  if (error || !order) {
    return (
      <Placeholder header="Ошибка" description={error || 'Заказ не найден'}>
        <Button size="m" onClick={() => navigate('/orders')}>
          Вернуться к списку
        </Button>
      </Placeholder>
    );
  }

  return (
    <List>
      <Section header="Информация о заказе">
        <Cell subtitle="Название продукта">{order.productName}</Cell>
        <Cell subtitle="Номер телефона">{order.phoneNumber}</Cell>
        <Cell subtitle="Локация">{order.location}</Cell>
        <Cell subtitle="Дата начала">{formatDate(order.startDate)}</Cell>
        {order.endDate && (
          <Cell subtitle="Дата конца">{formatDate(order.endDate)}</Cell>
        )}
        <Cell subtitle="Цена за день">{order.pricePerDay}₽</Cell>
        <Cell subtitle="Статус">
          {order.status === 'active' && 'Активный'}
          {order.status === 'reserved' && 'Забронирован'}
          {order.status === 'closed' && 'Закрыт'}
        </Cell>
        {order.status === 'closed' && (
          <Cell subtitle="Выручка">{calculateRevenue()}₽</Cell>
        )}
      </Section>

      <Section>
        {order.status !== 'closed' && (
          <>
            <Cell Component="button" onClick={() => navigate(`/orders/${id}/edit`)}>
              <Button size="l" stretched>
                Редактировать
              </Button>
            </Cell>
            <Cell Component="button" onClick={handleCloseOrder}>
              <Button size="l" stretched mode="filled" style={{ backgroundColor: 'var(--tgui--destructive_text_color, #DC2626)', color: 'white' }}>
                Закрыть заказ
              </Button>
            </Cell>
          </>
        )}
        <Cell Component="button" onClick={() => navigate('/orders')}>
          <Button size="l" stretched mode="outline">
            Вернуться к списку
          </Button>
        </Cell>
      </Section>
    </List>
  );
};
