import { FC, useEffect, useState } from 'react';
import {
  Section,
  Cell,
  List,
  Input,
  Button,
  Spinner,
  Placeholder,
} from '@telegram-apps/telegram-ui';
import { useNavigate, useParams } from 'react-router-dom';
import { apiService } from '@/services/api.service';
import type { CreateOrderDto } from '@/types/order';

export const OrderFormPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CreateOrderDto>({
    productName: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    pricePerDay: 0,
    phoneNumber: '',
    location: '',
  });

  useEffect(() => {
    if (isEdit && id) {
      loadOrder(id);
    }
  }, [id, isEdit]);

  const loadOrder = async (orderId: string) => {
    setLoading(true);
    const response = await apiService.getOrderById(orderId);

    if (response.error) {
      setError(response.error.message);
    } else if (response.data) {
      const order = response.data.order;
      setFormData({
        productName: order.productName,
        startDate: order.startDate.split('T')[0],
        endDate: order.endDate ? order.endDate.split('T')[0] : '',
        pricePerDay: order.pricePerDay,
        phoneNumber: order.phoneNumber,
        location: order.location,
      });
    }

    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!formData.productName || !formData.phoneNumber || !formData.location) {
      setError('Заполните все обязательные поля');
      return;
    }

    if (formData.pricePerDay <= 0) {
      setError('Цена должна быть больше 0');
      return;
    }

    setSubmitting(true);
    setError(null);

    const dataToSubmit = {
      ...formData,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
    };

    const response = isEdit && id
      ? await apiService.updateOrder(id, dataToSubmit)
      : await apiService.createOrder(dataToSubmit);

    if (response.error) {
      setError(response.error.message);
      setSubmitting(false);
    } else {
      navigate('/orders');
    }
  };

  if (loading) {
    return (
      <Placeholder header="Загрузка..." description="Получаем данные заказа">
        <Spinner size="l" />
      </Placeholder>
    );
  }

  return (
    <List>
      <Section header={isEdit ? 'Редактировать заказ' : 'Создать заказ'}>
        {error && (
          <Cell subtitle="Ошибка">
            <div style={{ color: 'var(--tgui--destructive_text_color)' }}>
              {error}
            </div>
          </Cell>
        )}

        <Cell>
          <Input
            header="Название продукта *"
            placeholder="Введите название"
            value={formData.productName}
            onChange={(e) =>
              setFormData({ ...formData, productName: e.target.value })
            }
          />
        </Cell>

        <Cell>
          <Input
            header="Номер телефона *"
            type="tel"
            placeholder="+7 (999) 123-45-67"
            value={formData.phoneNumber}
            onChange={(e) =>
              setFormData({ ...formData, phoneNumber: e.target.value })
            }
          />
        </Cell>

        <Cell>
          <Input
            header="Локация *"
            placeholder="Адрес или место"
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
          />
        </Cell>

        <Cell>
          <Input
            header="Дата начала *"
            type="date"
            value={formData.startDate}
            onChange={(e) =>
              setFormData({ ...formData, startDate: e.target.value })
            }
          />
        </Cell>

        <Cell>
          <Input
            header="Дата конца (необязательно)"
            type="date"
            value={formData.endDate}
            onChange={(e) =>
              setFormData({ ...formData, endDate: e.target.value })
            }
          />
        </Cell>

        <Cell>
          <Input
            header="Цена за день (₽) *"
            type="number"
            placeholder="1000"
            value={formData.pricePerDay || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                pricePerDay: Number(e.target.value),
              })
            }
          />
        </Cell>
      </Section>

      <Section>
        <Cell Component="button">
          <Button
            size="l"
            stretched
            onClick={handleSubmit}
            loading={submitting}
            disabled={submitting}
          >
            {isEdit ? 'Сохранить изменения' : 'Создать заказ'}
          </Button>
        </Cell>
        <Cell Component="button">
          <Button
            size="l"
            stretched
            mode="outline"
            onClick={() => navigate('/orders')}
            disabled={submitting}
          >
            Отмена
          </Button>
        </Cell>
      </Section>
    </List>
  );
};
