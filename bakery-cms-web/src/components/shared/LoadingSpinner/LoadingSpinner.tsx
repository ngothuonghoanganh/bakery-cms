import React from 'react';
import { Spin } from 'antd';
import type { LoadingSpinnerProps } from './LoadingSpinner.types';

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  tip = 'Loading...',
  fullScreen = false,
}) => {
  if (fullScreen) {
    return <Spin size="large" tip={tip} fullscreen />;
  }

  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <Spin size="large" tip={tip}>
        <div style={{ minHeight: 48 }} />
      </Spin>
    </div>
  );
};
