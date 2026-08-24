import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/services/api.service';
import type { Order, CreateOrderDto, UpdateOrderDto } from '@/types/order';

/**
 * Hook for managing orders
 * Provides methods to fetch, create, update, and delete orders
 */
export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiService.getMyOrders();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const createOrder = async (data: CreateOrderDto): Promise<Order | null> => {
    try {
      const newOrder = await apiService.createOrder(data);
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order');
      return null;
    }
  };

  const updateOrder = async (
    id: string,
    data: UpdateOrderDto
  ): Promise<Order | null> => {
    try {
      const updatedOrder = await apiService.updateOrder(id, data);
      setOrders((prev) =>
        prev.map((order) => (order.id === id ? updatedOrder : order))
      );
      return updatedOrder;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order');
      return null;
    }
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    try {
      await apiService.deleteOrder(id);
      setOrders((prev) => prev.filter((order) => order.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete order');
      return false;
    }
  };

  const refresh = () => {
    fetchOrders();
  };

  return {
    orders,
    loading,
    error,
    createOrder,
    updateOrder,
    deleteOrder,
    refresh,
  };
}

/**
 * Hook for managing a single order
 * Useful for order detail pages
 */
export function useOrder(id: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.getOrderById(id);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const updateOrder = async (data: UpdateOrderDto): Promise<Order | null> => {
    if (!id) return null;

    try {
      const updatedOrder = await apiService.updateOrder(id, data);
      setOrder(updatedOrder);
      return updatedOrder;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order');
      return null;
    }
  };

  const deleteOrder = async (): Promise<boolean> => {
    if (!id) return false;

    try {
      await apiService.deleteOrder(id);
      setOrder(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete order');
      return false;
    }
  };

  const refresh = () => {
    fetchOrder();
  };

  return {
    order,
    loading,
    error,
    updateOrder,
    deleteOrder,
    refresh,
  };
}
