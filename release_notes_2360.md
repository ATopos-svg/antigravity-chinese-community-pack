# 🚀 Antigravity 社区全平台深度汉化包 v2.36.0 正式发布

本次发布迅速跟进 Google 官方最新推送的 **Antigravity v2.36.0** 重大功能版本（内部版本 `2.36.0.0`），基于官方 `2.36.0` 原生 `app.asar` 与 `language_server.exe`（204.5MB）全量重新提取校验并构建全平台中文补丁！

---

## ✨ Antigravity 2.36.0 官方更新与全量汉化特性

### 1. 🔐 网络密钥 (`Network Secret`) & `.env` 环境变量管理
- 完整汉化新版 `Network Secret`（网络密钥）、`Environment Variable`（环境变量）、`Paste .env` / `Parse .env` 快捷解析、密钥保存后自动隐藏安全提示、`Global (all projects)` 作用域以及 Arize AX / Dynatrace / Meshy 3D 集成凭据配置。

### 2. 🔍 设置全文搜索 (`Search settings`) & 企业组织策略
- 完整覆盖设置面板全文搜索 (`Search settings` / `Settings search results` / `No matches on this page.`)、组织强制/推荐策略标签 (`Org required` / `Org recommended`)、组织预付钱包耗尽提示以及带日志反馈说明。

### 3. 📥 Feed 动态信息流、线程回复与 Worktree 分支会话
- **动态信息流 & 运行态管理**：完整精译 `Feeds`（动态信息流）、`Filter feed`、`Agents Options`、`Needs you`、`Administrator access (UAC)`、`Environment paused`、`Hide from Sidebar`。
- **会话分支与线程交互**：完整覆盖 `Fork in Current Folder` / `Fork in New Git Worktree`、`Reply in Thread`、`Add reaction`、会话内匹配查找（`Previous (older) match` / `Next (newer) match`）、静默 FYI 提示及全部动态数量括号正则（`Generation Steps (X)`、`Hide non-admin (X)`、`Reset (X cleared)` 等）。

### 4. 🛡️ 防白屏规范打包 & 自动化验证
- **严格防白屏规范**：携带 `--unpack-dir "node_modules/chrome-devtools-mcp"` 打包，完整保留全部 377 项解包组件；全部 7 套自动化测试共 **384 项** **100% 通过**。

---

## 📦 全平台极速安装说明（Windows / macOS / Linux）

下载附件中的 **`Antigravity-Chinese-Pack-v2.36.0.zip`** 并解压：

- **🪟 Windows**：直接双击运行 `一键安装汉化.bat`（如需还原双击 `一键恢复官方英文.bat`）。
- **🍎 macOS**：直接双击运行 `一键安装汉化-macOS.command`（内置自动清除 Gatekeeper 隔离属性与本地重签名）。
- **🐧 Linux**：在终端运行 `bash 一键安装汉化-Linux.sh`。
