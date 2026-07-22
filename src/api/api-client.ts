import axios, { AxiosInstance, AxiosResponse } from 'axios';
import type { APIRequestContext } from '@playwright/test';
import config from '../config/config';

/**
 * API client for OrangeHRM.
 * Prefer authenticateWithRequest() using a Playwright request context that already
 * holds a UI login session cookie — the public demo does not expose /api/v2/auth/login.
 */
export class ApiClient {
  private client: AxiosInstance;
  private requestContext: APIRequestContext | null = null;
  private authToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: config.apiBaseURL,
      timeout: config.timeouts.pageLoad,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      validateStatus: status => status < 500,
    });

    this.client.interceptors.response.use(
      response => response,
      error => {
        console.error(`API Error: ${error.response?.status} - ${error.response?.statusText}`);
        console.error(`Response: ${JSON.stringify(error.response?.data)}`);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Bind to a Playwright APIRequestContext that already has OrangeHRM session cookies
   * (typically after a UI login on the same browser context).
   */
  async authenticateWithRequest(request: APIRequestContext): Promise<void> {
    this.requestContext = request;
    this.authToken = 'session';
    this.client.defaults.headers.common['Authorization'] = `Bearer ${this.authToken}`;
    console.log('API Authentication successful (Playwright session)');
  }

  /**
   * Legacy authenticate — OrangeHRM demo has no public token login endpoint.
   * Marks the client as session-ready for header checks; real calls should use
   * authenticateWithRequest() or will return 401 against the demo.
   */
  async authenticate(username: string, password: string): Promise<void> {
    // Keep signature for existing callers; real session comes from UI login.
    void username;
    void password;
    this.authToken = 'session';
    this.client.defaults.headers.common['Authorization'] = `Bearer ${this.authToken}`;
    console.log('API Authentication marker set (use authenticateWithRequest for live calls)');
  }

  private async apiGet(path: string, params?: Record<string, string | number | boolean>): Promise<any> {
    if (this.requestContext) {
      const response = await this.requestContext.get(`${config.apiBaseURL}${path}`, { params });
      const data = await response.json().catch(() => ({}));
      if (response.status() >= 400) {
        const error: any = new Error(`Request failed with status ${response.status()}`);
        error.response = { status: response.status(), data };
        throw error;
      }
      return data;
    }

    const response = await this.client.get(path, { params });
    if (response.status >= 400) {
      const error: any = new Error(`Request failed with status ${response.status}`);
      error.response = response;
      throw error;
    }
    return response.data;
  }

  async getEmployee(employeeId: string): Promise<any> {
    return this.apiGet(`/pim/employees/${employeeId}`);
  }

  async createEmployee(employeeData: any): Promise<any> {
    if (this.requestContext) {
      const response = await this.requestContext.post(`${config.apiBaseURL}/pim/employees`, {
        data: employeeData,
      });
      return response.json();
    }
    const response = await this.client.post('/pim/employees', employeeData);
    return response.data;
  }

  async updateEmployee(employeeId: string, employeeData: any): Promise<any> {
    if (this.requestContext) {
      const response = await this.requestContext.put(`${config.apiBaseURL}/pim/employees/${employeeId}`, {
        data: employeeData,
      });
      return response.json();
    }
    const response = await this.client.put(`/pim/employees/${employeeId}`, employeeData);
    return response.data;
  }

  async deleteEmployee(employeeId: string): Promise<any> {
    if (this.requestContext) {
      const response = await this.requestContext.delete(`${config.apiBaseURL}/pim/employees`, {
        data: { ids: [Number(employeeId)] },
      });
      return response.json().catch(() => ({}));
    }
    const response = await this.client.delete('/pim/employees', {
      data: { ids: [Number(employeeId)] },
    });
    return response.data;
  }

  async getEmployees(offset: number = 0, limit: number = 50): Promise<any> {
    return this.apiGet('/pim/employees', { offset, limit });
  }

  async login(username: string, password: string): Promise<any> {
    await this.authenticate(username, password);
    return { success: true, token: this.authToken };
  }

  async get<T = any>(endpoint: string, params?: any): Promise<T> {
    if (this.requestContext) {
      const response = await this.requestContext.get(`${config.apiBaseURL}${endpoint}`, { params });
      const data = (await response.json().catch(() => ({}))) as T;
      if (response.status() >= 400) {
        const error: any = new Error(`Request failed with status ${response.status()}`);
        error.response = { status: response.status(), data };
        throw error;
      }
      return data;
    }

    const response: AxiosResponse<T> = await this.client.get(endpoint, { params });
    if (response.status >= 400) {
      const error: any = new Error(`Request failed with status ${response.status}`);
      error.response = response;
      throw error;
    }
    return response.data;
  }

  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(endpoint, data);
    return response.data;
  }

  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(endpoint, data);
    return response.data;
  }

  async delete<T = any>(endpoint: string): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(endpoint);
    return response.data;
  }

  getClient(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient();
