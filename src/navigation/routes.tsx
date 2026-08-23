import type { ComponentType, JSX } from 'react';

import { OrdersPage } from '@/pages/OrdersPage/OrdersPage';
import { OrderDetailPage } from '@/pages/OrderDetailPage/OrderDetailPage';
import { OrderFormPage } from '@/pages/OrderFormPage/OrderFormPage';
import { ReportsPage } from '@/pages/ReportsPage/ReportsPage';

interface Route {
  path: string;
  Component: ComponentType;
  title?: string;
  icon?: JSX.Element;
  showTabBar?: boolean;
}

export const routes: Route[] = [
  { path: '/', Component: OrdersPage, title: 'Заказы', showTabBar: true },
  { path: '/orders', Component: OrdersPage, title: 'Заказы', showTabBar: true },
  { path: '/orders/create', Component: OrderFormPage, title: 'Создать заказ', showTabBar: true },
  { path: '/orders/:id', Component: OrderDetailPage, title: 'Детали заказа', showTabBar: false },
  { path: '/orders/:id/edit', Component: OrderFormPage, title: 'Редактировать заказ', showTabBar: false },
  { path: '/reports', Component: ReportsPage, title: 'Отчёты', showTabBar: true },
];
