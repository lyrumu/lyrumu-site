---
title: "Pi与macOS钥匙串"
date: 2026-12-09T23:21:14-05:00
draft: false
description: "整理 Pi-Agent 的安装与插件、TUI 使用技巧及 VS Code 侧边终端用法，重点介绍如何结合 macOS 钥匙串管理模型密钥与配置文件。"
slug: ""
aliases: []
weight: 0 #如果文章需要置顶 把weight改成负数即可
tags: [agent, pi]
categories: [engineering-practice]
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

> 官方资料：[Pi 官网](https://pi.dev/) ｜ [Pi 官方插件](https://pi.dev/packages) ｜ [Pi 官方文档](https://pi.dev/docs/latest)

***

## 安装 Pi

### macOS / Linux

```zsh
curl -fsSL https://pi.dev/install.sh | sh
```

### Windows

```powershell
powershell -c "irm https://pi.dev/install.ps1 | iex"
```

安装完成后，都可以用以下命令检查安装是否成功，以及更新 `pi-agent`：

```zsh
pi --version
pi update
```

***

## 安装插件

可先在[官方插件查询](https://pi.dev/packages)检索需要的插件。

由于每安装一个插件，**系统提示词**都会增加，而不同的项目所需的 Agent 能力不同，因此有的插件适合全局安装，有的则更适合**项目局部安装**：

```zsh
pi install npm:pi-web-access    # 全局安装
pi install npm:pi-web-access -l # 项目局部安装
pi uninstall npm:pi-web-access  # 卸载插件
```

自用的插件：

- [github/lyrumu/MY_AGENT](https://github.com/lyrumu/MY_AGENT/tree/main/dot_pi)（更多 Pi 详细配置与扩展可见 [Agent配置](/notes/for-agents/)）

***

## 使用技巧

1. 进入 Pi 的 TUI 模式后，输入 `!<命令>` 能够直接执行终端命令，但 Pi 也能看到此命令并且会回复；输入 `!!<命令>` 也能执行终端命令并返回结果，此时 Pi 不会有任何反应。
2. macOS 上可以通过 `ctrl+v`（注意不是 `cmd+v`）粘贴剪贴板里的图片路径给 TUI 版的 `pi-agent`；Windows 则使用 `alt+v`。
3. 进入 Pi TUI 模式，输入 `/model`，选中模型后按 `Ctrl+s` 即可将该模型设置为默认使用的模型。
4. 输入 `/scoped-model` 可以选择模型循环器所循环的模型（按 `ctrl+p` 循环切换），同样按 `ctrl+s` 保存。
5. 若官方出了新模型而 `pi` 中迟迟没更新，可以通过运行 `pi update --model` 来强制更新 `/model` 列表。
6. 通过输入 `pi -r` 选择项目中的一个历史会话继续；若已经在会话中，输入 `/resume` 切换历史会话继续。
7. 可以在 Pi 内输入 `/fork` 或者 `/tree` 来回溯对话，但注意两者的区别。
8. 可以在 Pi 内输入 `/export` 导出 HTML 形式的完整对话记录到项目根目录作为备份，或 `import` 到其他地方。

***

## 密钥配置（macOS 专属）

> 我本地使用钥匙串（macOS）来配置密钥。之所以这样，不全是为了保护密钥，更多是为了可以方便地备份 Pi 的整个配置文件，同时不需要处理密钥的明文泄露。下面具体讲一下如何通过修改 Pi 配置文件和钥匙串的密钥，来管理模型配置。

### 添加新模型

1. 先在终端运行以下命令，将密钥存入 Keychain：

```zsh
security add-generic-password -s pi-ProviderID -a "$USER" -U -w
# -U 已存在则覆盖
# -w 放最后 = 交互式输入，不回显，不进 shell 历史
```

2. 然后编辑 `~/.pi/agent/auth.json`，管理“哪个 provider 用哪个钥匙”：

```jsonc
// 在其中增加一条配置
{
  "ProviderID": { // ProviderID 具体是什么要结合 pi 的接口
    "type": "api_key",
    "key": "!security find-generic-password -a \"$USER\" -ws 'pi-ProviderID'"
  }
}
```

3. （可选）若 Pi 内置不支持该 provider，则可以自己在 `~/.pi/agent/models.json` 进行配置。示例：

```jsonc
// 通用写法
{
  "providers": {
    "ProviderID": {
      "name": "显示的模型名称",
      "baseURL": "模型供应商的URL",
      "api": "例如 openai-completions",
      "models": [
        {
          "id": "供应商提供的准确模型id",
          "reasoning": false, // false 或 true
          "input": ["text", "image"],
          "contextWindow": 128000, // 默认值
          "maxTokens": 16384 // 默认值
        }
      ]
    }
  }
}
```

4. 验证配置：

```zsh
pi auth check --provider ProviderID --json
# 期望结果 {"status":"ready",...}

pi --list-models ProviderID
```

### 修改模型配置

更新模型密钥：

```zsh
security add-generic-password -s pi-ProviderID -a "$USER" -U -w
```

`Enter` 后在交互弹窗中粘贴你的 `APIkey`。

### 删除模型

1. 先删 `keychain` 密钥：

```zsh
security delete-generic-password -s pi-ProviderID -a "$USER" # 若报错，去确认密钥名称再尝试
```

2. 删 `auth.json` 条目：删去 `auth.json` 对应的那个模型。
3. 清理 `models.json`：删去其中可能留有的自定义模型条目。
4. 清理 `settings.json` 悬空引用。

***

## 其他

> 这里放一些个人关于使用 Pi 的喜好。

### IDE 使用

由于目前还没有成熟的 Pi IDE 插件，并且 VS Code 的默认终端是在底部，因此可以通过修改 `settings.json` 和 `keybindings.json` 来使用 `cmd+j` 打开一个侧边的终端。从此也可以方便地输入 `pi`，就在 VS Code 中使用 `pi-agent` 工作，同时不需要担心不兼容的问题。
