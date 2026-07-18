/**
 * Axios API client configuration
 * Centralized HTTP client with interceptors for requests and responses
 */

import axios, { AxiosError } from 'axios';
import type {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios';
import {
  ErrorCode,
  createNetworkError,
  createInternalError,
  type AppError,
} from '@/types/common/error.types';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';

/**
 * API Configuration
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 10000;
const API_GET_CACHE_TTL_MS = Number(import.meta.env.VITE_API_GET_CACHE_TTL_MS) || 1500;
const API_GET_CACHE_MAX_ENTRIES = Number(import.meta.env.VITE_API_GET_CACHE_MAX_ENTRIES) || 100;
const CACHE_BYPASS_HEADER = 'x-skip-api-cache';
const PUBLIC_AUTH_ENDPOINT_PREFIXES = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/oauth/',
];

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };
type CacheableAxiosRequestConfig<D = unknown> = AxiosRequestConfig<D> & {
  readonly skipCache?: boolean;
};
type GetCacheEntry = {
  readonly expiresAt: number;
  readonly response: AxiosResponse<unknown>;
};

let refreshAuthPromise: Promise<string | null> | null = null;

const getCache = new Map<string, GetCacheEntry>();
const inFlightGetRequests = new Map<string, Promise<AxiosResponse<unknown>>>();
let getCacheVersion = 0;

const normalizeForCacheKey = (value: unknown): unknown => {
  if (value === undefined || typeof value === 'function') {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeForCacheKey(item));
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, nestedValue]) => [key, normalizeForCacheKey(nestedValue)] as const)
      .filter(([, nestedValue]) => nestedValue !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));

    return Object.fromEntries(entries);
  }

  return value;
};

const buildGetCacheKey = (url: string, config?: AxiosRequestConfig): string =>
  JSON.stringify({
    baseURL: config?.baseURL ?? API_BASE_URL,
    url,
    params: normalizeForCacheKey(config?.params),
    token: useAuthStore.getState().token ?? '',
  });

const clearGetCache = (): void => {
  getCacheVersion += 1;
  getCache.clear();
  inFlightGetRequests.clear();
};

const trimGetCache = (): void => {
  if (getCache.size <= API_GET_CACHE_MAX_ENTRIES) {
    return;
  }

  const overflow = getCache.size - API_GET_CACHE_MAX_ENTRIES;
  const keysToDelete = Array.from(getCache.keys()).slice(0, overflow);
  keysToDelete.forEach((key) => getCache.delete(key));
};

const isSkipCacheHeaderEnabled = (headers?: AxiosRequestConfig['headers']): boolean => {
  if (!headers) {
    return false;
  }

  const headerRecord = headers as Record<string, unknown>;
  return (
    headerRecord[CACHE_BYPASS_HEADER] === true ||
    headerRecord[CACHE_BYPASS_HEADER] === 'true' ||
    headerRecord[CACHE_BYPASS_HEADER.toUpperCase()] === true ||
    headerRecord[CACHE_BYPASS_HEADER.toUpperCase()] === 'true'
  );
};

const shouldCacheGetRequest = <D>(
  config?: CacheableAxiosRequestConfig<D>
): config is CacheableAxiosRequestConfig<D> => {
  if (!config) {
    return true;
  }

  if (config.skipCache || isSkipCacheHeaderEnabled(config.headers)) {
    return false;
  }

  return !config.responseType || config.responseType === 'json';
};

const installGetDedupeCache = (client: AxiosInstance): void => {
  const originalGet = client.get.bind(client);

  client.get = (<T = unknown, R = AxiosResponse<T>, D = unknown>(
    url: string,
    config?: CacheableAxiosRequestConfig<D>
  ): Promise<R> => {
    if (!shouldCacheGetRequest(config) || API_GET_CACHE_TTL_MS <= 0) {
      return originalGet<T, R, D>(url, config);
    }

    const cacheKey = buildGetCacheKey(url, config);
    const now = Date.now();
    const cached = getCache.get(cacheKey);

    if (cached && cached.expiresAt > now) {
      return Promise.resolve(cached.response as R);
    }

    if (cached) {
      getCache.delete(cacheKey);
    }

    const inFlightRequest = inFlightGetRequests.get(cacheKey);
    if (inFlightRequest) {
      return inFlightRequest as Promise<R>;
    }

    const cacheVersionAtRequest = getCacheVersion;
    const request = originalGet<T, R, D>(url, config)
      .then((response) => {
        if (cacheVersionAtRequest === getCacheVersion) {
          getCache.set(cacheKey, {
            expiresAt: Date.now() + API_GET_CACHE_TTL_MS,
            response: response as AxiosResponse<unknown>,
          });
          trimGetCache();
        }
        return response;
      })
      .finally(() => {
        if (inFlightGetRequests.get(cacheKey) === request) {
          inFlightGetRequests.delete(cacheKey);
        }
      });

    inFlightGetRequests.set(cacheKey, request as Promise<AxiosResponse<unknown>>);
    return request;
  }) as AxiosInstance['get'];
};

const getRequestUrl = (config?: InternalAxiosRequestConfig): string => {
  return config?.url ?? '';
};

const isPublicAuthRequest = (config?: InternalAxiosRequestConfig): boolean => {
  const url = getRequestUrl(config);
  return PUBLIC_AUTH_ENDPOINT_PREFIXES.some(
    (prefix) => url.startsWith(prefix) || url.includes(`/api/v1${prefix}`)
  );
};

const getOrCreateRefreshPromise = (): Promise<string | null> => {
  if (!refreshAuthPromise) {
    refreshAuthPromise = (async () => {
      const authState = useAuthStore.getState();
      await authState.refreshAuth();
      return useAuthStore.getState().token;
    })().finally(() => {
      refreshAuthPromise = null;
    });
  }

  return refreshAuthPromise;
};

const handleExpiredSession = (): void => {
  const authState = useAuthStore.getState();
  const notificationState = useNotificationStore.getState();

  authState.clearAuth();
  notificationState.error(
    'Authentication Error',
    'Your session has expired. Please login again.'
  );

  window.location.href = '/login';
};

/**
 * Create Axios instance with default configuration
 */
const createAPIClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
      // Add authentication token if available
      const authState = useAuthStore.getState();
      if (authState.token) {
        config.headers.Authorization = `Bearer ${authState.token}`;
      }

      // Log requests in development
      if (import.meta.env.DEV) {
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.params);
      }

      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor
  client.interceptors.response.use(
    (response: AxiosResponse): AxiosResponse => {
      const method = response.config.method?.toLowerCase();
      if (method && method !== 'get') {
        clearGetCache();
      }

      // Log responses in development
      if (import.meta.env.DEV) {
        console.log(
          `[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`,
          response.data
        );
      }
      return response;
    },
    async (error: AxiosError<{ error?: AppError }>): Promise<never> => {
      // Log errors in development
      if (import.meta.env.DEV) {
        console.error('[API Error]', error);
      }

      const originalRequest = error.config as RetryableRequestConfig | undefined;

      // Handle authentication errors with token refresh
      if (
        error.response?.status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !isPublicAuthRequest(originalRequest)
      ) {
        originalRequest._retry = true;

        try {
          // Refresh once for concurrent 401 responses, then reuse the same promise.
          const newToken = await getOrCreateRefreshPromise();

          // Retry the original request with new token
          if (newToken && originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }

          if (!newToken) {
            throw new Error('No token returned from refresh');
          }

          return client(originalRequest);
        } catch (refreshError) {
          handleExpiredSession();
          return Promise.reject(refreshError);
        }
      }

      // Re-throw with structured error
      return Promise.reject(error);
    }
  );

  installGetDedupeCache(client);

  return client;
};

/**
 * API client instance
 */
export const apiClient = createAPIClient();

/**
 * Extract AppError from Axios error
 */
export const extractErrorFromAxiosError = (error: unknown): AppError => {
  if (!axios.isAxiosError(error)) {
    return createInternalError('An unexpected error occurred');
  }

  const axiosError = error as AxiosError<{ error?: AppError }>;

  // Network error (no response)
  if (!axiosError.response) {
    if (axiosError.code === 'ECONNABORTED') {
      return {
        code: ErrorCode.TIMEOUT_ERROR,
        message: 'Request timeout',
        statusCode: 0,
        timestamp: new Date(),
      };
    }
    return createNetworkError('Network error - unable to reach the server');
  }

  // Server returned an error
  const { response } = axiosError;
  const serverError = response.data?.error;

  if (serverError) {
    return serverError;
  }

  // Generic error based on status code
  return {
    code: ErrorCode.INTERNAL_ERROR,
    message: response.statusText || 'An error occurred',
    statusCode: response.status,
    timestamp: new Date(),
  };
};
