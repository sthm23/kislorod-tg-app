import type { Order, ReportData } from '@/types/order';

export const MOCK_ORDERS: Order[] = [
  {
    id: '1',
    productName: 'Кислородный баллон 10L',
    startDate: '2026-08-15T10:00:00.000Z',
    endDate: '2026-08-20T10:00:00.000Z',
    pricePerDay: 500,
    phoneNumber: '+7 (999) 123-45-67',
    location: 'Москва, ул. Ленина 15',
    status: 'closed',
    createdAt: '2026-08-15T09:00:00.000Z',
    updatedAt: '2026-08-20T10:00:00.000Z',
  },
  {
    id: '2',
    productName: 'Концентратор кислорода 5L',
    startDate: '2026-08-18T12:00:00.000Z',
    pricePerDay: 800,
    phoneNumber: '+7 (999) 234-56-78',
    location: 'Санкт-Петербург, Невский пр. 100',
    status: 'active',
    createdAt: '2026-08-18T11:00:00.000Z',
  },
  {
    id: '3',
    productName: 'Портативный концентратор',
    startDate: '2026-08-19T14:00:00.000Z',
    pricePerDay: 1200,
    phoneNumber: '+7 (999) 345-67-89',
    location: 'Казань, ул. Баумана 25',
    status: 'reserved',
    createdAt: '2026-08-19T13:00:00.000Z',
  },
  {
    id: '4',
    productName: 'Кислородный баллон 40L',
    startDate: '2026-08-10T08:00:00.000Z',
    endDate: '2026-08-17T08:00:00.000Z',
    pricePerDay: 700,
    phoneNumber: '+7 (999) 456-78-90',
    location: 'Новосибирск, пр. Маркса 50',
    status: 'closed',
    createdAt: '2026-08-10T07:00:00.000Z',
    updatedAt: '2026-08-17T08:00:00.000Z',
  },
  {
    id: '5',
    productName: 'Медицинский концентратор 10L',
    startDate: '2026-08-20T09:00:00.000Z',
    pricePerDay: 1500,
    phoneNumber: '+7 (999) 567-89-01',
    location: 'Екатеринбург, ул. Малышева 12',
    status: 'active',
    createdAt: '2026-08-20T08:00:00.000Z',
  },
  {
    id: '6',
    productName: 'Кислородная подушка',
    startDate: '2026-08-12T15:00:00.000Z',
    endDate: '2026-08-14T15:00:00.000Z',
    pricePerDay: 300,
    phoneNumber: '+7 (999) 678-90-12',
    location: 'Краснодар, ул. Красная 77',
    status: 'closed',
    createdAt: '2026-08-12T14:00:00.000Z',
    updatedAt: '2026-08-14T15:00:00.000Z',
  },
];

export const MOCK_REPORT: ReportData = {
  totalOrders: 6,
  activeOrders: 2,
  reservedOrders: 1,
  closedOrders: 3,
  totalRevenue: 8100, // (5 дней * 500) + (7 дней * 700) + (2 дня * 300)
  averageOrderValue: 2700, // 8100 / 3
};

// Генератор ID для новых заказов
let nextId = 7;
export const generateMockId = () => String(nextId++);
