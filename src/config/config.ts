import dotenv from 'dotenv';

dotenv.config();

export const config = {
  baseURL: process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com',
  apiBaseURL:
    process.env.API_BASE_URL ||
    'https://opensource-demo.orangehrmlive.com/web/index.php/api/v2',

  credentials: {
    username: process.env.TEST_USERNAME || 'Admin',
    password: process.env.TEST_PASSWORD || 'admin123',
  },

  employee: {
    firstName: process.env.TEST_EMPLOYEE_FIRST_NAME || 'TestAutomation',
    lastName: process.env.TEST_EMPLOYEE_LAST_NAME || 'Engineer',
    email: process.env.TEST_EMPLOYEE_EMAIL || 'test.automation@orangehrm.com',
  },

  timeouts: {
    implicit: parseInt(process.env.IMPLICIT_WAIT || '5000'),
    explicit: parseInt(process.env.EXPLICIT_WAIT || '15000'),
    pageLoad: parseInt(process.env.PAGE_LOAD_TIMEOUT || '45000'),
  },

  retry: {
    maxRetries: parseInt(process.env.MAX_RETRIES || '2'),
    retryDelay: parseInt(process.env.RETRY_DELAY || '1000'),
  },

  performance: {
    k6Vus: parseInt(process.env.K6_VUS || '10'),
    k6Duration: process.env.K6_DURATION || '30s',
    k6ThresholdP95: parseInt(process.env.K6_THRESHOLD_P95 || '500'),
    k6ThresholdP99: parseInt(process.env.K6_THRESHOLD_P99 || '1000'),
  },

  reporting: {
    screenshots: process.env.REPORT_SCREENSHOTS === 'true',
    videos: process.env.REPORT_VIDEOS === 'true',
  },
};

export default config;
