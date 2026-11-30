const fs = require('fs');
const path = require('path');

const scratchDir = "C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\c4d6a0c9-989a-4af1-a5b9-9fed69fcd143\\scratch";

// 1. 读取五个技能批次
const b1 = JSON.parse(fs.readFileSync(path.join(scratchDir, "skills_batch_1.json"), "utf8"));
const b2 = JSON.parse(fs.readFileSync(path.join(scratchDir, "skills_batch_2.json"), "utf8"));
const b3 = JSON.parse(fs.readFileSync(path.join(scratchDir, "skills_batch_3.json"), "utf8"));
const b4 = JSON.parse(fs.readFileSync(path.join(scratchDir, "skills_batch_4.json"), "utf8"));
const b5 = JSON.parse(fs.readFileSync(path.join(scratchDir, "skills_batch_5.json"), "utf8"));

const allSkills = [...b1, ...b2, ...b3, ...b4, ...b5, {
    en: 'Guidelines for interacting with GitHub and request permissions from the user when commands fail due to restrictions in the agent environment.',
    zh: '规范与 GitHub 的交互准则。当命令因代理环境限制而失败时，向用户申请执行权限。'
}];
console.log("Total skills loaded:", allSkills.length);

const skillPhrasePairs = [];
for (const item of allSkills) {
    const en = item.en.trim();
    const zh = item.zh.trim();
    if (!en || !zh) continue;

    skillPhrasePairs.push([en, zh]);
    const normEn = en.replace(/\s+/g, ' ').trim();
    if (normEn !== en) {
        skillPhrasePairs.push([normEn, zh]);
    }

    const enSentences = normEn.split(/(?<=[.?!])\s+/).filter(s => s.length > 20);
    const zhSentences = zh.split(/(?<=[。？！])\s*/).filter(s => s.length > 5);

    if (enSentences.length === zhSentences.length && enSentences.length > 1) {
        for (let i = 0; i < enSentences.length; i++) {
            skillPhrasePairs.push([enSentences[i], zhSentences[i]]);
        }
    }
}

console.log("Total skill phrase pairs generated:", skillPhrasePairs.length);

// 2. 读取官方纯净 preload.js
const cleanDir = "C:\\Users\\Lenovo\\AppData\\Local\\Temp\\agy_extract_latest";
const officialPreload = fs.readFileSync(path.join(cleanDir, "dist", "preload.js"), "utf8");

const marker = "// ==========================================";
let baseCode = officialPreload;
if (baseCode.includes(marker)) {
    baseCode = baseCode.substring(0, baseCode.indexOf(marker)).trim();
}

// 3. UI 菜单、系统按钮与基础短语
const UI_PHRASES = [
    // === 2.29.0 用户反馈高频界面补全 (User Feedback Screenshots 1-5) ===
    // 图 1 & 图 5: 输入框快捷执行模式菜单
    ["Auto (Preview)", "自动模式 (预览版)"],
    ["Automatically decide if commands run.", "自动判断是否执行命令。"],
    ["Automatically decide if commands run", "自动判断是否执行命令"],

    // 图 2: 浏览器设置页面
    ["Built-in Browser Settings", "内置浏览器设置"],
    ["External Browser Settings", "外部浏览器设置"],
    ["Built-in Browser", "内置浏览器"],
    ["Built-in browser", "内置浏览器"],
    ["External Browser", "外部浏览器"],
    ["External browser", "外部浏览器"],
    ["Configure link opening and built-in browser preferences.", "配置链接打开方式与内置浏览器偏好设置。"],
    ["Configure link opening and built-in browser preferences", "配置链接打开方式与内置浏览器偏好设置"],
    ["Open Links In", "在何处打开链接"],
    ["Choose where links open by default when clicked.", "选择点击链接时的默认打开方式。"],
    ["Choose where links open by default when clicked", "选择点击链接时的默认打开方式"],
    ["Download Location", "下载位置"],
    ["Folder where files downloaded in the built-in browser are saved.", "内置浏览器下载文件的保存文件夹。"],
    ["Folder where files downloaded in the built-in browser are saved", "内置浏览器下载文件的保存文件夹"],
    ["Browsing History", "浏览历史"],
    ["Clear visited URLs and autocomplete suggestions from the built-in browser.", "清除内置浏览器的历史访问 URL 和自动补全建议。"],
    ["Clear visited URLs and autocomplete suggestions from the built-in browser", "清除内置浏览器的历史访问 URL 和自动补全建议"],
    ["Browser Subagent", "浏览器子代理"],
    ["Browser subagent", "浏览器子代理"],
    ["Change...", "更改..."],
    ["Change…", "更改…"],

    // 图 3: 系统通知与提示音设置
    ["Manage your notification preferences.", "管理您的系统通知偏好设置。"],
    ["Manage your notification preferences", "管理您的系统通知偏好设置"],
    ["Enable Notifications for Agent", "启用智能体系统通知"],
    ["Show system notifications when your action is needed or the agent finishes.", "当需要您操作或智能体完成任务时显示系统通知。"],
    ["Show system notifications when your action is needed or the agent finishes", "当需要您操作或智能体完成任务时显示系统通知"],
    ["Sound", "提示音"],
    ["Enable Sounds for Agent", "启用智能体提示音"],
    ["Play a sound when your action is needed or the agent finishes.", "当需要您操作或智能体完成任务时播放提示音。"],
    ["Play a sound when your action is needed or the agent finishes", "当需要您操作或智能体完成任务时播放提示音"],
    ["Volume", "音量"],
    ["Set the volume of agent sounds.", "设置智能体提示音音量。"],
    ["Set the volume of agent sounds", "设置智能体提示音音量"],

    // 图 4: 快捷键面板与侧边栏
    ["Open File Search", "打开文件搜索"],
    ["New Tab", "新建标签页"],
    ["Reopen Closed Tab", "重新打开已关闭的标签页"],
    ["Move Conversation Up", "上移会话"],
    ["Move Conversation Down", "下移会话"],
    ["Previous Side Panel Tab", "上一个侧边栏标签页"],
    ["Next Side Panel Tab", "下一个侧边栏标签页"],
    ["No conversations yet", "暂无会话"],
    ["Show All", "查看全部"],
    ["Show all", "查看全部"],
    ["Give Feedback", "提供反馈"],
    ["Give feedback", "提供反馈"],

    // === 2.31.0 新增全量适配: Browser 改版、Auto 模式、DeviceChooser、Prompt 卡片、URL 安全弹窗与全量设置 ===
    ["Configure built-in browser, link opening, and browser subagent preferences.", "配置内置浏览器、链接打开方式与浏览器子代理偏好设置。"],
    ["Configure built-in browser, link opening, and browser subagent preferences", "配置内置浏览器、链接打开方式与浏览器子代理偏好设置"],
    ["Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.", "配置浏览器子代理允许与拒绝访问的 URL 规则。它直接在内置浏览器中运行，无需单独安装其他浏览器。"],
    ["Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires", "配置浏览器子代理允许与拒绝访问的 URL 规则（使用 /browser 唤起）。需要安装"],
    ["Clear visited URLs and autocomplete suggestions from side panel preview.", "清除侧边栏预览中的历史访问 URL 和自动补全建议。"],
    ["Side Panel Preview", "侧边栏预览"],
    ["Open in Built-in Browser", "在内置浏览器中打开"],
    ["Open in Side Panel", "在侧边栏中打开"],
    ["New Browser", "新建浏览器"],
    ["Built-in Browser (Default)", "内置浏览器 (默认)"],
    ["External Browser (Default)", "外部浏览器 (默认)"],
    ["Side Panel (Default)", "侧边栏 (默认)"],
    ["New Tab (Default)", "新建标签页 (默认)"],
    ["Let the agent use browser tools to open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.", "允许智能体使用浏览器工具打开 URL、读取网页并与浏览器内容交互。这能让智能体获取关键知识并进行验证，但集成浏览器也会增加遭遇外部恶意攻击与安全漏洞的风险。"],
    ["The browser subagent has been disabled by your administrator. Contact your administrator to enable browser use.", "您的管理员已禁用浏览器子代理。请联系管理员以启用浏览器功能。"],
    ["Execute URLs", "执行 URL 访问"],
    ["Allow/deny agent browser actuation access to specific URLs.", "允许或拒绝智能体对特定 URL 执行浏览器自动化操作。"],
    ["Download files", "下载文件"],
    ["Allow/deny agent browser file downloads from specific sites.", "允许或拒绝智能体从特定站点下载文件。"],
    ["Organization Allowed Domains (Read-Only)", "组织允许的域名（只读）"],
    ["These allowed domain rules are set by your organization's administrator and cannot be removed.", "以下允许域名规则由您所在组织的管理员统一配置，无法移除。"],
    ["Allowed Domains", "允许的域名"],
    ["CitC workspace paths are world-readable and permanently snapshotted. Choose a local folder outside CitC.", "CitC 工作区路径对全局可读且会被永久快照保存。请选择 CitC 之外的本地文件夹。"],

    // 终端与执行策略 / 审核策略 (2.31.0)
    ["Terminal commands automatically proceed inside the sandbox. A command that needs to leave the sandbox proceeds only if an agent judges it reversible, and otherwise requests review.", "终端命令在沙箱内将自动执行。需要突破沙箱限制的命令仅当智能体判定其操作可逆时才会自动继续，否则将请求人工审核。"],
    ["Terminal command automatically proceeds if the command runs inside the sandbox. Otherwise, it requests review.", "若命令在沙箱内运行则自动执行，否则请求人工审核。"],
    ["The agent never asks for confirmation before executing terminal commands (except those in the Deny list). This provides the agent with the maximum ability to operate over long periods without intervention, but also has the highest risk of the agent executing an unsafe terminal command.", "执行终端命令前智能体从不请求确认（拒绝列表中的命令除外）。这能让智能体长时间自主连续运行，但也存在执行不安全命令的最高风险。"],
    ["The agent always asks for confirmation before executing terminal commands (except those in the Allow list).", "执行终端命令前智能体始终请求确认（允许列表中的命令除外）。"],
    ["Agent never asks for review. This maximizes the autonomy of the Agent, but also has the highest risk of the Agent operating over unsafe or injected Artifact content.", "智能体从不请求人工审核。这能最大化智能体自主性，但也具有智能体基于不安全或被注入产物内容执行的最高风险。"],
    ["The agent never asks for review. This maximizes the autonomy of the agent, but also has the highest risk of the agent operating over unsafe or injected artifact content.", "智能体从不请求人工审核。这能最大化智能体自主性，但也具有智能体基于不安全或被注入产物内容执行的最高风险。"],
    ["Agent always asks for review.", "智能体始终请求人工审核。"],
    ["The agent always asks for review.", "智能体始终请求人工审核。"],
    ["Interrupt the agent and send immediately.", "立即打断智能体并发送消息。"],
    ["Queue until after the current turn.", "排队等待当前轮次完成后发送。"],
    ["Enter to Send", "按 Enter 发送"],
    ["Send messages with the keyboard's Enter key instead of starting a new line.", "使用键盘 Enter 键直接发送消息，而非换行。"],
    ["Agent Non-Workspace File Access", "跨工作区文件访问"],
    ["Allow the agent to automatically view and edit files outside the current workspace. Use with caution: this gives the agent access to additional potentially-relevant information, but also allows the agent to access credential files, secrets, and other files outside of the workspace that could be targeted in prompt injection attacks or other exploits by malicious actors.", "允许智能体自动查看并编辑当前工作区以外的文件。请谨慎开启：这能让智能体获取更多相关信息，但也会使其访问凭据文件、密钥或工作区外的其他敏感文件，从而可能成为提示词注入攻击或其他恶意漏洞的目标。"],
    ["Command Setup Script", "命令初始化脚本"],
    ["A shell setup script run before every command the agent executes.", "在智能体每次执行终端命令前自动运行的 Shell 初始化脚本。"],
    ["Enable Terminal Sandbox", "启用终端沙箱"],
    ["Run terminal commands with sandbox restrictions.", "在沙箱隔离限制下运行终端命令。"],
    ["Sandbox Allow Network", "允许沙箱访问网络"],
    ["Allow sandboxed commands to make network requests.", "允许沙箱内的命令发起网络请求。"],
    ["Proceed in Sandbox", "仅在沙箱执行"],

    // 外观、布局、设置分类与开发者设置 (2.31.0)
    ["Conversation Steps", "对话执行步骤"],
    ["Choose how much detail is shown during a conversation.", "选择对话过程中展示的详细程度。"],
    ["Custom Context Menus", "自定义右键菜单"],
    ["Replace the default browser right-click menu with quick actions.", "使用快捷操作菜单替换浏览器默认右键菜单。"],
    ["Screen Reader Mode", "屏幕阅读器模式"],
    ["Optimize the interface and terminal output for screen readers.", "针对屏幕阅读器优化界面与终端输出。"],
    ["Terminal Placement", "终端显示位置"],
    ["Choose where terminal sessions appear.", "选择终端会话的显示位置。"],
    ["Bottom Panel", "底部面板"],
    ["Side Panel", "侧边栏面板"],
    ["Markdown Artifact Width", "Markdown 产物文档宽度"],
    ["Configure the default width of markdown artifacts.", "配置 Markdown 产物文档的默认显示宽度。"],
    ["Context and Quota Indicator", "上下文与配额指示器"],
    ["Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota.", "在发送按钮旁显示当前上下文窗口的占用比例，点击可查看占用明细与模型配额。"],
    ["Enable Browser Tools", "启用浏览器工具"],
    ["Include Jetski Default Customizations", "包含默认自定义扩展"],
    ["Include default customizations, such as default skills.", "包含内置默认扩展配置（例如默认技能等）。"],
    ["A nickname for identifying this application in the companion website. Changing this will restart the connection.", "用于在配套网站中识别此应用设备的昵称。修改此项将会重启连接。"],
    ["Chat Layout", "对话界面布局"],
    ["Chat Input", "对话输入设置"],
    ["Default Customizations", "默认自定义扩展"],
    ["Customize Global Skills", "自定义全局技能"],
    ["Default Workspace VCS", "默认工作区版本控制 (VCS)"],
    ["Default Cog Repository", "默认 Cog 仓库"],
    ["Default Cog Branch / Ref", "默认 Cog 分支 / 引用"],
    ["Sync JJ Worktrees to Head", "将 JJ 工作树同步至最新提交 (Head)"],
    ["Use full VCS clones for Best of N", "为 Best of N 使用完整 VCS 克隆"],
    ["Use full Git clones for Best of N", "为 Best of N 使用完整 Git 克隆"],
    ["Console Telemetry", "控制台遥测日志"],
    ["Print telemetry to the console", "在控制台输出遥测事件"],
    ["Logs each telemetry event to the browser's DevTools console as it fires, with the click or key that caused it. Stays on across reloads until you turn it off.", "将每个遥测事件及其触发的点击或按键记录输出到浏览器 DevTools 控制台。除非手动关闭，否则刷新后仍保持开启。"],
    ["Custom Flags", "自定义实验标志 (Flags)"],
    ["Turn on a flag you don't have", "启用尚未列出的自定义标志"],
    ["Custom flag to turn on", "要启用的自定义标志"],
    ["Search flags", "搜索标志"],
    ["Reset overrides", "重置所有覆盖项"],
    ["No matching flags", "未找到匹配的标志"],
    ["This client was started with no custom flags.", "当前客户端启动时未传入任何自定义标志。"],
    ["No custom flag matches your search.", "没有匹配搜索条件的自定义标志。"],
    ["Feature Environment Override", "功能环境覆盖 (开发者)"],
    ["Override feature environment", "启用功能环境覆盖"],
    ["When enabled, the values below replace the auto-detected OS, host, and user type used for feature gating.", "开启后，下方配置将覆盖自动检测的操作系统、宿主环境与用户类型以进行功能开关调试。"],
    ["Simulate running on a different OS.", "模拟在不同的操作系统下运行。"],
    ["Simulate a different host (Electron, desktop or mobile Web, Extension, remote control, or installed PWA).", "模拟不同的宿主环境（桌面端 Electron、桌面或移动 Web、扩展、远程控制或已安装的 PWA）。"],
    ["Simulate a different user cohort (Google, External, Enterprise).", "模拟不同的用户分组（Google 内部、外部用户、企业版）。"],
    ["Operating System", "操作系统"],
    ["Host Environment", "宿主环境"],
    ["User Type", "用户类型"],

    // 2.31.0 全量快捷键命令注册表
    ["Accept Step", "接受步骤"],
    ["Reject Step", "拒绝步骤"],
    ["Start Voice Recording", "开始语音输入"],
    ["Stop Voice Recording", "停止语音输入"],
    ["Mute Voice Mic", "静音语音麦克风"],
    ["Mute Voice Speaker", "静音语音扬声器"],
    ["Toggle File Viewer", "切换文件查看器"],
    ["Toggle Side Panel", "切换侧边栏"],
    ["Toggle Maximize Side Panel", "切换最大化侧边栏"],
    ["Toggle Overview Panel", "切换概览面板"],
    ["Continue Response", "继续生成回复"],
    ["Split Conversation Vertically", "垂直拆分会话"],
    ["Split Conversation Horizontally", "水平拆分会话"],
    ["Equalize Split Panes", "均分分屏窗格"],
    ["Close Terminal Tab", "关闭终端标签页"],
    ["Search Conversations", "搜索会话"],
    ["Open Workspace Selector", "打开工作区选择器"],
    ["Open in Cider", "在 Cider 中打开"],
    ["Add to Chat", "添加到对话"],
    ["Quote Selection", "引用选中内容"],
    ["Open in Code Search", "在代码搜索中打开"],
    ["Comment on Selection", "对选中内容添加评论"],
    ["Go Back in Pane", "在窗格中后退"],
    ["Go Forward in Pane", "在窗格中前进"],
    ["Complete Onboarding Step", "完成引导步骤"],
    ["Code Search", "代码搜索"],
    ["Open Commit Graph", "打开提交图谱"],
    ["Open Conversation", "打开会话"],
    ["Archive / Restore", "归档 / 恢复"],
    ["Terminal: Add to Chat", "终端：添加到对话"],
    ["Refresh gcert Credentials", "刷新 gcert 凭据"],
    ["Copy Conversation Markdown", "复制会话为 Markdown"],
    ["Archive This Conversation", "归档此会话"],
    ["Pin This Conversation", "置顶此会话"],
    ["Unpin This Conversation", "取消置顶此会话"],
    ["Find in Conversation", "在会话中查找"],
    ["Mark All as Read", "全部标为已读"],
    ["Mark This Conversation as Read", "将此会话标为已读"],
    ["Mark This Conversation as Unread", "将此会话标为未读"],
    ["Rename This Conversation", "重命名此会话"],
    ["Move to New Group", "移动到新分组"],
    ["Remove from Group", "从分组中移除"],
    ["Open Trajectory Debug View", "打开轨迹调试视图"],
    ["Copy Conversation ID", "复制会话 ID"],
    ["Copy Trajectory ID", "复制轨迹 ID"],
    ["Toggle Between Light/Dark Themes", "切换浅色/深色主题"],
    ["Cancel Generation", "取消生成"],

    // 2.31.0 前端 DeviceChooser、Human Prompt Card 与 URL Security Popover
    ["No compatible devices found.", "未找到兼容的设备。"],
    ["An embedded page on this page says", "当前页面中的嵌入式页面提示："],
    ["This page says", "此页面提示："],
    ["View site information", "查看站点信息"],
    ["Cookies and site data", "Cookie 和网站数据"],
    ["Clear cookies and site data", "清除 Cookie 和网站数据"],
    ["Clearing cookies and site data for ", "清除以下站点的 Cookie 与数据（可能退出登录）："],
    [" may sign you out of this site.", ""],
    ["Site data cleared for ", "已清除以下站点的网站数据："],
    ["Could not clear site data for ", "无法清除以下站点的网站数据："],
    ["Certificate details", "证书详情"],
    ["Certificate is valid", "证书有效"],
    ["Certificate is not valid", "证书无效"],
    ["You're viewing a blank page", "您正在查看空白页"],
    ["You're viewing a local or shared file", "您正在查看本地或共享文件"],
    ["Your connection to this site is not secure", "您与此网站的连接不安全"],
    ["Your connection to this site is not fully secure", "您与此网站的连接并不完全安全"],
    ["You should not enter any sensitive information on this site (for example, passwords or credit cards), because it could be stolen by attackers.", "请勿在此网站上输入任何敏感信息（例如密码或信用卡号），因为这些信息可能会被攻击者窃取。"],
    ["Attackers might be able to see the images you're looking at on this site and trick you by modifying them.", "攻击者可能能够查看您在此网站上浏览的图片，并通过篡改图片来误导您。"],
    ["Connection is secure", "连接安全"],
    ["Your information (for example, passwords or credit card numbers) is private when it is sent to this site.", "您发送至此网站的信息（例如密码或信用卡号）处于加密保密状态。"],

    // === 2.31.2 常规设置布局/权限、语音模式/音色选择器、外观对比度与字体 ===
    ["Interface Layout", "界面布局"],
    ["Knowledge Work", "知识工作"],
    ["Simplified interface for research, writing, and everyday tasks.", "适用于研究、写作与日常任务的简洁界面。"],
    ["Simplified interface for research, writing, and everyday tasks", "适用于研究、写作与日常任务的简洁界面"],
    ["Software Engineering", "软件工程"],
    ["Full interface for coding, developer tools, and managing agents.", "包含编程、开发者工具与智能体管理的完整界面。"],
    ["Full interface for coding, developer tools, and managing agents", "包含编程、开发者工具与智能体管理的完整界面"],
    ["Project 4K interface without developer tooling.", "不含开发者工具的 Project 4K 简洁界面。"],
    ["Project 4K interface without developer tooling", "不含开发者工具的 Project 4K 简洁界面"],
    ["The full developer experience.", "完整的开发者功能体验。"],
    ["The full developer experience", "完整的开发者功能体验"],
    ["Configure global allowed and denied resource permissions.", "配置全局允许和拒绝访问的资源权限。"],
    ["Configure global allowed and denied resource permissions", "配置全局允许和拒绝访问的资源权限"],
    ["Configure what the agent can do in local and remote conversations.", "配置智能体在本地和远程对话中可执行的操作权限。"],
    ["Configure what the agent can do in local and remote conversations", "配置智能体在本地和远程对话中可执行的操作权限"],
    ["Your agent's ability to execute commands is also controlled by enterprise security policies.", "您的智能体执行命令的权限同时受企业安全策略控制。"],
    ["Disabled by organization policy", "已被组织策略禁用"],
    ["Terminal sandbox is not supported in this environment", "当前环境不支持终端沙箱"],
    ["Permission Preset", "权限预设"],
    ["Permission Settings", "权限设置"],
    ["Permission Details", "权限详情"],
    ["Network Permissions", "网络权限"],
    ["Terminal & Tooling Permissions", "终端与工具权限"],
    ["This Computer", "本机"],
    ["Controls permissions for remote conversations.", "控制远程对话中的权限策略。"],
    ["Controls permissions for remote conversations", "控制远程对话中的权限策略"],
    ["Plan Review Policy", "计划审核策略"],
    ["Type / and select plan to have the agent generate a plan.", "输入 / 并选择 plan 即可让智能体生成实施计划。"],
    ["and select", "并选择"],
    ["to have the agent generate a plan.", "即可让智能体生成实施计划。"],
    ["to have the agent generate a plan", "即可让智能体生成实施计划"],
    ["Voice mode", "语音模式"],
    ["Voice Mode", "语音模式"],
    ["The voice used in Voice mode. Powered by Gemini Live.", "语音模式下使用的音色，由 Gemini Live 提供支持。"],
    ["The voice used in Voice mode. Powered by Gemini Live", "语音模式下使用的音色，由 Gemini Live 提供支持"],
    ["The voice Jetski speaks with.", "Jetski 说话时使用的音色。"],
    ["The voice Jetski speaks with", "Jetski 说话时使用的音色"],
    ["Input device for voice mode and dictation.", "用于语音模式和语音听写的输入设备。"],
    ["Input device for voice mode and dictation", "用于语音模式和语音听写的输入设备"],
    ["System default", "系统默认"],
    ["System Default", "系统默认"],
    ["How loud Antigravity's voice is.", "调整 Antigravity 语音播报的音量大小。"],
    ["How loud Antigravity's voice is", "调整 Antigravity 语音播报的音量大小"],
    ["How loud Jetski's voice is.", "调整 Jetski 语音播报的音量大小。"],
    ["Save audio recordings", "保存音频录音"],
    ["Only stored on your machine.", "仅存储在您的本地设备上。"],
    ["Delete all recordings?", "确定删除全部录音吗？"],
    ["Delete all", "全部删除"],
    ["No recordings", "暂无录音"],
    ["Powered by Gemini Live ·", "由 Gemini Live 提供支持 ·"],
    ["Powered by Gemini Live", "由 Gemini Live 提供支持"],
    ["You can change this in", "您可随时在"],
    ["later.", "中修改此选项。"],
    ["Clear and friendly", "清晰友好"],
    ["Confident and clear", "自信清晰"],
    ["Warm and engaging", "温暖富有感染力"],
    ["Warm and approachable", "温暖亲切"],
    ["Deep and velvety", "低沉柔和"],
    ["Light and precise", "轻快精准"],
    ["New Conversation Button", "新建对话按钮"],
    ["Which workspace the New Conversation button and keyboard shortcut start you in.", "设置点击“新建对话”按钮或使用快捷键时默认进入的工作区模式。"],
    ["New Workspace", "新建工作区"],
    ["No Project", "不使用项目"],
    ["Last Workspace", "上次使用的工作区"],
    ["Create a new workspace from your first message.", "根据您的首条消息自动创建新工作区。"],
    ["Start without a workspace, for general questions.", "不关联工作区直接开始对话，适用于常规提问。"],
    ["Reuse your last workspace.", "继续复用您上一次使用的工作区。"],
    ["Try out early-stage features before they ship. These may be changed or removed at any time. These features are experimental, and we make no guarantees about performance or functionality.", "提前体验尚未正式发布的早期功能。这些功能随时可能变更或移除；它们属于实验性特性，我们不对其性能或稳定性作任何保证。"],
    ["Contrast", "对比度"],
    ["Font Size", "字体大小"],
    ["System UI", "系统默认 (System UI)"],

    // === 2.31.2 自动化与定时任务空白态及管理 (Automations & Scheduled Tasks Empty State) ===
    ["No automations yet", "暂无自动化任务"],
    ["No scheduled tasks yet", "暂无定时任务"],
    ["Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here.", "按计划定时运行提示词，例如每天早晨汇总昨日代码改动。执行记录将在此显示。"],
    ["Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here", "按计划定时运行提示词，例如每天早晨汇总昨日代码改动。执行记录将在此显示"],
    ["Refresh all credentials", "刷新全部凭据"],
    ["Refreshing credentials...", "正在刷新凭据..."],
    ["Refreshed credentials for all automations.", "已刷新所有自动化的凭据。"],
    ["Failed to refresh credentials", "刷新凭据失败"],
    ["Creates a local automation that runs on this computer", "在本地计算机上创建并运行自动化任务"],
    ["No matching projects", "未找到匹配的项目"],
    ["No matching workspaces", "未找到匹配的工作区"],
    ["No remote projects", "未找到远程项目"],
    ["No remote workspaces", "未找到远程工作区"],
    ["No projects found", "未找到项目"],
    ["No workspaces found", "未找到工作区"],

    // === 2.33.0 新增: 浏览数据与按站点管理 Cookie、键位方案、SSH 远程、插件套装与智能体控制 ===
    ["Enable Browser Agent", "启用浏览器智能体"],
    ["Browsing Data", "浏览数据"],
    ["Clear history, cookies and site data from the built-in browser, or manage cookies for each site.", "清除内置浏览器的历史记录、Cookie 与站点数据，或按站点单独管理 Cookie。"],
    ["Choose what to clear from the built-in browser. It can't be undone.", "选择要从内置浏览器中清除的内容。此操作无法撤销。"],
    ["Browsing history", "浏览历史记录"],
    ["Cookies and other site data", "Cookie 及其他站点数据"],
    ["Cookies, site storage and cache. Signs you out of all sites in the built-in browser and reloads its open tabs.", "包含 Cookie、站点存储和缓存。清除后将退出内置浏览器中所有站点的登录状态并重新加载已打开的标签页。"],
    ["An agent is using the built-in browser. Clearing its data signs the agent out of sites and may interrupt its task.", "当前有智能体正在使用内置浏览器。清除数据将退出相关站点的登录状态，并可能中断其任务。"],
    ["Couldn't clear browsing data. Try again.", "无法清除浏览数据，请重试。"],
    ["Couldn't load cookies.", "无法加载 Cookie。"],
    ["No sites have cookies in the built-in browser.", "内置浏览器中暂无任何站点存储 Cookie。"],
    ["Cookies by Site", "按站点管理 Cookie"],
    ["Clear Browsing Data?", "确认清除浏览数据？"],
    ["Sites with cookies", "包含 Cookie 的站点"],
    ["Search sites...", "搜索站点..."],
    ["Keybinding Scheme", "键位映射方案"],
    ["VS Code Default", "VS Code 默认方案"],
    ["Antigravity (AGY) Style", "Antigravity (AGY) 风格"],
    ["Manage your keybinding scheme and customize shortcuts in VS Code.", "管理您的键位映射方案并在 VS Code 中自定义快捷键。"],
    ["Choose between non-colliding VS Code defaults or standalone Antigravity chords.", "在无冲突的 VS Code 默认键位或独立的 Antigravity 组合键之间进行选择。"],
    ["Customize Shortcuts", "自定义快捷键"],
    ["All active Antigravity shortcuts and user keybinding overrides are managed directly by VS Code.", "所有当前生效的 Antigravity 快捷键和用户自定义按键覆盖均直接由 VS Code 管理。"],
    ["Toggle Word Wrap", "切换自动换行"],
    ["Side Question Selection", "侧边栏追问选中内容"],
    ["Jump to Previous Prompt", "跳转到上一条提示词"],
    ["Jump to Next Prompt", "跳转到下一条提示词"],
    ["Connect to SSH Host…", "连接到 SSH 主机…"],
    ["Connect to SSH Host...", "连接到 SSH 主机..."],
    ["Stop SSH Server…", "停止 SSH 服务…"],
    ["Stop SSH Server...", "停止 SSH 服务..."],
    ["Switch to This Computer", "切换到本机"],
    ["Submit Prompt (Alternate to Enter)", "发送提示词（Enter 的备用快捷键）"],
    ["Enter always submits. This adds a second shortcut.", "按 Enter 始终发送。此项用于添加第二套备用快捷键。"],
    ["Pin / Unpin Conversation", "置顶 / 取消置顶会话"],
    ["Terminal: Select All", "终端：全选"],
    ["Open Keyboard Shortcuts", "打开快捷键指南"],
    ["SSH Host…", "SSH 主机…"],
    ["SSH Host...", "SSH 主机..."],
    ["SSH Config", "SSH 配置"],
    ["SSH Host", "SSH 主机"],
    ["SSH host", "SSH 主机"],
    ["Hidden hosts", "已隐藏的主机"],
    ["Remove from Recent", "从最近列表中移除"],
    ["Show Details", "显示详情"],
    ["System default app", "系统默认应用"],
    ["Failed to unarchive local project", "取消归档本地项目失败"],
    ["Failed to clone project locally", "在本地克隆项目失败"],
    ["Previous Worktrees", "历史工作树 (Worktrees)"],
    ["New Worktree", "新建工作树 (Worktree)"],
    ["Remote Projects", "远程项目"],
    ["Couldn't load your SSH hosts. You can still type one.", "无法加载您的 SSH 主机列表，您仍可手动输入主机地址。"],
    ["Couldn't load your SSH hosts", "无法加载您的 SSH 主机列表"],
    ["Resume comment draft", "恢复评论草稿"],
    ["Discard comment draft", "丢弃评论草稿"],
    ["The main conversation's input isn't available right now.", "主会话的输入框当前不可用。"],
    ["Insert into main conversation", "插入到主会话"],
    ["This side question isn't available in this conversation.", "此侧边追问在当前会话中不可用。"],
    ["Side Question", "侧边追问"],
    ["Response actions", "回复操作"],
    ["View MCP servers", "查看 MCP 服务"],
    ["MCP server error", "MCP 服务错误"],
    ["MCP error", "MCP 错误"],
    ["Voice dictation unavailable", "语音听写不可用"],
    ["Stop transcription", "停止语音转录"],
    ["Interrupt Agent", "中断智能体"],
    ["No longer available", "已不再可用"],
    ["Removed from the marketplace. Stays installed until you uninstall it.", "已从插件市场下架。在您手动卸载前仍将保持已安装状态。"],
    ["Installed separately", "单独安装"],
    ["Disabling or removing this bundle doesn't affect it.", "禁用或移除此插件套装不会对其产生影响。"],
    ["Review bundle before adding", "添加前预览套装内容"],
    ["Curated sets of plugins for common workflows and roles.", "针对常见工作流和角色精选的插件套装。"],
    ["No bundles available.", "暂无可用插件套装。"],
    ["Loading bundles...", "正在加载插件套装..."],
    ["Review contents", "预览内容"],
    ["Add anyway", "仍然添加"],
    ["Starting the conversation…", "正在启动会话…"],
    ["Starting the conversation...", "正在启动会话..."],
    ["Resolving link…", "正在解析链接…"],
    ["Resolving link...", "正在解析链接..."],
    ["Open on phone", "在手机上打开"],
    ["Open on another device", "在其他设备上打开"],
    ["Pick up this remote conversation on your phone or in any browser. Scan the QR code or open the link below.", "可在手机或任意浏览器中继续此远程会话。请扫描二维码或打开下方链接。"],
    ["Toggle Virtual Machine", "切换虚拟机"],
    ["Main Agent", "主智能体"],
    ["Pause this agent; it keeps its place and streams. Resume to continue.", "暂停此智能体；它将保留当前位置与输出流，恢复后可继续执行。"],
    ["Resume this agent where it paused", "从暂停处恢复此智能体"],
    ["Stop this agent", "停止此智能体"],
    ["Filter agents", "筛选智能体"],
    ["All agents", "全部智能体"],
    ["Stop all agents", "停止所有智能体"],
    ["No agent is working right now.", "当前没有正在运行的智能体。"],
    ["Remote Control Instances", "远程控制实例"],
    ["Text Selection", "文本选择"],
    ["Not signed in", "未登录"],
    ["Pull Requests", "拉取请求 (Pull Requests)"],
    ["Switch To", "切换至"],
    ["Use Default", "使用默认"],
    ["Access restricted", "访问受限"],
    ["Open in settings", "在设置中打开"],
    ["Session Summary", "会话摘要"],
    ["Last Prompt", "上一条提示词"],
    ["File Reads", "文件读取"],
    ["Couldn't search files", "无法搜索文件"],
    ["Failed to load some diffs", "部分差异对比加载失败"],
    ["Best of N Models", "Best of N 模型"],
    ["No models available", "暂无可用模型"],
    ["Loading models...", "正在加载模型..."],
    ["Orchestrator (Neon)", "智能调度 (Neon)"],
    ["Orchestrator (Argon)", "智能调度 (Argon)"],
    ["Orchestrator (Hydrogen)", "智能调度 (Hydrogen)"],
    ["Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used.", "由 Neon 主导，可将常规步骤分流给 Hydrogen 处理。保持同等的 Neon 级质量，同时消耗更少 Token。"],
    ["Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used", "由 Neon 主导，可将常规步骤分流给 Hydrogen 处理。保持同等的 Neon 级质量，同时消耗更少 Token"],

    // === 2.35.1 新增: Orchestrator 设置、语音听写语言、侧边栏/收件箱自定义、插件权限及 Sentence case 设置项 ===
    ["Orchestrator Settings", "智能调度设置"],
    ["Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.", "选择智能调度 (Orchestrator) 使用的模型组合。使用更强大、更智能的规划调度模型搭配更快速、低成本的执行模型，可在减少 Token 消耗的同时保持高质量输出。"],
    ["Model selection", "模型选择"],
    ["Default uses server-managed routing and Orchestrator quota. Custom pins specific models for orchestration and execution.", "“默认”使用服务端智能路由与智能调度配额；“自定义”可分别固定用于规划调度与执行任务的模型。"],
    ["Orchestrator model selection", "规划调度模型选择"],
    ["Orchestrator Model", "规划调度模型"],
    ["Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.", "负责规划任务、制定设计决策并审核最终结果，建议选择顶级旗舰模型。您也可以在模型菜单的 Orchestrator 行中为单次会话单独指定。"],
    ["Executor Model", "执行模型"],
    ["Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.", "负责执行具体计划：代码检索、编辑文件、构建与测试验证，建议选择更快、成本更低的模型。"],
    ["Default (Gemini Pro)", "默认 (Gemini Pro)"],
    ["Dictation languages", "语音听写语言"],
    ["Constrain voice dictation to selected languages in priority order. Leave empty to auto-detect.", "按优先级顺序限制语音听写识别的语言，留空则自动检测。"],
    ["Auto-detect (browser defaults)", "自动检测（浏览器默认）"],
    ["Selected dictation languages", "已选听写语言"],
    ["Search languages to add (e.g. English, Spanish, 中文, yue)...", "搜索要添加的语言（例如 English、Spanish、中文、yue）..."],
    ["Toggle language list", "展开/收起语言列表"],
    ["Dictation language options", "听写语言选项"],
    ["Available dictation languages", "可用听写语言"],
    ["Reset to auto", "重置为自动"],
    ["Revoke all", "全部撤销"],
    ["Allowed by you", "您已允许"],
    ["Included with plugin", "随插件附带"],
    ["These come with the plugin and can't be revoked.", "这些权限随插件内置提供，无法单独撤销。"],
    ["Plugin permissions", "插件权限"],
    ["Changes plugins can make without asking.", "插件无需询问即可执行的更改。"],
    ["Manage permissions", "管理权限"],
    ["No plugins available", "暂无可用插件"],
    ["Filter plugins", "筛选插件"],
    ["Customize Sidebar", "自定义侧边栏"],
    ["Inbox Mode", "收件箱模式"],
    ["Working Section", "工作分组"],
    ["Keep running conversations in a separate Working section instead of in the Inbox.", "将运行中的会话保留在独立的“运行中”分组，而不是混在收件箱中。"],
    ["Auto-Resolve", "自动归档 (Auto-Resolve)"],
    ["Move idle Inbox conversations to Resolved automatically after the selected time.", "在所选时间后自动将闲置的收件箱会话移至“已解决”。"],
    ["Show Automations", "显示自动化"],
    ["Show Plugins", "显示插件"],
    ["Show or Hide Plugins", "显示或隐藏插件"],
    ["Plugins Options", "插件选项"],
    ["Coordinators Options", "协调器选项"],
    ["Only Automations", "仅自动化"],
    ["Last Activity", "最近活动"],
    ["Manual Order", "手动排序"],
    ["Auto Pin", "自动置顶"],
    ["Needs Input", "等待输入"],
    ["Needs attention", "需要关注"],
    ["Archived Only", "仅已归档"],
    ["Unsent draft", "未发送草稿"],
    ["New agent", "新建智能体"],
    ["Personal agent running as you", "以您个人身份运行的智能体"],
    ["Shared agent for your team", "团队共享智能体"],
    ["For Me", "仅自己"],
    ["For My Team", "我的团队"],
    ["Cloud Conversation", "云端会话"],
    ["Cloud conversation", "云端会话"],
    ["Continue as a new conversation", "作为新会话继续"],
    ["Remove from Split", "从分屏移除"],
    ["Invite a Friend", "邀请好友"],
    ["Good Response", "优质回复"],
    ["User cancelled agent execution.", "用户已取消智能体执行。"],
    ["Fallback Summary Used", "已使用回退摘要"],
    ["Screen locked: agents can't use this Mac until you unlock it", "屏幕已锁定：在您解锁之前，智能体无法使用此 Mac"],
    ["Waiting for approval to grant administrator access", "正在等待批准授予管理员权限"],
    ["Failed to send queued message", "发送排队消息失败"],
    ["Type your own answer", "输入您的自定义回答"],
    ["New Remote Project", "新建远程项目"],
    ["Clone from Remote", "从远程克隆"],
    ["Clone from This Computer", "从本机克隆"],
    ["GitHub Repositories", "GitHub 仓库"],
    ["Search Hosts…", "搜索主机…"],
    ["Search Repositories…", "搜索仓库…"],
    ["Search by name or username", "按名称或用户名搜索"],
    ["Search identities", "搜索身份"],
    ["No matching identities", "未找到匹配的身份"],
    ["Matches this automation's active identity.", "匹配此自动化任务的当前活动身份。"],
    ["Self-watch target presets", "自监控目标预设"],
    ["Failed to create automation.", "创建自动化任务失败。"],
    ["New automation", "新建自动化任务"],
    ["Application Menu", "应用菜单"],
    ["Empty directory", "空目录"],
    ["No longer active", "已不再活跃"],
    ["Enter to send", "按 Enter 发送"],
    ["Choose which key sends a message in the chat composer.", "选择在对话输入框中用于发送消息的按键。"],
    ["Command setup script", "命令初始化脚本"],
    ["Enable terminal sandbox", "启用终端沙箱"],
    ["Terminal command auto execution", "终端命令自动执行策略"],
    ["Enable sounds for agent", "启用智能体提示音"],
    ["Enable notifications for agent", "启用智能体系统通知"],
    ["Conversation steps", "对话执行步骤"],
    ["Custom context menus", "自定义右键菜单"],
    ["Screen reader mode", "屏幕阅读器模式"],
    ["Conversation width", "对话面板显示宽度"],
    ["Terminal placement", "终端显示位置"],
    ["Markdown artifact width", "Markdown 产物文档宽度"],
    ["Context and quota indicator", "上下文与配额指示器"],
    ["Open links in", "在何处打开链接"],
    ["Download location", "下载位置"],
    ["Enable browser agent", "启用浏览器智能体"],
    ["Browser JavaScript execution policy", "浏览器 JavaScript 执行策略"],
    ["Include Jetski default customizations", "包含默认自定义扩展"],
    ["Prevent sleep", "防止系统休眠"],
    ["Keep in menu bar", "保持后台运行 (托盘)"],
    ["Automatic check for updates", "自动检查更新"],
    ["Default workspace VCS", "默认工作区版本控制 (VCS)"],
    ["Default Cog repository", "默认 Cog 仓库"],
    ["Default Cog branch / ref", "默认 Cog 分支 / 引用"],
    ["Sync JJ worktrees to head", "将 JJ 工作树同步至最新提交 (Head)"],
    ["Delete all Remote Agents data", "清除所有远程智能体数据"],
    ["Enable telemetry", "启用使用情况统计 (遥测)"],
    ["Marketing emails", "接收产品动态邮件"],
    ["Google One referral", "Google One 推荐"],
    ["Device name", "设备名称"],
    ["Browsing data", "浏览数据"],
    ["Browsing history", "浏览历史记录"],
    ["Browser actuation rules", "浏览器操作执行规则"],
    ["Operating system", "操作系统"],
    ["Host environment", "宿主环境"],
    ["User type", "用户类型"],
    ["File reads", "文件读取"],
    ["File writes", "文件写入"],
    ["Terminal commands", "终端命令执行"],
    ["Commands outside sandbox", "沙箱外命令执行"],
    ["File access rules", "文件访问规则"],
    ["Network access rules", "网络访问规则"],
    ["Tool permissions", "工具权限"],
    ["Enable sandbox mode", "启用沙箱模式"],
    ["Security preset", "安全策略预设"],
    ["Permission preset", "权限预设"],
    ["New conversation button", "新建对话按钮"],
    ["Build With Google plugins", "Google 官方插件扩展"],
    ["Manage hooks", "管理钩子 (Hooks)"],
    ["CitC workspace type", "CitC 工作区类型"],
    ["Enable AI credit overages", "启用 AI 积分超额扣费"],
    ["Font size", "字体大小"],
    ["Notification settings", "系统通知设置"],
    ["Add Context", "添加上下文"],
    ["Context Providers", "上下文提供程序"],
    ["Find last quarter's budget and share it with Alex", "查找上季度的预算表并分享给 Alex"],
    ["Move this week's design exports into the Launch folder", "将本周导出的设计稿移动到 Launch 文件夹"],
    ["Download the Q3 report as a PDF", "将第三季度 (Q3) 报告下载为 PDF"],

    // === 2.36.0 新增: 网络密钥与环境变量、设置全文搜索、Feed 动态信息流、线程操作与会话内查找 ===
    ["Network Secret", "网络密钥"],
    ["Environment Variable", "环境变量"],
    ["Code in the environment can read this value directly. Use Network Secrets for API keys instead.", "环境中的代码可直接读取此值；API 密钥等敏感凭据请改用网络密钥。"],
    ["Global (all projects)", "全局（所有项目）"],
    ["Paste .env entries", "粘贴 .env 条目"],
    ["Paste .env", "粘贴 .env"],
    ["Parse .env", "解析 .env"],
    ["Enter value (hidden after saving; multiline supported)", "输入值（保存后自动隐藏；支持多行文本）"],
    ["Saved securely. Secret values are hidden after saving.", "已安全保存。敏感密钥值在保存后已隐藏。"],
    ["Auth format", "认证格式"],
    ["Environment error", "环境错误"],
    ["Search settings", "搜索设置"],
    ["Settings search results", "设置搜索结果"],
    ["No matches on this page.", "当前页面暂无匹配项。"],
    ["No matching results", "未找到匹配结果"],
    ["Org required", "组织强制要求"],
    ["Org recommended", "组织推荐"],
    ["Organization prepaid wallet is empty", "组织预付余额已耗尽"],
    ["Missing a repository? Configure on GitHub", "缺少仓库？前往 GitHub 配置权限"],
    ["Attaching logs requires an email address", "附加日志需要填写电子邮箱地址"],
    ["We recommend attaching logs. Attaching logs will help the Antigravity team act on and prioritize your feedback.", "我们建议附带运行日志，以便 Antigravity 团队更快定位问题并优先处理您的反馈。"],
    ["Filter feed", "筛选动态"],
    ["Agents Options", "智能体选项"],
    ["Needs you", "需要您处理"],
    ["Input required", "等待用户输入"],
    ["Administrator access (UAC)", "管理员权限 (UAC)"],
    ["This chat's environment is paused", "当前对话的运行环境已暂停"],
    ["Environment paused", "运行环境已暂停"],
    ["Resume it to see its git changes.", "恢复运行环境后即可查看其 Git 变更。"],
    ["Hide from Sidebar", "从侧边栏隐藏"],
    ["Fork in Current Folder", "在当前文件夹创建分支会话"],
    ["Fork in New Git Worktree", "在新建 Git 工作树 (Worktree) 中分支"],
    ["Creates a git worktree of this repository, with a working copy of its own.", "为此仓库创建独立的 Git 工作树与工作副本。"],
    ["View plan", "查看计划"],
    ["Comment on plan", "对计划添加评论"],
    ["Review details", "查看审核详情"],
    ["Run now", "立即运行"],
    ["Parent thread", "父级对话线程"],
    ["Open parent conversation", "打开父会话"],
    ["Subagent worker", "子代理工作进程"],
    ["Full screen", "全屏查看"],
    ["Mark done", "标记为完成"],
    ["Run error", "运行错误"],
    ["Close details", "关闭详情"],
    ["Resize details panel", "调整详情面板宽度"],
    ["Sent as a quiet FYI (delivered on next turn without waking agent)", "作为静默提示发送（将在下一轮对话送达，不会立即唤醒智能体）"],
    ["Ask a side question without interrupting the main conversation", "在不打断主会话的前提下发起侧边追问"],
    ["Automatically pin conversations when you send a message. Unpin as needed to keep your Pinned list focused.", "在您发送消息时自动置顶会话；可随时取消置顶以保持列表精简。"],
    ["Browser is currently being operated by this conversation in another Hub window", "当前会话正在另一个 Hub 窗口中操控浏览器"],
    ["Previous (older) match (Shift+Enter)", "上一条（较早）匹配项 (Shift+Enter)"],
    ["Next (newer) match (Enter)", "下一条（较新）匹配项 (Enter)"],
    ["Close search (Esc)", "关闭搜索 (Esc)"],
    ["Close search", "关闭搜索"],
    ["Reply in Thread", "在线程中回复"],
    ["Reply in thread", "在线程中回复"],
    ["Add reaction", "添加表情回应"],
    ["Unread message", "未读消息"],
    ["Mention suggestions", "提及建议"],
    ["Switch mic", "切换麦克风"],
    ["Record Audio", "录制音频"],
    ["Conversation input", "对话输入框"],
    ["New Personal Agent", "新建个人智能体"],
    ["New Team Agent", "新建团队智能体"],
    ["Side Pane UI Available", "侧边栏面板界面可用"],
    ["No changes to review", "暂无可审核的变更"],
    ["No events recorded", "暂无事件记录"],
    ["Visited URLs and autocomplete suggestions.", "已访问的 URL 与自动补全建议。"],
    ["Arize API Key", "Arize API 密钥"],
    ["API key for Arize AX", "用于 Arize AX 的 API 密钥"],
    ["Environment URL", "环境 URL"],
    ["Your Dynatrace environment URL", "您的 Dynatrace 环境 URL"],
    ["Platform Token", "平台令牌 (Platform Token)"],
    ["Dynatrace API token", "Dynatrace API 令牌"],
    ["Meshy API Key", "Meshy API 密钥"],
    ["API key for Meshy 3D generation", "用于 Meshy 3D 生成的 API 密钥"],
    ["Failed to post voice frame", "发送语音帧失败"],
    ["Transport disposed", "传输连接已释放"],
    ["Malformed voice message payload", "语音消息负载格式错误"],

    // === 2.29.0 原生 WCV 内嵌浏览器、下载管理与 WebAuthn 通行密钥 ===
    ["Preparing download...", "正在准备下载..."],
    ["Preparing download…", "正在准备下载…"],
    ["Choose a Passkey", "选择通行密钥 (Passkey)"],
    ["Select a passkey account to continue:", "选择一个通行密钥账号以继续："],
    ["Open in Browser", "在浏览器中打开"],
    ["Open in browser", "在浏览器中打开"],
    ["Open in default browser", "在默认浏览器中打开"],
    ["Close tab", "关闭标签页"],
    ["New tab", "新建标签页"],
    ["Show in folder", "在文件夹中显示"],
    ["Open download folder", "打开下载文件夹"],
    ["Security State", "安全状态"],
    ["Secure connection", "安全连接"],
    ["Connection is not secure", "连接不安全"],
    ["Certificate error", "证书错误"],

    // === 2.23.0 新增: 聊天输入框快捷执行模式切换菜单 (Quick Execution Policy Switcher) ===
    ["Every command requires approval.", "所有命令均需手动审核批准。"],
    ["Every command requires approval", "所有命令均需手动审核批准"],
    ["Ask before sensitive operations.", "执行敏感操作前进行确认。"],
    ["Ask before sensitive operations", "执行敏感操作前进行确认"],
    ["Run all commands without restrictions.", "无限制自动执行所有命令。"],
    ["Run all commands without restrictions", "无限制自动执行所有命令"],
    ["Use Global Settings", "使用全局设置"],
    ["Use Global settings", "使用全局设置"],
    ["Use global settings", "使用全局设置"],
    ["Use Project Settings", "使用项目设置"],
    ["Use Project settings", "使用项目设置"],
    ["Use project settings", "使用项目设置"],
    ["Use Workspace Settings", "使用工作区设置"],
    ["Use Workspace settings", "使用工作区设置"],
    ["Use workspace settings", "使用工作区设置"],
    ["Use 全局设置", "使用全局设置"],
    ["Use 项目设置", "使用项目设置"],
    ["Use 工作区设置", "使用工作区设置"],
    ["Project Settings", "项目设置"],
    ["Project settings", "项目设置"],
    ["Global Settings", "全局设置"],
    ["Global settings", "全局设置"],
    ["Workspace Settings", "工作区设置"],
    ["Workspace settings", "工作区设置"],

    // === 2.22.0 新增模块 1: 自动化与定时任务系统 (Automations & Scheduled Tasks) ===
    ["You don't have any projects created. Please create a project first.", "您尚未创建任何项目，请先创建一个项目。"],
    ["Your changes were not saved. Please try again.", "您的更改未能保存，请重试。"],
    ["All automations run as Flash.", "所有自动化任务均使用 Flash 模型运行。"],
    ["All scheduled tasks run as Flash.", "所有定时任务均使用 Flash 模型运行。"],
    ["Enter a prompt for the agent to run...", "输入要让智能体执行的提示词..."],
    ["Prompt to execute on schedule...", "按计划定时执行的提示词..."],
    ["Prompt to run when triggered...", "触发时要执行的提示词..."],
    ["Cron expression e.g. 0 */6 * * *", "Cron 表达式，例如 0 */6 * * *"],
    ["Enter scheduled task name...", "输入定时任务名称..."],
    ["Enter automation name...", "输入自动化任务名称..."],
    ["No scheduled tasks matching your search", "未找到匹配的定时任务"],
    ["No automations matching your search", "未找到匹配的自动化任务"],
    ["No plugins matching your search", "未找到匹配的插件"],
    ["No scheduled tasks configured.", "暂未配置任何定时任务。"],
    ["No automations configured.", "暂未配置任何自动化任务。"],
    ["No plugins configured.", "暂未配置任何插件。"],
    ["Sidecar feature is not available.", "后台驻留服务 (Sidecar) 功能当前不可用。"],
    ["Multi-conversation view is not available", "多会话分屏视图当前不可用"],
    ["Search automations...", "搜索自动化任务..."],
    ["Search tasks...", "搜索任务..."],
    ["Search plugins...", "搜索插件..."],
    ["Create with Prompt", "使用提示词创建"],
    ["New Scheduled Task", "新建定时任务"],
    ["Add Scheduled Task", "添加定时任务"],
    ["Add scheduled task", "添加定时任务"],
    ["New Automation", "新建自动化任务"],
    ["Add Automation", "添加自动化任务"],
    ["Add automation", "添加自动化任务"],
    ["Automation saved", "自动化任务已保存"],
    ["Back to Automations", "返回自动化列表"],
    ["Back to Scheduled Tasks", "返回定时任务列表"],
    ["Edit automation title", "编辑自动化标题"],
    ["Edit task title", "编辑任务标题"],
    ["Open project settings", "打开项目设置"],
    ["No projects created", "暂未创建项目"],
    ["Select workspace", "选择工作区"],
    ["Time Trigger", "定时触发"],
    ["Event Trigger", "事件触发"],
    ["Trigger Type", "触发类型"],
    ["Select Day", "选择星期"],
    ["Select Hour", "选择时间"],
    ["Loading events...", "正在加载事件记录..."],
    ["No events recorded.", "暂无事件记录。"],
    ["Close Logs Modal", "关闭日志窗口"],
    ["Task Logs", "任务日志"],

    // === 2.22.0 新增模块 2: 自定义扩展 Token 预算占用分析 (Customizations Token Usage Breakdown) ===
    ["The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.", "下方明细展示了规则、技能与 MCP 等自定义扩展的 Token 占用情况。若超出预算上限，体积较大的规则将自动降级为文件路径指针，过大的自定义扩展将被自动排除在上下文之外。"],
    ["Rules and customization token budgets exceeded. Large rules are demoted to path pointers and large customizations are excluded from context.", "规则与自定义扩展 Token 预算均已超限。体积较大的规则已降级为文件路径指针，过大的自定义扩展已从上下文中自动排除。"],
    ["Customization token budget exceeded. Large customizations are excluded from context.", "自定义扩展 Token 预算已超限，体积较大的扩展已从上下文中自动排除。"],
    ["Rules token budget exceeded. Large rules are demoted to path pointers.", "规则 Token 预算已超限，体积较大的规则已降级为文件路径指针。"],
    ["There are no customizations enabled.", "当前未启用任何自定义扩展。"],
    ["Loading token usage...", "正在加载 Token 占用统计..."],
    ["No token data available.", "暂无可用的 Token 统计数据。"],
    ["Other Customizations", "其他自定义扩展"],
    ["Other 自定义扩展", "其他自定义扩展"],
    ["Context usage", "上下文 Token 占用"],
    ["Hide breakdown", "收起明细"],
    ["Hide tools", "收起工具"],

    // === 2.22.0 新增模块 3: 自定义扩展与插件商城页 (Customizations Marketplace & Google Workspace / Build with Google) ===
    ["This plugin provides a specialized suite of skills for data engineers and database practitioners working on Google Cloud. It acts as an expert assistant, allowing you to use natural language prompts in your preferred coding agent to architect complex data pipelines, transform data with dbt, write Spark and BigQuery SQL notebooks, and orchestrate end-to-end workflows across GCP's data ecosystem.", "专为 Google Cloud 数据工程师与数据库开发者打造的专业技能套件。支持通过自然语言提示词构建复杂数据管道、使用 dbt 转换数据、编写 Spark 与 BigQuery SQL 笔记本，并编排 GCP 数据生态端到端工作流。"],
    ["Official plugin for Dart and Flutter that installs Flutter/Dart Skills, Rules, Custom Agents, and Dart MCP server for building natively compiled, visually stunning applications for mobile, web, desktop, and embedded devices from a single codebase", "Dart 与 Flutter 官方插件，内置 Flutter/Dart 技能、规则、自定义智能体与 Dart MCP 服务，助您从单一代码库构建覆盖移动端、Web、桌面与嵌入式设备的原生精美应用。"],
    ["Official plugin for Dart 与 Flutter that installs Flutter/Dart Skills, Rules, Custom Agents, and Dart MCP server for building natively compiled, visually stunning applications for mobile, web, desktop, and embedded devices from a single codebase", "Dart 与 Flutter 官方插件，内置 Flutter/Dart 技能、规则、自定义智能体与 Dart MCP 服务，助您从单一代码库构建覆盖移动端、Web、桌面与嵌入式设备的原生精美应用。"],
    ["Build applications with the Gemini Interactions API and Live API, including text, image, video, and speech generation, managed agents, and real-time multimodal streaming.", "使用 Gemini Interactions API 与 Live API 构建应用，支持文本、图像、视频与语音生成、托管智能体以及实时多模态流式传输。"],
    ["Search and retrieve official documentation across Google Cloud, Gemini, Android, Firebase, Flutter, and Web. Requires Google Cloud credentials (ADC) or an API key.", "跨 Google Cloud、Gemini、Android、Firebase、Flutter 与 Web 搜索并检索官方开发者文档（需配置 Google Cloud ADC 凭据或 API 密钥）。"],
    ["Bundles will let you download a whole group of user-defined plugins at once, instead of installing them one at a time. They are not here yet.", "插件套装支持一次性批量下载整组自定义插件，无需逐个安装。该功能即将上线，敬请期待。"],
    ["Services this plugin connects to on your behalf. Credentials stay on this machine and are only sent to the domains listed.", "此插件代表您连接的外部服务。凭据仅保存在本机，且只会发送至所列出的域名。"],
    ["Prototype, build & run modern apps that users love with Firebase's backend, AI, and operational infrastructure.", "借助 Firebase 的后端、AI 与运维基础设施，快速设计原型、构建并运行用户喜爱的现代化应用。"],
    ["Reliable automation, in-depth debugging, and performance analysis in Chrome using Chrome DevTools and Puppeteer", "使用 Chrome 开发者工具与 Puppeteer 在 Chrome 中实现可靠的自动化测试、深度调试与性能分析。"],
    ["Install this plugin to see the commands it adds, along with its skills, agents and MCP servers.", "安装此插件以查看其提供的斜杠命令、技能、子代理与 MCP 服务。"],
    ["This is a preview of the plugin's source. Nothing below is active until you install it.", "当前为插件源码预览模式，安装插件前下方各项扩展尚未激活。"],
    ["This plugin is disabled, so nothing shown below is active. Enable it above to use it.", "此插件当前处于禁用状态，请点击上方按钮启用后使用。"],
    ["Build on Google's developer platforms, including Android, Chrome, Gemini, and Google Cloud.", "基于 Google 开发者平台构建应用，涵盖 Android、Chrome、Gemini 与 Google Cloud。"],
    ["Build on Google\u2019s developer platforms, including Android, Chrome, Gemini, and Google Cloud.", "基于 Google 开发者平台构建应用，涵盖 Android、Chrome、Gemini 与 Google Cloud。"],
    ["Connect to Google Workspace, including Docs, Sheets, Slides, Drive, and Calendar.", "连接 Google Workspace 办公套件，涵盖文档 (Docs)、表格 (Sheets)、幻灯片 (Slides)、云端硬盘 (Drive) 与日历 (Calendar)。"],
    ["This plugin requires authentication before the agent can use its tools.", "此插件需要先完成身份认证，智能体才能调用其工具。"],
    ["These servers need you to sign in before the agent can use their tools.", "这些服务需要您先完成登录，智能体才能调用其工具。"],
    ["This server needs you to sign in before the agent can use its tools.", "此服务需要您先完成登录，智能体才能调用其工具。"],
    ["Keep your coding agent up to date with the latest web best practices.", "让您的编程智能体始终掌握最新的现代 Web 开发最佳实践。"],
    ["Please fill out all required argument values before continuing.", "请先填写所有必填参数后再继续。"],
    ["This extension has no declared permissions requiring user input.", "此扩展没有需要用户输入的声明权限。"],
    ["Using the Google Antigravity Python SDK to build AI agents", "使用 Google Antigravity Python SDK 构建与编排 AI 智能体。"],
    ["Integration skill and tools for Google Maps Platform APIs", "适用于 Google Maps 平台 API 的集成技能与开发工具包。"],
    ["Integration skill and tools for Google Maps 平台 APIs", "适用于 Google Maps 平台 API 的集成技能与开发工具包。"],
    ["Core tools and knowledge required to develop for Android", "进行 Android 应用开发所需的核心命令行工具与官方知识库。"],
    ["Curated collection of agent skills for science tasks.", "专为科学研究与计算任务打造的精选智能体技能合集。"],
    ["Check availability, schedule events, and RSVP.", "查询日程空闲状态、安排会议活动并回复邀请 (RSVP)。"],
    ["Find skills, agents, and more in the Marketplace.", "在插件市场中探索技能、智能体与更多扩展。"],
    ["Failed to load more plugins. Please try again.", "加载更多插件失败，请重试。"],
    ["Failed to resolve permissions. Please try again.", "解析权限失败，请重试。"],
    ["Failed to update permissions. Please try again.", "更新权限失败，请重试。"],
    ["Search, upload, download, and share files.", "搜索、上传、下载和共享云端硬盘文件。"],
    ["Failed to load plugins. Please try again.", "加载插件列表失败，请重试。"],
    ["Failed to load plugin. Please try again.", "加载插件详情失败，请重试。"],
    ["No plugins available in the marketplace.", "插件市场中暂无可用插件。"],
    ["Read, edit, and export presentations.", "读取、编辑和导出 Google 幻灯片演示文稿。"],
    ["Read, write, and format spreadsheets.", "读取、编写和格式化 Google 电子表格。"],
    ["Waiting for you to finish signing in\u2026", "正在等待您完成登录..."],
    ["Waiting for you to finish signing in...", "正在等待您完成登录..."],
    ["No skills or rules match this filter.", "没有符合当前筛选条件的技能或规则。"],
    ["No customizations match your search.", "没有匹配搜索条件的自定义扩展。"],
    ["This plugin was force disabled.", "此插件已被强制禁用。"],
    ["No plugins match your search.", "没有匹配搜索条件的插件。"],
    ["Loading installed plugins...", "正在加载已安装插件..."],
    ["Loading available plugins...", "正在加载可用插件..."],
    ["Loading customizations...", "正在加载自定义扩展..."],
    ["Plugin Bundles Coming Soon", "插件套装即将推出"],
    ["Read, draft, and edit docs.", "读取、起草和编辑 Google 文档。"],
    ["Search customizations...", "搜索自定义扩展与插件..."],
    ["No matching plugins found.", "未找到匹配的插件。"],
    ["No description available.", "暂无描述信息。"],
    ["No skills or rules yet.", "暂无技能或规则。"],
    ["Browse the Marketplace", "浏览插件市场"],
    ["Bundled With the App", "随应用内置"],
    ["Found in This Workspace", "在当前工作区中发现"],
    ["Listed in Your Config", "在您的配置中列出"],
    ["Enable Recommended Skills", "启用推荐技能"],
    ["Skills and Rules Settings", "技能与规则设置"],
    ["Set up authentication", "配置身份认证"],
    ["No custom agents yet.", "暂无自定义智能体。"],
    ["No plugins available.", "暂无可用插件。"],
    ["Copy Config File Path", "复制配置文件路径"],
    ["Reopen sign-in page", "重新打开登录页面"],
    ["Signed-in accounts", "已登录的账户"],
    ["Configured servers", "已配置的服务"],
    ["Unnamed MCP Server", "未命名 MCP 服务"],
    ["No folder selected", "未选择文件夹"],
    ["Account connected.", "账户已连接。"],
    ["Loading plugin...", "正在加载插件..."],
    ["See more results", "查看更多结果"],
    ["Restart sign-in", "重新发起登录"],
    ["Save & Continue", "保存并继续"],
    ["Confirm & Save", "确认并保存"],
    ["Setup required", "需要配置"],
    ["Skills & Rules", "技能与规则"],
    ["Add MCP Server", "添加 MCP 服务"],
    ["Needs re-auth", "需要重新授权"],
    ["Target Tools:", "目标工具："],
    ["UI Extensions", "界面扩展 (UI Extensions)"],
    ["UI extensions", "界面扩展 (UI Extensions)"],
    ["UI Plugins", "界面插件 (UI Plugins)"],

    // === 2.22.0 新增: 原生右键上下文菜单 (Native Context Menu) 与拖拽操作 ===
    ["Reveal in File Explorer", "在文件资源管理器中显示"],
    ["Reveal in Finder", "在访达 (Finder) 中显示"],
    ["Reveal in File Manager", "在文件管理器中显示"],
    ["Open in Integrated Terminal", "在集成终端中打开"],
    ["Open in Terminal", "在终端中打开"],
    ["Open in Antigravity IDE", "在 Antigravity IDE 中打开"],
    ["Copy Relative Path", "复制相对路径"],
    ["Copy Path", "复制路径"],
    ["Inspect Element", "检查元素"],
    ["Mark as Unread", "标为未读"],
    ["Mark as Read", "标为已读"],
    ["Pin Conversation", "置顶会话"],
    ["Unpin Conversation", "取消置顶会话"],
    ["Archive Conversation", "归档会话"],
    ["Unarchive Conversation", "取消归档会话"],
    ["Duplicate Conversation", "复制会话"],
    ["Rename Conversation", "重命名会话"],
    ["Select All", "全选"],

    // === 2.18.1 新增: 系统托盘 (System Tray) 与退出二次确认 ===
    ["No agents running", "没有正在运行的智能体"],
    ["agent running", "个智能体正在运行"],
    ["agents running", "个智能体正在运行"],
    ["Confirm Quit", "确认退出"],
    ["Are you sure you want to quit?", "您确定要退出吗？"],
    ["There may be agents or background tasks running.", "当前可能有正在运行的智能体或后台任务。"],
    ["There may be agents or background tasks running", "当前可能有正在运行的智能体或后台任务"],

    // === 2.17.0 新增: WSL 原生集成与启动 Splash ===
    ["Connect to WSL", "连接到 WSL"],
    ["Reopen Locally", "在本地重新打开"],
    ["Setting up WSL:", "正在配置 WSL 环境："],
    ["Setting up WSL", "正在配置 WSL 环境"],
    ["WSL Distros", "WSL 发行版"],
    ["WSL Distro", "WSL 发行版"],

    // === 智能体设置与权限策略 (Agent Settings & Permissions - 用户重点反馈) ===
    ["Controls the actions the agent can take.", "控制智能体可以执行的操作范围。"],
    ["Outside of folders file access policy", "工作目录外文件访问策略"],
    ["Configures how the agent tries to access files outside of its working folders.", "配置智能体尝试访问其工作目录之外的文件时的处理策略。"],
    ["Terminal Command Auto Execution Policy", "终端命令自动执行策略"],
    ["Terminal Command Auto Execution", "终端命令自动执行策略"],
    ["Terminal Command Execution Policy", "终端命令执行策略"],
    ["Terminal Command Execution", "终端命令执行策略"],
    ["Terminal Command Auto", "终端命令自动执行"],
    ["Controls whether terminal commands require your approval before running.", "控制运行终端命令前是否需要您的审核与批准。"],
    ["Whether the agent asks you to review its documents.", "智能体生成或修改产物文档时是否请求您审核。"],
    ["Modify permissions for file, terminal, and MCP tools.", "修改文件、终端以及 MCP 工具的权限。"],
    ["Require review", "需要审核"],
    ["Always Allow", "始终允许"],
    ["active conversations.", "个活动会话。"],
    ["active conversations", "个活动会话"],
    ["active conversation", "个活动会话"],
    ["Learn more about Fast Mode", "了解更多关于 极速模式"],
    ["Learn more about Planning Mode", "了解更多关于 规划模式"],
    ["Learn more about Task Mode", "了解更多关于 任务模式"],
    ["Policy Presets", "策略预设"],

    // === 2.14.0 新增: 沙箱模式 (Sandbox Mode) ===
    ["Enable Sandbox Mode (Preview)", "启用沙箱模式（预览）"],
    ["Enable Sandbox Mode", "启用沙箱模式"],
    ["Sandbox Mode (Preview)", "沙箱模式（预览）"],
    ["Sandbox Mode", "沙箱模式"],
    ["Restricts agent tools to a secure, isolated local sandbox.", "将智能体工具限制在安全、隔离的本地沙箱环境中。"],
    ["Restricts agent tools to a secure, isolated local sandbox", "将智能体工具限制在安全、隔离的本地沙箱环境中"],
    ["Restricts agent tools to a secure, isolated sandbox.", "将智能体工具限制在安全、隔离的沙箱环境中。"],
    ["Restricts agent tools to a secure, isolated sandbox", "将智能体工具限制在安全、隔离的沙箱环境中"],
    ["secure, isolated local sandbox", "安全、隔离的本地沙箱"],
    ["isolated local sandbox", "隔离的本地沙箱"],
    ["local sandbox", "本地沙箱"],
    ["Terminal Sandboxing", "终端沙箱机制"],
    ["Terminal sandboxing per project", "针对每个项目的终端沙箱机制"],

    // === 2.12.2 Hotfix 3 用户新截图针对性深度补齐 ===
    // 1. 规则与热重载 (Rules & Hot Reload - 图 1)
    ["Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/.", "编辑 lib/ 目录下的 .dart 文件时，主动连接正在运行的 Dart/Flutter 应用并触发热重载或热重启。"],
    ["Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/", "编辑 lib/ 目录下的 .dart 文件时，主动连接正在运行的 Dart/Flutter 应用并触发热重载或热重启"],
    ["Proactively connect to apps and hot reload", "主动连接正在运行的应用并执行热重载"],
    ["Proactively connect to running Dart/Flutter apps", "主动连接正在运行的 Dart/Flutter 应用"],
    ["trigger hot reload or hot restart upon editing .dart files under lib/.", "在编辑 lib/ 目录下的 .dart 文件时触发热重载或热重启。"],
    ["trigger hot reload or hot restart upon editing .dart files under lib/", "在编辑 lib/ 目录下的 .dart 文件时触发热重载或热重启"],
    ["trigger hot reload or hot restart", "触发热重载或热重启"],
    ["hot reload or hot restart", "热重载或热重启"],
    ["hot reload", "热重载"],
    ["hot restart", "热重启"],

    // 2. 项目文件夹与权限设置 (Project Folders - 图 2)
    ["Manage project folders, agent settings, and permissions.", "管理项目文件夹、智能体设置及权限。"],
    ["Manage project folders, agent settings, and permissions", "管理项目文件夹、智能体设置及权限"],
    ["Manage project folders", "管理项目文件夹"],
    ["agent settings, and permissions", "智能体设置及权限"],
    ["Folders", "文件夹"],

    // 3. 浏览器子代理与执行策略 (Browser Subagent & Javascript Policy - 图 3)
    ["Configure the browser subagent. It requires Google Chrome to be installed. Type /browser in chat to use it.", "配置浏览器子代理。需要安装 Google Chrome。在对话输入框中输入 /browser 即可唤起浏览器子代理。"],
    ["Configure the browser subagent. It requires Google Chrome to be installed.", "配置浏览器子代理。需要安装 Google Chrome。"],
    ["Configure the browser subagent.", "配置浏览器子代理。"],
    ["Configure the browser subagent", "配置浏览器子代理"],
    ["It requires Google Chrome to be installed.", "需要安装 Google Chrome。"],
    ["It requires Google Chrome to be installed", "需要安装 Google Chrome"],
    ["Google Chrome to be installed", "安装 Google Chrome"],
    ["Block all browser JavaScript execution.", "阻止所有浏览器 JavaScript 执行。"],
    ["Block all browser JavaScript execution", "阻止所有浏览器 JavaScript 执行"],
    ["Prompt for approval before running browser scripts.", "运行浏览器脚本前提示审核与批准。"],
    ["Prompt for approval before running browser scripts", "运行浏览器脚本前提示审核与批准"],
    ["Allow full browser script execution without prompting.", "允许完整执行浏览器脚本且无需提示。"],
    ["Allow full browser script execution without prompting", "允许完整执行浏览器脚本且无需提示"],
    ["Browser Javascript Execution Policy", "浏览器 Javascript 执行策略"],
    ["Browser Javascript Policy", "浏览器 Javascript 执行策略"],
    ["Browser Actuation Rules", "浏览器操作执行规则"],
    ["Browser Actuation Permissions", "浏览器操作执行权限"],
    ["Browser Settings", "浏览器设置"],

    // 4. Flutter 技能多行换行与复杂引号兼容补全 (图 5)
    ["Replace the usage of `expect` and similar functions from `package:matcher` to `package:checks` equivalents.", "将测试中的 expect 及 package:matcher 相关断言函数替换为现代 package:checks 等效项。"],
    ["Replace the usage of `expect` and similar functions from `package:matcher`\nto `package:checks` equivalents.", "将测试中的 expect 及 package:matcher 相关断言函数替换为现代 package:checks 等效项。"],
    ["Replace the usage of expect and similar functions from package:matcher to package:checks equivalents.", "将测试中的 expect 及 package:matcher 相关断言函数替换为现代 package:checks 等效项。"],
    ["Replace the usage of `expect` and similar functions from `package:matcher`", "将测试中的 expect 及 package:matcher 相关断言函数"],
    ["Replace the usage of `expect` and similar functions", "将 expect 及类似断言函数"],
    ["from `package:matcher` to `package:checks` equivalents.", "从 package:matcher 替换为现代 package:checks 等效项。"],
    ["from `package:matcher` to `package:checks` equivalents", "从 package:matcher 替换为现代 package:checks 等效项"],
    ["to `package:checks` equivalents.", "替换为现代 package:checks 等效项。"],
    ["to `package:checks` equivalents", "替换为现代 package:checks 等效项"],
    ["Guides agents in compiling and packaging C/C++ source code into dynamic or static libraries (Code Assets) using Dart's Native Assets hook system (via hook/build.dart and hook/link.dart utilizing package:hooks and package:native_toolchain_c). Use when a user asks to: 'setup native assets', 'compile C/C++ source code', 'bundle dynamic libraries', 'build native C code', 'link native assets', 'implement build.dart or link.dart hooks', or 'integrate C/C++ interop in Dart/Flutter'. Helps agents avoid manual toolchain orchestration and configures secure hash-validated binary downloads or advanced linker tree-shaking with package:record_use mapping.", "指导智能体使用 Dart 原生资产 (Native Assets) 钩子系统将 C/C++ 源码编译并打包为动态或静态库。当要求配置或链接原生资产、编译 C/C++ 代码、或在 Dart/Flutter 中集成 C/C++ 互操作时使用。"],
    ["Rules and formatting guidelines for writing Dart /// API documentation and doc comments. Use when documenting Dart code, writing doc comments for any Dart declaration (libraries, classes, methods, variables, etc.), or when instructed to follow the Effective Dart documentation guidelines.", "编写 Dart /// API 文档与注释的规范与格式指南。在为 Dart 代码编写文档注释（库、类、方法、变量等）或遵循 Effective Dart 文档准则时使用。"],

    // === 用户截图实测深度汉化补充 (2.12.2 Hotfix 2) ===
    // 1. Google Maps Platform 长描述与片段
    ["Build and prototype location-aware applications with Google Maps Platform. Integrate interactive maps, search and inspect Places details, calculate optimal routes.", "使用 Google Maps Platform 构建与设计基于地理位置的原型应用。集成交互式地图、搜索与查看地点详情、计算最优路径。"],
    ["Build and prototype location-aware applications with Google Maps Platform. Integrate interactive maps, search and inspect Places details, calculate optimal...", "使用 Google Maps Platform 构建与设计基于地理位置的原型应用。集成交互式地图、搜索与查看地点详情、计算最优路径等..."],
    ["Build and prototype location-aware applications with Google Maps Platform.", "使用 Google Maps Platform 构建与设计基于地理位置的原型应用。"],
    ["Integrate interactive maps, search and inspect Places details, calculate optimal routes.", "集成交互式地图、搜索与查看地点详情、计算最优路径。"],
    ["Integrate interactive maps, search and inspect Places details, calculate optimal routes", "集成交互式地图、搜索与查看地点详情、计算最优路径"],
    ["Integrate interactive maps, search and inspect Places details, calculate optimal...", "集成交互式地图、搜索与查看地点详情、计算最优路径等..."],
    ["Integrate interactive maps", "集成交互式地图"],
    ["search and inspect Places details", "搜索与查看地点详情"],
    ["calculate optimal routes", "计算最优路径"],
    ["location-aware applications", "基于地理位置的应用"],

    // 2. Gemini API 完整描述、截断与原子子短语
    ["Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and real-time audio/video.", "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体以及实时音视频等能力。"],
    ["Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and real-...", "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体以及实时音视频等能力..."],
    ["Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and real...", "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体以及实时音视频等能力..."],
    ["Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and real-time streaming.", "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体与实时流。"],
    ["Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and...", "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体等功能。"],
    ["text generation, multi-turn chat, streaming, function calling, managed agents, and real-time audio/video", "文本生成、多轮对话、流式传输、函数调用、托管智能体以及实时音视频"],
    ["text generation, multi-turn chat, streaming, function calling, managed agents, and real-", "文本生成、多轮对话、流式传输、函数调用、托管智能体与实时音视频..."],
    ["text generation, multi-turn chat, streaming, function calling, managed agents", "文本生成、多轮对话、流式传输、函数调用与托管智能体"],
    ["real-time audio/video", "实时音视频"],
    ["real-time audio", "实时音频"],
    ["real-time video", "实时视频"],
    ["text generation", "文本生成"],
    ["multi-turn chat", "多轮对话"],
    ["function calling", "函数调用"],
    ["managed agents", "托管智能体"],

    // 3. 本地权限 (Local Permissions) 与工作区说明
    ["Local Permissions", "本地权限"],
    ["Global Permissions", "全局权限"],
    ["Workspace Permissions", "工作区权限"],
    ["Also includes global settings when working in this project. Learn more.", "在当前项目中工作时，同时继承并应用全局设置。了解更多。"],
    ["Also includes global settings when working in this project.", "在当前项目中工作时，同时继承并应用全局设置。"],
    ["Also includes global settings when working in this project", "在当前项目中工作时，同时继承并应用全局设置"],
    ["Also includes global settings when working", "在当前项目中工作时，同时继承并应用全局设置"],
    ["Also includes global settings", "同时继承并应用全局设置"],
    ["when working in this project", "在当前项目中工作时"],
    ["global settings when working", "全局设置（在当前项目中工作时）"],
    ["global settings", "全局设置"],

    // 4. 继承设置 (Inherit Settings) 与下拉菜单
    ["Inherit General Settings", "继承全局常规设置"],
    ["Inherit General", "继承常规设置"],
    ["Inherit Global Settings", "继承全局设置"],
    ["Inherit Workspace Settings", "继承工作区设置"],
    ["Inherits your General Settings settings when working in this project.", "在当前项目中工作时，直接继承并沿用您的全局常规设置。"],
    ["Inherits your General Settings settings when working in this project", "在当前项目中工作时，直接继承并沿用您的全局常规设置"],
    ["Inherits your General settings when working in this project.", "在当前项目中工作时，直接继承并沿用您的全局常规设置。"],
    ["Inherits your General settings when working in this project", "在当前项目中工作时，直接继承并沿用您的全局常规设置"],
    ["Inherits your Global settings when working in this project.", "在当前项目中工作时，直接继承并沿用您的全局设置。"],
    ["Inherits your Global settings when working in this project", "在当前项目中工作时，直接继承并沿用您的全局设置"],
    ["Inherits your General Settings settings", "继承您的全局常规设置"],
    ["Inherits your General settings", "继承您的常规设置"],
    ["Inherits your 常规设置 settings when working （仅当前项目）", "在当前项目中工作时，直接继承并沿用您的全局常规设置"],
    ["Inherits your 常规设置 settings when working （仅当前项目） .", "在当前项目中工作时，直接继承并沿用您的全局常规设置。"],
    ["Inherits your 常规设置 settings when working", "在当前项目中工作时，直接继承并沿用您的常规设置"],
    ["Inherits your 常规设置 settings", "继承您的常规设置"],
    ["Inherit 常规设置", "继承常规设置"],
    ["Inherit Global Settings", "继承全局设置"],
    ["Inherit Global", "继承全局设置"],
    ["Inherit Workspace Settings", "继承工作区设置"],
    ["Inherit Workspace", "继承工作区设置"],
    ["Inherits your", "继承您的"],
    ["Inherit", "继承"],
    ["Enabled", "已启用"],

    // 5. 插件标题
    ["Dart and Flutter", "Dart 与 Flutter"],
    ["Google Maps Platform", "Google Maps 平台"],
    // 2.12.2 新增 IDE 分拆引导与硬件设置
    ["Welcome to the new Antigravity!", "欢迎体验全新的 Antigravity！"],
    ["Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named Antigravity IDE.", "Antigravity 现已全面重塑，以智能体为第一核心并赋予全新能力。如果您仍需要代码编辑器，可下载独立的“Antigravity IDE”伴侣应用。"],
    ["Download the Antigravity IDE", "下载 Antigravity IDE"],
    ["Explore the new Antigravity", "开始探索全新 Antigravity"],
    ["Setting up…", "正在配置…"],
    ["Keep Computer Awake", "保持电脑清醒（防止休眠）"],
    ["Prevent the computer from going to sleep while tasks are running.", "在任务运行期间防止计算机进入睡眠状态。"],
    ["Antigravity IDE", "Antigravity IDE"],
    // 2.11.0 新增高级设置与自动更新
    ["Automatic Check for Updates", "自动检查更新"],
    ["Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.", "当有新版本可用时，自动提示您重启应用完成更新。关闭后，您可以通过应用菜单手动检查更新。"],
    ["Automatically prompt you to restart the app when a new update is available.", "当有新版本可用时，自动提示您重启应用完成更新。"],
    ["When disabled, you can check for updates manually from the app menu.", "关闭后，您可以通过应用菜单手动检查更新。"],
    ["Check for Updates", "检查更新"],
    ["Advanced Settings", "高级设置"],

    // 权限与命令执行确认对话框 (交互式 Permission Modal)
    ["Allow running this command?", "允许运行此命令吗？"],
    ["Allow reading this file?", "允许读取此文件吗？"],
    ["Allow writing to this file?", "允许写入此文件吗？"],
    ["Allow editing this file?", "允许编辑此文件吗？"],
    ["Yes, allow this time", "允许，仅本次允许"],
    ["No (tell the agent what to do instead)", "拒绝（告诉智能体改做什么）"],
    ["tell the agent what to do instead", "告诉智能体改做什么"],
    ["in this conversation", "（仅当前会话）"],
    ["in this project", "（仅当前项目）"],
    ["Yes, and always allow", "允许，并始终允许"],

    // 会话与项目删除确认对话框 (Delete Confirmation Modals)
    ["Are you sure you want to delete this conversation? This action cannot be undone.", "您确定要删除此会话吗？此操作无法撤销。"],
    ["Are you sure you want to delete this conversation?", "您确定要删除此会话吗？"],
    ["This action cannot be undone.", "此操作无法撤销。"],
    ["This action cannot be undone", "此操作无法撤销"],
    ["Delete Conversation", "删除会话"],
    ["Delete conversation", "删除会话"],
    ["Are you sure you want to delete this project? This action cannot be undone.", "您确定要删除此项目吗？此操作无法撤销。"],
    ["Are you sure you want to delete this project?", "您确定要删除此项目吗？"],
    ["Are you sure you want to delete this task? This action cannot be undone.", "您确定要删除此任务吗？此操作无法撤销。"],
    ["Are you sure you want to delete this task?", "您确定要删除此任务吗？"],
    ["Are you sure you want to delete this artifact? This action cannot be undone.", "您确定要删除此产物文档吗？此操作无法撤销。"],
    ["Are you sure you want to delete this artifact?", "您确定要删除此产物文档吗？"],

    // === 智能体运行错误提示横幅 (Agent Terminated Banner) ===
    ["Agent terminated due to error", "智能体因错误而终止"],
    ["You can prompt the model to try again or start a new conversation if the error persists.", "您可以提示模型重试，若错误持续存在，请开启新会话。"],
    ["You can prompt the model to try again or start a new conversation if the error persists", "您可以提示模型重试，若错误持续存在，请开启新会话"],
    ["See our troubleshooting guide for more help.", "查看我们的 故障排除指南 获取更多帮助。"],
    ["See our troubleshooting guide for more help", "查看我们的 故障排除指南 获取更多帮助"],
    ["See our troubleshooting_guide for more help.", "查看我们的 故障排除指南 获取更多帮助。"],
    ["See our troubleshooting_guide for more help", "查看我们的 故障排除指南 获取更多帮助"],
    ["troubleshooting guide", "故障排除指南"],
    ["troubleshooting_guide", "故障排除指南"],
    ["for more help.", "获取更多帮助。"],
    ["for more help", "获取更多帮助"],
    ["See our", "查看我们的"],
    ["Copy debug info", "复制调试信息"],
    ["Copy Debug Info", "复制调试信息"],

    // === 窗口与编辑器分屏菜单 (Window & Split Menu) ===
    ["Split Right", "向右分屏"],
    ["Split Down", "向下分屏"],
    ["Split Left", "向左分屏"],
    ["Split Up", "向上分屏"],
    ["Replace With New", "替换为新建"],
    ["Replace with New", "替换为新建"],
    ["Replace with new", "替换为新建"],
    ["Split", "分屏"],

    // Custom Agents & Plugins & MCP Empty State
    ["Custom Agents", "自定义代理"],
    ["Expert at reviewing Flutter code for accessibility (a11y) issues. Invoke this agent to perform an a11y review of a codebase, pending changes, or PR.", "擅长审查 Flutter 代码中的无障碍 (a11y) 问题。调用此子代理以对代码库、待提交改动或 PR 进行无障碍审计。"],
    ["Expert at reviewing Flutter code for accessibility (a11y) issues.", "擅长审查 Flutter 代码中的无障碍 (a11y) 问题。"],
    ["Invoke this agent to perform an a11y review of a codebase, pending changes, or PR.", "调用此子代理以对代码库、待提交改动或 PR 进行无障碍审计。"],
    ["No MCP servers installed", "未安装任何 MCP 服务器"],
    ["Use 添加 MCP to browse the store, or add a custom server via the MCP config.", "点击“添加 MCP”浏览应用商店，或通过 MCP 配置文件添加自定义服务器。"],
    ["Use Add MCP to browse the store, or add a custom server via the MCP config.", "点击“添加 MCP”浏览应用商店，或通过 MCP 配置文件添加自定义服务器。"],
    ["Browse and enable plugins from the Build With Google catalog.", "浏览并启用 Build With Google 目录中的官方插件。"],
    ["Provides guidelines and best practices for querying and defining property graphs and semantic graphs in BigQuery using GQL (Graph Query Language).", "提供使用 GQL (图查询语言) 在 BigQuery 中查询和定义属性图与语义图的指南与最佳实践。"],
    ["Provides BigQuery SQL query optimization techniques, execution best practices, and performance tuning rules for high-efficiency querying.", "提供用于高效查询的 BigQuery SQL 优化技术、执行最佳实践和性能调优规则。"],
    ["Build modern data apps, dashboards, and interactive reports using either React + Vite or Streamlit.", "使用 React + Vite 或 Streamlit 构建现代数据应用、仪表板和交互式报告。"],
    ["Includes optional Gemini Data Analytics chat integration for an AI powered \"chat with your data\" experience.", "包含可选的 Gemini 数据分析聊天集成，实现 AI 驱动的“与数据对话”体验。"],
    ["Includes optional Gemini Data Analytics chat integration for an AI powered 'chat with your data' experience.", "包含可选的 Gemini 数据分析聊天集成，实现 AI 驱动的“与数据对话”体验。"],
    ["Includes optional Gemini Data Analytics chat integration for an AI powered", "包含可选的 Gemini 数据分析聊天集成，实现 AI 驱动的"],
    ["chat with your data", "与数据对话"],

    // 主题与预设风格
    ["One Light", "One 浅色"],
    ["Solarized Light", "Solarized 浅色"],
    ["One Dark", "One 深色"],
    ["Solarized Dark", "Solarized 深色"],

    // 界面菜单与提示框 (优先整句替换)
    ["A high-risk mode that disables all safety barriers. The agent operates with full system access, auto-executes all terminal commands, and reads or writes to all local files without review prompts.", "关闭所有安全屏障的高风险模式。智能体将以完全系统权限运行，自动执行所有终端命令，读写所有本地文件且无需人工审核确认。"],
    ["Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:", "请详细描述您遇到的问题。您的反馈越具体详实，团队就能越快为您处理。建议包含以下信息："],
    ["Configure when follow-up messages are sent.", "配置何时发送后续排队消息。"],
    ["Configure the agent's visual theme and display preferences.", "配置智能体的界面视觉主题与显示偏好。"],
    ["Configure the browser subagent. It requires Google Chrome to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.", "配置浏览器子代理。需安装 Google Chrome。在对话输入框中输入 /browser 即可唤起浏览器子代理。"],
    ["Configure the browser subagent. It requires ", "配置浏览器子代理。需安装 "],
    ["to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.", "。在对话输入框中输入 /browser 即可唤起浏览器子代理。"],
    ["The browser subagent can be invoked by typing /browser in the conversation input box.", "在对话输入框中输入 /browser 即可唤起浏览器子代理。"],
    ["Controls whether the agent can run custom JavaScript to automate complex browser actions.", "控制智能体是否可以运行自定义 JavaScript 来自动化执行复杂的浏览器操作。"],
    ["Configure allowed and denied URLs for browser actuation.", "配置允许和拒绝浏览器进行自动化操作的 URL 规则。"],
    ["Work with local agents from another device.", "允许从其他局域网或远程设备连接并协作本地智能体。"],
    ["Manage Antigravity app settings.", "管理 Antigravity 客户端应用设置。"],
    ["Please list the steps to reproduce the issue", "请列出复现该问题的具体操作步骤..."],
    ["Describe the bug you encountered...", "请描述您遇到的问题细节..."],
    ["Review and approve the implementation plan before the agent proceeds.", "请在智能体继续执行前审核并批准实施计划。"],
    ["Plugins are packaged collections of skills and MCPs to help the Agent in Antigravity work with Google developer products. You can always change your choices in Settings.", "插件是技能和 MCP 的打包集合，可帮助 Antigravity 智能体与 Google 开发者产品协同工作。您随时可以在“设置”中修改您的选择。"],
    ["Build applications with the Gemini Interactions API and Live API, including text generation, multi-turn chat, streaming, function calling, managed agents, and...", "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体等功能。"],
    ["Build and prototype location-aware applications with Google Maps Platform. Integrate interactive maps, search and inspect Places details, calculate optimal...", "使用 Google Maps Platform 构建基于地理位置的应用。集成交互式地图、地点搜索与详情查看、最优路径规划等。"],
    ["Skills providing tailored instructions for happy path Dart and Flutter development workflows.", "为 Dart 与 Flutter 顺畅开发流程提供量身定制的技能指引。"],
    ["Specialized suite of skills for data engineers and database practitioners on Google Cloud", "专为 Google Cloud 数据工程师和数据库运维人员量身打造的专业技能套件。"],
    ["Prototype, build & run modern apps users love with Firebase's backend, AI, and operational infrastructure.", "利用 Firebase 的后端、AI 及运维基础设施，快速原型设计、构建并运行现代应用程序。"],
    ["Reliable automation, in-depth debugging, and performance analysis in Chrome using Chrome DevTools and Puppeteer", "利用 Chrome DevTools 和 Puppeteer 在 Chrome 中实现可靠的自动化测试、深度调试与性能分析。"],
    ["When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.", "开启后，当模型基础配额耗尽时，Antigravity 将使用您的 AI 积分继续处理请求。系统始终优先消耗基础免费配额。"],
    ["The breakdown below shows token usage from customizations like skills, rules, and MCP. If the budget is exceeded, large customizations will be truncated automatically.", "下方展示了技能、规则和 MCP 等自定义配置占用的 Token 额度。若超出预算，大型扩展将被自动截断。"],
    ["Keep the app accessible from the menu bar and running in the background when all windows are closed.", "当所有窗口关闭后，保持应用在后台运行并可从托盘快速访问。"],
    ["When toggled on, Antigravity collects usage data to help Google enhance performance and features.", "开启后，Antigravity 将收集匿名使用数据以帮助 Google 持续优化产品性能与功能体验。"],
    ["Requires manual review for all terminal commands and file accesses outside of the working folders.", "对所有终端命令及工作目录之外的文件访问均需手动审核确认。"],
    ["Ask anything, @ to mention, / for skills and commands", "向智能体提问，输入 @ 引用上下文，输入 / 唤起技能与命令"],
    ["Ask anything, @ to mention, / for actions", "向智能体提问，输入 @ 引用上下文，输入 / 唤起快捷操作"],
    ["Keep your coding agent up to date with the latest web best practices.", "让您的编程智能体掌握最新的 Web 前端开发最佳实践与规范。"],
    ["All terminal commands require review. The agent can read or write to any file in the machine.", "所有终端命令需要审核确认。智能体可读写本机上的任意文件。"],
    ["Receive product updates, tips, and promotions from Google Antigravity via email.", "通过电子邮件接收 Google Antigravity 的产品更新、使用技巧及相关资讯。"],
    ["To modify notification settings, open your operating system's system preferences.", "如需修改系统通知设置，请打开您操作系统的系统设置面板。"],
    ["You currently don't have any MCP Servers installed. Add an MCP server above or add a custom one via the MCP Config.", "您当前尚未安装任何 MCP 服务器。请点击上方按钮添加，或通过 MCP Config 配置文件添加自定义服务器。"],
    ["Specifies Agent's behavior when asking for review on artifacts, which are documents it creates to enable a richer conversation experience.", "配置智能体在生成产物文档（如实施计划、回顾）时是否请求审核。"],
    ["Choose a predefined security preset for the agent. This controls terminal auto-execution policy, and file access policy.", "为智能体选择预设安全级别，控制终端自动执行策略和文件访问权限。"],
    ["Disables all safety barriers for maximal iteration velocity.", "关闭所有安全审核屏障，实现最高效的自动化迭代速度。"],
    ["Prevent the computer from sleeping while the app is running.", "在应用运行期间防止计算机进入睡眠状态。"],
    ["Configure external tools via Model Context Protocol.", "配置通过模型上下文协议 (MCP) 提供的外部工具权限。"],
    ["Core tools and knowledge required to develop for Android", "开发 Android 应用所需的核心工具与专业知识库。"],
    ["Using the Antigravity Python SDK to build AI agents", "使用 Antigravity Python SDK 构建自定义 AI 智能体应用。"],
    ["Curated collection of agent skills for science.", "为科学研究与数据分析精心挑选的智能体技能合集。"],
    ["You can upgrade to a Google AI Ultra plan to receive higher rate limits.", "您可以升级至 Google AI Ultra 方案以获取更高的速率与配额上限。"],
    ["Configure allowed commands outside the sandbox.", "配置允许在沙箱外部直接执行的命令规则。"],
    ["Configure agent execution, queued message delivery, and permissions.", "配置智能体执行、队列消息发送及权限策略。"],
    ["Configure allowed and denied paths for file reads and writes.", "配置允许或拒绝读取与写入的文件路径。"],
    ["Configure allowed and denied URLs for reading.", "配置允许或拒绝访问的网络链接。"],
    ["Configure allowed terminal commands.", "配置允许执行的终端命令行规则。"],
    ["Configure the maximum width of the conversation panel.", "配置对话面板的最大显示宽度。"],
    ["Display and preserve intermediate thinking steps.", "展示并保留智能体的中间思考与推理步骤。"],
    ["Select light, dark, or inherit system settings.", "选择浅色、深色主题或跟随系统设置。"],
    ["Configure default behaviors, skills, and MCP servers.", "配置默认行为规范、技能与 MCP 服务器。"],
    ["Manually customize individual settings.", "手动自定义各项安全与权限细节。"],
    ["Manage your plan, credentials, and general preferences.", "管理您的方案套餐、凭证与常规偏好设置。"],
    ["Manage your model quota and credits.", "管理您的模型配额与积分。"],
    ["Ask Antigravity a question or give it a task...", "向 Antigravity 提问或分配任务..."],
    ["Type / for slash commands, @ to mention context", "输入 / 唤起命令，输入 @ 引用文件或上下文"],
    ["Agent is waiting for your response", "智能体正在等待您的确认"],
    ["Agent is waiting for approval", "智能体正在等待您的批准"],
    ["Always allow in this workspace", "在此工作区始终允许"],
    ["Always allow for this session", "本次会话始终允许"],
    ["Agent wants to execute a command:", "智能体请求执行以下命令:"],
    ["Agent wants to run a command:", "智能体请求运行以下命令:"],
    ["Agent wants to execute:", "智能体请求执行:"],
    ["Agent wants to edit files:", "智能体请求编辑以下文件:"],
    ["Agent wants to read files:", "智能体请求读取以下文件:"],
    ["Review Implementation Plan", "审核实施计划"],
    ["Approve and Proceed", "批准并继续执行"],
    ["Approve & Proceed", "批准并继续执行"],
    ["Proceed with Plan", "按计划继续执行"],
    ["Waiting for user approval", "等待用户确认"],
    ["Waiting for approval", "等待用户确认"],
    ["Waiting for review", "等待用户审核"],
    ["Allow this command?", "允许执行此命令？"],
    ["Allow this action?", "允许执行此操作？"],
    ["What would you like to build?", "您想要构建什么？"],
    ["You have used some of your weekly limit, it will fully refresh in", "已消耗部分周配额，将在以下时间后完全重置:"],
    ["You have used some of your 5-hour limit, it will fully refresh in", "已消耗部分5小时配额，将在以下时间后完全重置:"],
    ["Build with Antigravity Plugins", "使用 Antigravity 插件扩展"],
    ["Build With Google Plugins", "使用 Google 官方插件扩展"],

    // 命令面板与菜单栏项目 (全词优先)
    ["Collapse All Folders", "折叠所有文件夹"],
    ["Expand All Folders", "展开所有文件夹"],
    ["Open Keyboard Shortcuts", "打开快捷键指南"],
    ["Open Keyboard 快捷键", "打开快捷键指南"],
    ["Provide feedback", "意见与反馈"],
    ["Next Aux Pane Tab", "下一个辅助面板标签页"],
    ["Previous Aux Pane Tab", "上一个辅助面板标签页"],
    ["Download Diagnostics", "下载诊断日志"],
    ["Toggle Sidebar", "切换侧边栏"],
    ["Toggle Auxiliary Pane", "切换辅助面板"],
    ["New Terminal Tab", "新建终端标签页"],
    ["Split Terminal", "拆分终端"],
    ["Create Project", "新建项目"],
    ["Open Command Palette", "打开命令面板"],
    ["Open 命令面板", "打开命令面板"],
    ["Open Project Picker", "打开项目选择器"],
    ["打开项目 Picker", "打开项目选择器"],
    ["Open Conversation Picker", "打开会话选择器"],
    ["Open Conversation History", "打开历史会话记录"],
    ["Open 历史会话记录", "打开历史会话记录"],
    ["Open Settings", "打开设置"],
    ["Toggle Project Selector", "切换项目选择器"],
    ["Toggle Model Selector", "切换模型选择器"],
    ["Toggle Voice Recording", "切换语音录制"],
    ["Toggle Environment Selector", "切换环境选择器"],
    ["Toggle Terminal", "切换终端"],
    ["Select Next Conversation", "选择下一个会话"],
    ["Select Previous Conversation", "选择上一个会话"],
    ["Find in Pane", "在面板中查找"],
    ["File Picker", "文件选择器"],
    ["Focus Input", "聚焦输入框"],
    ["Close Tab", "关闭标签页"],
    ["New Editor Window", "新建编辑器窗口"],
    ["Go Forward", "前进"],
    ["Go Back", "返回"],
    ["Zoom In", "放大"],
    ["Zoom Out", "缩小"],
    ["Reset Zoom", "重置缩放"],
    ["New Window", "新建窗口"],
    ["Close Window", "关闭窗口"],
    ["Type to search...", "输入以搜索..."],
    ["to navigate", "导航"],
    ["to select", "选择"],
    ["Browser Javascript Execution Policy", "浏览器 Javascript 执行策略"],
    ["Browser Javascript Policy", "浏览器 Javascript 执行策略"],
    ["Browser Actuation Rules", "浏览器操作执行规则"],
    ["Browser Actuation Permissions", "浏览器操作执行权限"],
    ["Browser Settings", "浏览器设置"],
    ["Actuation Permissions", "操作与执行权限"],
    ["Actuation Rules", "操作执行规则"],
    ["Allow/deny agent command execution outside the sandbox.", "允许或拒绝智能体在沙箱外部执行命令。"],
    ["External tools the agent can call via Model Context Protocol.", "智能体可通过模型上下文协议 (MCP) 调用的外部工具。"],
    ["Commands Outside Sandbox", "沙箱外命令执行"],
    ["Open System Preferences", "打开系统偏好设置"],
    ["← Back", "← 返回"],
    ["Enable Remote Control", "启用远程控制"],
    ["Remote Control", "远程控制"],
    ["Device Name", "设备名称"],
    ["Device name", "设备名称"],
    ["Scan the code to open this device in ", "扫描二维码在 "],
    ["Scan the code to open this device in", "扫描二维码在"],
    [", or copy link.", "，或复制链接。"],
    ["or copy link.", "或复制链接。"],
    ["copy link", "复制链接"],
    ["Copy link", "复制链接"],
    ["Copy Link", "复制链接"],
    ["Application Settings", "应用设置"],
    ["Application", "应用设置"],
    ["Always Proceed", "始终自动执行"],
    ["Always proceed", "始终自动执行"],
    ["Request Review", "请求审核"],
    ["Request review", "请求审核"],
    ["Light Theme", "浅色主题"],
    ["Dark Theme", "深色主题"],
    ["Default Light", "默认浅色"],
    ["Default Dark", "默认深色"],
    ["Notification Settings", "系统通知设置"],
    ["Maximum number of attachments reached", "已达到单次附件上传数量上限"],
    ["Maximum attachments reached", "已达到单次附件上传数量上限"],
    ["Attachment limit reached", "已达到附件限制"],
    ["Invalid Media", "附件无效"],
    ["File too large", "文件体积过大"],
    ["Unsupported file type", "不支持的文件类型"],
    ["Failed to upload", "上传失败"],
    ["Drop files to attach", "释放以添加附件"],
    ["Remove attachment", "移除附件"],
    ["Dismiss", "知道了"],
    ["Keyboard shortcuts", "快捷键指南"],
    ["Terminal Commands", "终端命令执行"],
    ["Keep In Menu Bar", "保持后台运行 (托盘)"],
    ["Marketing Emails", "接收产品动态邮件"],
    ["Enable Telemetry", "启用使用情况统计 (遥测)"],
    ["Advanced Settings", "高级设置"],
    ["Show 2 breakdowns", "查看 2 项用量明细"],
    ["Show breakdowns", "查看用量明细"],
    ["Installed MCP Servers", "已安装的 MCP 服务器"],
    ["No MCP Servers", "暂无 MCP 服务器"],
    ["Prevent Sleep", "防止系统休眠"],
    ["Add MCP +", "添加 MCP +"],
    ["Add MCP", "添加 MCP"],
    ["Full machine", "整机访问模式"],
    ["Turbo mode", "极速模式"],
    ["Turbo Mode", "极速模式 (Turbo)"],
    ["MCP Tools", "MCP 工具调用"],
    ["Chrome DevTools", "Chrome 开发者工具"],
    ["Review Changes", "审查代码改动"],
    ["Accept Changes", "接受改动"],
    ["Reject Changes", "拒绝改动"],
    ["Discard Changes", "丢弃改动"],
    ["Keep Changes", "保留改动"],
    ["Apply Changes", "应用改动"],
    ["Always allow", "始终允许"],
    ["Allow command", "允许执行"],
    ["Deny command", "拒绝执行"],
    ["Approve Plan", "批准计划"],
    ["Reject Plan", "拒绝计划"],
    ["Side by Side Diff", "双栏差异对比"],
    ["Side-by-side Diff", "双栏差异对比"],
    ["Inline Diff", "行内差异对比"],
    ["View Diff", "查看差异对比"],
    ["Agent paused", "智能体已暂停"],
    ["Agent finished", "智能体执行完成"],
    ["Thinking...", "思考中..."],
    ["Running command...", "正在执行命令..."],
    ["Reading file...", "正在读取文件..."],
    ["Editing file...", "正在编辑文件..."],
    ["Searching codebase...", "正在搜索代码库..."],
    ["Searching web...", "正在检索网页..."],
    ["Refresh", "刷新"],
    ["Open MCP Config", "打开 MCP 配置文件"],
    ["Enable AI Credit Overages", "启用 AI 积分超额扣费"],
    ["Weekly Limit Remaining", "本周剩余配额"],
    ["Five Hour Limit Remaining", "5小时周期剩余配额"],
    ["Claude and GPT models", "Claude 与 GPT 系列模型"],
    ["Gemini models", "Gemini 系列模型"],
    ["Your Plan: Google AI Pro", "当前方案: Google AI Pro"],
    ["Model Credits", "模型积分与充值"],
    ["Verbose Agent Chat", "完整思考推理过程"],
    ["Conversation Width", "对话面板显示宽度"],
    ["Token Usage", "Token 用量统计"],
    ["Queued Messages", "消息排队策略"],
    ["Send Immediately", "立即发送"],
    ["Security Preset", "安全策略预设"],
    ["Artifact Review Policy", "产物审核策略"],
    ["Artifact Review Mode", "产物审核模式"],
    ["File Permissions", "文件访问权限"],
    ["File Access Rules", "文件访问规则"],
    ["Network Permissions", "网络访问权限"],
    ["Network Access Rules", "网络访问规则"],
    ["Agent Settings", "智能体设置"],
    ["Agent Behavior", "智能体行为"],
    ["Skills & Customizations", "技能与自定义"],
    ["Scheduled Tasks", "计划与定时任务"],
    ["New Conversation", "新建对话"],
    ["New chat", "新建对话"],
    ["New Chat", "新建对话"],
    ["Conversation History", "历史会话记录"],
    ["Recent Projects", "最近项目"],
    ["Close Project", "关闭项目"],
    ["Open Project", "打开项目"],
    ["Open Workspace", "打开工作区"],
    ["Implementation Plan", "实施计划"],
    ["Planning Mode", "规划模式"],
    ["Files Changed", "改动文件"],
    ["Background Tasks", "后台任务"],
    ["Terminal Sandbox", "终端沙箱"],
    ["Tool Execution Policy", "工具执行策略"],
    ["Non-Workspace File Access", "跨工作区文件访问"],
    ["Internet Access Policy", "互联网访问策略"],
    ["Model Selection", "模型选择"],
    ["Global Settings", "全局设置"],
    ["Project Settings", "项目设置"],
    ["Run in background", "后台保持运行"],
    ["Keep computer awake", "防止系统休眠"],
    ["Auto-check for updates", "自动检查更新"],
    ["Always proceed", "始终自动执行"],
    ["Request review", "请求审核"],
    ["Proceed in sandbox", "仅在沙箱执行"],
    ["Always Ask", "每次询问"],
    ["Agent decides", "智能体决定"],
    ["Asks for review", "请求审核"],
    ["Toggle Developer Tools", "切换开发者工具"],
    ["Check for updates", "检查更新..."],
    ["Open Antigravity", "打开 Antigravity"],
    ["Kill Task", "终止任务"],
    ["Kill All", "终止全部"],
    ["View Logs", "查看日志"],
    ["Accept All", "全部接受"],
    ["Revert All", "全部放弃"],
    ["Provide Feedback", "意见与反馈"],
    ["Submit Feedback", "提交反馈"],
    ["Send Feedback", "发送反馈"],
    ["Shortcuts", "快捷键"],
    ["Not in Project", "未归属项目"],
    ["Conversations", "历史会话"],
    ["Customizations", "自定义扩展"],
    ["Appearance", "外观设置"],
    ["Models", "模型配置"],
    ["General Settings", "常规设置"],
    ["General", "常规设置"],
    ["Account", "账号设置"],
    ["Browser", "浏览器"],
    ["App Settings", "应用设置"],
    ["Chat Settings", "对话设置"],
    ["about Turbo mode", "极速模式的相关说明"],
    ["about", "关于"],
    ["Plugin: ", "插件: "],
    ["Plugin:", "插件:"],
    // === MCP 服务市场与扩展管理 (MCP Server Marketplace & Management - 45+ 款服务全覆盖) ===
    // 0. 通用控件与搜索栏
    ["Search MCP servers by name", "按名称搜索 MCP 服务"],
    ["Search MCP servers", "搜索 MCP 服务"],
    ["Search MCP server", "搜索 MCP 服务"],
    ["Configured MCP Servers", "已配置的 MCP 服务"],
    ["Available MCP Servers", "可用 MCP 服务"],
    ["Installed MCP Servers", "已安装的 MCP 服务"],
    ["No MCP servers found", "未找到匹配的 MCP 服务"],
    ["Custom MCP Server", "自定义 MCP 服务"],
    ["Add custom MCP server", "添加自定义 MCP 服务"],
    ["Add Custom Server", "添加自定义服务"],
    ["Manage MCP Servers", "管理 MCP 服务"],
    ["MCP Servers", "MCP 服务"],
    ["MCP Server", "MCP 服务"],

    // 1. 截图 1 (云审计、AI 运维、数据集成与体验设计)
    ["The Cloud Audit Manager remote MCP server allows you to enroll projects, generate audit and scope reports, and check resource enrollment statuses in the us-central1 region.", "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查 us-central1 区域内的资源登记状态。"],
    ["The Cloud Audit Manager remote MCP server allows you to enroll projects, generate audit and scope reports, and check resource enrollment statuses in the us-central1...", "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查 us-central1 区域内的资源登记状态..."],
    ["The Cloud Audit Manager remote MCP server allows you to enroll projects, generate audit and scope reports, and check resource enrollment statuses in the europe-west1 region.", "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查 europe-west1 区域内的资源登记状态。"],
    ["The Cloud Audit Manager remote MCP server allows you to enroll projects, generate audit and scope reports, and check resource enrollment statuses in the europe-...", "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查 europe-west1 区域内的资源登记状态..."],
    ["The Cloud Audit Manager remote MCP server allows you to enroll projects, generate audit and scope reports, and check resource enrollment statuses", "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查资源登记状态"],

    ["Investigate and fix software issues using AI-powered root cause analysis. This MCP server connects to your Antimetal account to search issues, read investigative reports, and monitor resolutions.", "使用 AI 驱动的根本原因分析调查并修复软件问题。该 MCP 服务连接到您的 Antimetal 账户以检索问题、阅读调查报告并监控解决方案。"],
    ["Investigate and fix software issues using AI-powered root cause analysis. This MCP server connects to your Antimetal account to search issues, read investigative...", "使用 AI 驱动的根本原因分析调查并修复软件问题。该 MCP 服务连接到您的 Antimetal 账户以检索问题、阅读调查报告..."],
    ["Investigate and fix software issues using AI-powered root cause analysis.", "使用 AI 驱动的根本原因分析调查并修复软件问题。"],

    ["Query and act on your marketing, analytics, CRM, e-commerce, and warehouse data across 325+ connectors (Meta Ads, Google Ads, TikTok Ads, GA4, HubSpot, etc.).", "跨 325+ 个连接器（Meta Ads、Google Ads、TikTok Ads、GA4、HubSpot 等）查询并处理您的营销、分析、CRM、电商及数据仓库数据。"],
    ["Query and act on your marketing, analytics, CRM, e-commerce, and warehouse data across 325+ connectors (Meta Ads, Google Ads, TikTok Ads, GA4, HubSpot,...", "跨 325+ 个连接器（Meta Ads、Google Ads、TikTok Ads、GA4、HubSpot 等）查询并处理您的营销、分析、CRM、电商及数据仓库数据..."],
    ["Query and act on your marketing, analytics, CRM, e-commerce, and warehouse data across 325+ connectors", "跨 325+ 个连接器查询并处理您的营销、分析、CRM、电商及数据仓库数据"],

    ["Query your GitLab SDLC as a knowledge graph. Orbit indexes groups, projects, source code, merge requests, pipelines, work items, and security findings into a graph.", "将您的 GitLab 软件开发生命周期 (SDLC) 作为知识图谱进行查询。Orbit 将群组、项目、源码、合并请求、流水线、工作项和安全发现编入图谱索引。"],
    ["Query your GitLab SDLC as a knowledge graph. Orbit indexes groups, projects, source code, merge requests, pipelines, work items, and security findings into a...", "将您的 GitLab 软件开发生命周期 (SDLC) 作为知识图谱进行查询。Orbit 将群组、项目、源码、合并请求、流水线、工作项和安全发现编入图谱索引..."],
    ["Query your GitLab SDLC as a knowledge graph.", "将您的 GitLab 软件开发生命周期 (SDLC) 作为知识图谱进行查询。"],

    ["Enable Antigravity to deploy apps to Google Cloud Run.", "使 Antigravity 能够将应用程序部署到 Google Cloud Run。"],
    ["Enable Antigravity to deploy apps to Google Cloud Run", "使 Antigravity 能够将应用程序部署到 Google Cloud Run"],

    ["Ask questions. Get answers. The MCP is a server your coding agent talks to. Ask a question in English. It runs the query against your PostHog data. The answer lands right back in your chat.", "提出问题，获取答案。该 MCP 是智能体与之交互的服务器。用自然语言提问，它将针对您的 PostHog 数据执行查询并将答案直接返回到对话中。"],
    ["Ask questions. Get answers. The MCP is a server your coding agent talks to. Ask a question in English. It runs the query against your PostHog data. The answer lands...", "提出问题，获取答案。该 MCP 是智能体与之交互的服务器。用自然语言提问，它将针对您的 PostHog 数据执行查询并将答案直接返回到对话中..."],
    ["Ask questions. Get answers. The MCP is a server your coding agent talks to.", "提出问题，获取答案。该 MCP 是智能体与之交互的服务器。"],

    ["Search and reference over 600,000 real-world app screens, user flows, and UI patterns from Mobbin directly within your AI tools.", "直接在您的 AI 工具中搜索并参考 Mobbin 上超过 600,000 个真实应用的界面、用户交互流程和 UI 设计模式。"],
    ["Search and reference over 600,000 real-world app screens, user flows, and UI patterns from Mobbin directly within your AI tools", "直接在您的 AI 工具中搜索并参考 Mobbin 上超过 600,000 个真实应用的界面、用户交互流程和 UI 设计模式"],

    // 2. 截图 2 (云原生基础设施与官方开发栈)
    ["The Wiz MCP Server connects multiple security data sources through a central host and server setup. This creates a single, contextual view of your security posture—allowing AI agents to analyze risks, evaluate misconfigurations, and help you remediate issues across your cloud environments.", "Wiz MCP 服务通过集中式主机和服务器设置连接多个安全数据源，为您的安全状况创建统一、上下文关联的全局视图——允许 AI 智能体分析风险、评估错误配置并帮助您跨云环境修复安全问题。"],
    ["The Wiz MCP Server connects multiple security data sources through a central host and server setup. This creates a single, contextual view of your security posture—...", "Wiz MCP 服务通过集中式主机和服务器设置连接多个安全数据源，为您的安全状况创建统一、上下文关联的全局视图——..."],
    ["The Wiz MCP Server connects multiple security data sources through a central host and server setup.", "Wiz MCP 服务通过集中式主机和服务器设置连接多个安全数据源。"],

    ["Google Kubernetes Engine (Remote)", "Google Kubernetes Engine (远程)"],
    ["The GKE remote MCP server provides read write access to your GKE Kubernetes resources. It allows an AI agent to inspect and observe your environment.", "GKE 远程 MCP 服务提供对 GKE Kubernetes 资源的读写访问权限。它允许 AI 智能体检查和观测您的集群环境。"],
    ["The GKE remote MCP server provides read write access to your GKE Kubernetes resources.", "GKE 远程 MCP 服务提供对 GKE Kubernetes 资源的读写访问权限。"],

    ["The Dart and Flutter MCP server exposes Dart (and Flutter) development tool actions to compatible AI-assistant clients.", "Dart 与 Flutter MCP 服务向兼容的 AI 助手客户端暴露 Dart（及 Flutter）开发工具操作。"],
    ["The Dart 与 Flutter MCP server exposes Dart (and Flutter) development tool actions to compatible AI-assistant clients.", "Dart 与 Flutter MCP 服务向兼容的 AI 助手客户端暴露 Dart（及 Flutter）开发工具操作。"],

    ["The Firebase Model Context Protocol (MCP) Server gives AI-powered development tools the ability to work with your Firebase projects and your app's codebase.", "Firebase 模型上下文协议 (MCP) 服务使 AI 开发工具能够与您的 Firebase 项目和应用程序代码库无缝协同工作。"],

    ["The Genkit Model Context Protocol (MCP) Server gives AI-powered development tools the ability to build, debug and inspect your Genkit app.", "Genkit 模型上下文协议 (MCP) 服务使 AI 开发工具能够构建、调试和检查您的 Genkit 应用程序。"],

    ["The gopls Model Context Protocol (MCP) server provides tools for semantic code analysis, live diagnostics, and transformation of your Go codebase.", "gopls 模型上下文协议 (MCP) 服务为您的 Go 代码库提供语义代码分析、实时诊断与代码转换工具。"],

    ["Interact with your BigQuery data using natural language. This MCP server allows you to securely connect to your datasets to search the datasets, inspect table schemas, and run SQL queries.", "使用自然语言与您的 BigQuery 数据交互。该 MCP 服务允许您安全连接到数据集以搜索数据、检查数据表结构并执行 SQL 查询。"],
    ["Interact with your BigQuery data using natural language. This MCP server allows you to securely connect to your datasets to search the datasets, inspect table...", "使用自然语言与您的 BigQuery 数据交互。该 MCP 服务允许您安全连接到数据集以搜索数据、检查数据表结构..."],

    ["The AlloyDB for PostgreSQL remote MCP server lets you access and run AlloyDB tools to manage AlloyDB clusters and instances, manage users, create and restore backups, and execute queries.", "AlloyDB for PostgreSQL 远程 MCP 服务允许您访问并运行 AlloyDB 工具来管理 AlloyDB 集群和实例、管理用户、创建和恢复备份并执行查询。"],
    ["The AlloyDB for PostgreSQL remote MCP server lets you access and run AlloyDB tools to manage AlloyDB clusters and instances, manage users, create and restore...", "AlloyDB for PostgreSQL 远程 MCP 服务允许您访问并运行 AlloyDB 工具来管理 AlloyDB 集群和实例、管理用户、创建和恢复备份..."],

    ["Google Cloud Bigtable Admin", "Google Cloud Bigtable 管理"],
    ["The Bigtable Admin remote MCP server lets you manage Bigtable resources.", "Bigtable Admin 远程 MCP 服务允许您管理 Bigtable 资源。"],

    ["Google Cloud CLI (Preview)", "Google Cloud CLI (预览)"],
    ["Manage Google Cloud resources with natural language. This MCP server provides tools to run gcloud CLI commands safely.", "使用自然语言管理 Google Cloud 资源。该 MCP 服务提供安全运行 gcloud CLI 命令的工具。"],
    ["Manage Google Cloud resources with natural language.", "使用自然语言管理 Google Cloud 资源。"],
    ["Manage Google Cloud resources with natural...", "使用自然语言管理 Google Cloud 资源..."],

    // 3. 截图 3 (数据库、API 平台与协作工具)
    ["The Cloud SQL remote MCP server lets you access and run Cloud SQL tools to manage Cloud SQL instances, manage users, create and restore backups, administer databases, and monitor performance.", "Cloud SQL 远程 MCP 服务允许您访问并运行 Cloud SQL 工具来管理 Cloud SQL 实例、管理用户、创建和恢复备份、管理数据库并监控性能。"],
    ["The Cloud SQL remote MCP server lets you access and run Cloud SQL tools to manage Cloud SQL instances, manage users, create and restore backups, administ...", "Cloud SQL 远程 MCP 服务允许您访问并运行 Cloud SQL 工具来管理 Cloud SQL 实例、管理用户、创建和恢复备份、管理数据库..."],

    ["The Spanner remote MCP server lets you access and run Spanner tools to create, manage, and query Spanner resources from your AI-enabled development environment.", "Spanner 远程 MCP 服务允许您通过支持 AI 的开发环境访问并运行 Spanner 工具来创建、管理和查询 Spanner 资源。"],
    ["The Spanner remote MCP server lets you access and run Spanner tools to create, manage, and query Spanner resources from your AI-enabled development...", "Spanner 远程 MCP 服务允许您通过支持 AI 的开发环境访问并运行 Spanner 工具来创建、管理和查询 Spanner 资源..."],

    ["Google Cloud Apigee API hub", "Google Cloud Apigee API 中心"],
    ["The Apigee API hub remote MCP server lets you manage the APIs, versions, specs, operations, deployments, attributes, external APIs, and dependencies registered in Apigee API hub.", "Apigee API hub 远程 MCP 服务允许您管理在 Apigee API hub 中注册的 API、版本、规范、操作、部署、属性、外部 API 及依赖项。"],
    ["The Apigee API hub remote MCP server lets you manage the APIs, versions, specs, operations, deployments, attributes, external APIs, and dependencies registered in...", "Apigee API hub 远程 MCP 服务允许您管理注册的 API、版本、规范、操作、部署、属性、外部 API 及依赖项..."],

    ["Connect your AI assistants to Looker business intelligence. This MCP server enables data exploration and content management by allowing you to execute natural language queries and retrieve dashboards.", "将您的 AI 助手连接到 Looker 商业智能平台。该 MCP 服务允许您执行自然语言查询并获取仪表板以进行数据探索和内容管理。"],
    ["Connect your AI assistants to Looker business intelligence. This MCP server enables data exploration and content management by allowing you to execute natural...", "将您的 AI 助手连接到 Looker 商业智能平台。该 MCP 服务允许您执行自然语言查询以进行数据探索和内容管理..."],
    ["Connect your AI assistants to Looker business intelligence.", "将您的 AI 助手连接到 Looker 商业智能平台。"],

    ["Knowledge Catalog", "知识目录 (Knowledge Catalog)"],
    ["Connect your AI assistants to the Knowledge Catalog (formerly known as Dataplex). This MCP server enables data discovery and governance by allowing you to search for metadata, inspect data lineages, and manage policies.", "将您的 AI 助手连接到 Knowledge Catalog（前身为 Dataplex）。该 MCP 服务允许您搜索元数据、检查数据血缘并管理治理策略以实现数据发现与数据治理。"],
    ["Connect your AI assistants to the Knowledge Catalog (formerly known as Dataplex). This MCP server enables data discovery and governance by allowing you to search...", "将您的 AI 助手连接到 Knowledge Catalog（前身为 Dataplex）。该 MCP 服务允许您检索元数据以实现数据发现与数据治理..."],
    ["Connect your AI assistants to the Knowledge Catalog (formerly known as Dataplex).", "将您的 AI 助手连接到 Knowledge Catalog（前身为 Dataplex）。"],

    ["MCP Toolbox for Databases", "数据库 MCP 工具箱 (MCP Toolbox for Databases)"],
    ["The MCP Toolbox for Databases is an open-source MCP server designed to simplify and secure the development of tools for interacting with databases.", "MCP Toolbox for Databases 是一个开源 MCP 服务，旨在简化和保护与数据库交互工具的开发。"],

    ["Oracle Database", "Oracle 数据库"],
    ["Interact with your Oracle Database data using natural language. This MCP server allows you to securely connect to your databases for executing SQL queries, inspecting schemas, and analyzing performance.", "使用自然语言与您的 Oracle 数据库数据交互。该 MCP 服务允许您安全连接到数据库以执行 SQL 查询、检查数据表结构并分析性能。"],
    ["Interact with your Oracle Database data using natural language. This MCP server allows you to securely connect to your databases for executing SQL queries,...", "使用自然语言与您的 Oracle 数据库数据交互。该 MCP 服务允许您安全连接到数据库以执行 SQL 查询、检查表结构..."],

    ["The Dev Mode MCP Server brings Figma directly into your workflow by providing important design information and context to AI agents generating code from Figma designs.", "Dev Mode MCP 服务通过向从 Figma 设计生成代码的 AI 智能体提供关键设计信息和上下文，将 Figma 直接引入您的工作流程中。"],
    ["The Dev Mode MCP Server brings Figma directly into your workflow by providing important design information and context to AI agents generating code from Fig...", "Dev Mode MCP 服务通过向从 Figma 设计生成代码的 AI 智能体提供关键设计信息和上下文，将 Figma 直接引入您的工作流程中..."],

    ["The GitHub MCP Server is a Model Context Protocol (MCP) server that provides seamless integration with GitHub APIs, enabling advanced automation and workflows directly in your AI assistant.", "GitHub MCP 服务是一个提供与 GitHub API 无缝集成的模型上下文协议 (MCP) 服务，可直接在 AI 助手内实现高级自动化与工作流。"],
    ["The GitHub MCP Server is a Model Context Protocol (MCP) server that provides seamless integration with GitHub APIs, enabling advanced automation and...", "GitHub MCP 服务是一个提供与 GitHub API 无缝集成的模型上下文协议 (MCP) 服务，可实现高级自动化与..."],

    // 4. 截图 4 (物联网、云数据库与支付协同)
    ["Google Home Developer", "Google Home 开发者"],
    ["The Google Home Developer MCP server allows you to search through Google Home documentation, OpenThread and Matter specifications documentation.", "Google Home Developer MCP 服务允许您检索 Google Home 文档、OpenThread 和 Matter 规范文档。"],

    ["Manage your Neon backend with the Neon MCP Server: Lakebase Postgres, branching, Object Storage, Functions, and the AI Gateway", "使用 Neon MCP 服务管理您的 Neon 后端：Lakebase Postgres、数据库分支、对象存储、函数以及 AI 网关"],
    ["Manage your Neon backend with the Neon MCP Server", "使用 Neon MCP 服务管理您的 Neon 后端"],

    ["The Stripe Model Context Protocol server allows you to integrate with Stripe APIs through function calling. This protocol supports various tools to interact with different Stripe resources and features.", "Stripe 模型上下文协议服务允许您通过函数调用与 Stripe API 集成。该协议支持各种工具与不同 Stripe 资源和功能进行交互。"],
    ["The Stripe Model Context Protocol server allows you to integrate with Stripe APIs through function calling. This protocol supports various tools to interact with different...", "Stripe 模型上下文协议服务允许您通过函数调用与 Stripe API 集成。该协议支持各种工具与不同 Stripe 资源和功能进行交互..."],
    ["The Stripe Model Context Protocol server allows you to integrate with Stripe APIs through 函数调用. This protocol supports various tools to interact with different...", "Stripe 模型上下文协议服务允许您通过函数调用与 Stripe API 集成。该协议支持各种工具与不同 Stripe 资源和功能进行交互..."],

    ["Interact with Redis key-value stores", "与 Redis 键值存储交互"],

    ["A Model Context Protocol server for interacting with MongoDB Atlas.", "用于与 MongoDB Atlas 交互的模型上下文协议 (MCP) 服务。"],
    ["A Model Context Protocol server for interacting with MongoDB Atlas", "用于与 MongoDB Atlas 交互的模型上下文协议 (MCP) 服务"],

    ["Official Notion MCP Server that allows interaction with Notion workspaces, pages, databases, and comments via the Notion API.", "官方 Notion MCP 服务，允许通过 Notion API 与 Notion 工作区、页面、数据库和评论进行交互。"],
    ["Official Notion MCP Server that allows interaction with Notion workspaces, pages, databases, and comments via the Notion API", "官方 Notion MCP 服务，允许通过 Notion API 与 Notion 工作区、页面、数据库和评论进行交互"],

    ["Official Linear.app MCP Server for interacting with Linear projects, issues, and workflows.", "官方 Linear.app MCP 服务，用于与 Linear 项目、议题 (Issues) 和工作流程进行交互。"],
    ["Official Linear.app MCP Server for interacting with Linear projects, issues, and workflows", "官方 Linear.app MCP 服务，用于与 Linear 项目、议题 (Issues) 和工作流程进行交互"],

    ["An MCP server implementation that integrates the Perplexity Sonar API to provide real-time, web-wide research capabilities.", "集成 Perplexity Sonar API 的 MCP 服务实现，提供实时全网深度研究能力。"],
    ["An MCP server implementation that integrates the Perplexity Sonar API to provide real-time, web-wide research capabilities", "集成 Perplexity Sonar API 的 MCP 服务实现，提供实时全网深度研究能力"],

    ["Official PayPal MCP Server that allows integration with PayPal APIs for payment processing, transaction management, and account operations.", "官方 PayPal MCP 服务，允许与 PayPal API 集成以进行支付处理、交易管理和账户操作。"],
    ["Official PayPal MCP Server that allows integration with PayPal APIs for payment processing, transaction management, and account operations", "官方 PayPal MCP 服务，允许与 PayPal API 集成以进行支付处理、交易管理和账户操作"],

    // 5. 截图 5 (现代集成、代码分析与端到端观测)
    ["Airweave lets agents search any app.", "Airweave 允许智能体搜索任何应用程序。"],
    ["Airweave lets agents search any app", "Airweave 允许智能体搜索任何应用程序"],

    ["Atlassian MCP Server for interacting with Atlassian products.", "用于与 Atlassian 产品（Jira、Confluence 等）交互的 Atlassian MCP 服务。"],
    ["Atlassian MCP Server for interacting with Atlassian products", "用于与 Atlassian 产品（Jira、Confluence 等）交互的 Atlassian MCP 服务"],

    ["Interact with your Harness account using natural language. This MCP server lets AI agents inspect and manage CI/CD pipelines, executions, services, environments, and deployments.", "使用自然语言与您的 Harness 账户交互。该 MCP 服务允许 AI 智能体检查和管理 CI/CD 流水线、执行记录、服务、环境及部署。"],
    ["Interact with your Harness account using natural language. This MCP server lets AI agents inspect and manage CI/CD pipelines, executions, services, environments,...", "使用自然语言与您的 Harness 账户交互。该 MCP 服务允许 AI 智能体检查和管理 CI/CD 流水线、执行记录、服务与环境..."],
    ["Interact with your Harness account using natural language.", "使用自然语言与您的 Harness 账户交互。"],

    ["SonarQube MCP Server enables AI assistants to interact with SonarQube instances for code quality analysis, project management, and quality gate operations.", "SonarQube MCP 服务使 AI 助手能够与 SonarQube 实例交互，以执行代码质量分析、项目管理和质量门禁操作。"],
    ["SonarQube MCP Server enables AI assistants to interact with SonarQube instances for code quality analysis, project management, and quality gate operations", "SonarQube MCP 服务使 AI 助手能够与 SonarQube 实例交互，以执行代码质量分析、项目管理和质量门禁操作"],

    ["Netlify MCP Server enables AI assistants to interact with Netlify's platform for managing sites, deployments, domains, and other web development workflows.", "Netlify MCP 服务使 AI 助手能够与 Netlify 平台交互，以管理站点、部署、域名及其他 Web 开发工作流。"],
    ["Netlify MCP Server enables AI assistants to interact with Netlify's platform for managing sites, deployments, domains, and other web development workflows", "Netlify MCP 服务使 AI 助手能够与 Netlify 平台交互，以管理站点、部署、域名及其他 Web 开发工作流"],

    ["Sequential Thinking", "结构化深度思考 (Sequential Thinking)"],
    ["A Model Context Protocol server that provides structured thinking and reasoning capabilities for LLM conversations.", "为大语言模型 (LLM) 对话提供结构化思考与逻辑推理能力的模型上下文协议 (MCP) 服务。"],
    ["A Model Context Protocol server that provides structured thinking and reasoning capabilities for LLM conversations", "为大语言模型 (LLM) 对话提供结构化思考与逻辑推理能力的模型上下文协议 (MCP) 服务"],

    ["Sonatype Guide", "Sonatype 指南"],
    ["Sonatype MCP server for interacting with our dependency management and security intelligence platform.", "用于与依赖管理和安全情报平台交互的 Sonatype MCP 服务。"],
    ["Sonatype MCP server for interacting with our dependency management and security intelligence platform", "用于与依赖管理和安全情报平台交互的 Sonatype MCP 服务"],

    ["Google Maps Platform Code Assist", "Google Maps 平台 Code Assist"],
    ["Google Maps 平台 Code Assist", "Google Maps 平台 Code Assist"],
    ["The Google Maps Platform Code Assist MCP server provides your favorite AI coding assistant with up-to-date, official Google Maps Platform documentation, code samples, and best practices.", "Google Maps 平台 Code Assist MCP 服务为您喜爱的 AI 编程助手提供最新官方 Google Maps 平台文档、代码示例及最佳实践。"],
    ["The Google Maps Platform Code Assist MCP server provides your favorite AI coding assistant with up-to-date, official Google Maps Platform documentation, code samples...", "Google Maps 平台 Code Assist MCP 服务为您喜爱的 AI 编程助手提供最新官方 Google Maps 平台文档、代码示例及最佳实践..."],
    ["The Google Maps 平台 Code Assist MCP server provides your favorite AI coding assistant with up-to-date, official Google Maps 平台 documentation, code samples...", "Google Maps 平台 Code Assist MCP 服务为您喜爱的 AI 编程助手提供最新官方 Google Maps 平台文档、代码示例及最佳实践..."],

    ["ArizeTracingAssistant", "Arize 链路追踪助手 (ArizeTracingAssistant)"],
    ["This MCP server provides your LLM with docs and examples to instrument your AI apps with Arize AX. It also provides access to Arize support. Connect it to your IDE to start debugging traces.", "该 MCP 服务为您的 LLM 提供文档和示例，以便使用 Arize AX 埋点观测您的 AI 应用。它还提供对 Arize 支持的访问。将其连接到您的 IDE 开始调试链路跟踪。"],
    ["This MCP server provides your LLM with docs and examples to instrument your AI apps with Arize AX. It also provides access to Arize support. Connect it to your IDE...", "该 MCP 服务为您的 LLM 提供文档和示例，以便使用 Arize AX 埋点观测您的 AI 应用。它还提供对 Arize 支持的访问。将其连接到您的 IDE..."],
    ["This MCP server provides your LLM with docs and examples to instrument your AI apps with Arize AX.", "该 MCP 服务为您的 LLM 提供文档和示例，以便使用 Arize AX 埋点观测您的 AI 应用。"],
];

// 合并技能词条与 UI 词条
const COMBINED_PHRASES = [...skillPhrasePairs, ...UI_PHRASES];

// 4. 精确单词匹配
const EXACT_WORDS = {
    // 2.31.2 常规设置布局/权限、语音模式/音色选择器、外观对比度与字体
    "Learn more": "了解更多",
    "Learn more.": "了解更多。",
    "Use": "使用",
    "Interface Layout": "界面布局",
    "Knowledge Work": "知识工作",
    "Software Engineering": "软件工程",
    "Permission Preset": "权限预设",
    "Permission Settings": "权限设置",
    "Permission Details": "权限详情",
    "Permissions": "权限配置",
    "This Computer": "本机",
    "Remote": "远程对话",
    "Advanced": "高级选项",
    "and select": "并选择",
    "to have the agent generate a plan.": "即可让智能体生成实施计划。",
    "Voice mode": "语音模式",
    "Voice Mode": "语音模式",
    "Voice": "语音音色",
    "Voices": "音色列表",
    "Not set": "未设置",
    "Microphone": "麦克风",
    "System default": "系统默认",
    "System Default": "系统默认",
    "Recordings": "录音文件",
    "No recordings": "暂无录音",
    "Delete all": "全部删除",
    "Workspaces": "工作区",
    "New Workspace": "新建工作区",
    "No Project": "不使用项目",
    "Last Workspace": "上次使用的工作区",
    "Best of N": "Best of N 多路并行",
    "Labs": "实验室功能 (Labs)",
    "Contrast": "对比度",
    "Strong": "高对比度",
    "Font": "界面字体",
    "System UI": "系统默认 (System UI)",
    "Font Size": "字体大小",
    "Configure global allowed and denied resource permissions.": "配置全局允许和拒绝访问的资源权限。",
    "Configure global allowed and denied resource permissions": "配置全局允许和拒绝访问的资源权限",
    "Configure what the agent can do in local and remote conversations.": "配置智能体在本地和远程对话中可执行的操作权限。",
    "Configure what the agent can do in local and remote conversations": "配置智能体在本地和远程对话中可执行的操作权限",
    "No automations yet": "暂无自动化任务",
    "No scheduled tasks yet": "暂无定时任务",
    "Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here.": "按计划定时运行提示词，例如每天早晨汇总昨日代码改动。执行记录将在此显示。",
    "Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here": "按计划定时运行提示词，例如每天早晨汇总昨日代码改动。执行记录将在此显示",
    "Refresh all credentials": "刷新全部凭据",
    "Refreshing credentials...": "正在刷新凭据...",
    "Refreshed credentials for all automations.": "已刷新所有自动化的凭据。",
    "Failed to refresh credentials": "刷新凭据失败",
    "Creates a local automation that runs on this computer": "在本地计算机上创建并运行自动化任务",
    "No matching projects": "未找到匹配的项目",
    "No matching workspaces": "未找到匹配的工作区",
    "No remote projects": "未找到远程项目",
    "No remote workspaces": "未找到远程工作区",
    "No projects found": "未找到项目",
    "No workspaces found": "未找到工作区",
    "Browsing Data": "浏览数据",
    "Cookies by Site": "按站点管理 Cookie",
    "Clear Browsing Data?": "确认清除浏览数据？",
    "Sites with cookies": "包含 Cookie 的站点",
    "Search sites...": "搜索站点...",
    "Keybinding Scheme": "键位映射方案",
    "VS Code Default": "VS Code 默认方案",
    "Antigravity (AGY) Style": "Antigravity (AGY) 风格",
    "Customize Shortcuts": "自定义快捷键",
    "SSH Config": "SSH 配置",
    "SSH Host": "SSH 主机",
    "SSH host": "SSH 主机",
    "Hidden hosts": "已隐藏的主机",
    "Recent": "最近使用",
    "Show Details": "显示详情",
    "Side Question": "侧边追问",
    "Main Agent": "主智能体",
    "Layout": "布局",
    "Pause": "暂停",
    "Resume": "恢复",
    "All agents": "全部智能体",
    "Stop all agents": "停止所有智能体",
    "Filter agents": "筛选智能体",
    "Remote Control Instances": "远程控制实例",
    "Text Selection": "文本选择",
    "Not signed in": "未登录",
    "Pull Requests": "拉取请求 (Pull Requests)",
    "Switch To": "切换至",
    "Use Default": "使用默认",
    "Access restricted": "访问受限",
    "Open in settings": "在设置中打开",
    "Session Summary": "会话摘要",
    "Last Prompt": "上一条提示词",
    "File Reads": "文件读取",
    "Resources": "资源",
    "Optional": "可选",
    "Review contents": "预览内容",
    "Add anyway": "仍然添加",
    "MCP error": "MCP 错误",
    "MCP server error": "MCP 服务错误",
    "Model": "模型",
    "Best of N Models": "Best of N 模型",
    "No models available": "暂无可用模型",
    "Loading models...": "正在加载模型...",
    "Low": "低",
    "Medium": "中等",
    "High": "高",
    "Extra": "极高",
    "Max": "最大",
    "Orchestrator (Neon)": "智能调度 (Neon)",
    "Orchestrator (Argon)": "智能调度 (Argon)",
    "Orchestrator (Hydrogen)": "智能调度 (Hydrogen)",
    "Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used.": "由 Neon 主导，可将常规步骤分流给 Hydrogen 处理。保持同等的 Neon 级质量，同时消耗更少 Token。",
    "Orchestrator Settings": "智能调度设置",
    "Orchestrator Model": "规划调度模型",
    "Executor Model": "执行模型",
    "Orchestrator": "智能调度 (Orchestrator)",
    "Default (Gemini Pro)": "默认 (Gemini Pro)",
    "Dictation languages": "语音听写语言",
    "Auto-detect (browser defaults)": "自动检测（浏览器默认）",
    "Reset to auto": "重置为自动",
    "Revoke all": "全部撤销",
    "Allowed by you": "您已允许",
    "Included with plugin": "随插件附带",
    "Manage permissions": "管理权限",
    "No plugins available": "暂无可用插件",
    "Filter plugins": "筛选插件",
    "Customize Sidebar": "自定义侧边栏",
    "Inbox Mode": "收件箱模式",
    "Working Section": "工作分组",
    "Auto-Resolve": "自动归档 (Auto-Resolve)",
    "Show Automations": "显示自动化",
    "Show Plugins": "显示插件",
    "Show or Hide Plugins": "显示或隐藏插件",
    "Plugins Options": "插件选项",
    "Coordinators Options": "协调器选项",
    "Only Automations": "仅自动化",
    "Filters": "筛选条件",
    "Last Activity": "最近活动",
    "Manual Order": "手动排序",
    "Subtitle": "副标题",
    "Decorations": "状态装饰",
    "Auto Pin": "自动置顶",
    "Inbox": "收件箱",
    "Resolved": "已解决",
    "Needs Input": "等待输入",
    "Needs attention": "需要关注",
    "Stalled": "已停滞",
    "Unread": "未读",
    "Archived Only": "仅已归档",
    "Unsent draft": "未发送草稿",
    "New agent": "新建智能体",
    "For Me": "仅自己",
    "For My Team": "我的团队",
    "Cloud Conversation": "云端会话",
    "Cloud conversation": "云端会话",
    "Remove from Split": "从分屏移除",
    "Invite a Friend": "邀请好友",
    "Good Response": "优质回复",
    "Fallback Summary Used": "已使用回退摘要",
    "Application Menu": "应用菜单",
    "Empty directory": "空目录",
    "No longer active": "已不再活跃",
    "Recommended": "推荐",
    "Chosen": "已选",
    "Multi-select": "多选",
    "Provisioning": "正在配置",
    "Updating": "正在更新",
    "Move Up": "上移",
    "Move Down": "下移",
    "Hide": "隐藏",
    "Reply": "回复",
    "Permission": "权限",
    "Any time": "任何时间",
    "Never": "从不",
    "Pinned": "已置顶",
    "Active": "运行中",
    "Ready": "就绪",
    "Added": "已添加",
    "Weekdays": "工作日",
    "Category": "分类",
    "Computer": "本机电脑",
    "Environment": "环境",
    "Repo": "仓库",
    "None": "无",
    "Notification settings": "系统通知设置",
    "Font size": "字体大小",
    "Enter to send": "按 Enter 发送",
    "Command setup script": "命令初始化脚本",
    "Enable terminal sandbox": "启用终端沙箱",
    "Terminal command auto execution": "终端命令自动执行策略",
    "Enable sounds for agent": "启用智能体提示音",
    "Enable notifications for agent": "启用智能体系统通知",
    "Conversation steps": "对话执行步骤",
    "Custom context menus": "自定义右键菜单",
    "Screen reader mode": "屏幕阅读器模式",
    "Conversation width": "对话面板显示宽度",
    "Terminal placement": "终端显示位置",
    "Markdown artifact width": "Markdown 产物文档宽度",
    "Context and quota indicator": "上下文与配额指示器",
    "Open links in": "在何处打开链接",
    "Download location": "下载位置",
    "Enable browser agent": "启用浏览器智能体",
    "Browser JavaScript execution policy": "浏览器 JavaScript 执行策略",
    "Include Jetski default customizations": "包含默认自定义扩展",
    "Prevent sleep": "防止系统休眠",
    "Keep in menu bar": "保持后台运行 (托盘)",
    "Automatic check for updates": "自动检查更新",
    "Default workspace VCS": "默认工作区版本控制 (VCS)",
    "Default Cog repository": "默认 Cog 仓库",
    "Default Cog branch / ref": "默认 Cog 分支 / 引用",
    "Sync JJ worktrees to head": "将 JJ 工作树同步至最新提交 (Head)",
    "Delete all Remote Agents data": "清除所有远程智能体数据",
    "Enable telemetry": "启用使用情况统计 (遥测)",
    "Marketing emails": "接收产品动态邮件",
    "Google One referral": "Google One 推荐",
    "Device name": "设备名称",
    "Browsing data": "浏览数据",
    "Browsing history": "浏览历史记录",
    "Browser actuation rules": "浏览器操作执行规则",
    "Operating system": "操作系统",
    "Host environment": "宿主环境",
    "User type": "用户类型",
    "File reads": "文件读取",
    "File writes": "文件写入",
    "Terminal commands": "终端命令执行",
    "Commands outside sandbox": "沙箱外命令执行",
    "File access rules": "文件访问规则",
    "Network access rules": "网络访问规则",
    "Plugin permissions": "插件权限",
    "Tool permissions": "工具权限",
    "Enable sandbox mode": "启用沙箱模式",
    "Security preset": "安全策略预设",
    "Permission preset": "权限预设",
    "New conversation button": "新建对话按钮",
    "Build With Google plugins": "Google 官方插件扩展",
    "Manage hooks": "管理钩子 (Hooks)",
    "CitC workspace type": "CitC 工作区类型",
    "Enable AI credit overages": "启用 AI 积分超额扣费",
    "Select Sidebar Item 1": "选择侧边栏第 1 项",
    "Select Sidebar Item 2": "选择侧边栏第 2 项",
    "Select Sidebar Item 3": "选择侧边栏第 3 项",
    "Select Sidebar Item 4": "选择侧边栏第 4 项",
    "Select Sidebar Item 5": "选择侧边栏第 5 项",
    "Select Sidebar Item 6": "选择侧边栏第 6 项",
    "Select Sidebar Item 7": "选择侧边栏第 7 项",
    "Select Sidebar Item 8": "选择侧边栏第 8 项",
    "Select Sidebar Item 9": "选择侧边栏第 9 项",
    "Add Context": "添加上下文",
    "Files": "文件",
    "Mentions": "@ 引用",
    "Actions": "快捷操作",
    "Drive": "云端硬盘 (Drive)",
    "Log in": "去登录",
    "Context Providers": "上下文提供程序",
    "Used for:": "用于：",
    "Network Secret": "网络密钥",
    "Environment Variable": "环境变量",
    "Global (all projects)": "全局（所有项目）",
    "Paste .env": "粘贴 .env",
    "Parse .env": "解析 .env",
    "Auth format": "认证格式",
    "Environment error": "环境错误",
    "Search settings": "搜索设置",
    "Settings search results": "设置搜索结果",
    "No matching results": "未找到匹配结果",
    "Org required": "组织强制要求",
    "Org recommended": "组织推荐",
    "Configure": "配置",
    "Feeds": "动态信息流",
    "Filter feed": "筛选动态",
    "Agents Options": "智能体选项",
    "Needs you": "需要您处理",
    "Done": "完成",
    "Input required": "等待用户输入",
    "Administrator access (UAC)": "管理员权限 (UAC)",
    "Environment paused": "运行环境已暂停",
    "Hide from Sidebar": "从侧边栏隐藏",
    "Close details": "关闭详情",
    "Resize details panel": "调整详情面板宽度",
    "View plan": "查看计划",
    "Comment on plan": "对计划添加评论",
    "Review details": "查看审核详情",
    "Run now": "立即运行",
    "Parent thread": "父级对话线程",
    "Open parent conversation": "打开父会话",
    "Subagent worker": "子代理工作进程",
    "Full screen": "全屏查看",
    "Inspect": "检查",
    "Mark done": "标记为完成",
    "Respond": "响应",
    "Steps": "执行步骤",
    "Diff": "差异对比",
    "Screenshot": "屏幕截图",
    "Run error": "运行错误",
    "Canceling": "正在取消",
    "Unread message": "未读消息",
    "Mention suggestions": "提及建议",
    "Switch mic": "切换麦克风",
    "Record Audio": "录制音频",
    "Conversation input": "对话输入框",
    "Open conversation": "打开会话",
    "Add reaction": "添加表情回应",
    "Reply in Thread": "在线程中回复",
    "Reply in thread": "在线程中回复",
    "New Personal Agent": "新建个人智能体",
    "New Team Agent": "新建团队智能体",
    "Non-admin": "非管理员",
    "Side Pane UI Available": "侧边栏面板界面可用",
    "No changes to review": "暂无可审核的变更",
    "No events recorded": "暂无事件记录",
    "Zoom": "缩放",

    // 2.29.0 用户反馈高频精确词条
    "Auto (Preview)": "自动模式 (预览版)",
    "Automatically decide if commands run.": "自动判断是否执行命令。",
    "Automatically decide if commands run": "自动判断是否执行命令",
    "Built-in Browser": "内置浏览器",
    "Built-in browser": "内置浏览器",
    "External Browser": "外部浏览器",
    "External browser": "外部浏览器",
    "Built-in Browser Settings": "内置浏览器设置",
    "External Browser Settings": "外部浏览器设置",
    "Open Links In": "在何处打开链接",
    "Download Location": "下载位置",
    "Browsing History": "浏览历史",
    "Browser Subagent": "浏览器子代理",
    "Browser subagent": "浏览器子代理",
    "Enable Notifications for Agent": "启用智能体系统通知",
    "Enable Sounds for Agent": "启用智能体提示音",
    "Sound": "提示音",
    "Volume": "音量",
    "Open File Search": "打开文件搜索",
    "New Tab": "新建标签页",
    "Reopen Closed Tab": "重新打开已关闭的标签页",
    "Move Conversation Up": "上移会话",
    "Move Conversation Down": "下移会话",
    "Previous Side Panel Tab": "上一个侧边栏标签页",
    "Next Side Panel Tab": "下一个侧边栏标签页",
    "No conversations yet": "暂无会话",
    "Show All": "查看全部",
    "Show all": "查看全部",
    "Give Feedback": "提供反馈",
    "Give feedback": "提供反馈",
    "Change...": "更改...",
    "Change…": "更改…",
    "Search MCP servers by name": "按名称搜索 MCP 服务",
    "Search MCP servers": "搜索 MCP 服务",
    "Search MCP server": "搜索 MCP 服务",
    "Configured MCP Servers": "已配置的 MCP 服务",
    "Available MCP Servers": "可用 MCP 服务",
    "Installed MCP Servers": "已安装的 MCP 服务",
    "No MCP servers found": "未找到匹配的 MCP 服务",
    "Custom MCP Server": "自定义 MCP 服务",
    "Add custom MCP server": "添加自定义 MCP 服务",
    "Add Custom Server": "添加自定义服务",
    "Manage MCP Servers": "管理 MCP 服务",
    "Google Kubernetes Engine (Remote)": "Google Kubernetes Engine (远程)",
    "Google Cloud Bigtable Admin": "Google Cloud Bigtable 管理",
    "Google Cloud CLI (Preview)": "Google Cloud CLI (预览)",
    "Google Cloud Apigee API hub": "Google Cloud Apigee API 中心",
    "Knowledge Catalog": "知识目录 (Knowledge Catalog)",
    "MCP Toolbox for Databases": "数据库 MCP 工具箱 (MCP Toolbox for Databases)",
    "Oracle Database": "Oracle 数据库",
    "Google Home Developer": "Google Home 开发者",
    "Sequential Thinking": "结构化深度思考 (Sequential Thinking)",
    "Sonatype Guide": "Sonatype 指南",
    "Google Maps Platform Code Assist": "Google Maps 平台 Code Assist",
    "Google Maps 平台 Code Assist": "Google Maps 平台 Code Assist",
    "ArizeTracingAssistant": "Arize 链路追踪助手 (ArizeTracingAssistant)",

    "Outside of folders file access policy": "工作目录外文件访问策略",
    "Terminal Command Auto Execution": "终端命令自动执行策略",
    "Terminal Command Auto Execution Policy": "终端命令自动执行策略",
    "Terminal Command Execution Policy": "终端命令执行策略",
    "Terminal Command Execution": "终端命令执行策略",
    "Controls the actions the agent can take.": "控制智能体可以执行的操作范围。",
    "Controls whether terminal commands require your approval before running.": "控制运行终端命令前是否需要您的审核与批准。",
    "Modify permissions for file, terminal, and MCP tools.": "修改文件、终端以及 MCP 工具的权限。",
    "Configures how the agent tries to access files outside of its working folders.": "配置智能体尝试访问其工作目录之外的文件时的处理策略。",
    "Folders": "文件夹",
    "Folder": "文件夹",
    "Disabled": "已禁用",
    "Catppuccin": "Catppuccin 浅色",
    "Catppuccin Light": "Catppuccin 浅色",
    "Catppuccin Dark": "Catppuccin 深色",
    "Fast Mode": "极速模式",
    "Fast mode": "极速模式",
    "Planning Mode": "规划模式",
    "Planning mode": "规划模式",
    "Task Mode": "任务模式",
    "Task mode": "任务模式",
    "Security Policy Preset": "安全策略预设",
    "Security Policy": "安全策略",
    "Danger Zone": "危险区域",
    "Delete Project": "删除项目",
    "Delete Conversation": "删除会话",
    "Delete conversation": "删除会话",
    "Delete Task": "删除任务",
    "Delete Artifact": "删除产物文档",
    "Require Review": "需要审核",
    "Tool Permissions": "工具权限",
    "Version": "版本",
    "App version": "应用版本",
    "Project": "项目",
    "Local Permissions": "本地权限",
    "Global Permissions": "全局权限",
    "Workspace Permissions": "工作区权限",
    "Dart and Flutter": "Dart 与 Flutter",
    "Google Maps Platform": "Google Maps 平台",
    "Inherit 常规设置": "继承常规设置",
    "Inherit General Settings": "继承全局常规设置",
    "Inherit General": "继承常规设置",
    "Inherit Global Settings": "继承全局设置",
    "Inherit Global": "继承全局设置",
    "Inherit Workspace Settings": "继承工作区设置",
    "Inherit Workspace": "继承工作区设置",
    "Enabled": "已启用",
    "Commands": "命令",
    "Window": "窗口",
    "Create Project": "新建项目",
    "Command Palette": "命令面板",
    "Commands Outside Sandbox": "沙箱外命令执行",
    "Open System Preferences": "打开系统偏好设置",
    "Agent terminated due to error": "智能体因错误而终止",
    "Copy debug info": "复制调试信息",
    "Copy Debug Info": "复制调试信息",
    "Split Right": "向右分屏",
    "Split Down": "向下分屏",
    "Split Left": "向左分屏",
    "Split Up": "向上分屏",
    "Replace With New": "替换为新建",
    "Replace with New": "替换为新建",
    "Split": "分屏",
    "Plugins": "插件扩展",
    "Customize": "自定义配置",
    "Custom Agents": "自定义代理",
    "Automatic Check for Updates": "自动检查更新",
    "Check for Updates": "检查更新",
    "Advanced Settings": "高级设置",
    "Allow running this command?": "允许运行此命令吗？",
    "Yes, allow this time": "允许，仅本次允许",
    "No (tell the agent what to do instead)": "拒绝（告诉智能体改做什么）",
    "Skip": "跳过",
    "Submit": "提交",
    "Add": "添加",
    "Back": "返回",
    "← Back": "← 返回",
    "One Light": "One 浅色",
    "Solarized Light": "Solarized 浅色",
    "One Dark": "One 深色",
    "Solarized Dark": "Solarized 深色",
    "Minimize": "最小化",
    "Maximize": "最大化",
    "Close": "关闭",
    "Zoom In": "放大",
    "Zoom Out": "缩小",
    "Reset Zoom": "重置缩放",
    "Close Tab": "关闭标签页",
    "Go Back": "返回",
    "Go Forward": "前进",
    "Focus Input": "聚焦输入框",
    "File Picker": "文件选择器",
    "Picker": "选择器",
    "Working": "正在运行",
    "General Feedback": "常规意见与反馈",
    "Dismiss": "知道了",
    "Invalid Media": "附件无效",
    "Device Name": "设备名称",
    "Device name": "设备名称",
    "copy link": "复制链接",
    "Copy link": "复制链接",
    "Copy Link": "复制链接",
    "Always Proceed": "始终自动执行",
    "Always proceed": "始终自动执行",
    "Always Ask": "每次询问",
    "Always ask": "每次询问",
    "Request Review": "请求审核",
    "Request review": "请求审核",
    "Default": "默认",
    "Narrow": "较窄",
    "Wide": "较宽",
    "Queue": "排队等待",
    "Strict": "严格模式",
    "Upgrade": "升级方案",
    "Plan": "当前方案",
    "Global": "全局",
    "Skills": "技能",
    "Projects": "项目管理",
    "Subagents": "子代理",
    "Artifacts": "产物文档",
    "Terminals": "终端控制台",
    "Terminal": "终端",
    "Settings": "设置",
    "Proceed": "继续执行",
    "Approve": "批准",
    "Reject": "拒绝",
    "Retry": "重试",
    "Cancel": "取消",
    "Send": "发送",
    "Stop": "停止",
    "Attach": "附件",
    "Copied": "已复制",
    "Copy": "复制",
    "Clear": "清空",
    "Delete": "删除",
    "Rename": "重命名",
    "Search": "搜索",
    "Filter": "筛选",
    "Accept": "接受",
    "Revert": "放弃",
    "Allow": "允许",
    "Ask": "询问",
    "Deny": "拒绝",
    "Theme": "主题",
    "Notifications": "系统通知",
    "Light": "明亮",
    "Dark": "暗黑",
    "System": "跟随系统",
    "Quit": "退出",
    "Docs": "官方文档",
    "Help": "帮助",
    "File": "文件",
    "Edit": "编辑",
    "View": "视图",
    "Open": "打开",
    "Chat": "对话",
    "App": "应用设置",
    "Application": "应用设置",
    "Custom": "自定义",
    "Full machine": "整机访问模式",
    "Turbo": "极速模式 (Turbo)",
    "Turbo mode": "极速模式",
    "Turbo Mode": "极速模式",
    "Every command requires approval.": "所有命令均需手动审核批准。",
    "Every command requires approval": "所有命令均需手动审核批准",
    "Ask before sensitive operations.": "执行敏感操作前进行确认。",
    "Ask before sensitive operations": "执行敏感操作前进行确认",
    "Run all commands without restrictions.": "无限制自动执行所有命令。",
    "Run all commands without restrictions": "无限制自动执行所有命令",
    "Use Global Settings": "使用全局设置",
    "Use Global settings": "使用全局设置",
    "Use global settings": "使用全局设置",
    "Use 全局设置": "使用全局设置",
    "Use Project Settings": "使用项目设置",
    "Use Project settings": "使用项目设置",
    "Use 项目设置": "使用项目设置",
    "Use Workspace Settings": "使用工作区设置",
    "Use Workspace settings": "使用工作区设置",
    "Use 工作区设置": "使用工作区设置",
    "Project Settings": "项目设置",
    "Project settings": "项目设置",
    "Global Settings": "全局设置",
    "Global settings": "全局设置",
    "Workspace Settings": "工作区设置",
    "Workspace settings": "工作区设置",
    "Download": "下载安装",
    "Downloaded": "已安装",
    "Install": "安装",
    "Installed": "已安装",
    "Uninstall": "卸载",
    "Science": "科学研究",
    "Firebase": "Firebase 全栈",
    "Android": "Android 开发",
    "Local": "本地环境",
    "Always": "始终允许",
    "Confirm": "确认",
    "Run": "运行",
    "Feedback": "意见反馈",
    "Preset": "预设风格",
    "Background": "背景色",
    "Foreground": "前景色",
    "Accent": "强调色",
    "Description": "详细描述",

    // === 2.22.0 新增: 右键菜单、自动化、Token 预算、插件商城精确词条 ===
    "Paste": "粘贴",
    "Cut": "剪切",
    "Redo": "重做",
    "Undo": "撤销",
    "Duplicate": "创建副本",
    "Unarchive": "取消归档",
    "Archive": "归档",
    "Unpin": "取消置顶",
    "Pin": "置顶",
    "Refresh": "刷新",
    "Shortcuts": "快捷键",
    "Conversations": "历史会话",
    "Customizations": "自定义扩展",
    "Other Customizations": "其他自定义扩展",
    "Other 自定义扩展": "其他自定义扩展",
    "Appearance": "外观设置",
    "Models": "模型配置",
    "General": "常规设置",
    "General Settings": "常规设置",
    "Account": "账号设置",
    "Browser": "浏览器",
    "Auto": "自动模式",
    "Auto (detected)": "自动检测",
    "Standalone": "未归属项目会话",
    "Fill": "铺满",
    "Verbose": "详细模式",
    "Connect": "连接",
    "OK": "确定",
    "Security": "安全",
    "Issued to": "颁发给",
    "Issued by": "颁发者",
    "Valid until": "有效期至",
    "Protocol": "协议",
    "Environments": "环境设置",
    "Developer": "开发者设置",
    "Running": "后台运行进程",
    "Review Policy": "审核策略",
    "Nickname": "设备昵称",
    "Execution": "执行策略",
    "Accessibility": "辅助功能",
    "Updater": "应用更新",
    "Quota": "配额管理",
    "Bottom Panel": "底部面板",
    "Side Panel": "侧边栏面板",
    "Side Panel Preview": "侧边栏预览",
    "New Browser": "新建浏览器",
    "Built-in Browser (Default)": "内置浏览器 (默认)",
    "External Browser (Default)": "外部浏览器 (默认)",
    "Side Panel (Default)": "侧边栏 (默认)",
    "New Tab (Default)": "新建标签页 (默认)",
    "Proceed in Sandbox": "仅在沙箱执行",
    "No compatible devices found.": "未找到兼容的设备。",
    "An embedded page on this page says": "当前页面中的嵌入式页面提示：",
    "This page says": "此页面提示：",
    "View site information": "查看站点信息",
    "Cookies and site data": "Cookie 和网站数据",
    "Clear cookies and site data": "清除 Cookie 和网站数据",
    "Certificate details": "证书详情",
    "Certificate is valid": "证书有效",
    "Certificate is not valid": "证书无效",
    "Connection is secure": "连接安全",
    "Accept Step": "接受步骤",
    "Reject Step": "拒绝步骤",
    "Start Voice Recording": "开始语音输入",
    "Stop Voice Recording": "停止语音输入",
    "Mute Voice Mic": "静音语音麦克风",
    "Mute Voice Speaker": "静音语音扬声器",
    "Toggle File Viewer": "切换文件查看器",
    "Toggle Side Panel": "切换侧边栏",
    "Toggle Maximize Side Panel": "切换最大化侧边栏",
    "Toggle Overview Panel": "切换概览面板",
    "Continue Response": "继续生成回复",
    "Split Conversation Vertically": "垂直拆分会话",
    "Split Conversation Horizontally": "水平拆分会话",
    "Equalize Split Panes": "均分分屏窗格",
    "Close Terminal Tab": "关闭终端标签页",
    "Search Conversations": "搜索会话",
    "Open Workspace Selector": "打开工作区选择器",
    "Open in Cider": "在 Cider 中打开",
    "Add to Chat": "添加到对话",
    "Quote Selection": "引用选中内容",
    "Open in Code Search": "在代码搜索中打开",
    "Comment on Selection": "对选中内容添加评论",
    "Go Back in Pane": "在窗格中后退",
    "Go Forward in Pane": "在窗格中前进",
    "Complete Onboarding Step": "完成引导步骤",
    "Code Search": "代码搜索",
    "Open Commit Graph": "打开提交图谱",
    "Open Conversation": "打开会话",
    "Archive / Restore": "归档 / 恢复",
    "Terminal: Add to Chat": "终端：添加到对话",
    "Refresh gcert Credentials": "刷新 gcert 凭据",
    "Copy Conversation Markdown": "复制会话为 Markdown",
    "Archive This Conversation": "归档此会话",
    "Pin This Conversation": "置顶此会话",
    "Unpin This Conversation": "取消置顶此会话",
    "Find in Conversation": "在会话中查找",
    "Mark All as Read": "全部标为已读",
    "Mark This Conversation as Read": "将此会话标为已读",
    "Mark This Conversation as Unread": "将此会话标为未读",
    "Rename This Conversation": "重命名此会话",
    "Move to New Group": "移动到新分组",
    "Remove from Group": "从分组中移除",
    "Open Trajectory Debug View": "打开轨迹调试视图",
    "Copy Conversation ID": "复制会话 ID",
    "Copy Trajectory ID": "复制轨迹 ID",
    "Toggle Between Light/Dark Themes": "切换浅色/深色主题",
    "Cancel Generation": "取消生成",
    "Automations": "自动化",
    "Automation": "自动化任务",
    "Scheduled Tasks": "计划与定时任务",
    "Scheduled Task": "定时任务",
    "UI Plugins": "界面插件 (UI Plugins)",
    "UI Extensions": "界面扩展 (UI Extensions)",
    "UI extensions": "界面扩展 (UI Extensions)",
    "Create with Prompt": "使用提示词创建",
    "New": "新建",
    "New Automation": "新建自动化任务",
    "Add Automation": "添加自动化任务",
    "Add automation": "添加自动化任务",
    "New Scheduled Task": "新建定时任务",
    "Add Scheduled Task": "添加定时任务",
    "Add scheduled task": "添加定时任务",
    "Creating\u2026": "正在创建...",
    "Creating...": "正在创建...",
    "Adding...": "正在添加...",
    "Removing...": "正在移除...",
    "Saving...": "正在保存...",
    "Starting...": "正在启动...",
    "Stopping...": "正在停止...",
    "Loading...": "加载中...",
    "Uninstalling...": "正在卸载...",
    "Installing...": "正在安装...",
    "Saved": "已保存",
    "Save": "保存",
    "Reset": "重置",
    "Name": "名称",
    "Schedule": "执行计划",
    "Trigger": "触发条件",
    "Time Trigger": "定时触发",
    "Event Trigger": "事件触发",
    "Trigger Type": "触发类型",
    "Frequency": "执行频率",
    "Hourly": "每小时",
    "Daily": "每天",
    "Weekly": "每周",
    "Monday": "星期一",
    "Tuesday": "星期二",
    "Wednesday": "星期三",
    "Thursday": "星期四",
    "Friday": "星期五",
    "Saturday": "星期六",
    "Sunday": "星期日",
    "Select Day": "选择星期",
    "Select Hour": "选择时间",
    "around": "大约",
    "Prompt": "提示词 (Prompt)",
    "Events": "触发事件记录",
    "Task Logs": "任务日志",
    "Back to Automations": "返回自动化列表",
    "Select workspace": "选择工作区",
    "No projects created": "暂未创建项目",
    "Status": "运行状态",
    "Type": "类型",
    "Command": "执行命令",
    "Uptime": "运行时长",
    "Running": "运行中",
    "Starting": "正在启动",
    "Stopped": "已停止",
    "Error": "错误",
    "Backoff": "退避重试中",
    "Unknown": "未知",
    "Scheduled": "定时任务",
    "Generic": "通用后台进程",
    "Rules": "规则 (Rules)",
    "MCP Tools": "MCP 工具 (MCP Tools)",
    "System Prompt": "系统提示词",
    "Context usage": "上下文 Token 占用",
    "Demoted": "已降级",
    "Excluded": "已排除",
    "Hide breakdown": "收起明细",
    "Hide tools": "收起工具",
    "tokens (": "Tokens (",
    "tokens)": "Tokens)",
    "Marketplace": "插件市场",
    "Stay Tuned": "敬请期待",
    "Plugin Bundles Coming Soon": "插件套装即将推出",
    "Customizations Token Usage Breakdown": "自定义扩展 Token 占用分析",
    "Google Workspace": "Google Workspace 办公套件",
    "Build with Google": "与 Google 一起构建 (Build with Google)",
    "Google Docs": "Google 文档 (Docs)",
    "Google Sheets": "Google 表格 (Sheets)",
    "Google Slides": "Google 幻灯片 (Slides)",
    "Google Drive": "Google 云端硬盘 (Drive)",
    "Google Calendar": "Google 日历 (Calendar)",
    "Gemini API": "Gemini API 开发套件",
    "Data Agent Kit": "数据工程套件 (Data Agent Kit)",
    "Data Agent Kit for Google Cloud": "Google Cloud 数据智能体套件 (Data Agent Kit)",
    "Modern Web Guidance": "现代 Web 开发指南",
    "Google Developer Knowledge": "Google 开发者知识库",
    "Google Antigravity SDK": "Google Antigravity SDK 开发套件",
    "Android CLI": "Android 命令行工具 (CLI)",
    "See more": "展开更多",
    "See less": "收起",
    "See more results": "查看更多结果",
    "Try again": "重试",
    "Built In": "内置",
    "Blocked": "已拦截",
    "Setup required": "需要配置",
    "Enable": "启用",
    "Disable": "禁用",
    "Remove": "移除",
    "Overview": "概览",
    "Hooks": "钩子 (Hooks)",
    "Agents": "智能体",
    "MCP servers": "MCP 服务",
    "MCP Servers": "MCP 服务",
    "Skills & Rules": "技能与规则",
    "Accounts": "关联账户",
    "Connected": "已连接",
    "Sign in": "登录",
    "Sign out": "退出登录",
    "Reconnect": "重新连接",
    "Restart sign-in": "重新发起登录",
    "Reopen sign-in page": "重新打开登录页面",
    "Add account": "添加账户",
    "Needs re-auth": "需要重新授权",
    "Paste key": "粘贴密钥",
    "API key": "API 密钥",
    "Basic auth": "基础认证 (Basic)",
    "Domains:": "域名：",
    "Scopes:": "权限范围 (Scopes)：",
    "Event:": "触发事件：",
    "Target Tools:": "目标工具：",
    "Command:": "执行命令：",
    "Timeout:": "超时时间：",
    "Definition:": "配置定义：",
    "Save & Continue": "保存并继续",
    "Confirm & Save": "确认并保存",
    "Browse the Marketplace": "浏览插件市场",
    "Authenticate": "立即认证",
    "Disconnect": "断开连接",
    "Set up authentication": "配置身份认证",
    "Configured servers": "已配置的服务",
    "Bundled With the App": "随应用内置",
    "Included in:": "包含于：",
    "Listed in Your Config": "在您的配置中列出",
    "Found in This Workspace": "在当前工作区中发现",
    "Change": "更改",
    "Browse": "浏览...",
    "All": "全部"
};

// 5. 生成直接内联的 JavaScript 代码
const injectedCode = `
// ==========================================
// Antigravity 延迟安全中文本地化引擎 (Preload 隔离环境 - v4.2 全量终极版)
// ==========================================
(function initChineseLocalization() {
    try {
        const PHRASES = ${JSON.stringify(COMBINED_PHRASES)};
        const EXACT_WORDS = ${JSON.stringify(EXACT_WORDS)};

        PHRASES.sort((a, b) => b[0].length - a[0].length);

        const NORM_EXACT_MAP = Object.create(null);
        for (let i = PHRASES.length - 1; i >= 0; i--) {
            const [en, zh] = PHRASES[i];
            const k = en.replace(/\\s+/g, ' ').replace(/[\\u2018\\u2019]/g, "'").trim();
            if (k) NORM_EXACT_MAP[k] = zh;
        }
        for (const [en, zh] of Object.entries(EXACT_WORDS)) {
            const k = en.replace(/\\s+/g, ' ').replace(/[\\u2018\\u2019]/g, "'").trim();
            if (k) NORM_EXACT_MAP[k] = zh;
        }

        function isExcluded(node) {
            let el = node.nodeType === 1 ? node : node.parentElement;
            if (node.nodeType === 3 && el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')) {
                return true;
            }
            while (el) {
                const tag = el.tagName;
                if (tag === 'CODE' || tag === 'PRE' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') {
                    return true;
                }
                if (el.isContentEditable) {
                    return false;
                }
                if (el.classList && typeof el.classList.contains === 'function' && (
                    el.classList.contains('monaco-editor') ||
                    el.classList.contains('cm-content') ||
                    el.classList.contains('hljs') ||
                    el.classList.contains('token') ||
                    el.classList.contains('notranslate')
                )) {
                    return true;
                }
                el = el.parentElement;
            }
            return false;
        }

        function translateText(text) {
            if (!text || typeof text !== 'string' || !text.trim()) return text;
            let res = text;

            // 0. 精确整词/整句 O(1) 哈希优先匹配（防止被短语局部替换破坏）
            const trimmed0 = res.trim();
            if (EXACT_WORDS[trimmed0]) {
                return res.replace(trimmed0, EXACT_WORDS[trimmed0]);
            }
            const norm0 = trimmed0.replace(/\\s+/g, ' ').replace(/[\\u2018\\u2019]/g, "'");
            if (NORM_EXACT_MAP[norm0]) {
                return res.replace(trimmed0, NORM_EXACT_MAP[norm0]);
            }

            // 1. 特殊整句或已知混杂语句优先直接处理
            if (res.includes("使用 Gemini Interactions API 和 Live API 构建应用，，包含") || res.includes("使用 Gemini Interactions API 和 Live API 构建应用，包含 text generation")) {
                return "使用 Gemini Interactions API 和 Live API 构建应用，涵盖文本生成、多轮对话、流式传输、函数调用、托管智能体以及实时音视频等能力。";
            }
            if (res.includes("Also includes global settings when working")) {
                return "在当前项目中工作时，同时继承并应用全局设置。了解更多。";
            }
            if (res.includes("Inherits your 常规设置 settings when working") || res.includes("Inherits your General Settings settings when working") || res.includes("Inherits your General settings when working")) {
                return "在当前项目中工作时，直接继承并沿用您的全局常规设置。";
            }

            // 1.5 2.22.0 动态数值与结构化正则优先匹配（在短语替换前执行，避免局部词汇干扰）
            res = res.replace(/^([\\d,]+)\\s*\\/\\s*([\\d,]+)\\s*tokens\\s*\\(([\\d.]+%?)\\)$/gi, '$1 / $2 Tokens ($3)');
            res = res.replace(/^\\(([\\d,]+)\\s*tokens\\)(.*)$/gi, '($1 Tokens)$2');
            res = res.replace(/^Show\\s+(\\d+)\\s+breakdowns?$/gi, '展开 $1 项明细');
            res = res.replace(/^(\\d+)\\s+tools$/gi, '$1 个工具');
            res = res.replace(/^(\\d+)\\s+demoted$/gi, '$1 项已降级');
            res = res.replace(/^(\\d+)\\s+excluded$/gi, '$1 项已排除');
            res = res.replace(/^(\\d+)\\s+tools?\\s+excluded$/gi, '$1 个工具已排除');
            res = res.replace(/^(\\d+)\\s+accounts?$/gi, '$1 个账户');
            res = res.replace(/^Unnamed Agent\\s+(\\d+)$/gi, '未命名智能体 $1');
            res = res.replace(/^See\\s+(\\d+)\\s+more$/gi, '展开更多 ($1)');
            res = res.replace(/^See\\s+(\\d+)\\s+more\\s+(.+)$/gi, '展开其余 $1 项 $2');
            res = res.replace(/^See\\s+more\\s+in\\s+(.+)$/gi, '展开更多 $1 扩展');
            res = res.replace(/^See\\s+less\\s+in\\s+(.+)$/gi, '收起 $1 扩展');
            res = res.replace(/^See\\s+all\\s*\\((\\d+)\\)$/gi, '查看全部 ($1)');
            res = res.replace(/^The\\s+(.+?)\\s+MCP server requires configuration parameters before it can be started\\.$/gi, '$1 MCP 服务需要先配置参数后才能启动。');
            res = res.replace(/Exceeded the rules token budget\\.\\s*Full rule content \\(([\\d,]+)\\s*tokens\\)\\s*was replaced with a lightweight file-path pointer in context\\./gi, '超出规则 Token 预算上限。完整规则内容（$1 Tokens）在上下文中已替换为轻量级文件路径指针。');
            res = res.replace(/Exceeded the customization token budget \\(([\\d,]+)\\s*tokens\\)\\s*and was excluded from context\\./gi, '超出自定义扩展 Token 预算上限（$1 Tokens），已从上下文中排除。');
            res = res.replace(/All tools in this MCP server \\(([\\d,]+)\\s*tokens\\)\\s*exceeded the customization budget and were excluded from context\\./gi, '此 MCP 服务中的所有工具（$1 Tokens）超出自定义扩展预算上限，已从上下文中排除。');
            res = res.replace(/(\\d+)\\s+tools?\\s+in this MCP server \\(([\\d,]+)\\s*tokens\\)\\s*exceeded the customization budget and were excluded from context\\./gi, '此 MCP 服务中有 $1 个工具（$2 Tokens）超出自定义扩展预算上限，已从上下文中排除。');
            res = res.replace(/(\\d+)\\s+rules?\\s+exceeded the rules budget and (?:was|were) demoted from full inline content to a file-path pointer\\./gi, '有 $1 条规则超出规则预算上限，已从完整内联内容降级为文件路径指针。');
            res = res.replace(/(\\d+)\\s+items?\\s+in\\s+(.+?)\\s+exceeded the customization budget and (?:was|were) excluded from context\\./gi, '$2 中有 $1 项超出自定义扩展预算上限，已从上下文中排除。');
            res = res.replace(/^Task\\s+"(.+?)"\\s+not found\\.$/gi, '未找到任务 "$1"。');
            res = res.replace(/^Automation\\s+"(.+?)"\\s+not found\\.$/gi, '未找到自动化任务 "$1"。');
            res = res.replace(/^Triggered\\s+(.+)$/gi, '触发于 $1');
            res = res.replace(/^Use\\s+(?:全局设置|Global\\s+Settings?)$/gi, '使用全局设置');
            res = res.replace(/^Use\\s+(?:项目设置|Project\\s+Settings?)$/gi, '使用项目设置');
            res = res.replace(/^Use\\s+(?:工作区设置|Workspace\\s+Settings?)$/gi, '使用工作区设置');
            res = res.replace(/^Use\\s+(.+)$/gi, '使用 $1');

            // 1.6 2.31.0 / 2.31.2 结构化整句动态正则（优先于短语拆分替换）
            res = res.replace(/^No\\s+(automations|scheduled tasks)\\s+yet$/gi, (_, kind) => {
                return kind.toLowerCase().includes('auto') ? '暂无自动化任务' : '暂无定时任务';
            });
            res = res.replace(/^No\\s+(automations|scheduled tasks)\\s+match\\s+[\\u201c"'](.+?)[\\u201d"']\\.?$/gi, (_, kind, q) => {
                const k = kind.toLowerCase().includes('auto') ? '自动化任务' : '定时任务';
                return '未找到匹配 “' + q + '” 的' + k + '。';
            });
            res = res.replace(/^No\\s+(projects|workspaces)\\s+found$/gi, (_, k) => {
                return '未找到' + (k.toLowerCase().includes('project') ? '项目' : '工作区');
            });
            res = res.replace(/^No\\s+matching\\s+(projects|workspaces)$/gi, (_, k) => {
                return '未找到匹配的' + (k.toLowerCase().includes('project') ? '项目' : '工作区');
            });
            res = res.replace(/^No\\s+remote\\s+(projects|workspaces)$/gi, (_, k) => {
                return '未找到远程' + (k.toLowerCase().includes('project') ? '项目' : '工作区');
            });
            res = res.replace(/^Couldn't delete cookies for\\s+(.+?)\\.\\s*Try again\\.?$/gi, '无法删除 $1 的 Cookie，请重试。');
            res = res.replace(/^Resume\\s+(\\d+)\\s+comment drafts?$/gi, '恢复 $1 条评论草稿');
            res = res.replace(/^Captured DOM tree for\\s+(.+?)\\.?$/gi, '已捕获 $1 的 DOM 树。');
            res = res.replace(/^Orchestrator\\s*\\((.+?)\\)$/gi, '智能调度 ($1)');
            res = res.replace(/^Used for:\\s*(.+)$/gi, '用于：$1');
            res = res.replace(/^Generation Steps\\s*\\((\\d+)\\)$/gi, '生成步骤 ($1)');
            res = res.replace(/^Hide non-admin\\s*\\((\\d+)\\)$/gi, '隐藏非管理员 ($1)');
            res = res.replace(/^Show all\\s*\\((\\d+)\\s+hidden\\)$/gi, '查看全部 ($1 项已隐藏)');
            res = res.replace(/^Show all\\s*\\((\\d+)\\)$/gi, '查看全部 ($1)');
            res = res.replace(/^Reset\\s*\\((\\d+)\\s+cleared\\)$/gi, '重置 (已清空 $1 项)');
            res = res.replace(/^(.+?)\\s+that may offload routine steps to\\s+([^.]+)\\.\\s*Same\\s+(.+?)-level quality,\\s*fewer tokens used\\.?$/gi, '由 $1 主导，可将常规步骤分流给 $2 处理。保持同等的 $3 级质量，同时消耗更少 Token。');
            res = res.replace(/^Choose\\s+(.+?)'s\\s+Voice$/gi, '选择 $1 的语音音色');
            res = res.replace(/^(.+?),\\s*voice\\s+(\\d+)\\s+of\\s+(\\d+)$/gi, '$1，音色 $2 / $3');
            res = res.replace(/^This deletes\\s+(\\d+)\\s+call recordings?\\s*\\((.+?)\\)\\s*from your machine\\.\\s*You can't undo this\\.$/gi, '这将从您的设备上删除 $1 条通话录音（$2）。此操作无法撤销。');
            res = res.replace(/^Deleted\\s+(\\d+)\\s+recordings?\\s*\\((.+?)\\)$/gi, '已删除 $1 条录音（$2）');
            res = res.replace(/^(\\d+)\\s+calls?\\s*\\u00b7\\s*(.+)$/gi, '$1 次通话 · $2');
            res = res.replace(/^Failed to delete recordings:\\s*(.+)$/gi, '删除录音失败：$1');
            res = res.replace(/^Clearing cookies and site data for\\s+(.+?)\\s+may sign you out of this site\\.?$/gi, '清除 $1 的 Cookie 和网站数据可能会导致您退出该网站的登录状态。');
            const viewInfoMatch = res.match(/^(.+?)\\.\\s*View site information$/i);
            if (viewInfoMatch) {
                return translateText(viewInfoMatch[1]) + '。查看站点信息';
            }

            // 2. 长短语字典替换
            for (let i = 0; i < PHRASES.length; i++) {
                const [en, zh] = PHRASES[i];
                if (res.includes(en)) {
                    res = res.replaceAll(en, zh);
                }
            }

            // 2.1 多行与空白折叠归一化匹配 (针对 YAML 块折叠换行等情况)
            if (/[a-zA-Z]{3,}/.test(res)) {
                const normRes = res.replace(/\\s+/g, ' ').replace(/[\\u2018\\u2019]/g, "'").trim();
                if (NORM_EXACT_MAP[normRes]) {
                    return NORM_EXACT_MAP[normRes];
                }
            }

            // 3. 精确单词匹配
            const trimmed = res.trim();
            if (EXACT_WORDS[trimmed]) {
                return res.replace(trimmed, EXACT_WORDS[trimmed]);
            }

            // 4. 弹窗与权限交互
            if (res.includes("Allow running this command?")) {
                res = res.replaceAll("Allow running this command?", "允许运行此命令吗？");
            }
            if (res.includes("Yes, allow this time")) {
                res = res.replaceAll("Yes, allow this time", "允许，仅本次允许");
            }
            if (res.includes("No (tell the agent what to do instead)")) {
                res = res.replaceAll("No (tell the agent what to do instead)", "拒绝（告诉智能体改做什么）");
            }

            // 5. 动态正则处理
            res = res.replace(/Permanently delete\\s+([\\s\\S]+?)\\s+including\\s+(\\d+)\\s+active\\s+conversations?\\./gi, '永久删除 $1（包含 $2 个活动会话）。');
            res = res.replace(/Permanently delete\\s+([\\s\\S]+?)\\s+including/gi, '永久删除 $1，包含');
            res = res.replace(/Modified in\\s+([\\s\\S]+)/gi, '已在 $1 中修改');
            res = res.replace(/Learn more about\\s+([\\s\\S]+)/gi, '了解更多关于 $1');
            res = res.replace(/Learn more\\s+关于\\s+([\\s\\S]+)/gi, '了解更多关于 $1');
            res = res.replace(/Also includes global settings when working\\s*（仅当前项目）\\s*\\.?\\s*了解更多\\.?/gi, '在当前项目中工作时，同时继承并应用全局设置。了解更多。');
            res = res.replace(/Also includes global settings when working\\s*（仅当前项目）/gi, '在当前项目中工作时，同时继承并应用全局设置');
            res = res.replace(/Also includes global settings when working/gi, '在当前项目中工作时，同时继承并应用全局设置');
            res = res.replace(/Inherits your\\s+(.+?)\\s+settings when working\\s*（仅当前项目）\\s*\\.?/gi, '在当前项目中工作时，直接继承并沿用您的 $1 设置。');
            res = res.replace(/Inherits your\\s+(.+?)\\s+settings when working in this project\\s*\\.?/gi, '在当前项目中工作时，直接继承并沿用您的 $1 设置。');
            res = res.replace(/Inherits your\\s+(.+?)\\s+settings/gi, '继承您的 $1 设置');
            res = res.replace(/Inherit\\s+常规设置/gi, '继承常规设置');
            res = res.replace(/Inherit\\s+General Settings/gi, '继承全局常规设置');
            res = res.replace(/Inherit\\s+Global(\\s+Settings)?/gi, '继承全局设置');
            res = res.replace(/继承\\s+Global/gi, '继承全局设置');
            res = res.replace(/Inherit\\s+(.+)/gi, '继承 $1');
            res = res.replace(/^Configure\\s+(.+)$/gi, '配置 $1');

            // 5.1 用户最新截图针对性动态匹配与兜底
            // 2.29.0 截图 1 & 5: Auto (Preview)
            if (res.includes("Automatically decide if commands run")) {
                res = res.replaceAll("Automatically decide if commands run.", "自动判断是否执行命令。")
                         .replaceAll("Automatically decide if commands run", "自动判断是否执行命令");
            }
            if (res.includes("Auto (Preview)")) {
                res = res.replaceAll("Auto (Preview)", "自动模式 (预览版)");
            }

            // 2.29.0 截图 2: 浏览器设置页面
            if (res.includes("Configure link opening and built-in browser preferences")) {
                res = res.replaceAll("Configure link opening and built-in browser preferences.", "配置链接打开方式与内置浏览器偏好设置。")
                         .replaceAll("Configure link opening and built-in browser preferences", "配置链接打开方式与内置浏览器偏好设置");
            }
            if (res.includes("Choose where links open by default when clicked")) {
                res = res.replaceAll("Choose where links open by default when clicked.", "选择点击链接时的默认打开方式。")
                         .replaceAll("Choose where links open by default when clicked", "选择点击链接时的默认打开方式");
            }
            if (res.includes("Folder where files downloaded in the built-in browser are saved")) {
                res = res.replaceAll("Folder where files downloaded in the built-in browser are saved.", "内置浏览器下载文件的保存文件夹。")
                         .replaceAll("Folder where files downloaded in the built-in browser are saved", "内置浏览器下载文件的保存文件夹");
            }
            if (res.includes("Clear visited URLs and autocomplete suggestions from the built-in browser")) {
                res = res.replaceAll("Clear visited URLs and autocomplete suggestions from the built-in browser.", "清除内置浏览器的历史访问 URL 和自动补全建议。")
                         .replaceAll("Clear visited URLs and autocomplete suggestions from the built-in browser", "清除内置浏览器的历史访问 URL 和自动补全建议");
            }

            // 2.29.0 截图 3: 系统通知与声音
            if (res.includes("Manage your notification preferences")) {
                res = res.replaceAll("Manage your notification preferences.", "管理您的系统通知偏好设置。")
                         .replaceAll("Manage your notification preferences", "管理您的系统通知偏好设置");
            }
            if (res.includes("Show system notifications when your action is needed or the agent finishes")) {
                res = res.replaceAll("Show system notifications when your action is needed or the agent finishes.", "当需要您操作或智能体完成任务时显示系统通知。")
                         .replaceAll("Show system notifications when your action is needed or the agent finishes", "当需要您操作或智能体完成任务时显示系统通知");
            }
            if (res.includes("Play a sound when your action is needed or the agent finishes")) {
                res = res.replaceAll("Play a sound when your action is needed or the agent finishes.", "当需要您操作或智能体完成任务时播放提示音。")
                         .replaceAll("Play a sound when your action is needed or the agent finishes", "当需要您操作或智能体完成任务时播放提示音");
            }
            if (res.includes("Set the volume of agent sounds")) {
                res = res.replaceAll("Set the volume of agent sounds.", "设置智能体提示音音量。")
                         .replaceAll("Set the volume of agent sounds", "设置智能体提示音音量");
            }

            // 2.29.0 截图 4: 快捷键与会话列表
            if (res.includes("Open File Search")) res = res.replaceAll("Open File Search", "打开文件搜索");
            if (res.includes("New Tab")) res = res.replaceAll("New Tab", "新建标签页");
            if (res.includes("Reopen Closed Tab")) res = res.replaceAll("Reopen Closed Tab", "重新打开已关闭的标签页");
            if (res.includes("Move Conversation Up")) res = res.replaceAll("Move Conversation Up", "上移会话");
            if (res.includes("Move Conversation Down")) res = res.replaceAll("Move Conversation Down", "下移会话");
            if (res.includes("Previous Side Panel Tab")) res = res.replaceAll("Previous Side Panel Tab", "上一个侧边栏标签页");
            if (res.includes("Next Side Panel Tab")) res = res.replaceAll("Next Side Panel Tab", "下一个侧边栏标签页");
            if (res.includes("No conversations yet")) res = res.replaceAll("No conversations yet", "暂无会话");
            if (res.includes("Give Feedback")) res = res.replaceAll("Give Feedback", "提供反馈");

            // 2.31.0 前端 DeviceChooser / Prompt 卡片 / URL 安全弹窗动态文案匹配
            res = res.replace(/^An embedded page at (.+?) wants to connect to (a HID device|a USB device|a serial port)$/gi, (_, o, d) => {
                const dl = d.toLowerCase();
                const dn = dl.includes('hid') ? 'HID 设备' : dl.includes('usb') ? 'USB 设备' : '串口设备';
                return '位于 ' + o + ' 的嵌入式页面请求连接到 ' + dn;
            });
            res = res.replace(/^An embedded page on this page wants to connect to (a HID device|a USB device|a serial port)$/gi, (_, d) => {
                const dl = d.toLowerCase();
                const dn = dl.includes('hid') ? 'HID 设备' : dl.includes('usb') ? 'USB 设备' : '串口设备';
                return '当前页面中的嵌入式页面请求连接到 ' + dn;
            });
            res = res.replace(/^This page wants to connect to (a HID device|a USB device|a serial port)$/gi, (_, d) => {
                const dl = d.toLowerCase();
                const dn = dl.includes('hid') ? 'HID 设备' : dl.includes('usb') ? 'USB 设备' : '串口设备';
                return '此页面请求连接到 ' + dn;
            });
            res = res.replace(/^(.+?) wants to connect to (a HID device|a USB device|a serial port)$/gi, (_, o, d) => {
                const dl = d.toLowerCase();
                const dn = dl.includes('hid') ? 'HID 设备' : dl.includes('usb') ? 'USB 设备' : '串口设备';
                return o + ' 请求连接到 ' + dn;
            });
            res = res.replace(/^An embedded page at (.+?) says$/gi, '位于 $1 的嵌入式页面提示：');
            res = res.replace(/^(.+?) says$/gi, '$1 提示：');
            res = res.replace(/^The certificate was rejected \\((.+?)\\)\\.?$/gi, '证书已被拒绝（$1）。');
            res = res.replace(/^(.+?)\\. View site information$/gi, '$1。查看站点信息');
            res = res.replace(/^Clearing cookies and site data for\\s+(.+?)\\s+may sign you out of this site\\.?$/gi, '清除 $1 的 Cookie 和网站数据可能会导致您退出该网站的登录状态。');
            res = res.replace(/^Reset (\\d+) overrides?$/gi, '重置 $1 项覆盖');
            res = res.replace(/^Not referenced by any feature \\((\\d+)\\)$/gi, '未被任何功能引用 ($1)');

            // 2.23.0 快捷执行模式菜单专项处理
            if (res.includes("Every command requires approval")) {
                res = res.replaceAll("Every command requires approval.", "所有命令均需手动审核批准。")
                         .replaceAll("Every command requires approval", "所有命令均需手动审核批准");
            }
            if (res.includes("Ask before sensitive operations")) {
                res = res.replaceAll("Ask before sensitive operations.", "执行敏感操作前进行确认。")
                         .replaceAll("Ask before sensitive operations", "执行敏感操作前进行确认");
            }
            if (res.includes("Run all commands without restrictions")) {
                res = res.replaceAll("Run all commands without restrictions.", "无限制自动执行所有命令。")
                         .replaceAll("Run all commands without restrictions", "无限制自动执行所有命令");
            }
            if (res.includes("Use 全局设置") || res.includes("Use Global") || res.includes("Use global")) {
                res = res.replace(/Use\s+(全局设置|Global\s+Settings?)/gi, '使用全局设置');
            }
            if (res.includes("Use 项目设置") || res.includes("Use Project") || res.includes("Use project")) {
                res = res.replace(/Use\s+(项目设置|Project\s+Settings?)/gi, '使用项目设置');
            }
            if (res.includes("Use 工作区设置") || res.includes("Use Workspace") || res.includes("Use workspace")) {
                res = res.replace(/Use\s+(工作区设置|Workspace\s+Settings?)/gi, '使用工作区设置');
            }

            if (res.includes("Controls the actions the agent can take")) {
                res = "控制智能体可以执行的操作范围。";
            }
            if (res.includes("Outside of folders file access policy")) {
                res = "工作目录外文件访问策略";
            }
            if (res.includes("Configures how the agent tries to access files outside of its working folders")) {
                res = "配置智能体尝试访问其工作目录之外的文件时的处理策略。";
            }
            if (res.includes("Terminal Command Auto Execution")) {
                res = "终端命令自动执行策略";
            }
            if (res.includes("Controls whether terminal commands require your approval before running")) {
                res = "控制运行终端命令前是否需要您的审核与批准。";
            }
            if (res.includes("Modify permissions for file, terminal, and MCP tools")) {
                res = "修改文件、终端以及 MCP 工具的权限。";
            }
            if (res.includes("Are you sure you want to delete this conversation")) {
                res = "您确定要删除此会话吗？此操作无法撤销。";
            }
            if (res.includes("Are you sure you want to delete this project")) {
                res = "您确定要删除此项目吗？此操作无法撤销。";
            }
            if (res.includes("Agent terminated due to error")) {
                res = "智能体因错误而终止";
            }
            if (res.includes("You can prompt the model to try again or start a new conversation")) {
                res = "您可以提示模型重试，若错误持续存在，请开启新会话。";
            }
            if (res.includes("troubleshooting") && res.includes("help")) {
                res = "查看我们的 故障排除指南 获取更多帮助。";
            }
            if (res.includes("Replace the usage of")) {
                res = "将测试中的 expect 及 package:matcher 相关断言函数替换为现代 package:checks 等效项。";
            }
            if (res.includes("Proactively connect to running Dart/Flutter apps")) {
                res = res.replaceAll("Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/.", "编辑 lib/ 目录下的 .dart 文件时，主动连接正在运行的 Dart/Flutter 应用并触发热重载或热重启。");
                res = res.replaceAll("Proactively connect to running Dart/Flutter apps and trigger hot reload or hot restart upon editing .dart files under lib/", "编辑 lib/ 目录下的 .dart 文件时，主动连接正在运行的 Dart/Flutter 应用并触发热重载或热重启");
                res = res.replaceAll("Proactively connect to running Dart/Flutter apps", "主动连接正在运行的 Dart/Flutter 应用");
            }
            if (res.includes("Proactively connect to apps and hot reload")) {
                res = res.replaceAll("Proactively connect to apps and hot reload", "主动连接正在运行的应用并执行热重载");
            }
            if (res.includes("Manage project folders, agent settings, and permissions")) {
                res = res.replaceAll("Manage project folders, agent settings, and permissions.", "管理项目文件夹、智能体设置及权限。");
                res = res.replaceAll("Manage project folders, agent settings, and permissions", "管理项目文件夹、智能体设置及权限");
            }
            if (res.includes("Configure the browser subagent")) {
                res = res.replaceAll("Configure the browser subagent. It requires Google Chrome to be installed.", "配置浏览器子代理。需要安装 Google Chrome。");
                res = res.replaceAll("Configure the browser subagent.", "配置浏览器子代理。");
                res = res.replaceAll("Configure the browser subagent", "配置浏览器子代理");
                res = res.replaceAll("It requires Google Chrome to be installed.", "需要安装 Google Chrome。");
                res = res.replaceAll("It requires Google Chrome to be installed", "需要安装 Google Chrome");
            }
            if (res.includes("Block all browser JavaScript execution")) {
                res = res.replaceAll("Block all browser JavaScript execution.", "阻止所有浏览器 JavaScript 执行。");
                res = res.replaceAll("Block all browser JavaScript execution", "阻止所有浏览器 JavaScript 执行");
            }
            if (res.includes("Prompt for approval before running browser scripts")) {
                res = res.replaceAll("Prompt for approval before running browser scripts.", "运行浏览器脚本前提示审核与批准。");
                res = res.replaceAll("Prompt for approval before running browser scripts", "运行浏览器脚本前提示审核与批准");
            }
            if (res.includes("Allow full browser script execution without prompting")) {
                res = res.replaceAll("Allow full browser script execution without prompting.", "允许完整执行浏览器脚本且无需提示。");
                res = res.replaceAll("Allow full browser script execution without prompting", "允许完整执行浏览器脚本且无需提示");
            }
            if (res.includes("Guides agents in compiling and packaging C/C++ source code")) {
                res = "指导智能体使用 Dart 原生资产 (Native Assets) 钩子系统将 C/C++ 源码编译并打包为动态或静态库。当要求配置或链接原生资产、编译 C/C++ 代码、或在 Dart/Flutter 中集成 C/C++ 互操作时使用。";
            }
            if (res.includes("Rules and formatting guidelines for writing Dart /// API documentation")) {
                res = "编写 Dart /// API 文档与注释的规范与格式指南。在为 Dart 代码编写文档注释（库、类、方法、变量等）或遵循 Effective Dart 文档准则时使用。";
            }

            if (res.includes("Yes, and always allow ")) {
                res = res.replace(/Yes,\\s*and\\s*always\\s*allow\\s+([\\s\\S]+?)\\s+in\\s+this\\s+conversation/gi, '允许，并在当前会话中始终允许 $1');
                res = res.replace(/Yes,\\s*and\\s*always\\s*allow\\s+([\\s\\S]+?)\\s+in\\s+this\\s+project/gi, '允许，并在当前项目中始终允许 $1');
                res = res.replace(/Yes,\\s*and\\s*always\\s*allow\\s+([\\s\\S]+)/gi, '允许，并始终允许 $1');
            }


            // 5.2 MCP 服务市场特征前缀动态兜底
            if (res.includes("The Cloud Audit Manager remote MCP server")) {
                if (res.includes("europe")) {
                    res = "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查 europe-west1 区域内的资源登记状态。";
                } else {
                    res = "Cloud Audit Manager 远程 MCP 服务允许您登记项目、生成审计与作用域报告，并检查 us-central1 区域内的资源登记状态。";
                }
            }
            if (res.includes("Investigate and fix software issues using AI-powered root cause analysis")) {
                res = "使用 AI 驱动的根本原因分析调查并修复软件问题。该 MCP 服务连接到您的 Antimetal 账户以检索问题、阅读调查报告...";
            }
            if (res.includes("Query and act on your marketing, analytics, CRM")) {
                res = "跨 325+ 个连接器（Meta Ads、Google Ads、TikTok Ads、GA4、HubSpot 等）查询并处理您的营销、分析、CRM、电商及数据仓库数据。";
            }
            if (res.includes("Query your GitLab SDLC as a knowledge graph")) {
                res = "将您的 GitLab 软件开发生命周期 (SDLC) 作为知识图谱进行查询。Orbit 将群组、项目、源码、合并请求、流水线、工作项和安全发现编入图谱索引...";
            }
            if (res.includes("Enable Antigravity to deploy apps to Google Cloud Run")) {
                res = "使 Antigravity 能够将应用程序部署到 Google Cloud Run。";
            }
            if (res.includes("Ask questions. Get answers. The MCP is a server your coding agent talks to")) {
                res = "提出问题，获取答案。该 MCP 是智能体与之交互的服务器。用自然语言提问，它将针对您的 PostHog 数据执行查询并将答案直接返回到对话中...";
            }
            if (res.includes("Search and reference over 600,000 real-world app screens")) {
                res = "直接在您的 AI 工具中搜索并参考 Mobbin 上超过 600,000 个真实应用的界面、用户交互流程和 UI 设计模式。";
            }
            if (res.includes("The Wiz MCP Server connects multiple security data sources")) {
                res = "Wiz MCP 服务通过集中式主机和服务器设置连接多个安全数据源，为您的安全状况创建统一、上下文关联的全局视图——...";
            }
            if (res.includes("The GKE remote MCP server provides read write access")) {
                res = "GKE 远程 MCP 服务提供对 GKE Kubernetes 资源的读写访问权限。它允许 AI 智能体检查和观测您的集群环境。";
            }
            if (res.includes("Dart") && res.includes("Flutter MCP server exposes Dart")) {
                res = "Dart 与 Flutter MCP 服务向兼容的 AI 助手客户端暴露 Dart（及 Flutter）开发工具操作。";
            }
            if (res.includes("The Firebase Model Context Protocol (MCP) Server gives AI-powered development tools")) {
                res = "Firebase 模型上下文协议 (MCP) 服务使 AI 开发工具能够与您的 Firebase 项目和应用程序代码库协同工作。";
            }
            if (res.includes("The Genkit Model Context Protocol (MCP) Server gives AI-powered development tools")) {
                res = "Genkit 模型上下文协议 (MCP) 服务使 AI 开发工具能够构建、调试和检查您的 Genkit 应用程序。";
            }
            if (res.includes("The gopls Model Context Protocol (MCP) server provides tools")) {
                res = "gopls 模型上下文协议 (MCP) 服务为您的 Go 代码库提供语义代码分析、实时诊断与代码转换工具。";
            }
            if (res.includes("Interact with your BigQuery data using natural language")) {
                res = "使用自然语言与您的 BigQuery 数据交互。该 MCP 服务允许您安全连接到数据集以搜索数据、检查数据表结构...";
            }
            if (res.includes("The AlloyDB for PostgreSQL remote MCP server lets you access")) {
                res = "AlloyDB for PostgreSQL 远程 MCP 服务允许您访问并运行 AlloyDB 工具来管理 AlloyDB 集群和实例、管理用户、创建和恢复备份...";
            }
            if (res.includes("The Bigtable Admin remote MCP server lets you manage Bigtable resources")) {
                res = "Bigtable Admin 远程 MCP 服务允许您管理 Bigtable 资源。";
            }
            if (res.includes("Manage Google Cloud resources with natural language") || res.includes("Manage Google Cloud resources with natural...")) {
                res = "使用自然语言管理 Google Cloud 资源。该 MCP 服务提供安全运行 gcloud CLI 命令的工具。";
            }
            if (res.includes("The Cloud SQL remote MCP server lets you access and run Cloud SQL tools")) {
                res = "Cloud SQL 远程 MCP 服务允许您访问并运行 Cloud SQL 工具来管理 Cloud SQL 实例、管理用户、创建和恢复备份、管理数据库...";
            }
            if (res.includes("The Spanner remote MCP server lets you access and run Spanner tools")) {
                res = "Spanner 远程 MCP 服务允许您通过支持 AI 的开发环境访问并运行 Spanner 工具来创建、管理和查询 Spanner 资源...";
            }
            if (res.includes("The Apigee API hub remote MCP server lets you manage the APIs")) {
                res = "Apigee API hub 远程 MCP 服务允许您管理注册的 API、版本、规范、操作、部署、属性、外部 API 及依赖项...";
            }
            if (res.includes("Connect your AI assistants to Looker business intelligence")) {
                res = "将您的 AI 助手连接到 Looker 商业智能平台。该 MCP 服务允许您执行自然语言查询以进行数据探索和内容管理...";
            }
            if (res.includes("Connect your AI assistants to the Knowledge Catalog")) {
                res = "将您的 AI 助手连接到 Knowledge Catalog（前身为 Dataplex）。该 MCP 服务允许您检索元数据以实现数据发现与数据治理...";
            }
            if (res.includes("The MCP Toolbox for Databases is an open-source MCP server designed to simplify")) {
                res = "MCP Toolbox for Databases 是一个开源 MCP 服务，旨在简化和保护与数据库交互工具的开发。";
            }
            if (res.includes("Interact with your Oracle Database data using natural language")) {
                res = "使用自然语言与您的 Oracle 数据库数据交互。该 MCP 服务允许您安全连接到数据库以执行 SQL 查询、检查表结构...";
            }
            if (res.includes("The Dev Mode MCP Server brings Figma directly into your workflow")) {
                res = "Dev Mode MCP 服务通过向从 Figma 设计生成代码的 AI 智能体提供关键设计信息和上下文，将 Figma 直接引入您的工作流程中...";
            }
            if (res.includes("The GitHub MCP Server is a Model Context Protocol (MCP) server that provides seamless integration")) {
                res = "GitHub MCP 服务是一个提供与 GitHub API 无缝集成的模型上下文协议 (MCP) 服务，可实现高级自动化与智能工作流...";
            }
            if (res.includes("The Google Home Developer MCP server allows you to search")) {
                res = "Google Home Developer MCP 服务允许您检索 Google Home 文档、OpenThread 和 Matter 规范文档。";
            }
            if (res.includes("Manage your Neon backend with the Neon MCP Server")) {
                res = "使用 Neon MCP 服务管理您的 Neon 后端：Lakebase Postgres、数据库分支、对象存储、函数以及 AI 网关";
            }
            if (res.includes("The Stripe Model Context Protocol server allows you to integrate with Stripe APIs")) {
                res = "Stripe 模型上下文协议服务允许您通过函数调用与 Stripe API 集成。该协议支持各种工具与不同 Stripe 资源和功能进行交互...";
            }
            if (res.includes("Interact with Redis key-value stores")) {
                res = "与 Redis 键值存储交互";
            }
            if (res.includes("A Model Context Protocol server for interacting with MongoDB Atlas")) {
                res = "用于与 MongoDB Atlas 交互的模型上下文协议 (MCP) 服务。";
            }
            if (res.includes("Official Notion MCP Server that allows interaction with Notion workspaces")) {
                res = "官方 Notion MCP 服务，允许通过 Notion API 与 Notion 工作区、页面、数据库和评论进行交互。";
            }
            if (res.includes("Official Linear.app MCP Server for interacting with Linear projects")) {
                res = "官方 Linear.app MCP 服务，用于与 Linear 项目、议题 (Issues) 和工作流程进行交互。";
            }
            if (res.includes("An MCP server implementation that integrates the Perplexity Sonar API")) {
                res = "集成 Perplexity Sonar API 的 MCP 服务实现，提供实时全网深度研究能力。";
            }
            if (res.includes("Official PayPal MCP Server that allows integration with PayPal APIs")) {
                res = "官方 PayPal MCP 服务，允许与 PayPal API 集成以进行支付处理、交易管理和账户操作。";
            }
            if (res.includes("Airweave lets agents search any app")) {
                res = "Airweave 允许智能体搜索任何应用程序。";
            }
            if (res.includes("Atlassian MCP Server for interacting with Atlassian products")) {
                res = "用于与 Atlassian 产品（Jira、Confluence 等）交互的 Atlassian MCP 服务。";
            }
            if (res.includes("Interact with your Harness account using natural language")) {
                res = "使用自然语言与您的 Harness 账户交互。该 MCP 服务允许 AI 智能体检查和管理 CI/CD 流水线、执行记录、服务与环境...";
            }
            if (res.includes("SonarQube MCP Server enables AI assistants to interact with SonarQube instances")) {
                res = "SonarQube MCP 服务使 AI 助手能够与 SonarQube 实例交互，以执行代码质量分析、项目管理和质量门禁操作。";
            }
            if (res.includes("Netlify MCP Server enables AI assistants to interact with Netlify's platform")) {
                res = "Netlify MCP 服务使 AI 助手能够与 Netlify 平台交互，以管理站点、部署、域名及其他 Web 开发工作流。";
            }
            if (res.includes("A Model Context Protocol server that provides structured thinking and reasoning capabilities")) {
                res = "为大语言模型 (LLM) 对话提供结构化思考与逻辑推理能力的模型上下文协议 (MCP) 服务。";
            }
            if (res.includes("Sonatype MCP server for interacting with our dependency management")) {
                res = "用于与依赖管理和安全情报平台交互的 Sonatype MCP 服务。";
            }
            if (res.includes("The Google Maps") && res.includes("Code Assist MCP server provides your favorite AI coding assistant")) {
                res = "Google Maps 平台 Code Assist MCP 服务为您喜爱的 AI 编程助手提供最新官方 Google Maps 平台文档、代码示例及最佳实践...";
            }
            if (res.includes("This MCP server provides your LLM with docs and examples to instrument your AI apps with Arize AX")) {
                res = "该 MCP 服务为您的 LLM 提供文档和示例，以便使用 Arize AX 埋点观测您的 AI 应用。它还提供对 Arize 支持的访问。将其连接到您的 IDE...";
            }

            // 6. 相对时间词
            res = res.replace(/(\\d+)\\s*days?\\s*ago/gi, '$1 天前')
                     .replace(/(\\d+)\\s*hours?\\s*ago/gi, '$1 小时前')
                     .replace(/(\\d+)\\s*minutes?\\s*ago/gi, '$1 分钟前')
                     .replace(/(\\d+)\\s*days?/gi, '$1 天')
                     .replace(/(\\d+)\\s*hours?/gi, '$1 小时')
                     .replace(/(\\d+)\\s*minutes?/gi, '$1 分钟')
                     .replace(/(\\d+)\\s*seconds?/gi, '$1 秒');

            // 7. 标点清洗
            res = res.replaceAll("Built-in 浏览器设置", "内置浏览器")
                     .replaceAll("External 浏览器设置", "外部浏览器")
                     .replaceAll("Built-in 浏览器", "内置浏览器")
                     .replaceAll("External 浏览器", "外部浏览器")
                     .replaceAll("浏览器设置 Subagent", "浏览器子代理")
                     .replaceAll("配置 link opening and built-in browser preferences.", "配置链接打开方式与内置浏览器偏好设置。")
                     .replaceAll("配置 link opening and built-in browser preferences", "配置链接打开方式与内置浏览器偏好设置")
                     .replaceAll("配置 global allowed and denied resource permissions.", "配置全局允许和拒绝访问的资源权限。")
                     .replaceAll("配置 global allowed and denied resource permissions", "配置全局允许和拒绝访问的资源权限")
                     .replaceAll("配置 what the agent can do in local and remote conversations.", "配置智能体在本地和远程对话中可执行的操作权限。")
                     .replaceAll("配置 what the agent can do in local and remote conversations", "配置智能体在本地和远程对话中可执行的操作权限")
                     .replaceAll("，，包含", "，包含")
                     .replaceAll("， 包含", "，包含")
                     .replaceAll("，，", "，")
                     .replaceAll("Inherit 常规设置", "继承常规设置")
                     .replaceAll("Inherit 全局常规设置", "继承全局常规设置")
                     .replaceAll("项目 设置", "项目设置")
                     .replaceAll("全局 设置", "全局设置")
                     .replaceAll("工作区 设置", "工作区设置");

            return res;
        }
        globalThis.__agyTranslateText = translateText;

        function translateNode(node) {
            if (!node) return;
            try {
                if (node.nodeType === 3) {
                    if (isExcluded(node)) return;
                    const original = node.nodeValue;
                    if (original && original.trim()) {
                        const trimmedOrig = original.trim();
                        if (trimmedOrig === 'Type' || trimmedOrig === '类型') {
                            let sib = node.nextSibling;
                            while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
                            const isPlanSlashHint = (sib && sib.nodeType === 1 && sib.tagName === 'CODE' && sib.textContent && sib.textContent.trim() === '/') ||
                                (node.parentElement && node.parentElement.closest && node.parentElement.closest('[data-testid="plan-command-fyi-alert"]'));
                            if (isPlanSlashHint) {
                                const replaced = original.replace(trimmedOrig, '输入');
                                if (replaced !== original) node.nodeValue = replaced;
                                return;
                            }
                        }
                        const translated = translateText(original);
                        if (translated !== original) {
                            node.nodeValue = translated;
                        }
                    }
                } else if (node.nodeType === 1) {
                    if (isExcluded(node)) return;
                    if (node.hasAttribute('placeholder')) {
                        const p = node.getAttribute('placeholder');
                        const tp = translateText(p);
                        if (p !== tp) node.setAttribute('placeholder', tp);
                    }
                    if (node.hasAttribute('data-placeholder')) {
                        const p = node.getAttribute('data-placeholder');
                        const tp = translateText(p);
                        if (p !== tp) node.setAttribute('data-placeholder', tp);
                    }
                    if (node.hasAttribute('aria-placeholder')) {
                        const p = node.getAttribute('aria-placeholder');
                        const tp = translateText(p);
                        if (p !== tp) node.setAttribute('aria-placeholder', tp);
                    }
                    if (node.hasAttribute('title')) {
                        const t = node.getAttribute('title');
                        const tt = translateText(t);
                        if (t !== tt) node.setAttribute('title', tt);
                    }
                    if (node.hasAttribute('aria-label')) {
                        const a = node.getAttribute('aria-label');
                        const ta = translateText(a);
                        if (a !== ta) node.setAttribute('aria-label', ta);
                    }
                    if (node.shadowRoot) {
                        translateNode(node.shadowRoot);
                    }
                    // 纯文本碎片节点聚合翻译 (解决 React JSX <p>"No ", t.emptyMessagePlural, " yet"</p> 等跨节点拼接文本)
                    if (node.childNodes && node.childNodes.length > 1) {
                        let allText = true;
                        for (let i = 0; i < node.childNodes.length; i++) {
                            if (node.childNodes[i].nodeType !== 3) {
                                allText = false;
                                break;
                            }
                        }
                        if (allText) {
                            const fullText = node.textContent;
                            if (fullText && fullText.trim()) {
                                const trimmed = fullText.trim();
                                const translated = translateText(trimmed);
                                if (translated !== trimmed) {
                                    node.textContent = translated;
                                    return;
                                }
                            }
                        }
                    }
                    for (let i = 0; i < node.childNodes.length; i++) {
                        translateNode(node.childNodes[i]);
                    }
                }
            } catch (_) {}
        }

        let isTranslating = false;
        function sweep() {
            if (isTranslating || !document || !document.body) return;
            try {
                isTranslating = true;
                translateNode(document.body);
            } catch (_) {
            } finally {
                isTranslating = false;
            }
        }

        function initObserver() {
            sweep();
            let rafId = null;
            const observer = new MutationObserver(() => {
                if (!isTranslating && !rafId) {
                    rafId = requestAnimationFrame(() => {
                        rafId = null;
                        sweep();
                    });
                }
            });
            if (document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
            setInterval(sweep, 1000);
        }

        if (typeof window !== 'undefined') {
            if (document.readyState === 'complete' || document.readyState === 'interactive') {
                setTimeout(initObserver, 600);
            } else {
                window.addEventListener('load', () => {
                    setTimeout(initObserver, 600);
                });
            }
        }
    } catch (err) {
        console.error('[Antigravity-ZH] Initialization error:', err);
    }
})();
`;

const finalPreloadContent = baseCode + "\n" + injectedCode;
const targetPreload = path.join(cleanDir, "dist", "preload.js");
fs.writeFileSync(targetPreload, finalPreloadContent, "utf8");
fs.writeFileSync(path.join(__dirname, "..", "preload.js"), finalPreloadContent, "utf8");
console.log("FINAL_PRELOAD_V2360_WRITTEN_SUCCESSFULLY");

// 6. 主进程、系统托盘、应用菜单与安装引导原生汉化 (Main Process & Native Menus)
const mainFile = path.join(cleanDir, "dist", "main.js");
if (fs.existsSync(mainFile)) {
    let mainSrc = fs.readFileSync(mainFile, "utf8");
    mainSrc = mainSrc
        .replaceAll("showErrorBox('Binary not found'", "showErrorBox('未找到可执行文件'")
        .replaceAll("showErrorBox('WSL setup failed'", "showErrorBox('WSL 环境配置失败'")
        .replaceAll("showErrorBox('Startup failed'", "showErrorBox('启动失败'")
        .replace("label: 'No agents running'", "label: '没有正在运行的智能体'")
        .replace("label: `Open ${electron_1.app.getName()}`", "label: `打开 ${electron_1.app.getName()}`")
        .replace("label: 'Quit'", "label: '退出'")
        .replace("buttons: ['Cancel', 'Quit']", "buttons: ['取消', '退出']")
        .replace("title: 'Confirm Quit'", "title: '确认退出'")
        .replace("message: 'Are you sure you want to quit?'", "message: '您确定要退出吗？'")
        .replace("detail: 'There may be agents or background tasks running.'", "detail: '当前可能有正在运行的智能体或后台任务。'")
        .replace("label: 'New Window'", "label: '新建窗口'")
        .replace("title: 'WSL distro not found'", "title: '未找到 WSL 发行版'")
        .replace("message: `The WSL distro \"${WSL_DISTRO}\" is no longer installed.`", "message: `WSL 发行版 \"${WSL_DISTRO}\" 已不再安装。`")
        .replace("detail: 'Antigravity opened on Windows instead.'", "detail: 'Antigravity 已切换至 Windows 本地环境打开。'");
    fs.writeFileSync(mainFile, mainSrc, "utf8");
    console.log("MAIN_JS_PATCHED_SUCCESSFULLY");
}

const trayFile = path.join(cleanDir, "dist", "tray.js");
if (fs.existsSync(trayFile)) {
    let traySrc = fs.readFileSync(trayFile, "utf8");
    const oldDynamicCount = "(count > 0 ? `${count}` : 'No') +\n                    ' agent' +\n                    (count === 1 ? '' : 's') +\n                    ' running'";
    const newDynamicCount = "count > 0 ? `${count} 个智能体正在运行` : '没有正在运行的智能体'";
    if (traySrc.includes(oldDynamicCount)) {
        traySrc = traySrc.replace(oldDynamicCount, newDynamicCount);
        fs.writeFileSync(trayFile, traySrc, "utf8");
        console.log("TRAY_JS_PATCHED_SUCCESSFULLY");
    }
}

const menuFile = path.join(cleanDir, "dist", "menu.js");
if (fs.existsSync(menuFile)) {
    let menuSrc = fs.readFileSync(menuFile, "utf8");
    menuSrc = menuSrc
        .replace("label: item.label || 'Actual Size'", "label: '实际大小'")
        .replace("label: item.label || 'Zoom In'", "label: '放大'")
        .replace("label: 'Zoom In'", "label: '放大'")
        .replace("label: item.label || 'Zoom Out'", "label: '缩小'")
        .replace("label: 'New Window'", "label: '新建窗口'")
        .replace("label: 'Docs'", "label: '官方文档'")
        .replace("return { label: 'Connect to WSL', submenu };", "return { label: '连接到 WSL', submenu };")
        .replace("return { label: 'Reopen Locally', click: () => relaunchWithWslDistro('') };", "return { label: '在本地重新打开', click: () => relaunchWithWslDistro('') };");
    fs.writeFileSync(menuFile, menuSrc, "utf8");
    console.log("MENU_JS_PATCHED_SUCCESSFULLY");
}

const wizFile = path.join(cleanDir, "dist", "ideInstall", "wizardHtml.js");
if (fs.existsSync(wizFile)) {
    let wizSrc = fs.readFileSync(wizFile, "utf8");
    wizSrc = wizSrc
        .replace("Setting up…", "正在配置…")
        .replace("Welcome to the new Antigravity!", "欢迎体验全新的 Antigravity！")
        .replace("Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named <b>Antigravity IDE</b>.", "Antigravity 现已全面重塑，以智能体为第一核心并赋予全新能力。如果您仍需要代码编辑器，可下载独立的 <b>Antigravity IDE</b> 伴侣应用。")
        .replace("Download the Antigravity IDE", "下载 Antigravity IDE")
        .replace("Explore the new Antigravity", "开始探索全新 Antigravity");
    fs.writeFileSync(wizFile, wizSrc, "utf8");
    console.log("WIZARD_HTML_PATCHED_SUCCESSFULLY");
}

const splashFile = path.join(cleanDir, "dist", "provisionSplash.js");
if (fs.existsSync(splashFile)) {
    let splashSrc = fs.readFileSync(splashFile, "utf8");
    splashSrc = splashSrc.replace("<div>Setting up WSL: ${escapeHtml(distro)}</div>", "<div>正在配置 WSL 环境: ${escapeHtml(distro)}</div>");
    fs.writeFileSync(splashFile, splashSrc, "utf8");
    console.log("PROVISION_SPLASH_PATCHED_SUCCESSFULLY");
}

const webauthnFile = path.join(cleanDir, "dist", "webauthn.js");
if (fs.existsSync(webauthnFile)) {
    let authSrc = fs.readFileSync(webauthnFile, "utf8");
    authSrc = authSrc
        .replace("title: 'Choose a Passkey'", "title: '选择通行密钥 (Passkey)'")
        .replace("message: `Sign in to ${rpLabel}`", "message: `登录至 ${rpLabel}`")
        .replace("detail: 'Select a passkey account to continue:'", "detail: '选择一个通行密钥账号以继续：'")
        .replace("buttons: [...accountLabels, 'Cancel']", "buttons: [...accountLabels, '取消']");
    fs.writeFileSync(webauthnFile, authSrc, "utf8");
    console.log("WEBAUTHN_JS_PATCHED_SUCCESSFULLY");
}

// 7. 2.31.0 新增原生模块汉化: deviceChooser.js、webviewPopupSecurity.js、ipcHandlers.js、updater.js
const deviceChooserFile = path.join(cleanDir, "dist", "deviceChooser.js");
if (fs.existsSync(deviceChooserFile)) {
    let dcSrc = fs.readFileSync(deviceChooserFile, "utf8");
    dcSrc = dcSrc
        .replace("hid: 'HID device'", "hid: 'HID 设备'")
        .replace("usb: 'USB device'", "usb: 'USB 设备'")
        .replace("serial: 'serial port'", "serial: '串口设备'")
        .replaceAll("'Unknown device'", "'未知设备'")
        .replace("title: 'Connect a device'", "title: '连接设备'")
        .replace("message: `${origin} wants to connect to a ${KIND_NOUNS[kind]}`", "message: `${origin} 请求连接到 ${KIND_NOUNS[kind]}`")
        .replace("'Select a device:'", "'请选择设备：'")
        .replace("'No compatible devices found.'", "'未找到兼容的设备。'")
        .replace("buttons: [...snapshot.map(({ label }) => label), 'Cancel']", "buttons: [...snapshot.map(({ label }) => label), '取消']");
    fs.writeFileSync(deviceChooserFile, dcSrc, "utf8");
    console.log("DEVICE_CHOOSER_JS_PATCHED_SUCCESSFULLY");
}

const popupSecFile = path.join(cleanDir, "dist", "webviewPopupSecurity.js");
if (fs.existsSync(popupSecFile)) {
    let psSrc = fs.readFileSync(popupSecFile, "utf8");
    psSrc = psSrc
        .replace("insecure: 'Not secure'", "insecure: '不安全'")
        .replace("dangerous: '⚠ Not secure'", "dangerous: '⚠ 不安全'")
        .replace("'Your connection to this site is not secure'", "'您与此网站的连接不安全'")
        .replace("'You should not enter any sensitive information on this site (for ' +\n        'example, passwords or credit cards), because it could be stolen by ' +\n        'attackers.'", "'请勿在此网站上输入任何敏感信息（例如密码或信用卡号），因为这些信息可能会被攻击者窃取。'")
        .replace("'Connection is secure'", "'连接安全'")
        .replace("'Your information (for example, passwords or credit card numbers) is ' +\n            'private when it is sent to this site.'", "'您发送至此网站的信息（例如密码或信用卡号）处于加密保密状态。'")
        .replace("'Connection security information is not available for this page'", "'此页面的连接安全信息不可用'")
        .replace(": 'unknown'", ": '未知'")
        .replace("'Certificate is valid'", "'证书有效'")
        .replace("'Certificate details'", "'证书详情'")
        .replace("`Error: ${state.certificateError}`", "`错误：${state.certificateError}`")
        .replace("`Issued to: ${certificate.subjectName}`", "`颁发给：${certificate.subjectName}`")
        .replace("`Issued by: ${certificate.issuer}`", "`颁发者：${certificate.issuer}`")
        .replace("`Valid from: ${formatDate(certificate.validFromMs)}`", "`有效期自：${formatDate(certificate.validFromMs)}`")
        .replace("`Valid until: ${formatDate(certificate.validToMs)}`", "`有效期至：${formatDate(certificate.validToMs)}`")
        .replace("`Protocol: ${certificate.protocol}`", "`协议：${certificate.protocol}`")
        .replace("(state.url || 'This page')", "(state.url || '当前页面')")
        .replace("{ role: 'cut', enabled: canCut }", "{ role: 'cut', label: '剪切', enabled: canCut }")
        .replace("{ role: 'copy', enabled: canCopy }", "{ role: 'copy', label: '复制', enabled: canCopy }")
        .replace("{ role: 'paste', enabled: canPaste }", "{ role: 'paste', label: '粘贴', enabled: canPaste }")
        .replace("{ role: 'selectAll', enabled: canSelectAll }", "{ role: 'selectAll', label: '全选', enabled: canSelectAll }")
        .replace("label: 'Connection info…'", "label: '连接信息…'")
        .replace("title: 'Connection info'", "title: '连接信息'")
        .replace("buttons: ['OK']", "buttons: ['确定']");
    fs.writeFileSync(popupSecFile, psSrc, "utf8");
    console.log("WEBVIEW_POPUP_SECURITY_JS_PATCHED_SUCCESSFULLY");
}

const ipcHandlersFile = path.join(cleanDir, "dist", "ipcHandlers.js");
if (fs.existsSync(ipcHandlersFile)) {
    let ipcSrc = fs.readFileSync(ipcHandlersFile, "utf8");
    ipcSrc = ipcSrc
        .replace("showErrorBox('Cannot open folder', t.error)", "showErrorBox('无法打开文件夹', t.error)")
        .replace("message: 'Folder is on the Windows filesystem'", "message: '文件夹位于 Windows 文件系统中'")
        .replace("title: 'Open workspace'", "title: '打开工作区'")
        .replace("title: 'Open workspaces'", "title: '打开工作区（多选）'")
        .replace("title: 'Select Download Folder'", "title: '选择下载文件夹'");
    fs.writeFileSync(ipcHandlersFile, ipcSrc, "utf8");
    console.log("IPC_HANDLERS_JS_PATCHED_SUCCESSFULLY");
}

const updaterFile = path.join(cleanDir, "dist", "updater.js");
if (fs.existsSync(updaterFile)) {
    let updSrc = fs.readFileSync(updaterFile, "utf8");
    updSrc = updSrc
        .replace('MenuUpdateStep["CheckForUpdates"] = "Check for Updates"', 'MenuUpdateStep["CheckForUpdates"] = "检查更新"')
        .replace('MenuUpdateStep["CheckingForUpdates"] = "Checking for Updates..."', 'MenuUpdateStep["CheckingForUpdates"] = "正在检查更新..."')
        .replace('MenuUpdateStep["DownloadingUpdate"] = "Downloading Update..."', 'MenuUpdateStep["DownloadingUpdate"] = "正在下载更新..."')
        .replace('MenuUpdateStep["RestartToUpdate"] = "Restart to Update"', 'MenuUpdateStep["RestartToUpdate"] = "重启以完成更新"')
        .replace("title: 'Check for Updates'", "title: '检查更新'")
        .replace("message: 'No updates available'", "message: '当前已是最新版本'")
        .replace("buttons: ['OK']", "buttons: ['确定']");
    fs.writeFileSync(updaterFile, updSrc, "utf8");
    console.log("UPDATER_JS_PATCHED_SUCCESSFULLY");
}

// 8. 2.33.0 新增原生模块汉化: remote/disconnectedPage.js、computer/hud.js
const disconnectedFile = path.join(cleanDir, "dist", "remote", "disconnectedPage.js");
if (fs.existsSync(disconnectedFile)) {
    let disSrc = fs.readFileSync(disconnectedFile, "utf8");
    disSrc = disSrc
        .replace("reconnect: 'Reconnect',\n    stop: 'Stop Server',\n    close: 'Close',", "reconnect: '重新连接',\n    stop: '停止服务器',\n    close: '关闭',")
        .replace("? 'Restarting…'\n        : connecting\n            ? 'Reconnecting…'\n            : 'Disconnected';", "? '正在重启…'\n        : connecting\n            ? '正在重连…'\n            : '已断开连接';")
        .replace("? `Restarting the Antigravity server on ${host}…`\n        : connecting\n            ? `Reconnecting to ${host}…`\n            : `Disconnected from ${host}`;", "? `正在重启 ${host} 上的 Antigravity 服务…`\n        : connecting\n            ? `正在重新连接到 ${host}…`\n            : `已断开与 ${host} 的连接`;")
        .replace("? 'This window opens it again once it has started.'\n        : connecting\n            ? page.serverStopped\n                ? `Its server on ${host} stopped, and its agents with it.`\n                : `Agents keep running on ${host}.`\n            : page.serverStopped\n                ? `Its agents on ${host} stopped with it.`\n                : `Agents keep running on ${host} unless its server stopped.`;", "? '启动完成后，此窗口将自动重新打开。'\n        : connecting\n            ? page.serverStopped\n                ? `${host} 上的服务器已停止，其中的智能体也已停止。`\n                : `智能体仍在 ${host} 上运行。`\n            : page.serverStopped\n                ? `${host} 上的智能体已随服务器一同停止。`\n                : `除非服务器停止，否则智能体仍将在 ${host} 上继续运行。`;");
    fs.writeFileSync(disconnectedFile, disSrc, "utf8");
    console.log("DISCONNECTED_PAGE_JS_PATCHED_SUCCESSFULLY");
}

const hudFile = path.join(cleanDir, "dist", "computer", "hud.js");
if (fs.existsSync(hudFile)) {
    let hudSrc = fs.readFileSync(hudFile, "utf8");
    hudSrc = hudSrc
        .replace("title: 'AGY Desktop HUD'", "title: 'Antigravity 桌面控制浮窗 (HUD)'")
        .replace(">Stop<", ">停止<");
    fs.writeFileSync(hudFile, hudSrc, "utf8");
    console.log("HUD_JS_PATCHED_SUCCESSFULLY");
}

// 9. 2.35.1 新增 browserStream 原生错误提示汉化
const bvDriverFile = path.join(cleanDir, "dist", "browserStream", "browserViewerTabDriver.js");
if (fs.existsSync(bvDriverFile)) {
    let bvSrc = fs.readFileSync(bvDriverFile, "utf8");
    bvSrc = bvSrc
        .replace("'Failed to stop agent browser'", "'停止智能体浏览器失败'")
        .replace("'Take control failed'", "'接管控制失败'")
        .replace("'Browser control action failed'", "'浏览器控制操作失败'");
    fs.writeFileSync(bvDriverFile, bvSrc, "utf8");
    console.log("BROWSER_VIEWER_TAB_DRIVER_PATCHED_SUCCESSFULLY");
}

const capPageFile = path.join(cleanDir, "dist", "browserStream", "capturePage.js");
if (fs.existsSync(capPageFile)) {
    let capSrc = fs.readFileSync(capPageFile, "utf8");
    capSrc = capSrc.replace("'Capture session failed'", "'捕获会话失败'");
    fs.writeFileSync(capPageFile, capSrc, "utf8");
    console.log("CAPTURE_PAGE_JS_PATCHED_SUCCESSFULLY");
}
