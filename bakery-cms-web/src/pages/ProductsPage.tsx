/**
 * Products Page
 * Container page for product management
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ProductList } from '@/components/features/products/ProductList/ProductList';
import { useProducts } from '@/hooks/useProducts';
import { createProduct, updateProduct, deleteProduct } from '@/services/product.service';
import { ProductType } from '@/types/models/product.model';
import type { ProductFilters } from '@/types/models/product.model';
import type { ProductFormValues } from '@/components/features/products/ProductForm/ProductForm.types';
import type { UpdateProductRequest } from '@/types/api/product.api';

export const ProductsPage = (): React.JSX.Element => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // Filters state (immediate updates for UI)
  const [filters, setFilters] = useState<ProductFilters>({
    productType: ProductType.SINGLE,
  });
  // Debounced filters state (delayed updates for API)
  const [debouncedFilters, setDebouncedFilters] = useState<ProductFilters>({
    productType: ProductType.SINGLE,
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // Debounce search input so the list follows typing without a request per key
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [filters]);

  // Memoize debounced filters to prevent unnecessary re-renders and API calls
  const memoizedFilters = useMemo(
    () => debouncedFilters,
    [
      debouncedFilters.search,
      debouncedFilters.category,
      debouncedFilters.businessType,
      debouncedFilters.status,
      debouncedFilters.productType,
      debouncedFilters.isPublished,
    ]
  );

  // Memoize pagination params
  const memoizedPagination = useMemo(
    () => ({
      page: pagination.current,
      limit: pagination.pageSize,
    }),
    [pagination.current, pagination.pageSize]
  );

  // Use the enhanced useProducts hook with filters and pagination
  const { products, loading, error, total, refetch } = useProducts({
    filters: memoizedFilters,
    pagination: memoizedPagination,
    autoFetch: true,
  });

  // Update pagination total from API metadata
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      total,
    }));
  }, [total]);

  const handleFiltersChange = useCallback((newFilters: ProductFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, current: 1 }));
  }, []);

  const handleTableChange = useCallback((pag: any, _filters: any, _sorter: any) => {
    setPagination({
      current: pag.current,
      pageSize: pag.pageSize,
      total: pag.total,
    });
  }, []);

  const handleCreate = useCallback(
    async (values: ProductFormValues) => {
      const result = await createProduct({
        productCode: values.productCode,
        name: values.name,
        description: values.description,
        price: values.price,
        saleUnitType: values.saleUnitType,
        category: values.category,
        businessType: values.businessType,
        status: values.status,
        productType: values.productType,
        isPublished: values.isPublished,
        comboItems: values.comboItems?.map((comboItem, index) => ({
          id: comboItem.id,
          itemProductId: comboItem.itemProductId,
          quantity: comboItem.quantity,
          displayOrder: comboItem.displayOrder ?? index,
        })),
        imageUrl: values.imageUrl,
        imageFileId: values.imageFileId,
        images: values.images?.map((image) => ({
          id: image.id,
          fileId: image.fileId,
          displayOrder: image.displayOrder,
          isPrimary: image.isPrimary,
        })),
      });

      if (result.success) {
        await refetch();
      } else {
        throw result.error;
      }
    },
    [refetch]
  );

  const handleUpdate = useCallback(
    async (id: string, values: ProductFormValues) => {
      const result = await updateProduct(id, {
        productCode: values.productCode,
        name: values.name,
        description: values.description,
        price: values.price,
        saleUnitType: values.saleUnitType,
        category: values.category,
        businessType: values.businessType,
        status: values.status,
        productType: values.productType,
        isPublished: values.isPublished,
        comboItems: values.comboItems?.map((comboItem, index) => ({
          id: comboItem.id,
          itemProductId: comboItem.itemProductId,
          quantity: comboItem.quantity,
          displayOrder: comboItem.displayOrder ?? index,
        })),
        imageUrl: values.imageUrl,
        imageFileId: values.imageFileId,
        images: values.images?.map((image) => ({
          id: image.id,
          fileId: image.fileId,
          displayOrder: image.displayOrder,
          isPrimary: image.isPrimary,
        })),
      });

      if (result.success) {
        await refetch();
      } else {
        throw result.error;
      }
    },
    [refetch]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const result = await deleteProduct(id);

      if (result.success) {
        await refetch();
      } else {
        throw result.error;
      }
    },
    [refetch]
  );

  const handleQuickUpdate = useCallback(
    async (ids: readonly string[], patch: UpdateProductRequest) => {
      const results = await Promise.all(ids.map((id) => updateProduct(id, patch)));
      await refetch();
      const failed = results.find((result) => !result.success);
      if (failed && !failed.success) {
        throw failed.error;
      }
    },
    [refetch]
  );

  const handleBulkDelete = useCallback(
    async (ids: readonly string[]) => {
      const results = await Promise.all(ids.map((id) => deleteProduct(id)));
      await refetch();
      const failed = results.find((result) => !result.success);
      if (failed && !failed.success) {
        throw failed.error;
      }
    },
    [refetch]
  );

  const handleView = useCallback(
    (id: string) => {
      navigate(`/products/${id}`);
    },
    [navigate]
  );

  if (error) {
    return <div className="p-4 text-red-500">{t('common.status.error', 'Error')}: {error.message}</div>;
  }

  return (
    <ProductList
      products={products ? [...products] : []}
      loading={loading}
      pagination={pagination}
      filters={filters}
      onFiltersChange={handleFiltersChange}
      onTableChange={handleTableChange}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onView={handleView}
      onQuickUpdate={handleQuickUpdate}
      onBulkDelete={handleBulkDelete}
    />
  );
};
