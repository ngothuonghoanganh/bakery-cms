/**
 * Login Page Component
 * Handles user authentication with email/password and OAuth
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Divider, Typography, Alert, Card } from 'antd';
import { MailOutlined, LockOutlined, GoogleOutlined, FacebookOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/stores/authStore';
import { useOAuth } from '@/hooks/useOAuth';
import { OAuthProvider } from '@/types/api/oauth.api';

const { Title, Text, Link } = Typography;

interface LocationState {
  from?: { pathname: string };
}

/**
 * Login Page Component
 */
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { login, isLoading } = useAuthStore();
  const { loginWithOAuth, isLoading: oauthLoading } = useOAuth();
  const [error, setError] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState<string>('');

  // Get redirect path from location state
  const from = (location.state as LocationState)?.from?.pathname || '/';

  /**
   * Handle email/password login
   */
  const handleLogin = async (values: { email: string; password: string }) => {
    try {
      setError(null);
      await login({
        email: values.email,
        password: values.password,
      });
      navigate(from, { replace: true });
    } catch (err: any) {
      const status: number | undefined = err.response?.status;
      if (status === 429) {
        setErrorTitle(t('auth.login.tooManyAttemptsTitle'));
        setError(t('auth.login.tooManyAttemptsBody'));
        return;
      }
      if (!err.response) {
        setErrorTitle(t('auth.login.networkErrorTitle'));
        setError(t('auth.login.networkErrorBody'));
        return;
      }
      setErrorTitle(status === 401 ? t('auth.login.error') : t('auth.login.failedTitle'));
      setError(
        err.response?.data?.error?.message ||
          err.message ||
          'Login failed. Please check your credentials.'
      );
    }
  };

  /**
   * Handle OAuth login
   */
  const handleOAuthLogin = async (provider: OAuthProvider) => {
    try {
      setError(null);
      await loginWithOAuth(provider, false);
      // OAuth flow will redirect to callback page
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.message ||
        err.message ||
        `${provider} login failed. Please try again.`;
      setErrorTitle(t('auth.login.failedTitle'));
      setError(errorMessage);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px',
      }}
    >
      <Card
        style={{
          maxWidth: 450,
          width: '100%',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        }}
      >
        <Title level={2} style={{ textAlign: 'center', marginBottom: 8 }}>
          {t('auth.login.title')}
        </Title>
        <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: 32 }}>
          {t('auth.login.subtitle')}
        </Text>

        {error && (
          <Alert
            message={errorTitle || t('auth.login.error')}
            description={error}
            type="error"
            closable
            onClose={() => setError(null)}
            style={{ marginBottom: 24 }}
          />
        )}

        {/* OAuth Buttons */}
        <div style={{ marginBottom: 24 }}>
          <Button
            icon={<GoogleOutlined />}
            block
            size="large"
            loading={oauthLoading}
            onClick={() => handleOAuthLogin(OAuthProvider.GOOGLE)}
            style={{ marginBottom: 12 }}
          >
            {t('auth.login.continueWithGoogle', 'Continue with Google')}
          </Button>
          <Button
            icon={<FacebookOutlined />}
            block
            size="large"
            loading={oauthLoading}
            onClick={() => handleOAuthLogin(OAuthProvider.FACEBOOK)}
          >
            {t('auth.login.continueWithFacebook', 'Continue with Facebook')}
          </Button>
        </div>

        <Divider>
          <Text type="secondary">{t('auth.login.orSignInWithEmail', 'or sign in with email')}</Text>
        </Divider>

        {/* Email/Password Login Form */}
        <Form name="login" onFinish={handleLogin} layout="vertical" size="large">
          <Form.Item
            name="email"
            rules={[
              { required: true, message: t('validation.required', { field: t('auth.login.email') }) },
              { type: 'email', message: t('validation.email') },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder={t('auth.login.email')}
              autoComplete="email"
              disabled={isLoading}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: t('validation.required', { field: t('auth.login.password') }) }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder={t('auth.login.password')}
              autoComplete="current-password"
              disabled={isLoading}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link href="/forgot-password">{t('auth.login.forgotPassword')}</Link>
            </div>
          </Form.Item>

          <Form.Item style={{ marginBottom: 16 }}>
            <Button type="primary" htmlType="submit" block loading={isLoading} size="large">
              {t('auth.login.submit')}
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">
            {t('auth.login.noAccount')} <Link href="/register">{t('auth.login.register')}</Link>
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
