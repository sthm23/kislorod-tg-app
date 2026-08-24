# 📖 Code Examples

Примеры использования API в React компонентах.

---

## 🎣 Using Hooks

### Example 1: Orders List with Hooks

```typescript
import { FC } from 'react';
import { useOrders } from '@/hooks';
import { Spinner, Button } from '@telegram-apps/telegram-ui';

export const OrdersList: FC = () => {
  const { orders, loading, error, refresh } = useOrders();

  if (loading) {
    return <Spinner size="l" />;
  }

  if (error) {
    return (
      <div>
        <p>Error: {error}</p>
        <Button onClick={refresh}>Retry</Button>
      </div>
    );
  }

  return (
    <div>
      <h1>My Orders ({orders.length})</h1>
      {orders.map((order) => (
        <div key={order.id}>
          <h3>{order.productName}</h3>
          <p>Status: {order.status}</p>
          <p>Price: {order.pricePerDay}₽/day</p>
        </div>
      ))}
      <Button onClick={refresh}>Refresh</Button>
    </div>
  );
};
```

### Example 2: Order Detail with Hooks

```typescript
import { FC } from 'react';
import { useParams } from 'react-router-dom';
import { useOrder } from '@/hooks';
import { Spinner, Button } from '@telegram-apps/telegram-ui';

export const OrderDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const { order, loading, error, updateOrder, deleteOrder } = useOrder(id!);

  if (loading) return <Spinner size="l" />;
  if (error || !order) return <div>Error: {error}</div>;

  const handleClose = async () => {
    const success = await updateOrder({
      status: 'CLOSED',
      endDate: new Date().toISOString(),
    });

    if (success) {
      console.log('Order closed successfully');
    }
  };

  const handleDelete = async () => {
    const success = await deleteOrder();
    if (success) {
      // Navigate back or show success message
    }
  };

  return (
    <div>
      <h1>{order.productName}</h1>
      <p>Status: {order.status}</p>
      <p>Location: {order.location}</p>
      <p>Phone: {order.phoneNumber}</p>
      
      {order.status !== 'CLOSED' && (
        <div>
          <Button onClick={handleClose}>Close Order</Button>
          <Button onClick={handleDelete}>Delete Order</Button>
        </div>
      )}
    </div>
  );
};
```

### Example 3: Create Order Form with Hooks

```typescript
import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '@/hooks';
import { Input, Button } from '@telegram-apps/telegram-ui';
import { ORDER_STATUS } from '@/types/order';
import type { CreateOrderDto } from '@/types/order';

export const CreateOrderForm: FC = () => {
  const navigate = useNavigate();
  const { createOrder } = useOrders();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateOrderDto>({
    productName: '',
    startDate: new Date().toISOString(),
    pricePerDay: 0,
    phoneNumber: '',
    location: '',
    status: ORDER_STATUS.ACTIVE,
  });

  const handleSubmit = async () => {
    setSubmitting(true);
    
    const newOrder = await createOrder(formData);
    
    if (newOrder) {
      navigate('/orders');
    } else {
      // Handle error
      alert('Failed to create order');
    }
    
    setSubmitting(false);
  };

  return (
    <form>
      <Input
        placeholder="Product Name"
        value={formData.productName}
        onChange={(e) =>
          setFormData({ ...formData, productName: e.target.value })
        }
      />
      
      <Input
        type="number"
        placeholder="Price per day"
        value={formData.pricePerDay || ''}
        onChange={(e) =>
          setFormData({ ...formData, pricePerDay: Number(e.target.value) })
        }
      />
      
      <Input
        placeholder="Phone Number"
        value={formData.phoneNumber}
        onChange={(e) =>
          setFormData({ ...formData, phoneNumber: e.target.value })
        }
      />
      
      <Input
        placeholder="Location"
        value={formData.location}
        onChange={(e) =>
          setFormData({ ...formData, location: e.target.value })
        }
      />
      
      <Button onClick={handleSubmit} loading={submitting}>
        Create Order
      </Button>
    </form>
  );
};
```

### Example 4: Reports with Hooks

```typescript
import { FC } from 'react';
import { useReport } from '@/hooks';
import { Spinner, Button } from '@telegram-apps/telegram-ui';

export const Reports: FC = () => {
  const { report, loading, error, refresh } = useReport();

  if (loading) return <Spinner size="l" />;
  if (error || !report) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Reports</h1>
      
      <div>
        <h2>Total Revenue: {report.totalRevenue}₽</h2>
        <p>Average Order Value: {report.averageOrderValue}₽</p>
      </div>
      
      <div>
        <h3>Orders by Status</h3>
        <p>Total: {report.totalOrders}</p>
        <p>Active: {report.activeOrders}</p>
        <p>Reserved: {report.reservedOrders}</p>
        <p>Closed: {report.closedOrders}</p>
      </div>
      
      <Button onClick={refresh}>Refresh Report</Button>
    </div>
  );
};
```

---

## 🔌 Using API Service Directly

### Example 1: Fetch Orders

```typescript
import { useState, useEffect } from 'react';
import { apiService } from '@/services/api.service';
import type { Order } from '@/types/order';

function MyComponent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const data = await apiService.getMyOrders();
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  return <div>{/* render orders */}</div>;
}
```

### Example 2: Create Order

```typescript
import { apiService } from '@/services/api.service';
import { ORDER_STATUS } from '@/types/order';
import type { CreateOrderDto } from '@/types/order';

async function createNewOrder() {
  const orderData: CreateOrderDto = {
    productName: 'Oxygen Tank 50L',
    startDate: new Date().toISOString(),
    endDate: new Date('2024-12-31').toISOString(),
    pricePerDay: 1500,
    phoneNumber: '+7 (999) 123-45-67',
    location: 'Moscow, Russia',
    status: ORDER_STATUS.ACTIVE,
  };

  try {
    const newOrder = await apiService.createOrder(orderData);
    console.log('Created order:', newOrder);
    return newOrder;
  } catch (error) {
    console.error('Failed to create order:', error);
    throw error;
  }
}
```

### Example 3: Update Order Status

```typescript
import { apiService } from '@/services/api.service';
import { ORDER_STATUS } from '@/types/order';

async function closeOrder(orderId: string) {
  try {
    const updatedOrder = await apiService.updateOrder(orderId, {
      status: ORDER_STATUS.CLOSED,
      endDate: new Date().toISOString(),
    });

    console.log('Order closed:', updatedOrder);
    return updatedOrder;
  } catch (error) {
    console.error('Failed to close order:', error);
    throw error;
  }
}
```

### Example 4: Delete Order

```typescript
import { apiService } from '@/services/api.service';

async function removeOrder(orderId: string) {
  try {
    await apiService.deleteOrder(orderId);
    console.log('Order deleted successfully');
    return true;
  } catch (error) {
    console.error('Failed to delete order:', error);
    return false;
  }
}
```

### Example 5: Initialize User

```typescript
import { useEffect, useState } from 'react';
import { apiService } from '@/services/api.service';
import type { User } from '@/types/api';

function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function initUser() {
      try {
        const userData = await apiService.initializeUser();
        setUser(userData);
      } catch (error) {
        console.error('Failed to initialize user:', error);
      }
    }

    initUser();
  }, []);

  if (!user) {
    return <div>Loading user...</div>;
  }

  return <div>Welcome, {user.name}!</div>;
}
```

### Example 6: Error Handling

```typescript
import { apiService } from '@/services/api.service';

async function fetchOrderWithErrorHandling(orderId: string) {
  try {
    const order = await apiService.getOrderById(orderId);
    return order;
  } catch (error) {
    if (error instanceof Error) {
      // Handle specific error types
      if (error.message.includes('404')) {
        console.error('Order not found');
      } else if (error.message.includes('401')) {
        console.error('Unauthorized - check Telegram auth');
      } else if (error.message.includes('500')) {
        console.error('Server error - try again later');
      } else {
        console.error('Unknown error:', error.message);
      }
    }
    
    throw error;
  }
}
```

---

## 🎨 TypeScript Examples

### Example 1: Type Guards

```typescript
import type { Order, OrderStatus } from '@/types/order';

function isActiveOrder(order: Order): boolean {
  return order.status === 'ACTIVE';
}

function isClosedOrder(order: Order): boolean {
  return order.status === 'CLOSED';
}

function filterActiveOrders(orders: Order[]): Order[] {
  return orders.filter(isActiveOrder);
}
```

### Example 2: Custom Types

```typescript
import type { Order } from '@/types/order';

// Extended order with calculated fields
interface OrderWithRevenue extends Order {
  revenue: number;
  durationDays: number;
}

function calculateOrderRevenue(order: Order): OrderWithRevenue {
  const durationDays = order.endDate
    ? Math.ceil(
        (new Date(order.endDate).getTime() - new Date(order.startDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  const revenue = durationDays * order.pricePerDay;

  return {
    ...order,
    revenue,
    durationDays,
  };
}
```

### Example 3: Order Filtering

```typescript
import type { Order, OrderStatus } from '@/types/order';

interface OrderFilters {
  status?: OrderStatus;
  minPrice?: number;
  maxPrice?: number;
  startDateFrom?: Date;
  startDateTo?: Date;
}

function filterOrders(orders: Order[], filters: OrderFilters): Order[] {
  return orders.filter((order) => {
    if (filters.status && order.status !== filters.status) {
      return false;
    }

    if (filters.minPrice && order.pricePerDay < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice && order.pricePerDay > filters.maxPrice) {
      return false;
    }

    if (filters.startDateFrom) {
      const orderStartDate = new Date(order.startDate);
      if (orderStartDate < filters.startDateFrom) {
        return false;
      }
    }

    if (filters.startDateTo) {
      const orderStartDate = new Date(order.startDate);
      if (orderStartDate > filters.startDateTo) {
        return false;
      }
    }

    return true;
  });
}

// Usage
const activeExpensiveOrders = filterOrders(orders, {
  status: 'ACTIVE',
  minPrice: 1000,
});
```

---

## 🧪 Testing Examples

### Example 1: Mock API Service

```typescript
// For testing purposes
const mockApiService = {
  getMyOrders: jest.fn().mockResolvedValue([
    {
      id: '1',
      productName: 'Test Product',
      status: 'ACTIVE',
      pricePerDay: 1000,
      // ... other fields
    },
  ]),
  
  createOrder: jest.fn().mockResolvedValue({
    id: '2',
    productName: 'New Product',
    status: 'ACTIVE',
    // ... other fields
  }),
};
```

### Example 2: Component Testing

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { OrdersList } from './OrdersList';

test('renders orders list', async () => {
  render(<OrdersList />);
  
  await waitFor(() => {
    expect(screen.getByText('Test Product')).toBeInTheDocument();
  });
});
```

---

## 📝 Best Practices

1. **Always handle errors:**
   ```typescript
   try {
     const data = await apiService.getMyOrders();
   } catch (error) {
     // Show error to user
   }
   ```

2. **Use hooks for state management:**
   ```typescript
   // ✅ Good
   const { orders, loading } = useOrders();
   
   // ❌ Avoid manual state management
   const [orders, setOrders] = useState([]);
   useEffect(() => { /* fetch orders */ }, []);
   ```

3. **Type safety:**
   ```typescript
   // ✅ Good - use types
   const order: Order = await apiService.getOrderById(id);
   
   // ❌ Avoid any
   const order: any = await apiService.getOrderById(id);
   ```

4. **Loading states:**
   ```typescript
   if (loading) return <Spinner />;
   if (error) return <Error message={error} />;
   return <Content data={data} />;
   ```

---

**Need more examples? Check [API_INTEGRATION.md](./API_INTEGRATION.md)**
