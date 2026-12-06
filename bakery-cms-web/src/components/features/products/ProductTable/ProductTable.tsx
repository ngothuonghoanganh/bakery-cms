import React, { useMemo } from 'react';
import { Button, Dropdown, Image, Modal, Switch, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { EyeOutlined, MoreOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { DataTable } from '../../../shared';
import { ProductStatus, BusinessType } from '../../../../types/models/product.model';
import { formatCurrency } from '../../../../utils/format.utils';
import { getSaleUnitPriceSuffix } from '../../../../utils/sale-unit.utils';
import { getProductImageUrl } from './productImage';
import type { ProductTableProps, ProductColumn } from './ProductTable.types';
import type { Product } from '../../../../types/models/product.model';

const { Text } = Typography;

type BusinessTypeTranslationKey = 'madeToOrder' | 'readyToSell' | 'both';

const getBusinessTypeKey = (type: string): BusinessTypeTranslationKey => {
  const keyMap: Record<string, BusinessTypeTranslationKey> = {
    [BusinessType.MADE_TO_ORDER]: 'madeToOrder',
    [BusinessType.READY_TO_SELL]: 'readyToSell',
    [BusinessType.BOTH]: 'both',
  };
  return keyMap[type] || 'madeToOrder';
};

const ProductTableComponent: React.FC<ProductTableProps> = ({
  products,
  loading = false,
  pagination,
  onEdit,
  onDelete,
  onView,
  onTableChange,
  onTogglePublished,
  updatingIds,
  selectedRowKeys,
  onSelectionChange,
}) => {
  const { t } = useTranslation();
  const [modal, modalContextHolder] = Modal.useModal();

  const columns: ProductColumn = useMemo(
    () => [
      {
        title: t('products.quick.product'),
        key: 'name',
        dataIndex: 'name',
        sorter: true,
        render: (_: unknown, record: Product) => {
          const imageUrl = getProductImageUrl(record);
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 220 }}>
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={record.name}
                  width={44}
                  height={44}
                  style={{ objectFit: 'cover', borderRadius: 6 }}
                  preview={{ mask: <EyeOutlined /> }}
                />
              ) : (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    flex: 'none',
                    borderRadius: 6,
                    border: '1px dashed #c3c8cf',
                    background: '#f6f7f8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#5b6470',
                    fontSize: 11,
                  }}
                >
                  {t('products.noImage')}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <Button
                  type="link"
                  onClick={() => onView(record.id)}
                  style={{ padding: 0, height: 'auto', color: 'inherit', fontWeight: 600, justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}
                >
                  {record.name}
                </Button>
                {record.productCode && (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {record.productCode}
                  </Text>
                )}
              </div>
            </div>
          );
        },
      },
      {
        title: t('products.table.category'),
        dataIndex: 'category',
        key: 'category',
        render: (text: string | null) => text || <Text type="secondary">—</Text>,
      },
      {
        title: t('products.table.price'),
        dataIndex: 'price',
        key: 'price',
        sorter: true,
        align: 'right',
        render: (price: number, record: Product) => (
          <span style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
            {formatCurrency(price)}{' '}
            <Text type="secondary" style={{ fontWeight: 400 }}>
              {getSaleUnitPriceSuffix(record.saleUnitType)}
            </Text>
          </span>
        ),
      },
      {
        title: t('products.table.businessType'),
        dataIndex: 'businessType',
        key: 'businessType',
        render: (type: string) => t(`products.businessType.${getBusinessTypeKey(type)}`),
      },
      {
        title: t('products.table.status'),
        dataIndex: 'status',
        key: 'status',
        render: (status: string) =>
          status === ProductStatus.OUT_OF_STOCK ? (
            <Text type="danger" strong>
              {t('products.status.outOfStock')}
            </Text>
          ) : (
            <Text type="success" strong>
              {t('products.status.available')}
            </Text>
          ),
      },
      {
        title: t('products.quick.onWeb'),
        dataIndex: 'isPublished',
        key: 'isPublished',
        render: (isPublished: boolean, record: Product) => (
          <Switch
            checked={isPublished !== false}
            loading={updatingIds?.includes(record.id)}
            disabled={!onTogglePublished}
            onChange={(checked) => onTogglePublished?.(record, checked)}
            aria-label={t('products.quick.toggleWebAria', { name: record.name })}
          />
        ),
      },
      {
        title: <span className="sr-only">{t('products.table.actions')}</span>,
        key: 'actions',
        align: 'right',
        render: (_: unknown, record: Product) => {
          const items: MenuProps['items'] = [
            { key: 'view', label: t('products.quick.viewDetail') },
            { type: 'divider' },
            { key: 'delete', label: t('products.delete'), danger: true },
          ];
          return (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, whiteSpace: 'nowrap' }}>
              <Button type="link" onClick={() => onEdit(record)}>
                {t('common.actions.edit', 'Sửa')}
              </Button>
              <Dropdown
                trigger={['click']}
                menu={{
                  items,
                  onClick: ({ key }) => {
                    if (key === 'view') {
                      onView(record.id);
                    } else if (key === 'delete') {
                      modal.confirm({
                        title: t('products.delete'),
                        content: t('products.deleteConfirm'),
                        okText: t('common.confirm.yes'),
                        cancelText: t('common.confirm.no'),
                        okButtonProps: { danger: true },
                        onOk: () => onDelete(record.id),
                      });
                    }
                  },
                }}
              >
                <Button
                  type="text"
                  icon={<MoreOutlined />}
                  aria-label={`${t('products.quick.moreActions')}: ${record.name}`}
                />
              </Dropdown>
            </div>
          );
        },
      },
    ],
    [t, onView, onEdit, onDelete, onTogglePublished, updatingIds, modal]
  );

  return (
    <>
      {modalContextHolder}
      <DataTable
        columns={columns}
        dataSource={products}
        loading={loading}
        rowKey="id"
        pagination={pagination}
        onChange={onTableChange}
        rowSelection={
          onSelectionChange
            ? {
                selectedRowKeys: [...(selectedRowKeys ?? [])],
                onChange: (keys) => onSelectionChange(keys.map(String)),
              }
            : undefined
        }
      />
    </>
  );
};

export const ProductTable = React.memo(ProductTableComponent);
