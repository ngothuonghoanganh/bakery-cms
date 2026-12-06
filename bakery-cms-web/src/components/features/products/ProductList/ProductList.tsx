/**
 * ProductList orchestrator component
 * Coordinates ProductTable, ProductForm, and ProductFilters
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Alert, Button, Modal, Space, Tabs, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '../../../shared';
import { ProductTable } from '../ProductTable/ProductTable';
import { ProductForm } from '../ProductForm/ProductForm';
import { ProductFilters } from '../ProductFilters/ProductFilters';
import { getProductImageUrl } from '../ProductTable/productImage';
import { useNotification } from '../../../../hooks/useNotification';
import { useCrudErrorNotification } from '../../../../hooks/useCrudErrorNotification';
import { useModal } from '../../../../hooks/useModal';
import type {
  Product,
  ProductFilters as ProductFiltersType,
} from '../../../../types/models/product.model';
import { ProductStatus, ProductType } from '../../../../types/models/product.model';
import type { UpdateProductRequest } from '../../../../types/api/product.api';
import type { ProductFormValues } from '../ProductForm/ProductForm.types';

interface ProductListProps {
  products: Product[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
  filters: ProductFiltersType;
  onFiltersChange: (filters: ProductFiltersType) => void;
  onTableChange: (pagination: any, filters: any, sorter: any) => void;
  onCreate: (values: ProductFormValues) => Promise<void>;
  onUpdate: (id: string, values: ProductFormValues) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onView: (id: string) => void;
  /** Apply the same partial update to several products. */
  onQuickUpdate: (ids: readonly string[], patch: UpdateProductRequest) => Promise<void>;
  onBulkDelete: (ids: readonly string[]) => Promise<void>;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  loading,
  pagination,
  filters,
  onFiltersChange,
  onTableChange,
  onCreate,
  onUpdate,
  onDelete,
  onView,
  onQuickUpdate,
  onBulkDelete,
}) => {
  const { t } = useTranslation();
  const { visible, open, close } = useModal();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const { success } = useNotification();
  const { showCrudError } = useCrudErrorNotification();
  const [modal, modalContextHolder] = Modal.useModal();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);
  const missingImageCount = useMemo(
    () => products.filter((product) => !getProductImageUrl(product)).length,
    [products]
  );

  const runQuickUpdate = useCallback(
    async (ids: readonly string[], patch: UpdateProductRequest) => {
      setUpdatingIds((prev) => [...prev, ...ids]);
      try {
        await onQuickUpdate(ids, patch);
        success(
          ids.length === 1
            ? t('products.quick.updated')
            : t('products.quick.bulkUpdated', { count: ids.length })
        );
      } catch (err) {
        showCrudError(err);
      } finally {
        setUpdatingIds((prev) => prev.filter((id) => !ids.includes(id)));
      }
    },
    [onQuickUpdate, showCrudError, success, t]
  );

  const handleTogglePublished = useCallback(
    (product: Product, isPublished: boolean) => {
      void runQuickUpdate([product.id], { isPublished });
    },
    [runQuickUpdate]
  );

  const handleBulkUpdate = useCallback(
    async (patch: UpdateProductRequest) => {
      await runQuickUpdate(selectedIds, patch);
      setSelectedIds([]);
    },
    [runQuickUpdate, selectedIds]
  );

  const handleBulkDelete = useCallback(() => {
    const ids = [...selectedIds];
    modal.confirm({
      title: t('products.quick.deleteSelectedConfirm', { count: ids.length }),
      okText: t('common.confirm.yes'),
      cancelText: t('common.confirm.no'),
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await onBulkDelete(ids);
          success(t('products.quick.bulkDeleted', { count: ids.length }));
          setSelectedIds([]);
        } catch (err) {
          showCrudError(err);
        }
      },
    });
  }, [modal, onBulkDelete, selectedIds, showCrudError, success, t]);
  const activeProductType =
    filters.productType === ProductType.COMBO ? ProductType.COMBO : ProductType.SINGLE;

  const handleCreate = useCallback(() => {
    setSelectedProduct(null);
    open();
  }, [open]);

  const handleEdit = useCallback(
    (product: Product) => {
      setSelectedProduct(product);
      open();
    },
    [open]
  );

  const handleFormSubmit = useCallback(
    async (values: ProductFormValues) => {
      setFormLoading(true);
      try {
        if (selectedProduct) {
          await onUpdate(selectedProduct.id, values);
          success(t('products.notifications.updated', 'Product Updated'), t('products.notifications.updatedMessage', 'Product has been updated successfully'));
        } else {
          await onCreate(values);
          success(t('products.notifications.created', 'Product Created'), t('products.notifications.createdMessage', 'Product has been created successfully'));
        }
        close();
        setSelectedProduct(null);
      } catch (err) {
        showCrudError(err);
      } finally {
        setFormLoading(false);
      }
    },
    [close, onCreate, onUpdate, selectedProduct, showCrudError, success, t]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await onDelete(id);
        success(t('products.notifications.deleted', 'Product Deleted'), t('products.notifications.deletedMessage', 'Product has been deleted successfully'));
      } catch (err) {
        showCrudError(err);
      }
    },
    [onDelete, showCrudError, success, t]
  );

  const handleFiltersReset = useCallback(() => {
    onFiltersChange({ productType: activeProductType });
  }, [onFiltersChange, activeProductType]);

  const handleProductTypeTabChange = useCallback(
    (key: string) => {
      const nextProductType = key === ProductType.COMBO ? ProductType.COMBO : ProductType.SINGLE;
      onFiltersChange({
        ...filters,
        productType: nextProductType,
      });
      setSelectedIds([]);
    },
    [filters, onFiltersChange]
  );

  return (
    <div>
      <PageHeader
        title={t('products.title')}
        subtitle={t('products.subtitle')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            {t('products.add')}
          </Button>
        }
      />

      <Tabs
        activeKey={activeProductType}
        onChange={handleProductTypeTabChange}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: ProductType.SINGLE,
            label: t('products.productType.single'),
          },
          {
            key: ProductType.COMBO,
            label: t('products.productType.combo'),
          },
        ]}
      />

      {modalContextHolder}

      {!loading && missingImageCount > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={t('products.quick.missingImagesTitle', { count: missingImageCount })}
          description={t('products.quick.missingImagesBody')}
        />
      )}

      <ProductFilters
        filters={filters}
        onChange={onFiltersChange}
        onReset={handleFiltersReset}
        loading={loading}
      />

      {selectedIds.length > 0 && (
        <div
          role="region"
          aria-label={t('products.quick.selected', { count: selectedIds.length })}
          style={{
            background: '#1b1f24',
            color: '#fff',
            borderRadius: 8,
            padding: '8px 8px 8px 16px',
            marginBottom: 12,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Typography.Text strong style={{ color: '#fff', marginRight: 8 }}>
            {t('products.quick.selected', { count: selectedIds.length })}
          </Typography.Text>
          <Space wrap>
            <Button ghost onClick={() => void handleBulkUpdate({ isPublished: true })}>
              {t('products.quick.showOnWeb')}
            </Button>
            <Button ghost onClick={() => void handleBulkUpdate({ isPublished: false })}>
              {t('products.quick.hideFromWeb')}
            </Button>
            <Button ghost onClick={() => void handleBulkUpdate({ status: ProductStatus.OUT_OF_STOCK })}>
              {t('products.quick.markOutOfStock')}
            </Button>
            <Button ghost onClick={() => void handleBulkUpdate({ status: ProductStatus.AVAILABLE })}>
              {t('products.quick.markAvailable')}
            </Button>
          </Space>
          <Space style={{ marginLeft: 'auto' }}>
            <Button type="text" style={{ color: '#ffb4a9' }} onClick={handleBulkDelete}>
              {t('products.quick.deleteSelected')}
            </Button>
            <Button type="text" style={{ color: '#fff' }} onClick={() => setSelectedIds([])}>
              {t('products.quick.clearSelection')}
            </Button>
          </Space>
        </div>
      )}

      <ProductTable
        products={products}
        loading={loading}
        pagination={pagination}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={onView}
        onTableChange={onTableChange}
        onTogglePublished={handleTogglePublished}
        updatingIds={updatingIds}
        selectedRowKeys={selectedIds}
        onSelectionChange={setSelectedIds}
      />

      <ProductForm
        visible={visible}
        product={selectedProduct}
        onSubmit={handleFormSubmit}
        onCancel={close}
        loading={formLoading}
      />
    </div>
  );
};
