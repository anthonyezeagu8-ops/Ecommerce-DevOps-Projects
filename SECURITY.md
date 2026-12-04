# Security Policy

We take the security of this platform and its customers' data seriously. This document explains how to report a vulnerability and what you can expect from us.

## Reporting a vulnerability

**Do not report security issues through public GitHub issues, pull requests, or discussions.**

Use one of these private channels:

1. **GitHub private vulnerability reporting** (preferred):
   go to the repository's **Security** tab → **Report a vulnerability**.
2. **Email:** `security@example.com` <!-- TODO: replace with your real security mailbox -->

Please include:

- A clear description of the issue and its impact
- Steps to reproduce, or a proof of concept
- Affected component (`frontend`, `ecommerce-backend`, `infra`, CI/CD) and version or commit
- Any suggested mitigation

Do not include real customer data, credentials, or payment details in your report.

## What to expect

These are response targets, not contractual guarantees.

| Stage | Target |
|---|---|
| Acknowledge receipt | within 3 business days |
| Initial assessment and severity rating | within 7 business days |
| Fix or mitigation plan for Critical/High issues | within 14 days of confirmation |
| Fix for Medium/Low issues | next scheduled release |

We will keep you informed, credit you in the release notes if you wish, and coordinate disclosure timing with you.

## Scope

In scope:

- The React frontend and the Express API in this repository
- Authentication, authorization, session and token handling
- Payment flow and webhook handling (Paystack integration)
- Infrastructure-as-code and CI/CD configuration in this repository

Out of scope:

- Vulnerabilities in third-party services (Paystack, Cloudinary, Brevo, AWS, MongoDB Atlas). Report those to the vendor.
- Denial-of-service or volumetric attacks, and automated scanning that generates excessive traffic
- Social engineering, phishing, or physical attacks against staff or infrastructure
- Findings that require a compromised device or already-privileged access
- Missing best-practice headers or settings with no demonstrated impact

## Safe harbor

If you act in good faith and follow this policy, we will not pursue legal action against you. Good faith means you:

- Test only against your own accounts and data
- Avoid privacy violations, data destruction, and service disruption
- Stop and report immediately if you access data that is not yours
- Give us reasonable time to fix the issue before any public disclosure

## Supported versions

Only the code on the `main` branch, as deployed to production, receives security fixes.

| Version | Supported |
|---|---|
| `main` (production) | Yes |
| Older commits and tags | No |

## Our security practices

- **Secrets:** never committed to the repository. Production secrets are stored in AWS Secrets Manager, encrypted with KMS. Pre-merge secret scanning is enforced in CI.
- **Access:** `main` is protected; every change requires a pull request and code-owner review. Cloud access uses SSO with MFA and short-lived credentials; no static AWS keys.
- **Supply chain:** dependencies and container images are scanned on every pull request and nightly; dependency updates are automated; release images are signed.
- **Infrastructure:** all infrastructure is defined as code and scanned before it is applied.
- **Monitoring:** audit logging, threat detection and alerting are enabled in all AWS accounts.

## If you accidentally committed a secret

1. **Revoke or rotate the secret immediately** at its source. Treat it as compromised, even if the commit was removed.
2. Notify the security contact above.
3. Do not rely on rewriting git history as the fix; rotation is the fix.

Rotation procedure: `docs/runbooks/secret-rotation.md` (added in Phase 12).
