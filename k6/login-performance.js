import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';

const baseURL = 'https://opensource-demo.orangehrmlive.com';
const username = 'Admin';
const password = 'admin123';

// Custom metrics
const loginDuration = new Trend('login_duration');
const loginErrors = new Counter('login_errors');
const loginSuccessRate = new Rate('login_success_rate');
const activeLogins = new Gauge('active_logins');

export const options = {
  stages: [
    { duration: '10s', target: 5 }, // Ramp up to 5 VUs
    { duration: '20s', target: 10 }, // Ramp up to 10 VUs
    { duration: '30s', target: 10 }, // Stay at 10 VUs
    { duration: '10s', target: 0 }, // Ramp down to 0 VUs
  ],
  thresholds: {
    'login_duration': ['p(95)<500', 'p(99)<1000'],
    'login_success_rate': ['rate>0.95'],
    'http_req_duration': ['p(95)<1000'],
  },
};

export default function () {
  activeLogins.add(1);

  group('Login Performance Test', () => {
    const loginResponse = http.post(
      `${baseURL}/web/index.php/auth/login`,
      {
        username: username,
        password: password,
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    loginDuration.add(loginResponse.timings.duration);

    const success = check(loginResponse, {
      'login status is 200': (r) => r.status === 200,
      'login redirect works': (r) => r.status === 200 || r.status === 302,
      'response time < 1s': (r) => r.timings.duration < 1000,
      'response time < 500ms': (r) => r.timings.duration < 500,
    });

    if (!success) {
      loginErrors.add(1);
    }

    loginSuccessRate.add(success);

    sleep(1);
  });

  activeLogins.add(-1);
}

export function handleSummary(data) {
  return {
    'k6-report-login.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options = {}) {
  const { indent = ' ', enableColors = false } = options;

  let summary = '\n==== Login Performance Test Results ====\n';

  if (data.metrics) {
    summary += `\nMetrics:\n`;
    Object.entries(data.metrics).forEach(([name, metric]) => {
      if (metric.values) {
        summary += `${indent}${name}:\n`;
        Object.entries(metric.values).forEach(([key, value]) => {
          summary += `${indent}${indent}${key}: ${value}\n`;
        });
      }
    });
  }

  return summary;
}
