## Summary

<!-- What does this PR do, and why? 1-3 sentences. -->

## Type of change

- [ ] `feat`: new functionality
- [ ] `fix`: bug fix
- [ ] `infra`: Terraform / cloud infrastructure
- [ ] `ci`: pipeline or workflow change
- [ ] `docs`: documentation only
- [ ] `chore`: dependencies, tooling, cleanup

## Related issue / phase

<!-- e.g. Closes #12, or "Roadmap Phase 3" -->

## What changed

<!-- Bullet list of the key changes. Link to files or modules where helpful. -->

-

## How this was validated

<!--
Show evidence, not intent. Examples:
  - CI run link with all checks green
  - `terraform plan` output (infra changes)
  - Command output / screenshot proving the phase gate
-->

## Security checklist

- [ ] No secrets, tokens, keys, or real `.env` files are included
- [ ] No new public exposure (ports, buckets, endpoints) without justification below
- [ ] IAM permissions follow least privilege (no `*` actions or resources without justification)
- [ ] New dependencies, base images, or actions are pinned and from trusted sources
- [ ] Security-scan findings (if any) are fixed or explicitly justified below

## Infrastructure checklist <!-- delete this section if no infra changes -->

- [ ] `terraform plan` reviewed; only the expected resources change
- [ ] No resources are destroyed or replaced unintentionally
- [ ] Change applied to `dev` and verified before targeting `staging` / `prod`
- [ ] Cost impact considered

## Deployment and rollback

<!--
Is anything special required to deploy this (ordering, manual steps, new secrets)?
How is it rolled back? Default: revert this PR / redeploy the previous image tag.
-->

## Reviewer notes

<!-- Anything reviewers should focus on, known limitations, follow-ups. -->

## Author checklist

- [ ] PR title follows Conventional Commits (e.g. `infra: add network module`)
- [ ] Documentation updated where behavior or setup changed
- [ ] Branch is up to date with `main`
