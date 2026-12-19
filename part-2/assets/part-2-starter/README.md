# Part 2 Starter Kit — Cloud & Features

This is **not a new project**. It's an add-on you copy into your existing Part 1
fitness-tracker repo at the start of week 13.

> **Golden rule (still):** you may let AI write the code — and the infrastructure —
> but never ship what you can't explain. Read every file here before you use it.

## What's inside
```
.
├── infra/                         # Terraform: your AWS backend as code (week 13+)
│   ├── versions.tf                #   Terraform + AWS provider + remote state
│   ├── variables.tf               #   inputs (region, names, sizes)
│   ├── main.tf                    #   ECR + App Runner + the role between them
│   ├── outputs.tf                 #   values you'll need (URLs, ARNs)
│   └── terraform.tfvars.example   #   copy to terraform.tfvars and fill in
├── docker-compose.yml             # whole stack locally, one command (week 14)
├── .github/workflows/
│   └── backend-image.yml          # test → build → push to ECR via OIDC (week 15)
├── samples/
│   └── workouts-sample.csv        # CSV import test file, with bad rows (week 16)
└── docs/
    ├── INFRA-INVENTORY.md         # every cloud resource you run (week 13)
    ├── SPEC-feature.md            # one spec per feature (weeks 16, 17)
    ├── RUNBOOK.md                 # what to do when it breaks (week 18)
    └── postmortems/TEMPLATE.md    # incident write-up (week 18)
```

## How to add it to your repo
1. Copy the folders above into the **root** of your Part 1 repo.
   If you already have a `.github/workflows/ci.yml`, keep it — `backend-image.yml` sits beside it.
2. Add these lines to your `.gitignore`:
   ```
   # Terraform
   infra/.terraform/
   *.tfstate
   *.tfstate.*
   terraform.tfvars
   out.json
   ```
3. Commit on a branch, open a PR, and merge — the same way you'll ship everything in Part 2.

## The order you'll work in
| Week | You use |
|------|---------|
| 13 | `infra/`, `docs/INFRA-INVENTORY.md` |
| 14 | `docker-compose.yml` + the Supabase CLI |
| 15 | `.github/workflows/backend-image.yml` |
| 16 | `docs/SPEC-feature.md`, `samples/workouts-sample.csv` |
| 17 | `docs/SPEC-feature.md` (again) |
| 18 | `docs/RUNBOOK.md`, `docs/postmortems/TEMPLATE.md` |
| 19–20 | everything — tightened, staged, then destroyed and rebuilt |

_Same milestones for everyone; your architecture is still your own._
