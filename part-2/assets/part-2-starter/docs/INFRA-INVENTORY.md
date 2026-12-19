# INFRA-INVENTORY.md — Every cloud resource I run

> **Week 13:** fill this in *before* writing Terraform. Terraform describes what should exist,
> so first write down what should exist.
> Keep it current all through Part 2 — if it's in AWS, it's on this list.
> **Never write secret values here** — names only.

---

## Account & access
- **AWS account alias / ID (last 4 digits only):**
- **Region:**
- **I sign in as (IAM user / Identity Center user — not root):**
- **Root has MFA:** yes / no
- **Budget alert:** amount ___ , emails ___

## Naming convention
*How resources are named so you can tell them apart (e.g. `fitness-backend`, `fitness-staging-backend`).*

>

## Resources
| Resource | AWS service | Name | Key settings | Managed by Terraform? | Added in week |
|----------|-------------|------|--------------|-----------------------|---------------|
| Terraform state | S3 | | versioned, private | No (created once by hand) | 13 |
| Image registry | ECR | | scan on push | Yes | 13 |
| Backend service | App Runner | | port, CPU/memory, health path | Yes | 13 |
| ECR access role | IAM | | AWSAppRunnerServicePolicyForECRAccess | Yes | 13 |
| | | | | | |

## Config & secrets (names only)
| Name | Used by | Secret? | Where it lives |
|------|---------|---------|----------------|
| SUPABASE_URL | backend | No | Terraform variable |
| SUPABASE_SERVICE_ROLE_KEY | backend, weekly-email Lambda | **Yes** | Secrets Manager (value set by hand) |
| | | | |

## Permissions (week 19)
*For each role: what it needs to do, and nothing more.*

| Role | Used by | Allowed actions | On which resources |
|------|---------|-----------------|--------------------|
| | | | |

## Monthly cost estimate
*Rough is fine. Which resources cost money while running, and how do you pause or remove them?*

-
