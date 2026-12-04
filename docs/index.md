---
layout: home

hero:
  name: Saturn
  text: 一切安全框架皆 Mode
  tagline: 面向安全与工程工作流的本地多智能体运行时。基于 Cordis 插件系统，把提示词、工具、容器沙箱与看板打包成可安装的 Mode。
  image:
    light: /assets/saturn-pixel-light.svg
    dark: /assets/saturn-pixel-dark.svg
    alt: Saturn
  actions:
    - theme: brand
      text: 3 分钟快速开始
      link: /guide/quickstart
    - theme: alt
      text: 远程团队协作
      link: /guide/remote-collaboration
    - theme: alt
      text: 开发自定义 Mode
      link: /developer/mode-quickstart

features:
  - title: 一切皆 Mode · Cordis 自由组装
    details: 把提示词、工具集、容器镜像、团队配额、权限策略与 Web 看板封装成独立 Mode Bundle v1，在隔离的 Cordis 作用域中按需热切换。
  - title: 强隔离容器与离线沙箱
    details: 支持 Docker、gVisor 与 Sysbox，默认 fail_closed 阻止宿主机回退；支持每 worker 独立容器、主容器单 GPU 透传及插件级离线确定性作业。
  - title: 并行协作与 SQLite 会话恢复
    details: 主控拆解并行子任务，会话经压缩去重写入本地 SQLite EventLog。支持只读快照快速 /resume、运行中直接回车纠偏与 /btw 旁白提问。
  - title: 多角色远程团队工作台
    details: 通过 saturn serve 发布工作区网关，提供 observer / collaborator / lead 三级角色、会话与子代理白名单授权、远程审批与独立审计日志。
---
