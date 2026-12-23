import { defineConfig } from 'vitepress';

const base = process.env.DOCS_BASE ?? '/Saturn-docs/';

export default defineConfig({
  title: 'Saturn',
  base,
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}assets/saturn-docs-favicon.png` }],
  ],

  themeConfig: {
    logo: {
      light: '/assets/saturn-docs-icon-light.png',
      dark: '/assets/saturn-docs-icon-dark.png',
      alt: 'Saturn',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/Saturn-Universe/Saturn' }],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
              modal: {
                noResultsText: '未找到相关结果',
                resetButtonTitle: '清除查询条件',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
              },
            },
          },
        },
      },
    },
  },

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'Saturn',
      description: '一切安全框架皆 Mode —— 面向安全与工程工作流的本地多智能体运行时',
      themeConfig: {
        nav: [
          { text: '快速开始', link: '/guide/quickstart' },
          { text: '使用指南', link: '/guide/tui-and-workflow' },
          { text: '远程协作', link: '/guide/remote-collaboration' },
          { text: 'Mode 开发', link: '/developer/mode-quickstart' },
          { text: '参考手册', link: '/reference/cli-and-slash' },
          { text: '更新日志', link: '/changelog' },
          {
            text: '生态仓库',
            items: [
              { text: 'Saturn 核心运行时', link: 'https://github.com/Saturn-Universe/Saturn' },
              { text: 'Arena Mode (arena@1)', link: 'https://github.com/Saturn-Universe/arena-mode' },
              { text: 'Knowledge Wiki', link: 'https://github.com/Saturn-Universe/knowledge-wiki' },
            ],
          },
        ],
        sidebar: [
          {
            text: '入门与核心概念',
            items: [
              { text: '什么是 Saturn', link: '/guide/what-is-saturn' },
              { text: '3 分钟快速开始', link: '/guide/quickstart' },
              { text: '架构与运行原理', link: '/guide/architecture' },
            ],
          },
          {
            text: '日常使用与协作',
            items: [
              { text: 'TUI 工作台与常用工作流', link: '/guide/tui-and-workflow' },
              { text: '终端主题与配色', link: '/guide/themes' },
              { text: 'Mode 生态与容器沙箱', link: '/guide/modes-and-sandboxes' },
              { text: '远程团队协作与部署', link: '/guide/remote-collaboration' },
            ],
          },
          {
            text: 'Mode 与插件开发',
            items: [
              { text: '5 分钟创建第一个 Mode', link: '/developer/mode-quickstart' },
              { text: 'Mode Bundle v1 与 Plugin 指南', link: '/developer/mode-development' },
              { text: '用 AI 实现自定义 Mode', link: '/developer/ai-mode-development' },
            ],
          },
          {
            text: '参考与支持',
            items: [
              { text: 'CLI 与斜杠命令速查', link: '/reference/cli-and-slash' },
              { text: 'config.toml 配置参考', link: '/reference/configuration' },
              { text: 'FAQ、安全边界与开源许可', link: '/reference/faq-and-license' },
              { text: '更新日志', link: '/changelog' },
            ],
          },
        ],
        editLink: {
          pattern: 'https://github.com/Saturn-Universe/Saturn-docs/edit/main/docs/:path',
          text: '在 GitHub 上编辑此页',
        },
        docFooter: { prev: '上一页', next: '下一页' },
        outline: { label: '本页目录', level: [2, 3] },
        lastUpdated: { text: '最后更新于' },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '主题',
        footer: {
          message: '核心运行时 AGPL-3.0-only · Plugin SDK Apache-2.0',
          copyright: 'Copyright © Saturn Universe',
        },
      },
    },

    en: {
      label: 'English',
      lang: 'en-US',
      title: 'Saturn',
      description: 'Every security framework can be a Mode — local multi-agent runtime for security and engineering workflows.',
      themeConfig: {
        nav: [
          { text: 'Quickstart', link: '/en/guide/quickstart' },
          { text: 'User Guide', link: '/en/guide/tui-and-workflow' },
          { text: 'Remote', link: '/en/guide/remote-collaboration' },
          { text: 'Build a Mode', link: '/en/developer/mode-quickstart' },
          { text: 'Reference', link: '/en/reference/cli-and-slash' },
          { text: 'Changelog', link: '/en/changelog' },
          {
            text: 'Ecosystem',
            items: [
              { text: 'Saturn Core Runtime', link: 'https://github.com/Saturn-Universe/Saturn' },
              { text: 'Arena Mode (arena@1)', link: 'https://github.com/Saturn-Universe/arena-mode' },
              { text: 'Knowledge Wiki', link: 'https://github.com/Saturn-Universe/knowledge-wiki' },
            ],
          },
        ],
        sidebar: [
          {
            text: 'Getting Started',
            items: [
              { text: 'What is Saturn', link: '/en/guide/what-is-saturn' },
              { text: '3-Minute Quickstart', link: '/en/guide/quickstart' },
              { text: 'Architecture & Principles', link: '/en/guide/architecture' },
            ],
          },
          {
            text: 'Guides & Collaboration',
            items: [
              { text: 'TUI Workbench & Workflows', link: '/en/guide/tui-and-workflow' },
              { text: 'Terminal themes', link: '/en/guide/themes' },
              { text: 'Modes & Container Sandboxes', link: '/en/guide/modes-and-sandboxes' },
              { text: 'Remote Team Collaboration', link: '/en/guide/remote-collaboration' },
            ],
          },
          {
            text: 'Mode & Plugin Development',
            items: [
              { text: 'First Mode in 5 Minutes', link: '/en/developer/mode-quickstart' },
              { text: 'Mode Bundle v1 & Plugin Guide', link: '/en/developer/mode-development' },
              { text: 'Build a Mode with AI', link: '/en/developer/ai-mode-development' },
            ],
          },
          {
            text: 'Reference',
            items: [
              { text: 'CLI & Slash Commands', link: '/en/reference/cli-and-slash' },
              { text: 'Configuration (config.toml)', link: '/en/reference/configuration' },
              { text: 'FAQ, Security & License', link: '/en/reference/faq-and-license' },
              { text: 'Changelog', link: '/en/changelog' },
            ],
          },
        ],
        editLink: {
          pattern: 'https://github.com/Saturn-Universe/Saturn-docs/edit/main/docs/:path',
          text: 'Edit this page on GitHub',
        },
        outline: { level: [2, 3] },
        footer: {
          message: 'Core Runtime: AGPL-3.0-only · Plugin SDK: Apache-2.0',
          copyright: 'Copyright © Saturn Universe',
        },
      },
    },
  },
});
