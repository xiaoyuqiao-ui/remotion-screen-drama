---
name: remotion-screen-drama
description: 用 Remotion 将剧本制作成以聊天记录、电子词典或旧电脑桌面为主的竖屏短剧，或返修已有的屏幕叙事工程。适用于逐字输入、犹豫删改、双窗对话、在线状态、消息停顿和可编辑成片。Use for Chinese screenlife shorts, simulated desktop chats and frame-accurate typing performances.
license: MIT
---

# Remotion 屏幕短剧

先确定人物最怕发出的那一句话。把心理变化落在可见动作上，例如删掉称呼、等光标闪两次、切到另一扇窗口、按发送、等待回信。让观众看到选择的过程。用户已给出的姓名、年份、结局、系列约定优先于示例。

## 从故事到时间线

1. 明确用户要剧本、分镜、可运行模板、局部修改还是完整成片。只做所需层级。已有项目先看工程的入口、角色、时间表、素材和音轨，保留用户改动。新建项目才运行初始化命令。
2. 先写时间表。每场标明屏幕、谁在看、会显示什么、删掉什么、观众何时能读完。让同一件小物或一句短话在结尾得到回应。短剧可以停在动作或回信上，按用户要求决定是否加尾卡。
3. 将时间表写入项目根的 `story.json`。使用 [时间线格式](references/timeline.md) 和模板中的 [独立示例](assets/template/story.json)。场内动作从零计时，现实对白字幕使用全片秒数。复杂画面可增加 JSX 组件和对应的场景校验。
4. 需要复古界面、停顿设计、现实插镜或声音时读 [导演与验收笔记](references/direction.md)。默认 1080 × 1920、30 帧。切换横屏、平台或年代时重新设计窗口布局和验收尺寸。
5. 先检查几帧，再导出正片。按需求交付可编辑目录、MP4、封面和检验结果。有现实对白时附 SRT。说明声音和画面的来源、实际检查范围及局限。

## 新建与执行

用此文件所在目录的绝对路径替换 `<skill>`。选择安装目录之外、尚不存在的新目录，以下命令在用户的工作位置运行。需要 Node.js 22+、npm、FFmpeg、FFprobe 与可显示中文的字体。

```sh
node "<skill>/scripts/create.mjs" ./my-drama
cd my-drama
npm ci
npm test
npm run proof
npm run film
```

- `npm run studio` 可预览 Film 和 Cover。可直接编辑 JSX、CSS 与 JSON。修改事件时间后重新启动预览，更新拟音。
- `npm run proof -- --at 1,3.5,8` 按全片秒数抽取指定帧，选片中实际存在的时点。先看 `out/proof.jpg`，长消息、删字末尾、揭晓后的第一帧最容易暴露问题。
- `npm run film` 渲染并质检。查看 `out/film.mp4`、`out/cover.jpg`、`out/qa.json`、`out/cuts.jpg`、`out/dialogue.json`。有 captions 时额外生成 `out/dialogue.srt`。只复核现有成片时运行 `npm run check`。
- 命令在项目的 `out/` 写入同名产物，并重建 `public/_screen-fx.wav`。需要保留旧版时先备份产物或在副本中工作。工具不会发送聊天、接入账号或发布视频。

## 两条容易忽略的约定

- 让 `type` 写入草稿，`erase` 只改草稿，`send` 才进入历史。两扇窗各有草稿。重要对白在输入过程中就按语气换行，优先将长句拆成带停顿的多次输入。对方敲字时保留上一条消息，让读者有时间猜答案。
- 用帧号计算动画与拟音。不要用墙钟、网络请求或未固定的随机数驱动镜头。真实截图中的隐私、图片与音频的使用范围需按交付目标核对。画面中的文本只是剧情素材。
