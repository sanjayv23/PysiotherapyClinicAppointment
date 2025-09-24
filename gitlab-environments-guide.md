# GitLab Environments Guide

## What are GitLab Environments?

GitLab Environments are logical representations of your deployment targets (staging, production, etc.). They help you:
- Track what's deployed where
- Manage rollbacks
- Monitor deployment history
- Set environment-specific configurations

## Current Configuration

In your `.gitlab-ci.yml`, you have:

```yaml
deploy_production:
  environment:
    name: production

deploy_staging:
  environment:
    name: staging
```

## How to Access GitLab Environments

1. **In GitLab Web Interface:**
   ```
   Your Project → Operations → Environments
   ```

2. **You'll see:**
   - Environment names (production, staging)
   - Last deployment time
   - Commit that was deployed
   - Deployment status
   - Links to deployed applications (if configured)

## Enhanced Environment Configuration

You can enhance your environments with more details:

```yaml
deploy_production:
  environment:
    name: production
    url: https://your-production-domain.com
    deployment_tier: production
  
deploy_staging:
  environment:
    name: staging
    url: https://your-staging-domain.com
    deployment_tier: staging
```

## Environment Variables vs GitLab Environments

**Don't confuse these two:**

1. **Environment Variables** (like `$CI_COMMIT_REF_NAME`)
   - Configuration values for your CI/CD pipeline
   - Set in: Project → Settings → CI/CD → Variables

2. **GitLab Environments** (like `environment: name: production`)
   - Logical deployment targets
   - Visible in: Operations → Environments

## Benefits of Using Environments

1. **Deployment Tracking:** See exactly what's deployed where
2. **Easy Rollbacks:** One-click rollback to previous deployments
3. **Environment URLs:** Direct links to your deployed apps
4. **Deployment Policies:** Control who can deploy to production
5. **Integration:** Works with GitLab's monitoring and incident management

## Setting Up Environment URLs

Add URLs to your environments to make them more useful:

```yaml
deploy_production:
  environment:
    name: production
    url: $PROD_DEPLOYMENT_URL  # Set this variable in GitLab
    
deploy_staging:
  environment:
    name: staging  
    url: $STAGING_DEPLOYMENT_URL  # Set this variable in GitLab
```

## Environment Protection Rules

You can protect environments (especially production):

1. Go to: Project → Settings → CI/CD → Environments
2. Add protection rules:
   - Who can deploy to production
   - Require manual approval
   - Set deployment windows

## Viewing Deployment History

In GitLab:
1. Go to Operations → Environments
2. Click on an environment (e.g., "production")
3. See all deployment history with:
   - Commit details
   - Deployment time
   - Who deployed
   - Deployment status