# 公网隧道依赖（公网分享 · 任意网络）

「公网分享 · 任意网络」会自动选择当前可用的 HTTPS 公网隧道：

1. **localhost.run SSH 备用隧道**：使用 Windows 自带 OpenSSH（`C:\Windows\System32\OpenSSH\ssh.exe`），不需要下载额外文件，也不需要账号；
2. **Cloudflare Quick Tunnel**：需要官方 `cloudflared.exe`，放在 `canvas-desktop/bin/cloudflared.exe`（与 `main.js` 同级的 `bin` 目录），或用环境变量 `CANVAS_CLOUDFLARED` 指定完整路径。

Cloudflare 官方下载（约 56MB，不提交到 Git 仓库 / npm 包，由本机放置）：
<https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe>

说明：
- 两种隧道都不需要公网 IP 或路由器端口映射；Quick Tunnel 不需要 Cloudflare 账号；
- 公网分享默认关闭，需手动点击「公网分享 · 任意网络」开启；
- 开启后 30 分钟自动关闭；关闭 / 更换链接 / 退出应用时会自动结束隧道并让二维码与口令失效；
- 安全护栏：随机链接 token、6 位访问口令（timing-safe 比较）、口令错误 5 分钟最多 6 次、每 IP 每分钟最多 8 次提交、每次分享最多 30 份、CSP / 禁止跨域 / 不暴露 DSH 桥接端口 17890；
- 公网 URL 和访问口令只保存在内存，不写入磁盘；
- 第三方隧道服务（Cloudflare / localhost.run）会转发 HTTPS 流量；不适合传输高度敏感信息，实验性多人共创使用。
