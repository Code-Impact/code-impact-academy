# RUNBOOK.md — When something breaks

> **Week 18.** Write this for a tired version of yourself at 2am.
> Exact commands and links beat paragraphs. Update it after every incident.

---

## Quick links
- Live app (Vercel):
- Backend health: `https://<your-backend>/health`
- App Runner service (console):
- CloudWatch Logs Insights:
- Alarms:
- Billing dashboard:
- GitHub Actions runs:

## Useful commands
```
aws apprunner list-services
aws logs tail /aws/lambda/fitness-weekly-email --since 1h
terraform -chdir=infra plan
```

---

## Failure: backend is down / health check failing
- **How I'd notice:**
- **Where to look first:**
- **What to try:**
- **How I confirm it's fixed:**

## Failure: a deploy broke production
- **How I'd notice:**
- **Where to look first:**
- **How to roll back:** _e.g. re-tag a known-good commit-SHA image as latest and push_
- **How I confirm it's fixed:**

## Failure: weekly emails didn't send
- **How I'd notice:**
- **Where to look first:**
- **What to try:**
- **How I confirm it's fixed:**

## Failure: CSV import failing
- **How I'd notice:**
- **Where to look first:**
- **What to try:**
- **How I confirm it's fixed:**

## Failure: surprise cost / budget alert
- **How I'd notice:**
- **Where to look first:**
- **What to switch off first:**
- **How I confirm it's fixed:**

## Failure: a secret may have leaked
- **Rotate first, investigate second.** Steps:
  1.
  2.
  3.
