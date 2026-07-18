/**
 * Stock Items Page
 * Container page for stock item management
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StockItemList } from '@/components/features/stock/StockItemList/StockItemList';
import { StockItemForm } from '@/components/features/stock/StockItemForm/StockItemForm';
import { useStockItems } from '@/hooks/useStockItems';
import {
  createStockItem,
  updateStockItem,
  deleteStockItem,
} from '@/services/stock.service';
import { useModal } from '@/hooks/useModal';
import { useNotification } from '@/hooks/useNotification';
import { useCrudErrorNotification } from '@/hooks/useCrudErrorNotification';
import type { StockItemFilters } from '@/types/models/stock.model';
import type { StockItemFormValues } from '@/components/features/stock/StockItemList/StockItemList.types';
import type { StockItem } from '@/types/models/stock.model';

const normalizeStockFilters = (filters: StockItemFilters): StockItemFilters => ({
  ...filters,
  search: filters.search?.trim() || undefined,
});

const areStockFiltersEqual = (
  left: StockItemFilters,
  right: StockItemFilters
): boolean =>
  left.search === right.search &&
  left.status === right.status &&
  left.lowStockOnly === right.lowStockOnly &&
  left.sortBy === right.sortBy &&
  left.sortOrder === right.sortOrder;

export const StockItemsPage = (): React.JSX.Element => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { visible, open, close } = useModal();
  const { success } = useNotification();
  const { showCrudError } = useCrudErrorNotification();

  // Filters state (immediate updates for UI)
  const [filters, setFilters] = useState<StockItemFilters>({});
  // Debounced filters state (delayed updates for API)
  const [debouncedFilters, setDebouncedFilters] = useState<StockItemFilters>({});
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [selectedStockItem, setSelectedStockItem] = useState<StockItem | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const { current: paginationCurrent, pageSize: paginationPageSize } = pagination;

  // Debounce search input - wait 500ms after user stops typing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const nextFilters = normalizeStockFilters(filters);
      setDebouncedFilters((prev) =>
        areStockFiltersEqual(prev, nextFilters) ? prev : nextFilters
      );
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [filters]);

  // Memoize debounced filters to prevent unnecessary re-renders and API calls
  const memoizedFilters = useMemo(
    () => debouncedFilters,
    [debouncedFilters]
  );

  // Memoize pagination params
  const memoizedPagination = useMemo(
    () => ({
      page: paginationCurrent,
      limit: paginationPageSize,
    }),
    [paginationCurrent, paginationPageSize]
  );

  // Use the useStockItems hook with filters and pagination
  const { stockItems, loading, refreshing, error, total, refetch } = useStockItems({
    filters: memoizedFilters,
    pagination: memoizedPagination,
    autoFetch: true,
  });

  // Update pagination total when the API total changes
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      total,
    }));
  }, [total]);

  const handleFiltersChange = useCallback((newFilters: StockItemFilters) => {
    setFilters((prevFilters) => {
      if (areStockFiltersEqual(prevFilters, newFilters)) {
        return prevFilters;
      }

      // Reset to first page when filters change (except for sorting)
      if (
        newFilters.search !== prevFilters.search ||
        newFilters.status !== prevFilters.status ||
        newFilters.lowStockOnly !== prevFilters.lowStockOnly
      ) {
        setPagination((prev) => ({ ...prev, current: 1 }));
      }

      return newFilters;
    });
  }, []);

  const handleTableChange = useCallback((pag: { current: number; pageSize: number }) => {
    setPagination((prev) => ({
      ...prev,
      current: pag.current,
      pageSize: pag.pageSize,
    }));
  }, []);

  const handleCreate = useCallback(
    async (values: StockItemFormValues) => {
      setFormLoading(true);
      try {
        const result = await createStockItem({
          name: values.name,
          description: values.description,
          unitType: values.unitType,
          currentQuantity: values.currentQuantity,
          reorderThreshold: values.reorderThreshold,
        });

        if (result.success) {
          success(t('stock.notifications.created'), t('stock.notifications.createdMessage'));
          await refetch();
          close();
          setSelectedStockItem(null);
        } else {
          throw result.error;
        }
      } catch (err) {
        showCrudError(err);
      } finally {
        setFormLoading(false);
      }
    },
    [close, refetch, showCrudError, success, t]
  );

  const handleUpdate = useCallback(
    async (id: string, values: StockItemFormValues) => {
      setFormLoading(true);
      try {
        const result = await updateStockItem(id, {
          name: values.name,
          description: values.description,
          unitType: values.unitType,
          reorderThreshold: values.reorderThreshold,
        });

        if (result.success) {
          success(t('stock.notifications.updated'), t('stock.notifications.updatedMessage'));
          await refetch();
          close();
          setSelectedStockItem(null);
        } else {
          throw result.error;
        }
      } catch (err) {
        showCrudError(err);
      } finally {
        setFormLoading(false);
      }
    },
    [close, refetch, showCrudError, success, t]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const result = await deleteStockItem(id);

      if (result.success) {
        await refetch();
      } else {
        throw result.error;
      }
    },
    [refetch]
  );

  const handleView = useCallback(
    (id: string) => {
      navigate(`/stock/items/${id}`);
    },
    [navigate]
  );

  const handleEdit = useCallback(
    (item: StockItem) => {
      setSelectedStockItem(item);
      open();
    },
    [open]
  );

  const handleReceiveWithPricing = useCallback(
    (id: string) => {
      navigate(`/stock/items/${id}?action=receive-with-pricing`);
    },
    [navigate]
  );

  const handleFormSubmit = useCallback(
    async (values: StockItemFormValues) => {
      if (selectedStockItem) {
        await handleUpdate(selectedStockItem.id, values);
      } else {
        await handleCreate(values);
      }
    },
    [selectedStockItem, handleCreate, handleUpdate]
  );

  if (error) {
    return <div className="p-4 text-red-500">Error: {error.message}</div>;
  }

  return (
    <>
      <StockItemList
        stockItems={stockItems ? [...stockItems] : []}
        loading={loading}
        refreshing={refreshing}
        pagination={pagination}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onTableChange={handleTableChange}
        onRefresh={() => void refetch()}
        onCreateClick={open}
        onDelete={handleDelete}
        onView={handleView}
        onEdit={handleEdit}
        onReceiveWithPricing={handleReceiveWithPricing}
      />
      <StockItemForm
        visible={visible}
        stockItem={selectedStockItem}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          close();
          setSelectedStockItem(null);
        }}
        loading={formLoading}
      />
    </>
  );
};
