# answer-figures

一个会自动触发的 Agent Skill：当技术问题的回答更适合用图说明时，它调用现成的 [schematic-figure](https://github.com/lgwrightlab/schematic-figure) 引擎，先用代码计算几何与数值，再渲染、检查并把图片嵌入回答。

本仓库只包含 **触发与交付层** 和一个完整示例；渲染引擎不在此仓库中，作为独立依赖安装。

![莫尔圆、主应力与最大切应力面三联图](mohr-case-a.png)

## 特性

- 自动判断是否需要配图，无需用户先说“画一张图”。
- 覆盖材料力学（莫尔圆、主应力、最大切应力面）、受力图、几何、结构、电路、机构、流程等精确示意图。
- 数值在代码中计算并校验，图上标签复用同一结果；保持圆等比例、箭头方向正确。
- 默认每次回答最多 1 张图；简单文字题不强行配图；精确技术图不使用 AI 生图模型。
- 输出 PNG / SVG / PDF，并在支持 Markdown 的会话中内嵌。

## 依赖

- Node.js 22+
- Chrome 或 Edge（`schematic-figure` 用无头浏览器渲染）
- 已安装 `schematic-figure` 技能（MIT，[lgwrightlab/schematic-figure](https://github.com/lgwrightlab/schematic-figure)）
- 当前版本主要面向 DeepSeek Harness（DSH）；其它 Agent Skills 宿主需要按工具名适配

## 安装

1. 安装渲染引擎 `schematic-figure`。方法见[上游仓库](https://github.com/lgwrightlab/schematic-figure)；把它的 `.claude/skills/schematic-figure` 文件夹复制到你的 skills 目录。
2. 把本仓库文件夹（包含 `SKILL.md`）复制到 skills 目录，并命名为 `answer-figures`。

DSH 的用户级 skills 目录是 `%DSH_HOME%\skills`，项目级是 `.dsh\skills`。例如 Windows 上：

```powershell
$skills = Join-Path $env:DSH_HOME 'skills'
New-Item -ItemType Directory -Force $skills | Out-Null
# 假设当前目录下已经 clone 了两个仓库
Copy-Item -Recurse -Force '.\schematic-figure\.claude\skills\schematic-figure' $skills
Copy-Item -Recurse -Force '.\answer-figures' $skills
```

3. 新开一个会话，确认技能清单出现 `answer-figures` 与 `schematic-figure`。

## 使用

正常提问即可。例如：

> 平面应力状态 σx=80 MPa、σy=0、τxy=−30 MPa，求三个主应力、主方向和最大切应力作用面。

当回答需要图时，技能会自动加载、生成并内嵌图；也可以显式地说“使用 answer-figures”。

## 示例

[mohr-case-a.js](mohr-case-a.js) 是生成下面这张图的源码；[mohr-case-a.png](mohr-case-a.png) 与 [mohr-case-a.svg](mohr-case-a.svg) 是输出。数值：σ₁=90、σ₂=0、σ₃=−10 MPa，τmax=50 MPa。

## 权限说明

渲染会启动无头 Chrome。在 Windows 的 DSH 默认 workspace-write 沙箱里，Chrome 的 IPC 可能被拦截；技能会让助手对这次渲染申请一次更高权限。只有实际生成成功后才会交付图片，不会在失败时伪造结果。

## 许可与致谢

- 本仓库的包装技能与示例：MIT，见 [LICENSE](LICENSE)。
- `schematic-figure`：MIT，作者 Jinchen Zhao 与 Logan Wright；本仓库不包含它的源码，只把它作为依赖安装。上游的字体许可随上游仓库分发。
