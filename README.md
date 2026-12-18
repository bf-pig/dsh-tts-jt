# ds-tts-jt

`ds-tts-jt` 是从 [`ds-tts`](https://github.com/liceses/dsh-ds-tts) 派生并适配 **DSH 0.3.0-rc.2** 的语音朗读插件。它用 DeepSeek 官方朗读音色（`mira` 贝壳、`echo` 白浪、`stella` 海星、`tide` 暗潮）朗读助手回复、把任意文本合成为音频，并提供模型工具与 HTTP 接口。

## 功能

- 每条助手消息下的 🔊 朗读、⤓ 导出、⟳ 重新生成按钮
- 输入框左侧的喇叭图标（悬停显示「朗读任意文字」，点击打开朗读面板）：粘贴任意文本，播放 / 重新生成 / 下载 / 存到工作区
- 「设置 → 通用」里的语音朗读设置行（音色、格式、投递模式、专用浏览器状态与配置）
- 模型工具：`tts_speak`、`tts_voices`、`tts_status`
- HTTP 接口：`/api/ds-tts/*`（`synthesize`、`audio`、`voices`、`voice`、`status`、`config`、`export`、`cancel`）
- 自愈：投递后约 12 秒仍等不到网页回复（页面卡死）时，会刷新专用页面并重试一次

## 安装

把本仓库克隆到任意目录，然后在 DSH 桌面版的「插件」页里用「添加插件」选择该目录（安装本地目录的插件包）即可；`lib/` 里已带构建好的 Host/Client 产物，不需要自己 build。

首次使用请确认已安装并启用本插件，并在弹出的专用浏览器里登录 `chat.deepseek.com`。

## 兼容性与数据目录

- 插件名为 `ds-tts-jt`，声明 `engines.dsh: ^0.3.0-rc.2`。
- 为了让 `qq-bridge` 的 `dstts` 提供方与已有登录态/缓存继续工作，HTTP 路由仍是 `/api/ds-tts/*`，数据目录仍是 `$DSH_HOME/ds-tts/`（默认 `~/.dsh/ds-tts/`）。
- 与旧 `ds-tts` 不要同时启用：两者会注册同样的路由与工具。

## 使用前提

- 需要一个能登录 `chat.deepseek.com` 的 DeepSeek 账号；官方朗读音色属于该账号的网页能力。
- 待朗读文本会先发送到 `chat.deepseek.com` 的专用会话（echo 模式由网页版生成一条助手消息，再用消息 id 调官方 TTS）；网页版限流、无响应或未登录时合成会失败。这是原插件的设计，不是本地离线 TTS。
- 首次使用会在 `~/.dsh/ds-tts/browser` 拉起专用浏览器（CDP 端口 9222），在里面登录一次即可；之后自动复用。也可在设置行里清空专用会话、检查浏览器/登录状态。
- 合成流程需要 DeepSeek 网页版能正常回复（echo 模式会先把文本投递到网页会话，再用消息 id 调官方 TTS）。网页版限流或不可用时，合成会失败。

## 构建

依赖原插件的构建目录（`node_modules` 包含 esbuild 等）。在插件目录执行：

```bash
node scripts/build-host.mjs
node scripts/build-client.mjs
```

Host 产物为 `lib/index.js`，Client 产物为 `lib/client.js`。Client 产物是包名 `ds-tts-jt` 对应的 `window.__ModuleLoader__.load(...)` 模块。

## 来源与许可

派生自 `liceses/dsh-ds-tts`（BSD-3-Clause）。本插件保留原项目的 TTS 引擎/路由/工具实现，更新了包名、插件行 id、界面插槽 id、DSH 版本范围，并把客户端图标改为内置 SVG（不再依赖 `@deepseek-ai/dsh-client-ui-primitives`）。详见 `NOTICE`。

`docs/` 下保留原项目的说明与诊断脚本，可能仍称旧名 `ds-tts`。
