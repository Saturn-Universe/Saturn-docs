---
layout: home

hero:
  name: Saturn
  text: Every security framework can be a Mode.
  tagline: A local multi-agent runtime for security and engineering workflows. Package prompts, tools, container sandboxes, and web boards into installable Modes on Cordis.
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
    details: Bundle prompts, toolsets, container images, per-worker model routing and budgets, completion guards, and web boards into Mode Bundle v1 packages that switch cleanly in isolated Cordis scopes.
  - title: Container Isolation & Strict Egress
    details: Run on Docker, gVisor, or Sysbox with fail_closed protection by default. Supports strict_proxy allowlisted egress, dynamic plugin proxy & CA mounts, single-GPU passthrough, and offline deterministic jobs.
  - title: Multimodal & Durable Recovery
    details: Built-in view_image vision and MCP image inputs backed by compressed SQLite EventLogs. Enjoy fast read-only /resume, occupied session reattach, live Enter steering, /btw, and restart-safe ask_operator / /respond.
  - title: Role-Based Remote Workbench
    details: Publish a workspace gateway via saturn serve with observer, collaborator, and lead roles, scoped allowlists, remote approvals & operator responses, Run-scoped board actions (board.action), and audit logs.
---
