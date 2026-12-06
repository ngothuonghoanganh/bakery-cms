import type { ColumnsType } from 'antd/es/table';
import type { Product } from '../../../../types/models/product.model';

export interface ProductTableProps {
  products: Product[];
  loading?: boolean;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
  };
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
  onTableChange?: (pagination: any, filters: any, sorter: any) => void;
  /** Toggle storefront visibility from the table. */
  onTogglePublished?: (product: Product, isPublished: boolean) => void;
  /** Product ids with an update in flight. */
  updatingIds?: readonly string[];
  selectedRowKeys?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
}

export type ProductColumn = ColumnsType<Product>;
