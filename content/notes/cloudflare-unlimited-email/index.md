---
title: "个人域名+Cloudflare配置无限收发邮箱教程"
date: 2026-12-10T09:51:06-05:00
draft: false
description: "使用个人域名搭配 Cloudflare Email Routing 与 Resend，从零配置无限前缀收件转发与任意域名地址发件的完整实操教程，附 SMTP 与本地 Python 发信脚本。"
slug: ""
aliases: []
weight: 0 #如果文章需要置顶 把weight改成负数即可
tags: [cloudflare, email]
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

## 建议先安装并登录 Cloudflare CLI（可选）

实际上，全流程在网页后台也能完成。但如果先装好官方 Cloudflare CLI 并登录，下文涉及 DNS 的步骤可以直接让 AI Agent 通过 CLI 辅助，会更方便～

> 前提：需要 Node.js 22.18 及以上版本。

在终端分别运行以下命令安装并完成 OAuth 登录即可～

```bash
npm install --global cf
cf auth login
```

浏览器弹出如下页面即登录成功：

![Cloudflare CLI 完成 OAuth 登录授权提示页](image/09-cf-cli-signed-in.png)

接下来分别是**收件设置 / 发件设置**教程！！

***

## 一、配置收件（Cloudflare Email Routing）

### 1. 购买域名并接入 Cloudflare

1. 在 Cloudflare Registrar（或阿里云、Namecheap 等任意注册商）购买 1 个域名。
2. 若域名不在 Cloudflare 购买：登录 Cloudflare 后台点 **Add domain** 选 **Free** 套餐，去原注册商后台将域名的 **NS（名称服务器）** 改为 Cloudflare 分配的两条地址。
3. 进入 CF 左侧 **Domains → Overview**：

   ![Cloudflare 左侧导航进入 Domains 的 Overview 页面](image/01-cf-domains-nav.png)

4. 等待域名状态变为 **Active**：

   ![确认目标域名状态为 Active](image/02-cf-domains-active.png)

### 2. 添加并验证目标收件邮箱

1. 点击你的域名（Domain），然后左侧进入 **Email → Email Routing**。

   ![Cloudflare 左侧导航进入 Email Routing](image/03-cf-email-routing-nav.png)

2. 点击右上角 **Destination addresses**，在底部输入框填写用来接收转发邮件的真实主邮箱（QQ 邮箱、Gmail、Outlook 均可），点击 **Add address**。

   ![Email Routing 初始页的 Destination addresses 与 Onboard Domain 入口](image/04-cf-email-routing-home.png)

3. 打开主邮箱收到的 Cloudflare 验证邮件，点击 **Verify email address**。

   ![主邮箱内点击 Verify email address 完成验证](image/05-cf-verify-email-inbox.png)

4. 回到 **Destination addresses** 页面刷新，确认状态变为 **Verified**。

   ![目标邮箱状态变为 Verified](image/06-cf-destination-verified.png)

### 3. 开通域名路由

1. 返回 **Email Routing** 页面，点击 **Onboard Domain**，在 **Zone** 下拉框选中你的域名（Domain）后点 **Continue**。

   ![Onboard Domain 页面选择目标域名](image/07-cf-onboard-select-domain.png)

2. 页面列出自动生成的几条 `MX`、`DKIM` 与 `SPF` 记录，核对无误后点 **Activate**。

   ![核对 Cloudflare 自动生成的 MX 与 DKIM 等 DNS 记录并点 Activate](image/08-cf-onboard-dns-records.png)

3. 若提示 **Email DNS records misconfigured**（常见于原域名已有 `v=spf1 -all`），进入 **DNS → Records** 直接编辑原有 SPF 记录，改为 `v=spf1 include:_spf.mx.cloudflare.net ~all`（不要新增第二条 SPF）。

   > 如已安装 `cf` CLI，这一步可直接让 AI Agent 通过 CLI 检查并代为修改这条 SPF 记录。

4. 等待 DNS 生效刷新页面，右侧 **Routing status** 显示 **Enabled**、**DNS records** 显示 **Locked** 即完成。

   ![Email Routing 概览页显示 Routing status 为 Enabled 且 DNS records 为 Locked](image/10-cf-routing-enabled.png)

### 4. 配置 Catch-all 并测试收件

1. 切换到 **Routing rules** 标签页，此时 **Catch-all** 默认动作为 **Drop** 且处于关闭状态（先不要直接点击右侧开关）。

   ![Routing rules 页面默认 Catch-all 为 Drop 且关闭状态](image/11-cf-catchall-disabled.png)

2. 点击该行最右侧`三个点`进入编辑（Edit），将 **Action** 改为 **Send to an email**。

   ![编辑 Catch-all 规则将 Action 选为 Send to an email](image/12-cf-catchall-action-select.png)

3. **Destination** 选中已验证的真实主邮箱，点击 **Save**。

   ![选择已验证的目标邮箱并保存](image/13-cf-catchall-destination.png)

4. 再返回列表页，打开 **Catch-all** 右侧开关使其变为 **Active**。

   ![Catch-all 规则已指向目标邮箱并启用为 Active](image/14-cf-catchall-active.png)

5. 用任意其他邮箱向——比如 <code>1<span>@</span>yourdomain.com</code> 发一封测试邮件，检查对应的真实主邮箱（含垃圾箱）是否收到转发邮件。若日后需屏蔽某个具体前缀，在 **Routing rules** 为其单建一条 **Drop** 规则即可。
6. 如下图，若向以 `@yourdomain` 为后缀的随意邮箱发件后，你的真实收件箱收到了信息，那么恭喜你，已经完成收件设置。

   ![实测往任意域名邮箱前缀发信并成功转发到主邮箱](image/15-receive-test-success.png)

**你已经获得了以 `@yourdomain` 为后缀的无限收件邮箱。**

***

## 二、配置发件（Resend）

### 1. 在 Resend 添加域名

1. 注册并登录 Resend，进入 **Domains** 点击 **Add domain**（添加上文同一个域名）。

   ![Resend 控制台 Domains 页面点击 Add domain](image/16-resend-domains-empty.png)

2. 按以下配置填写并提交：

   | 配置项 | 填写说明 |
   | --- | --- |
   | **Name** | 填写你的根域名（如 `yourdomain.com`） |
   | **Region** | 按主要收件人就近选择（国内/亚洲选 **Tokyo (ap-northeast-1)**） |
   | **Custom Return-Path** | 保持默认 `send` |
   | **Tracking options** | 两项均不勾选 |

   ![Resend 添加域名表单设置 Tokyo 区域与默认 Return-Path](image/17-resend-add-domain-form.png)

### 2. 手动添加发信 DNS 记录并验证

1. 在 DNS 配置方式页选择 **Manual setup**。

   ![Resend 域名 DNS 配置选择 Manual setup](image/18-resend-manual-setup.png)

2. 确认 **Enable Sending** 开启、**Enable receiving** 保持关闭，复制页面中的 3 条记录到 Cloudflare 的 **DNS → Records**（不动原有 MX 与 SPF）：

   | 类型 | Name | Value / Target | 代理状态 | TTL |
   | --- | --- | --- | --- | --- |
   | `TXT` | `resend._domainkey` | 完整 DKIM 公钥 | — | `Auto` |
   | `CNAME` | `rsend` | 页面完整值 | **DNS Only** | `Auto` |
   | `CNAME` | `send` | 页面完整值 | **DNS Only** | `Auto` |

   > 如已安装 `cf` CLI，直接把这 3 条记录的完整值发给 AI Agent 即可通过 CLI 批量添加。

3. 添加完毕后返回 Resend 点击 **I've already added the records**。

   ![Resend 发信 DNS 记录页保持 Enable Sending 开启与 Enable receiving 关闭](image/19-resend-dns-records.png)

4. 等待几分钟刷新，状态变为 **Verified** 即验证通过。

   ![Resend 域名验证成功显示 Verified](image/20-resend-domain-verified.png)

### 3. 创建发信 API Key

1. 进入左侧 **API Keys** 点击创建：

   | 配置项 | 填写说明 |
   | --- | --- |
   | **Name** | 自定义名称 |
   | **Permission** | 选 **Sending access** |
   | **Domain** | 选中刚验证的域名 |

2. 点击 **Add** 并立刻复制保存（仅显示一次）。

   ![Resend 创建仅限单域名发信权限的 API Key](image/21-resend-add-api-key.png)

### 4. 配置发信端并测试

任选以下一种方式发信（对方回复会自动经 Catch-all 转发回你的真实主邮箱）：

#### 方式 A｜邮件客户端 SMTP（Thunderbird / Apple Mail）

| 参数 | 配置值 |
| --- | --- |
| SMTP 服务器 | `smtp.resend.com` |
| 端口 | `465`（SSL） |
| 用户名 | `resend` |
| 密码 | 刚生成的 Resend API Key |

#### 方式 B｜本地 Python 脚本（每次可更换 `@yourdomain.com` 发件前缀）

将下方代码保存为 `send_domain_email.py` 并替换 `SENDER_DOMAIN`，终端运行 `python3 send_domain_email.py` 按提示输入即可。

> 注意：必须保留 `User-Agent` 请求头，否则 Resend 返回 `403 / error code: 1010`。

```python
#!/usr/bin/env python3
import getpass, json, urllib.error, urllib.request

API_URL = "https://api.resend.com/emails"
SENDER_DOMAIN = "yourdomain.com"

api_key = getpass.getpass("Resend API Key: ").strip()
recipient = input("收件人邮箱: ").strip()
sender = input(f"发件人（@{SENDER_DOMAIN}）: ").strip()
subject = input("主题: ").strip()
body = input("正文: ").strip()

if not sender.lower().endswith(f"@{SENDER_DOMAIN}"):
    raise SystemExit(f"发件人必须为 @{SENDER_DOMAIN}")

req = urllib.request.Request(
    API_URL,
    data=json.dumps({
        "from": sender, "to": [recipient], "reply_to": sender,
        "subject": subject, "text": body,
    }).encode("utf-8"),
    headers={
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "User-Agent": "send-domain-email/1.0",
    },
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=30) as resp:
        print("已提交:", json.loads(resp.read().decode("utf-8")))
except urllib.error.HTTPError as e:
    print(f"HTTP {e.code}:", e.read().decode("utf-8", errors="replace"))
```

如果想和普通软件一样**双击直接发信**（无需每次敲终端命令），在 `send_domain_email.py` 同目录新建一个对应系统的双击启动文件即可：

- **macOS**：新建 `发送域名邮件.command`，粘贴下方内容后在终端执行一次 `chmod +x 发送域名邮件.command`（首次双击若被拦截，右键选「打开」）：

  ```zsh
  #!/bin/zsh
  cd "$(dirname "$0")"
  python3 send_domain_email.py
  echo
  read -r "?按回车关闭窗口..."
  ```

- **Windows**：新建 `发送域名邮件.bat`（记事本另存为 UTF-8 编码），粘贴下方内容后直接双击运行（如提示找不到 `python`，把 `python` 改为 `py`）：

  ```bat
  @echo off
  chcp 65001 >nul
  cd /d "%~dp0"
  python send_domain_email.py
  echo.
  pause
  ```

发件也成功后：

**恭喜你，可以用不同的邮件（后缀相同）「匿名」向他人进行发邮件了！**
