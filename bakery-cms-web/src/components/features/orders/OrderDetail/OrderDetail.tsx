/**
 * OrderDetail component
 * Order overview: one primary next step, progress, items, customer and payment.
 */

import React from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Dropdown,
  Modal,
  Row,
  Space,
  Steps,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CreditCardOutlined,
  EditOutlined,
  MoreOutlined,
  PhoneOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { formatCurrency, formatDateTime } from '../../../../utils/format.utils';
import { useNotification } from '../../../../hooks/useNotification';
import type { OrderDetailProps } from './OrderDetail.types';
import {
  SaleUnitType,
  type OrderStatus,
  type OrderItem,
} from '../../../../types/models/order.model';
import {
  formatSaleQuantity,
  getSaleUnitPriceSuffix,
} from '../../../../utils/sale-unit.utils';

const { Title, Text } = Typography;

const getStatusColor = (status: OrderStatus): string => {
  const colorMap: Record<OrderStatus, string> = {
    draft: 'gold',
    confirmed: 'processing',
    paid: 'success',
    refund_pending: 'warning',
    refunded: 'geekblue',
    cancelled: 'error',
  };
  return colorMap[status] || 'default';
};

/** Index of the current step in draft → confirmed → paid. */
const getStepIndex = (status: OrderStatus): number => {
  if (status === 'draft') return 0;
  if (status === 'confirmed') return 1;
  return 2;
};

const cardStyle: React.CSSProperties = { borderRadius: 10 };

export const OrderDetail: React.FC<OrderDetailProps> = ({
  order,
  onEdit,
  onDelete,
  onConfirm,
  onCancel,
  onViewPayments,
  onRefund,
  onManageExtras,
  onBack,
  loading = false,
}) => {
  const { t } = useTranslation();
  const { success } = useNotification();
  const [modal, modalContextHolder] = Modal.useModal();

  const canEdit = order.status === 'draft';
  const canConfirm = order.status === 'draft';
  const canCancel = order.status === 'draft' || order.status === 'confirmed';
  const canRefund = order.status === 'paid';
  const canDelete = order.status === 'draft';
  const canManageExtras =
    order.status !== 'cancelled' &&
    order.status !== 'refunded' &&
    order.status !== 'refund_pending';
  const isClosed = order.status === 'cancelled' || order.status === 'refunded';
  const subtotal = order.totalAmount - (order.extraAmount || 0);

  const itemsColumns = [
    {
      title: t('orders.detail.productName', 'Product Name'),
      dataIndex: 'productName',
      key: 'productName',
      render: (value: string | null, record: OrderItem) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Text strong>{value || t('orders.detail.na')}</Text>
          {(record.productCode || record.notes) && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {[record.productCode, record.notes?.trim()].filter(Boolean).join(' · ')}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: t('orders.detail.quantity'),
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'right' as const,
      render: (value: number, record: OrderItem) =>
        formatSaleQuantity(value, record?.saleUnitType || SaleUnitType.PIECE),
    },
    {
      title: t('orders.detail.unitPrice'),
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      align: 'right' as const,
      render: (price: number, record: OrderItem) =>
        `${formatCurrency(price)} ${getSaleUnitPriceSuffix(record?.saleUnitType || SaleUnitType.PIECE)}`,
    },
    {
      title: t('orders.detail.subtotal'),
      dataIndex: 'subtotal',
      key: 'subtotal',
      align: 'right' as const,
      render: (value: number) => <Text strong>{formatCurrency(value)}</Text>,
    },
  ];

  const confirmThen = (
    title: string,
    description: string,
    action: () => void,
    danger = true
  ): void => {
    modal.confirm({
      title,
      content: description,
      okText: t('orders.confirm.yes'),
      cancelText: t('orders.confirm.no'),
      okButtonProps: { danger },
      onOk: action,
    });
  };

  const moreItems: NonNullable<MenuProps['items']> = [
    ...(canManageExtras && onManageExtras
      ? [{ key: 'extras', label: t('orders.actions.manageExtras', 'Manage Extras') }]
      : []),
    ...(canRefund && onRefund ? [{ key: 'refund', label: t('orders.actions.refundOrder') }] : []),
    ...(canCancel ? [{ key: 'cancel', label: t('orders.actions.cancelOrder'), danger: true }] : []),
    ...(canDelete ? [{ key: 'delete', label: t('orders.actions.delete'), danger: true }] : []),
  ];

  const handleMoreClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'extras') onManageExtras?.();
    if (key === 'refund') onRefund?.();
    if (key === 'cancel') {
      confirmThen(t('orders.confirm.cancelTitle'), t('orders.confirm.cancelDescription'), onCancel);
    }
    if (key === 'delete') {
      confirmThen(t('orders.confirm.deleteTitle'), t('orders.confirm.deleteDescription'), onDelete);
    }
  };

  const copyPhone = async (): Promise<void> => {
    if (!order.customerPhone) return;
    await navigator.clipboard?.writeText(order.customerPhone);
    success(t('orders.overview.copied'));
  };

  const statusNotice =
    order.status === 'cancelled'
      ? t('orders.overview.cancelledNotice')
      : order.status === 'refund_pending'
        ? t('orders.overview.refundPendingNotice')
        : order.status === 'refunded'
          ? t('orders.overview.refundedNotice')
          : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {modalContextHolder}

      {/* Header: identity on the left, one primary next step on the right */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Button
            type="link"
            icon={<ArrowLeftOutlined />}
            onClick={onBack}
            style={{ padding: 0, alignSelf: 'flex-start' }}
          >
            {t('orders.detail.backToOrders')}
          </Button>
          <Space wrap align="center" size={12}>
            <Title level={2} style={{ margin: 0 }}>
              {order.orderNumber}
            </Title>
            <Tag color={getStatusColor(order.status)} style={{ fontSize: 14, padding: '2px 10px' }}>
              {t(`orders.status.${order.status}`)}
            </Tag>
          </Space>
          <Text type="secondary">
            {t('orders.overview.createdAt', { time: formatDateTime(order.createdAt) })} ·{' '}
            {t(`orders.orderType.${order.orderType}`)} ·{' '}
            {t(
              `orders.businessModel.${order.businessModel === 'made-to-order' ? 'madeToOrder' : 'readyToSell'}`
            )}
          </Text>
        </div>

        <Space wrap>
          {canEdit && (
            <Button icon={<EditOutlined />} onClick={onEdit}>
              {t('orders.actions.edit')}
            </Button>
          )}
          {moreItems.length > 0 && (
            <Dropdown trigger={['click']} menu={{ items: moreItems, onClick: handleMoreClick }}>
              <Button icon={<MoreOutlined />} aria-label={t('orders.overview.moreActions')} />
            </Dropdown>
          )}
          {canConfirm ? (
            <Button type="primary" icon={<CheckOutlined />} onClick={onConfirm}>
              {t('orders.actions.confirmOrder')}
            </Button>
          ) : (
            onViewPayments && (
              <Button
                type={order.status === 'confirmed' ? 'primary' : 'default'}
                icon={<CreditCardOutlined />}
                onClick={onViewPayments}
              >
                {t('orders.actions.viewPayments')}
              </Button>
            )
          )}
        </Space>
      </div>

      {statusNotice && <Alert type={isClosed ? 'error' : 'warning'} showIcon message={statusNotice} />}

      <Card style={cardStyle} styles={{ body: { padding: '16px 20px' } }} loading={loading}>
        <Steps
          aria-label={t('orders.overview.progress')}
          current={getStepIndex(order.status)}
          status={isClosed ? 'error' : order.status === 'paid' ? 'finish' : 'process'}
          items={(['draft', 'confirmed', 'paid'] as const).map((step) => ({
            title: t(`orders.overview.steps.${step}`),
            description: t(`orders.overview.stepHints.${step}`),
          }))}
        />
      </Card>

      <Row gutter={[16, 16]} align="top">
        <Col xs={24} lg={16} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title={t('orders.overview.items')} style={cardStyle} loading={loading}>
            <Table
              columns={itemsColumns}
              dataSource={order.items || []}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
            />
            <div
              style={{
                marginTop: 16,
                marginLeft: 'auto',
                maxWidth: 340,
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                rowGap: 8,
                columnGap: 16,
              }}
            >
              <Text type="secondary">{t('orders.overview.subtotal')}</Text>
              <Text style={{ textAlign: 'right' }}>{formatCurrency(subtotal)}</Text>
              {order.extraFees.map((fee) => (
                <React.Fragment key={fee.id}>
                  <Text type="secondary">{fee.name}</Text>
                  <Text style={{ textAlign: 'right' }}>{formatCurrency(fee.amount)}</Text>
                </React.Fragment>
              ))}
              <Text strong style={{ borderTop: '1px solid #e3e5e9', paddingTop: 8 }}>
                {t('orders.detail.total')}
              </Text>
              <Text
                strong
                style={{ fontSize: 20, textAlign: 'right', borderTop: '1px solid #e3e5e9', paddingTop: 8 }}
              >
                {formatCurrency(order.totalAmount)}
              </Text>
            </div>
          </Card>

          {order.notes && (
            <Card title={t('orders.overview.notes')} style={cardStyle}>
              <Text style={{ whiteSpace: 'pre-line' }}>{order.notes}</Text>
            </Card>
          )}
        </Col>

        <Col xs={24} lg={8} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title={t('orders.overview.customer')} style={cardStyle} loading={loading}>
            {order.customerName || order.customerPhone || order.customerAddress ? (
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                {order.customerName && (
                  <Text strong style={{ fontSize: 16 }}>
                    {order.customerName}
                  </Text>
                )}
                {order.customerPhone && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <Text>{order.customerPhone}</Text>
                    <Space size={0}>
                      <Button type="link" icon={<PhoneOutlined />} href={`tel:${order.customerPhone}`}>
                        {t('orders.overview.call')}
                      </Button>
                      <Button type="link" icon={<CopyOutlined />} onClick={() => void copyPhone()}>
                        {t('orders.overview.copy')}
                      </Button>
                    </Space>
                  </div>
                )}
                {order.customerAddress && (
                  <Text type="secondary">
                    {t('orders.overview.deliverTo')}: {order.customerAddress}
                  </Text>
                )}
              </Space>
            ) : (
              <Text type="secondary">{t('orders.overview.noCustomer')}</Text>
            )}
          </Card>

          <Card title={t('orders.overview.payment')} style={cardStyle} loading={loading}>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Text type="secondary">{t('orders.overview.amountDue')}</Text>
                <Text strong style={{ fontSize: 18 }}>
                  {formatCurrency(order.totalAmount)}
                </Text>
              </div>
              {order.hasPendingExtraPayment && (
                <Tag color="red" style={{ alignSelf: 'flex-start' }}>
                  {t('orders.detail.pendingExtraPayment', 'Extra payment pending')}
                </Tag>
              )}
              {onViewPayments && (
                <Button block icon={<CreditCardOutlined />} onClick={onViewPayments}>
                  {t('orders.actions.viewPayments')}
                </Button>
              )}
            </Space>
          </Card>

          <Card title={t('orders.overview.details')} style={cardStyle} size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label={t('orders.detail.updatedAt')}>
                {formatDateTime(order.updatedAt)}
              </Descriptions.Item>
              {order.confirmedAt && (
                <Descriptions.Item label={t('orders.detail.confirmedAt')}>
                  {formatDateTime(order.confirmedAt)}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
