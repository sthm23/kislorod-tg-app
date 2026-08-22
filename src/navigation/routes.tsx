import type { ComponentType, JSX } from 'react';

import { IndexPage } from '@/pages/IndexPage/IndexPage';
import { OrdersPage } from '@/pages/OrdersPage/OrdersPage';
import { OrderDetailPage } from '@/pages/OrderDetailPage/OrderDetailPage';
import { OrderFormPage } from '@/pages/OrderFormPage/OrderFormPage';
import { ReportsPage } from '@/pages/ReportsPage/ReportsPage';

interface Route {
  path: string;
  Component: ComponentType;
  title?: string;
  icon?: JSX.Element;
}

export const routes: Route[] = [
  { path: '/', Component: IndexPage, title: 'Главная' },
  { path: '/orders', Component: OrdersPage, title: 'Заказы' },
  { path: '/orders/create', Component: OrderFormPage, title: 'Создать заказ' },
  { path: '/orders/:id', Component: OrderDetailPage, title: 'Детали заказа' },
  { path: '/orders/:id/edit', Component: OrderFormPage, title: 'Редактировать заказ' },
  { path: '/reports', Component: ReportsPage, title: 'Отчёты' },
];
