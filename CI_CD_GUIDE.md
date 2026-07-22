# CI/CD Pipeline Guide

## 🚀 GitHub Actions Workflow

### Pipeline Overview

The automation framework includes a complete GitHub Actions CI/CD pipeline in `.github/workflows/automation-tests.yml`.

---

## 📊 Pipeline Stages

### Stage 1: Setup
**Purpose**: Prepare environment and install dependencies

```yaml
- Check out code
- Install Node.js v18
- Cache npm packages
- Install dependencies (npm ci)
- Install Playwright browsers with dependencies
- Cache Playwright browsers for reuse
```

**Duration**: ~2-3 minutes
**Cost**: Minimal (mostly caching)

### Stage 2: Code Quality Checks
**Purpose**: Lint and type checking

```yaml
- TypeScript strict mode validation
- Optional: ESLint (can be added)
- Optional: Code formatting checks
```

**Duration**: ~1 minute
**Status**: Pass/Fail gates deployment

### Stage 3: E2E Tests
**Purpose**: Test user workflows across browsers

```yaml
Matrix:
├── Chromium (Desktop Chrome)
└── Firefox (Desktop Firefox)

Each runs:
- E2E test suite
- Parallel execution (4 workers per browser)
- Screenshot on failure
- Video on failure
```

**Duration**: ~10-15 minutes per browser
**Parallelization**: 2 browsers × n tests
**Total**: ~20 minutes (parallel)

### Stage 4: API Tests
**Purpose**: Validate REST endpoints

```yaml
- Employee CRUD endpoints
- Authentication verification
- Response structure validation
- Performance baseline
```

**Duration**: ~5 minutes
**Status**: Must pass for deployment

### Stage 5: Performance Tests
**Purpose**: Load testing and performance baselines

```yaml
K6 Tests:
├── Login Performance
│   └── Ramp from 5 to 10 VUs
└── Employee API Performance
    └── CRUD operations under load

Metrics:
├── Response times (P95, P99)
├── Success rates
└── Error rates
```

**Duration**: ~10 minutes
**Artifacts**: JSON report with metrics

### Stage 6: Reporting
**Purpose**: Aggregate results and generate reports

```yaml
- Download all artifacts
- Generate consolidated HTML report
- Parse JUnit XML results
- Create summary dashboard
```

**Duration**: ~2 minutes
**Output**: Reports artifact

### Stage 7: Publish Artifacts
**Purpose**: Store results for historical tracking

```yaml
- E2E results (30 days)
- Screenshots (30 days)
- Videos (30 days)
- Performance reports (30 days)
- Release artifacts (90 days)
```

**Duration**: ~1 minute

---

## ⚙️ Configuration

### Environment Variables

Set in `.github/workflows/automation-tests.yml` or GitHub Secrets:

```yaml
env:
  BASE_URL: https://opensource-demo.orangehrmlive.com
  API_BASE_URL: https://opensource-demo.orangehrmlive.com/api/v2
  TEST_USERNAME: Admin
  TEST_PASSWORD: admin123
```

### Secrets Management

For production deployments, use GitHub Secrets:

1. Go to **Settings > Secrets and variables > Actions**
2. Add secret:
   ```
   PROD_TEST_USERNAME = ProdAdmin
   PROD_TEST_PASSWORD = <encrypted-password>
   ```

3. Reference in workflow:
   ```yaml
   TEST_USERNAME: ${{ secrets.PROD_TEST_USERNAME }}
   TEST_PASSWORD: ${{ secrets.PROD_TEST_PASSWORD }}
   ```

---

## 🔄 Workflow Triggers

### On Push to Main
```yaml
on:
  push:
    branches: [main, develop]
```

Triggers when:
- Commit pushed to `main`
- Commit pushed to `develop`

### On Pull Request
```yaml
on:
  pull_request:
    branches: [main, develop]
```

Triggers when:
- PR opened/updated targeting `main` or `develop`
- Validates changes before merge

### On Schedule (Daily)
```yaml
schedule:
  - cron: '0 2 * * *'  # Daily at 2 AM UTC
```

Triggers automatically:
- Time: 2:00 AM UTC (adjust as needed)
- Frequency: Daily
- Purpose: Regression testing

---

## 📈 Monitoring & Results

### View Test Results

1. **Go to GitHub Actions tab**
   ```
   Repository > Actions
   ```

2. **Select workflow run**
   - See all runs with status
   - Click to view details

3. **View detailed results**
   ```
   Workflow Run > Job > Step
   ```

4. **Download artifacts**
   ```
   Artifacts section > Download
   ```

### Check Job Status

| Status | Meaning | Action |
|--------|---------|--------|
| ✅ Passed | All tests passed | Ready to merge/deploy |
| ❌ Failed | Tests failed | Review failures |
| ⏭️ Skipped | Stage skipped | Check conditions |
| ⏳ Running | Currently executing | Wait for completion |

---

## 🔍 Debugging Failed Runs

### Step 1: Identify Failure

1. Check which stage failed
2. Click on failed job
3. Review console output

### Step 2: Analyze Error

```bash
# Common failure patterns:
- Timeout errors → Increase timeout
- Element not found → Check locator
- Network errors → Check connectivity
- Permission denied → Check secrets
```

### Step 3: Review Artifacts

```bash
# Download and analyze:
reports/
├── screenshots/      # Visual state at failure
├── videos/          # Full execution recording
├── results.json     # Test metrics
└── junit-results.xml # CI-compatible format
```

### Step 4: Local Reproduction

```bash
# Run same test locally:
npm run test:e2e

# With debugging:
npm run test:debug

# With UI:
npm run test:ui
```

---

## 🛠️ Customizing Pipeline

### Modify Test Execution

In `.github/workflows/automation-tests.yml`:

```yaml
# Change worker count
workers: process.env.CI ? 2 : 4

# Adjust retries
retries: process.env.CI ? 3 : 0

# Change browser matrix
projects:
  - name: chromium
  - name: firefox
  - name: webkit  # Add if needed
```

### Adjust Timeouts

```yaml
# In playwright.config.ts
timeout: 45 * 1000,  # 45 seconds per test
expect: {
  timeout: 10000,    # 10 seconds for assertions
}
```

### Add New Stages

```yaml
- name: New Stage
  runs-on: ubuntu-latest
  needs: [previous-stage]
  steps:
    - uses: actions/checkout@v3
    - name: Run new job
      run: npm run new-command
```

### Modify Schedule

```yaml
schedule:
  - cron: '0 2 * * 1-5'  # Mon-Fri at 2 AM
  - cron: '0 6 * * 0'    # Sunday at 6 AM
```

---

## 📊 Performance Optimization

### Reduce Execution Time

```yaml
# 1. Use caching
- uses: actions/cache@v3

# 2. Parallel jobs
matrix:
  browser: [chromium, firefox]
  
# 3. Selective test runs
if: contains(github.event.head_commit.message, '[test]')

# 4. Skip certain stages
if: github.event_name == 'push'
```

### Expected Timings

| Stage | Duration | Notes |
|-------|----------|-------|
| Setup | 2-3 min | Cached on repeat |
| Lint | 1 min | Usually fast |
| E2E | 15-20 min | Parallel browsers |
| API | 5-10 min | Sequential |
| Performance | 10 min | Load ramp-up |
| Reports | 2-3 min | Aggregation |
| **Total** | **30-40 min** | All parallel |

### Optimization Tips

1. **Use matrix for parallelization**
   ```yaml
   strategy:
     matrix:
       browser: [chromium, firefox]
   ```

2. **Cache dependencies**
   ```yaml
   - uses: actions/cache@v3
     with:
       path: ~/.cache/ms-playwright
   ```

3. **Continue on error**
   ```yaml
   - run: npm run test
     continue-on-error: true
   ```

---

## 🔐 Security Best Practices

### Secret Management

✅ **DO:**
- Store credentials in GitHub Secrets
- Use OIDC for cloud authentication
- Rotate secrets regularly
- Audit secret access

❌ **DON'T:**
- Commit .env file
- Log credentials
- Hardcode passwords
- Use personal tokens

### Access Control

1. **Branch Protection**
   - Require status checks
   - Require PR reviews
   - Dismiss stale reviews

2. **Workflow Permissions**
   ```yaml
   permissions:
     contents: read
     checks: write
     pull-requests: write
   ```

---

## 🚨 Notifications & Alerts

### Add Slack Notification

```yaml
- name: Notify Slack on Failure
  if: failure()
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK }}
    payload: |
      {
        "text": "Tests Failed",
        "blocks": [{
          "type": "section",
          "text": {
            "type": "mrkdwn",
            "text": "Failed: ${{ github.run_id }}"
          }
        }]
      }
```

### Email Notifications

GitHub Actions can send emails via:
- Settings > Notifications
- Workflow status changes
- Per-branch configuration

---

## 📋 Pre-Deployment Checklist

Before deploying to production:

- [ ] All tests pass on main branch
- [ ] Performance tests within thresholds
- [ ] No flaky test warnings
- [ ] Screenshots show expected UI
- [ ] API responses validated
- [ ] Credentials rotated (if applicable)
- [ ] Performance baseline established
- [ ] Documentation updated

---

## 🔄 Rollback Procedures

### If Tests Fail in Production

1. **Revert problematic commit**
   ```bash
   git revert <commit-hash>
   git push origin main
   ```

2. **This triggers new workflow run**
   - Previous tests should pass
   - Deployment continues

3. **Investigate failure offline**
   - Debug locally
   - Add fixes
   - Create new PR

### Disable Problematic Test

```typescript
test.skip('flaky test', async () => {
  // Mark as skip temporarily
  // Fix offline
  // Re-enable with fix
});
```

---

## 📚 Additional Resources

### GitHub Actions Docs
- [Workflow syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Contexts and expressions](https://docs.github.com/en/actions/learn-github-actions/contexts)
- [Matrix builds](https://docs.github.com/en/actions/using-jobs/using-a-matrix-for-your-jobs)

### Playwright & K6
- [Playwright CI/CD](https://playwright.dev/docs/ci)
- [K6 GitHub Actions](https://github.com/grafana/k6-action)

---

## 🆘 Troubleshooting

### Workflow Not Triggering

**Problem**: Workflow doesn't run on push
**Solution**:
```yaml
# Check trigger conditions
on:
  push:
    branches: [main]  # Must match branch name exactly

# Verify syntax
# Use: https://www.yamllint.com/
```

### Tests Pass Locally but Fail in CI

**Problem**: Different behavior in CI vs local
**Solution**:
```bash
# 1. Run in headless mode (CI default)
npx playwright test --headed=false

# 2. Match CI environment
export CI=true

# 3. Check timeouts
EXPLICIT_WAIT=15000 npm test

# 4. Verify base URL
BASE_URL=https://target-env npm test
```

### Artifact Storage Issues

**Problem**: Artifacts not uploading
**Solution**:
```yaml
# Ensure artifacts exist before upload
- name: Upload if exists
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: results
    path: reports/
    if-no-files-found: warn
```

---

## 📞 Support

For CI/CD issues:
1. Check GitHub Actions documentation
2. Review workflow logs
3. Run tests locally with same commands
4. Check .env configuration
5. Verify secrets are set correctly

---

**CI/CD Guide Version**: 1.0
**Last Updated**: 2024
**Status**: Complete & Ready
