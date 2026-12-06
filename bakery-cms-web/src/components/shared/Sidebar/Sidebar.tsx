import React from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Icons from '@ant-design/icons';
import { getMenuItems } from '../../../config/routes.config';
import type { SidebarProps } from './Sidebar.types';

const { Sider } = Layout;

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, isMobile = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const toMenuItem = (item: ReturnType<typeof getMenuItems>[number]) => {
    // Dynamically get icon component
    const IconComponent = Icons[item.icon as keyof typeof Icons] as React.ComponentType;

    return {
      key: item.path,
      icon: IconComponent ? <IconComponent /> : null,
      label: t(item.titleKey, item.name),
      onClick: () => navigate(item.path),
    };
  };

  // Group routes by job so related screens sit together; anything unlisted stays ungrouped.
  const groups: Array<{ key: string; label: string; paths: string[] }> = [
    { key: 'sales', label: t('common.menuGroups.sales'), paths: ['/orders', '/payments'] },
    { key: 'catalog', label: t('common.menuGroups.catalog'), paths: ['/products'] },
    { key: 'inventory', label: t('common.menuGroups.inventory'), paths: ['/stock/items', '/stock/movements'] },
  ];
  const allItems = getMenuItems();
  const groupedPaths = new Set(groups.flatMap((group) => group.paths));
  const menuItems = [
    ...allItems.filter((item) => item.path === '/').map(toMenuItem),
    ...groups.map((group) => ({
      type: 'group' as const,
      key: group.key,
      label: collapsed ? null : group.label,
      children: allItems.filter((item) => group.paths.includes(item.path)).map(toMenuItem),
    })),
    ...allItems
      .filter((item) => item.path !== '/' && !groupedPaths.has(item.path))
      .map(toMenuItem),
  ];

  // Highlight the parent entry on detail pages such as /orders/:id.
  const selectedKey =
    allItems
      .map((item) => item.path)
      .filter((path) => path === location.pathname || (path !== '/' && location.pathname.startsWith(`${path}/`)))
      .sort((left, right) => right.length - left.length)[0] ?? location.pathname;

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={256}
      collapsedWidth={isMobile ? 0 : 80}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 999,
      }}
    >
      <div
        style={{
          height: 64,
          margin: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: collapsed ? 20 : 24,
          fontWeight: 'bold',
        }}
      >
        {collapsed ? 'B' : 'Bakery CMS'}
      </div>
      <Menu theme="dark" mode="inline" selectedKeys={[selectedKey]} items={menuItems} />
    </Sider>
  );
};
