# Vertex Ecommerce

A full-stack e-commerce platform: a React single-page storefront and admin dashboard backed by a Node.js REST API, deployed on AWS with an automated, security-gated delivery pipeline.

| Component | Stack | Location |
|---|---|---|
| Storefront + admin UI | React 19, Vite, Tailwind CSS, Redux Toolkit, TanStack Query | [`frontend/`](frontend/) |
| REST API | Node.js, Express, Mongoose (MongoDB) | [`ecommerce-backend/`](ecommerce-backend/) |
| Integrations | Paystack (payments), Cloudinary (images), Brevo SMTP (email) | configured via environment variables |
| Infrastructure | Terraform on AWS | [`infra/`](infra/) *(added in Phase 3 onward)* |
| CI/CD | GitHub Actions | [`.github/workflows/`](.github/workflows/) *(added in Phase 2 onward)* |

---

## Table of contents

1. [Target architecture](#target-architecture)
2. [Repository layout](#repository-layout)
3. [Prerequisites](#prerequisites)
4. [Getting started](#getting-started)
5. [Environments](#environments)
6. [Delivery workflow](#delivery-workflow)
7. [Security](#security)
8. [Roadmap](#roadmap)
9. [Ownership and contributing](#ownership-and-contributing)

---

## Target architecture

The platform is built incrementally (see [Roadmap](#roadmap)). This is the end state.

```
                    Route 53  →  CloudFront + AWS WAF
                    ┌───────────────┴───────────────┐
              /* (default)                      /api/*
                    │                               │
          S3 (private, OAC)               ALB (reachable only via CloudFront)
          React static build                        │
                                    ECS Fargate (private subnets, autoscaling)
                                                    │
          ┌────────────────┬────────────────────────┼─────────────────────┐
     MongoDB Atlas     ElastiCache            Secrets Manager        NAT egress to
     (PrivateLink)     (rate limiting)        (+ KMS)                Paystack, Cloudinary, Brevo
```

Key decisions:

- **One public domain.** CloudFront serves the SPA and forwards `/api/*` to the API, so the browser sees a single origin (no CORS, same-origin cookies, identical frontend build in every environment).
- **ECS Fargate** runs the API: no servers to patch, and far less operational overhead than Kubernetes for this workload.
- **No long-lived credentials.** GitHub Actions authenticates to AWS using OIDC; runtime secrets live in AWS Secrets Manager.
- **Everything is code.** Infrastructure changes go through pull requests and the Terraform pipeline. No manual console changes.

Architecture decision records will live in `docs/adr/`.

---

## Repository layout

Current layout:

```
.
├── ecommerce-backend/     Express + Mongoose API
├── frontend/              React + Vite SPA
├── .github/               Repository governance (CODEOWNERS, PR template)
├── README.md
├── SECURITY.md
└── .gitignore
```

Planned additions, by roadmap phase:

```
.github/workflows/         CI/CD pipelines                  (Phases 2, 4, 6, 7)
infra/bootstrap/           Terraform state and OIDC trust   (Phase 3)
infra/modules/             Reusable Terraform modules       (Phases 4-9)
infra/envs/{dev,staging,prod}/                              (Phases 4, 10, 11)
docs/                      Architecture, runbooks, ADRs     (Phase 12)
docker-compose.yml         Local stack                      (Phase 1)
Makefile                   Short wrappers for common tasks  (Phase 1)
```

---

## Prerequisites

Only three tools are required on a workstation. Nothing else needs to be installed; builds and checks run in containers or in CI.

| Tool | Purpose |
|---|---|
| [Git](https://git-scm.com/) | Version control |
| [Docker](https://docs.docker.com/get-docker/) (with Compose) | Local stack, and running tools such as Terraform from official images |
| [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) | Authenticating to AWS (via IAM Identity Center SSO) |

---

## Getting started

```bash
git clone https://github.com/<ORG>/<REPO>.git
cd <REPO>
```

The one-command local stack (`docker compose up`) is introduced in **Phase 1**. Until then, component-level instructions are in:

- [`ecommerce-backend/README.md`](ecommerce-backend/README.md)
- [`frontend/README.md`](frontend/README.md)

Never commit real secrets. Copy `.env.example` to `.env` locally; `.env` is git-ignored.

---

## Environments

| Environment | AWS account | Deploys when | Approval |
|---|---|---|---|
| `dev` | dev | Merge to `main` | None |
| `staging` | staging | After dev succeeds | None (automated smoke and security scans) |
| `prod` | prod | After staging succeeds | **Manual approval** (GitHub Environment) |

Account layout (AWS Organizations): `management`, `security`, `shared` (ECR, Terraform state), `dev`, `staging`, `prod`.

---

## Delivery workflow

The repository uses **trunk-based development**.

1. Branch from `main`. Keep branches short-lived.
   Naming: `feat/<topic>`, `fix/<topic>`, `chore/<topic>`, `infra/<topic>`, `docs/<topic>`.
2. Commit using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `docs:`, `ci:`, `infra:`).
3. Open a pull request. The PR template must be completed.
4. Required checks pass and a code owner approves ([`.github/CODEOWNERS`](.github/CODEOWNERS)).
5. Squash-merge into `main`. Direct pushes to `main` are blocked.
6. The pipeline deploys `dev → staging → (approval) → prod`.

Rollback: redeploy the previous image tag, or revert the commit and merge. Procedure: `docs/runbooks/rollback.md` (Phase 12).

---

## Security

- Report vulnerabilities privately; see [`SECURITY.md`](SECURITY.md). **Do not open public issues for security problems.**
- Secrets are never stored in the repository. Production secrets are held in AWS Secrets Manager.
- Automated gates on every pull request (introduced in Phase 2): secret scanning (Gitleaks), static analysis (Semgrep), dependency and image scanning (Trivy), Dockerfile linting (Hadolint).
- Infrastructure is scanned before it is applied (Trivy config scan, Terraform plan review).

---

## Roadmap

Each phase is built, validated against its gate, and merged before the next begins.

| Phase | Scope | Status |
|---|---|---|
| 0 | Repository foundation and branch protection | In progress |
| 1 | Containerize backend, local stack | Planned |
| 2 | CI: build and security gates | Planned |
| 3 | Terraform bootstrap (state, OIDC) | Planned |
| 4 | Terraform pipeline and network (dev) | Planned |
| 5 | Registry, secrets, data services (dev) | Planned |
| 6 | Compute and backend deployment (dev) | Planned |
| 7 | Edge and frontend deployment (dev) | Planned |
| 8 | Observability | Planned |
| 9 | Cloud security baseline | Planned |
| 10 | Staging and supply-chain hardening | Planned |
| 11 | Production | Planned |
| 12 | Documentation and handover | Planned |

---

## Ownership and contributing

Ownership is defined in [`.github/CODEOWNERS`](.github/CODEOWNERS). Changes to `infra/` and `.github/` always require review from the DevOps owners.

Before opening a pull request, read the checklist in [`.github/pull_request_template.md`](.github/pull_request_template.md).
