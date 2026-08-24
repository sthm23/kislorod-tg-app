import { FC, useEffect, useState } from 'react';
import {
  Input,
  Button,
  Spinner,
} from '@telegram-apps/telegram-ui';
import { useNavigate, useParams } from 'react-router-dom';
import { apiService } from '@/services/api.service';
import type { CreateOrderDto } from '@/types/order';
import { ORDER_STATUS } from '@/types/order';
import './OrderFormPage.css';

export const OrderFormPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initialFormData: CreateOrderDto = {
    productName: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    pricePerDay: 0,
    phoneNumber: '',
    location: '',
    status: ORDER_STATUS.ACTIVE,
  };

  const [formData, setFormData] = useState<CreateOrderDto>(initialFormData);

  useEffect(() => {
    if (isEdit && id) {
      loadOrder(id);
    }
  }, [id, isEdit]);

  const loadOrder = async (orderId: string) => {
    setLoading(true);
    try {
      const order = await apiService.getOrderById(orderId);
      setFormData({
        productName: order.productName,
        startDate: order.startDate.split('T')[0],
        endDate: order.endDate ? order.endDate.split('T')[0] : '',
        pricePerDay: order.pricePerDay,
        phoneNumber: order.phoneNumber,
        location: order.location,
        status: order.status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить заказ');
    }
    setLoading(false);
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setError(null);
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

    const dataToSubmit: CreateOrderDto = {
      ...formData,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
      status: ORDER_STATUS.ACTIVE, // Default status for new orders
    };

    try {
      if (isEdit && id) {
        await apiService.updateOrder(id, dataToSubmit);
      } else {
        await apiService.createOrder(dataToSubmit);
      }
      navigate('/orders');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить заказ');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="order-form-page__loader">
        <Spinner size="l" />
      </div>
    );
  }

  return (
    <div className="order-form-page">
      {error && (
        <div className="order-form-page__error">
          {error}
        </div>
      )}

      <div className="order-form-page__form">
        <div className="order-form-page__field">
          <div className="order-form-page__field-label">Название продукта *</div>
          <Input
            placeholder="Кислородный баллон 10L"
            value={formData.productName}
            onChange={(e) =>
              setFormData({ ...formData, productName: e.target.value })
            }
          />
        </div>

        <div className="order-form-page__field">
          <div className="order-form-page__field-label">Номер телефона *</div>
          <Input
            type="tel"
            placeholder="+7 (999) 123-45-67"
            value={formData.phoneNumber}
            onChange={(e) =>
              setFormData({ ...formData, phoneNumber: e.target.value })
            }
          />
        </div>

        <div className="order-form-page__field">
          <div className="order-form-page__field-label">Локация *</div>
          <Input
            placeholder="Москва, ул. Ленина 15"
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
          />
        </div>

        <div className="order-form-page__field">
          <div className="order-form-page__field-label">Дата начала *</div>
          <Input
            type="date"
            value={formData.startDate}
            onChange={(e) =>
              setFormData({ ...formData, startDate: e.target.value })
            }
          />
        </div>

        <div className="order-form-page__field">
          <div className="order-form-page__field-label">Дата конца (необязательно)</div>
          <Input
            type="date"
            value={formData.endDate}
            onChange={(e) =>
              setFormData({ ...formData, endDate: e.target.value })
            }
          />
        </div>

        <div className="order-form-page__field">
          <div className="order-form-page__field-label">Цена за день (₽) *</div>
          <Input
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
        </div>
      </div>

      <div className="order-form-page__actions">
        <Button
          size="l"
          stretched
          onClick={handleSubmit}
          loading={submitting}
          disabled={submitting}
        >
          {isEdit ? 'Сохранить изменения' : 'Создать заказ'}
        </Button>
        {!isEdit && (
          <Button
            size="l"
            stretched
            mode="outline"
            onClick={handleReset}
            disabled={submitting}
          >
            Сбросить
          </Button>
        )}
      </div>
    </div>
  );
};
