---
layout: home

hero:
  name: Saturn
  text: 一切安全框架皆 Mode
  tagline: 面向安全与工程工作流的本地多智能体运行时。基于 Cordis 插件系统，把提示词、工具、容器沙箱与看板打包成可安装的 Mode。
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
    details: 把提示词、工具集、容器镜像、Worker 独立模型路由与预算、完成守卫与 Web 看板封装成 Mode Bundle v1，在隔离的 Cordis 作用域中按需热切换。
  - title: 强隔离容器与严格出站控制
    details: 支持 Docker、gVisor 与 Sysbox，默认 fail_closed 阻止宿主机回退；支持 strict_proxy 隔离网桥白名单出站、插件级动态代理与 CA 挂载、单 GPU 透传及离线确定性作业。
  - title: 多模态交互与持久化会话恢复
    details: 内置 view_image 读图与 MCP 图像输入，会话事件经压缩去重写入本地 SQLite。支持只读快照快速 /resume、占用会话自动重连、直接回车纠偏、/btw 旁白及 ask_operator / /respond 持久人机协同。
  - title: 多角色远程团队工作台
    details: 通过 saturn serve 发布工作区网关，提供 observer / collaborator / lead 三级角色、会话与子代理白名单、远程审批与人工请求响应、Run 级授权看板操作（board.action）与独立审计日志。
---
