---
layout: home

hero:
  name: Saturn
  text: Every security framework can be a Mode.
  tagline: A local multi-agent runtime for security and engineering workflows. Package prompts, tools, container sandboxes, and web boards into installable Modes on Cordis.
  image:
    light: /assets/saturn-pixel-light.svg
    dark: /assets/saturn-pixel-dark.svg
    alt: Saturn
  actions:
    - theme: brand
      text: 3-Minute Quickstart
      link: /en/guide/quickstart
    - theme: alt
      text: Remote Collaboration
      link: /en/guide/remote-collaboration
    - theme: alt
      text: Build a Mode
      link: /en/developer/mode-quickstart

features:
  - title: Everything is a Mode · Built on Cordis
    details: Bundle prompts, toolsets, container images, team quotas, permission policies, and web boards into Mode Bundle v1 packages that switch cleanly in isolated Cordis scopes.
  - title: Container & Offline Sandboxes
    details: Run on Docker, gVisor, or Sysbox with fail_closed protection by default. Supports per-worker containers, single-GPU passthrough, and deterministic offline plugin jobs.
  - title: Parallel Agents & SQLite Recovery
    details: Coordinate subagents with compressed, deduplicated SQLite EventLogs. Enjoy fast read-only snapshot /resume, plain-Enter live steering, and side questions with /btw.
  - title: Role-Based Remote Workbench
    details: Publish a workspace gateway via saturn serve with observer, collaborator, and lead roles, scoped session/subagent allowlists, remote approvals, and independent audit logs.
---
