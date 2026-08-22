import { Section, Cell, List, Title } from '@telegram-apps/telegram-ui';
import { useNavigate } from 'react-router-dom';
import type { FC } from 'react';

export const IndexPage: FC = () => {
  const navigate = useNavigate();

  return (
    <List>
      <Section
        header='Добро пожаловать'
        footer='Система управления арендой Kislorod'
      >
        <Cell style={{ padding: '24px 16px' }}>
          <Title level="1">Kislorod Rental</Title>
        </Cell>
      </Section>

      <Section header='Основные разделы'>
        <Cell
          onClick={() => navigate('/orders')}
          subtitle='Просмотр и управление заказами'
        >
          📦 Заказы
        </Cell>
        <Cell
          onClick={() => navigate('/orders/create')}
          subtitle='Создать новый заказ аренды'
        >
          ➕ Новый заказ
        </Cell>
        <Cell
          onClick={() => navigate('/reports')}
          subtitle='Статистика и выручка'
        >
          📊 Отчёты
        </Cell>
      </Section>
    </List>
  );
};
