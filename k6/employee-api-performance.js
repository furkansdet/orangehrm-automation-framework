import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

const baseURL = 'https://opensource-demo.orangehrmlive.com/api/v2';
const username = 'Admin';
const password = 'admin123';

// Custom metrics
const employeeCreateDuration = new Trend('employee_create_duration');
const employeeGetDuration = new Trend('employee_get_duration');
const employeeUpdateDuration = new Trend('employee_update_duration');
const employeeDeleteDuration = new Trend('employee_delete_duration');
const successRate = new Rate('success_rate');
const errorCount = new Counter('error_count');

export const options = {
  stages: [
    { duration: '10s', target: 3 }, // Ramp up to 3 VUs
    { duration: '20s', target: 5 }, // Ramp up to 5 VUs
    { duration: '20s', target: 5 }, // Stay at 5 VUs
    { duration: '10s', target: 0 }, // Ramp down
  ],
  thresholds: {
    'employee_create_duration': ['p(95)<2000', 'p(99)<3000'],
    'employee_get_duration': ['p(95)<500', 'p(99)<1000'],
    'employee_update_duration': ['p(95)<2000', 'p(99)<3000'],
    'employee_delete_duration': ['p(95)<2000', 'p(99)<3000'],
    'success_rate': ['rate>0.9'],
  },
};

let authToken = '';

export function setup() {
  const loginRes = http.post(`${baseURL}/auth/login`, {
    username: username,
    password: password,
  });

  const token = loginRes.json('data.token');
  return { token: token };
}

export default function (data) {
  const token = data.token;
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  group('Employee API CRUD Operations', () => {
    // Get employees
    const getRes = http.get(`${baseURL}/employees?limit=10`, {
      headers: headers,
    });

    employeeGetDuration.add(getRes.timings.duration);
    const getSuccess = check(getRes, {
      'get employees status 200': (r) => r.status === 200,
      'get response time < 500ms': (r) => r.timings.duration < 500,
    });

    if (!getSuccess) errorCount.add(1);
    successRate.add(getSuccess);

    sleep(1);

    // Simulate employee operations
    if (getRes.json('data.length') > 0) {
      const employeeId = getRes.json('data.0.empNumber');

      // Get single employee
      const getOneRes = http.get(`${baseURL}/employees/${employeeId}`, {
        headers: headers,
      });

      employeeGetDuration.add(getOneRes.timings.duration);
      const getOneSuccess = check(getOneRes, {
        'get single employee status 200': (r) => r.status === 200,
      });

      if (!getOneSuccess) errorCount.add(1);
      successRate.add(getOneSuccess);

      sleep(1);

      // Update employee
      const updateData = {
        firstName: `AutoTest_${Date.now()}`,
        lastName: 'Performance',
      };

      const updateRes = http.put(
        `${baseURL}/employees/${employeeId}`,
        JSON.stringify(updateData),
        { headers: headers }
      );

      employeeUpdateDuration.add(updateRes.timings.duration);
      const updateSuccess = check(updateRes, {
        'update status is 200 or 400': (r) => r.status === 200 || r.status === 400,
        'update response time < 2s': (r) => r.timings.duration < 2000,
      });

      if (!updateSuccess) errorCount.add(1);
      successRate.add(updateSuccess);
    }

    sleep(2);
  });
}

export function handleSummary(data) {
  return {
    'k6-report-employee.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ' }),
  };
}

function textSummary(data, options = {}) {
  const { indent = ' ' } = options;
  let summary = '\n==== Employee API Performance Test Results ====\n';

  if (data.metrics) {
    summary += `\nKey Metrics:\n`;
    const metrics = [
      'employee_create_duration',
      'employee_get_duration',
      'employee_update_duration',
      'employee_delete_duration',
      'success_rate',
    ];

    metrics.forEach((metricName) => {
      if (data.metrics[metricName]) {
        const metric = data.metrics[metricName];
        summary += `${indent}${metricName}:\n`;
        if (metric.values) {
          Object.entries(metric.values).forEach(([key, value]) => {
            summary += `${indent}${indent}${key}: ${value}\n`;
          });
        }
      }
    });
  }

  return summary;
}
