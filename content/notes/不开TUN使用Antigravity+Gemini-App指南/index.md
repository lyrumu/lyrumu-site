---
title: "不开 TUN 使用 Antigravity + Gemini App 指南"
date: 2026-11-28T23:04:02+08:00
draft: false
description: "在 macOS 上不开 Clash TUN 模式，通过 ~/.zshrc 环境变量配置 Antigravity，并使用 ProxyBridge 网络扩展让 Gemini App 在系统代理加规则模式下正常使用。"
slug: ""
aliases: []
weight: 0 #如果文章需要置顶 把weight改成负数即可
tags: [] # 可留空，通常 0–2 个具体主题；由作者选择
categories: [tutorials]
topics: []
series: []
showDateUpdated: false
dateUpdated: ""
images: []
showHero: true
heroStyle: "background"
heroBackground: ""
heroImage: ""
heroBackgroundImage: ""
showTableOfContents: true
showBreadcrumbs: true
showReadingTime: true
showWordCount: true
showZenMode: true
showRelatedContent: false
relatedContentLimit: 3
showComments: false
sharingLinks: []
---

> Gemini App 比 Antigravity 更加顽固。对于 Antigravity，只写一个启动包装，让其进程走代理端口即可解决“系统代理 + 规则”失效的问题；但是对于 Gemini App，内部部分进程在不开 TUN 的情况下始终是直连 Google 服务的。本文的方法能够让 Gemini App 在“系统代理 + 规则”模式下正常使用。

***

## 设置 Antigravity 启动时环境变量

在 `~/.zshrc` 中检测 `ANTIGRAVITY_RESOLVING_ENVIRONMENT=1`，只给 Antigravity 及其子进程设置 `HTTP_PROXY`、`HTTPS_PROXY` 和 `NO_PROXY`，指向 Clash 的 `127.0.0.1:xxxx`（替换为你自己的对应端口）。之后可正常从 Dock 启动，不影响其他应用。

```zsh
# 仅在 Antigravity 读取启动环境时使用 Clash Verge
if [[ "${ANTIGRAVITY_RESOLVING_ENVIRONMENT:-}" == "1" ]]; then
  export HTTP_PROXY="http://127.0.0.1:xxxx"
  export HTTPS_PROXY="http://127.0.0.1:xxxx"
  export NO_PROXY="localhost,127.0.0.1,::1${NO_PROXY:+,$NO_PROXY}"
fi
```

***

## 配置 Gemini App（ProxyBridge 网络扩展）

经过基础的调查，最稳定最小的方案可以是在 Clash 的基础上安装使用 [ProxyBridge 网络扩展](https://github.com/InterceptSuite/ProxyBridge)。配置 **Gemini 主程序及内置 `agy`** 全部流量通过 `SOCKS5 127.0.0.1:xxxx`，其他应用保持原路线；ProxyBridge 登录时**后台自动启动**。

1. 安装好 ProxyBridge 后，打开系统设置的 **通用 → 按类别 → 网络扩展**（位于系统设置的“扩展”列表中）：

   ![macOS 系统设置中按类别显示的扩展列表，底部包含网络扩展入口](image/macos-network-extensions-entry.png "在系统设置中进入“网络扩展”")

2. 点击**网络扩展**后，打开 `ProxyBridge.app` 的开关：

   ![macOS 网络扩展列表中已开启的 ProxyBridge.app 开关](image/proxybridge-extension-toggle.png "开启 ProxyBridge 网络扩展开关")

3. 最后打开 ProxyBridge，点击上方菜单栏的 `Profile`，导入一份配置即可，可以参考[我的配置](https://github.com/lyrumu/MY_AGENT/blob/main/backup/Gemini-clash.pbprofile)。如果是让 AI 帮你写的配置，也可以点 `Export` 导出进行备份。

   ![ProxyBridge 主窗口与上方菜单栏中的 Profile 菜单入口](image/proxybridge-profile-menu.png "在顶部菜单栏点击 Profile 导入或导出配置")

在这之后，Clash 保持**系统代理 + 规则模式**常开，就可以正常使用 Antigravity / Gemini App 了。
