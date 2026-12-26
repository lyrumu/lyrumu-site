---
title: "通过Tailscale+openssh让agent充分利用多台设备资源"
date: 2026-12-26T08:49:01-05:00
draft: false
description: "通过 Tailscale 私有网络与 Windows OpenSSH Server 建立 macOS 到 Windows 的免密 SSH 通道，并结合 Tailscale ACL 最小权限策略、Windows 防火墙、AllowUsers 与 SSH 连接复用完成双端安全加固，供本机 AI Agent 远程调用多台设备资源。"
slug: ""
aliases: []
weight: 0
tags: [tailscale, ssh, agent]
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

> 目标：通过 TailScale 与 OpenSSH 打通 `macOS air → Windows` 的免密 SSH 通道，让 Mac 上的 AI Agent 随时可以直接通过 `ssh win` 安全调用 Windows 设备资源。

## 占位符与环境约定

下文命令中的个人环境信息已替换为通用占位符，实操时按你的实际环境替换即可：

| 占位符 | 说明 | 示例格式 |
| --- | --- | --- |
| `<WIN_TS_IP>` | Windows 设备的 Tailscale IPv4 | `100.x.y.z` |
| `<MAC_TS_IP>` | macOS 设备的 Tailscale IPv4 | `100.a.b.c` |
| `<WIN_USER>` | Windows 登录用户名 | 你的本地用户名 |
| `<YOUR_ED25519_PUBLIC_KEY>` | Mac 上的 SSH 公钥内容 | `ssh-ed25519 AAAA...` |

***

## 一、初始配置：Tailscale 组网与 OpenSSH 免密登录

### 1. 在 Windows 上安装并启动 OpenSSH Server

以**管理员身份**打开 PowerShell：

```powershell
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Start-Service sshd
Set-Service -Name sshd -StartupType Automatic
Get-Service sshd
Get-NetFirewallRule -Name *OpenSSH-Server* | Select-Object Name, Enabled, Direction, Action
```

> 期望：`sshd` 状态为 **Running**，防火墙规则 `OpenSSH-Server-In-TCP` 为 **True / Inbound / Allow**。记得先在管理员终端开启代理再执行安装。

### 2. 两端安装 Tailscale 并组网

1. 在 **Windows** 和 **macOS** 上分别安装 Tailscale 客户端。
2. 两端使用**同一个账号**登录。
3. 在 Windows 上查看 Tailscale IPv4（记录为 `<WIN_TS_IP>`）：

```powershell
tailscale ip -4
```

4. 在 Mac 上查看组网状态（同时确认 Mac 自身的 `<MAC_TS_IP>`）：

```bash
tailscale status
```

期望两端互相可见，且处于同一 tailnet 下。

### 3. 配置 SSH 密钥认证

#### 3.1 在 Mac 上生成密钥（如已有可跳过）

```bash
ssh-keygen -t ed25519
```

一路回车，默认路径为 `~/.ssh/id_ed25519`。查看并复制公钥内容（即 `<YOUR_ED25519_PUBLIC_KEY>`）：

```bash
cat ~/.ssh/id_ed25519.pub
```

#### 3.2 确认 Windows 账户是否属于管理员组

在 Windows PowerShell 中执行：

```powershell
whoami
net localgroup Administrators
```

Windows OpenSSH 对两类用户的公钥路径要求不同：

- **属于 `Administrators` 组（个人主力机常见情况）**：公钥必须放到系统级文件 `C:\ProgramData\ssh\administrators_authorized_keys`，用户目录下的 `authorized_keys` 会被 `sshd` 忽略。
- **普通标准用户**：公钥放在 `C:\Users\<WIN_USER>\.ssh\authorized_keys`。

#### 3.3 在 Windows 上写入公钥（管理员 PowerShell）

以管理员组账户为例，写入公钥：

```powershell
$pub = "<YOUR_ED25519_PUBLIC_KEY>"
Set-Content -Path "C:\ProgramData\ssh\administrators_authorized_keys" -Value $pub -Encoding ascii
```

> 注意：务必使用 `-Encoding ascii`，避免记事本保存时引入 UTF-8 BOM、异常换行或 `.txt` 隐藏后缀。

#### 3.4 修正公钥文件权限（重要）

```powershell
icacls.exe "C:\ProgramData\ssh\administrators_authorized_keys" /inheritance:r /grant "Administrators:F" /grant "SYSTEM:F"
Get-Content "C:\ProgramData\ssh\administrators_authorized_keys"
icacls "C:\ProgramData\ssh\administrators_authorized_keys"
```

期望权限列表里只有以下两项，**不应**出现 `Users` 或 `Everyone`：

```text
NT AUTHORITY\SYSTEM:(F)
BUILTIN\Administrators:(F)
```

### 4. 禁用密码认证并重启服务

在 Windows 管理员 PowerShell 中依次备份配置、关闭密码登录并重启 `sshd`：

```powershell
# 1. 备份原配置
Copy-Item "C:\ProgramData\ssh\sshd_config" "C:\ProgramData\ssh\sshd_config.bak"

# 2. 将 PasswordAuthentication 设为 no
(Get-Content "C:\ProgramData\ssh\sshd_config") -replace '^\s*#?\s*PasswordAuthentication\s+.*', 'PasswordAuthentication no' | Set-Content "C:\ProgramData\ssh\sshd_config" -Encoding ascii

# 3. 验证配置并重启服务
Select-String -Path "C:\ProgramData\ssh\sshd_config" -Pattern "PasswordAuthentication"
Restart-Service sshd
Get-Service sshd
```

期望输出 `PasswordAuthentication no`，且 `sshd` 服务状态为 **Running**。

### 5. 从 macOS 测试连接

```bash
ssh -v <WIN_USER>@<WIN_TS_IP>
```

1. 首次连接提示主机指纹时输入 `yes`。
2. 期望**直接登录**，不再提示输入密码。
3. 登录后可执行 `whoami` 确认身份，输入 `exit` 退出。

***

## 二、Tailscale 管理台安全加固

TailScale 默认策略允许同一 TailNet 内的所有设备互访全部端口。完成初始连通后，进入 [TailScale Admin Console](https://login.tailscale.com/admin) 将权限收紧为：

- 仅允许 `Mac → Windows` 的 TCP `22` 端口单向 SSH 通道；
- 拦截 Windows 的 `445`/`135`/`139`/`3389` 等高危端口；
- 禁止 Windows 或其他设备反向访问 Mac。

### 1. 在默认 ACL 末尾先声明标签

1. 左侧菜单进入 **Access controls** → 切换至 **JSON editor**。
2. 先保留原有的默认 `"grants"`（`{"src": ["*"], "dst": ["*"], "ip": ["*"]}`，避免打标签前断连），在最外层 `{ ... }` 末尾加上 `tagOwners`：

```js
	"tagOwners": {
		"tag:mac": ["autogroup:admin"],
		"tag:win": ["autogroup:admin"]
	}
```

3. 点击 **Save** 保存。

### 2. 在 Machines 页给两台设备打标签

1. 左侧菜单进入 **Machines**。
2. 点击设备行最右侧 **`...`**，选择倒数第二项 **`Convert to tagged machine...`**（位于红色 `Remove...` 上方；已打过标签的设备之后会显示为 `Edit ACL tags...`）：

![Tailscale Machines 页面设备操作菜单中的 Convert to tagged machine 选项](image/convert-to-tagged-machine.png)

3. 分别完成两台设备的标签绑定：
   - Mac 设备 → 勾选 **`tag:mac`** → 保存
   - Windows 设备 → 勾选 **`tag:win`** → 保存
4. 回到 **Machines** 列表核对，两台设备下方应分别出现 `tag:win` 和 `tag:mac`，状态均为绿点 `Connected`：

![Tailscale Machines 列表中已完成 tag:win 与 tag:mac 标签绑定且状态为 Connected 的两台设备](image/machines-tagged-list.png)

### 3. 替换为最小权限策略并自动校验

1. 回到左侧 **Access controls** → **JSON editor**。
2. **全选清空**原有全部内容（移除默认全通 `grants` 和未使用的 `ssh` 段），粘贴以下完整 JSON 并点击 **Save**：

```json
{
	"tagOwners": {
		"tag:mac": ["autogroup:admin"],
		"tag:win": ["autogroup:admin"]
	},
	"grants": [
		{
			"src": ["tag:mac"],
			"dst": ["tag:win"],
			"ip": ["tcp:22"]
		}
	],
	"tests": [
		{
			"src": "tag:mac",
			"proto": "tcp",
			"accept": ["tag:win:22"],
			"deny": ["tag:win:445", "tag:win:135", "tag:win:139", "tag:win:3389"]
		},
		{
			"src": "tag:win",
			"proto": "tcp",
			"deny": ["tag:mac:22", "tag:mac:445", "tag:mac:80"]
		}
	]
}
```

保存时 Tailscale 会自动执行 `tests` 校验，全部通过后策略立即生效。

### 4. 只读实测验收

在 Mac 终端依次验证单向放行与拦截是否生效：

```bash
# 1. Mac -> Windows 22 端口连通（预期输出 SSH_OK）
ssh <WIN_USER>@<WIN_TS_IP> "echo SSH_OK"

# 2. Mac -> Windows 高危端口被拦截（预期全部输出 BLOCKED）
for p in 445 135 139; do
  nc -z -w 2 <WIN_TS_IP> "$p" 2>/dev/null && echo "PORT $p: OPEN" || echo "PORT $p: BLOCKED"
done

# 3. Windows -> Mac 反向连接被拦截（预期输出 WIN_TO_MAC: BLOCKED）
ssh <WIN_USER>@<WIN_TS_IP> "powershell -NoProfile -Command \"\$c = New-Object Net.Sockets.TcpClient; \$ok = \$c.ConnectAsync('<MAC_TS_IP>',22).Wait(2000); \$c.Close(); if (\$ok) { 'WIN_TO_MAC: OPEN' } else { 'WIN_TO_MAC: BLOCKED' }\""
```

***

## 三、Windows 与 Mac 本地安全加固

除了 Tailscale 管理台策略，再在两台设备上做一层本地收紧作为双层兜底。

### 1. Windows 端：收紧防火墙、关闭子网路由与限制 SSH 用户

在 Windows 管理员 PowerShell 中执行（先将 `<MAC_TS_IP>` 和 `<WIN_USER>` 替换为你的实际值）：

```powershell
# 1. 防火墙 22 端口仅放行 Mac 的 Tailscale IP（不再对局域网其他设备开放）
Set-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -RemoteAddress '<MAC_TS_IP>' -Profile Any

# 2. 关闭接受外部子网路由广播
tailscale set --accept-routes=false

# 3. 备份 sshd_config，在 Match Group administrators 前无 BOM 写入 AllowUsers
Copy-Item 'C:\ProgramData\ssh\sshd_config' 'C:\ProgramData\ssh\sshd_config.bak' -Force
$raw = Get-Content 'C:\ProgramData\ssh\sshd_config' -Raw
if ($raw -notmatch '(?m)^AllowUsers\s+') {
  $new = $raw -replace '(?m)^Match Group administrators', "AllowUsers <WIN_USER>`r`n`r`nMatch Group administrators"
  [System.IO.File]::WriteAllText('C:\ProgramData\ssh\sshd_config', $new, (New-Object System.Text.UTF8Encoding($false)))
}

# 4. 语法校验通过后再重启 sshd，失败则自动回滚备份
& 'C:\Windows\System32\OpenSSH\sshd.exe' -t
if ($LASTEXITCODE -ne 0) {
  Copy-Item 'C:\ProgramData\ssh\sshd_config.bak' 'C:\ProgramData\ssh\sshd_config' -Force
  throw 'sshd -t failed'
}
Restart-Service sshd
```

### 2. Mac 端：配置 SSH 别名、心跳保活与连接复用

配置 `~/.ssh/config` 后，既可以用简短别名 `ssh win` 登录，也能让 Agent 连续执行多条远程命令时复用已有 TCP 连接、减少握手延迟：

```bash
mkdir -p -m 700 ~/.ssh/cm
cat <<'EOF' >> ~/.ssh/config

Host win
    HostName <WIN_TS_IP>
    User <WIN_USER>
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    ServerAliveInterval 30
    ServerAliveCountMax 3
    ControlMaster auto
    ControlPath ~/.ssh/cm/%r@%h:%p
    ControlPersist 10m
EOF
chmod 600 ~/.ssh/config

# 实测重连并验证连接复用
ssh win "echo RECONNECT_OK"
ssh -O check win
```

> 如果 `~/.ssh/config` 此前不存在，直接用 `>` 创建即可；已有其他主机配置时用 `>>` 追加，避免覆盖原有条目。

***

## 四、日常使用

配置完成后，交互登录或退出只需：

```bash
# 进入 Windows 终端
ssh win

# 退出
exit
```

在 Mac 上使用 AI Agent 时，直接指示它通过 `ssh win` 查看 Windows 状态、读取文件或执行远端命令即可。

实操时注意两点即可：

- **提前完成首次指纹确认**：第一次连接先在本地终端手动跑一遍 `ssh win`，避免 Agent 执行时卡在主机指纹交互提示。
- **复杂命令显式调用 PowerShell**：Windows OpenSSH 默认登录进 `cmd.exe`，需要执行复杂脚本或跨路径操作时，让 Agent 用 `ssh win "powershell -NoProfile -Command ..."` 会更稳定。

