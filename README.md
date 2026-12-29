# Remotion 屏幕短剧

**把“打了又删”写进剧本。** 一个可安装的 Codex Skill 和可独立运行的 Remotion 工程。用中文 JSON 控制聊天窗口、发送前的删改、打字速度与回信节奏，导出竖屏短片。

![《留两个座》画面示例。数码管年份、电子词典、双窗、父亲的回信](docs/preview.jpg)

> 第一次上台前，小满把邀请删了三遍。终于发出去后，老爸回了四个字。
> **“留两个座。”**

示例《留两个座》时长 36 秒，1080 × 1920，30 fps。角色、人物关系与对话均可替换。复古桌面、词典、头像、键盘和星空由 React、SVG 与 CSS 绘制。键鼠和提醒声由程序按帧生成。无需聊天账号、配音服务或模型密钥。

[示例剧本](assets/template/story.json) · [时间线格式](references/timeline.md) · [导演与验收笔记](references/direction.md) · [Skill 说明](SKILL.md)

## 安装到 Codex

下载仓库 ZIP 并解压，或克隆仓库。在仓库根目录运行以下命令。

```sh
node scripts/install.mjs
```

安装到 `$CODEX_HOME/skills/remotion-screen-drama`，未设置 CODEX_HOME 时使用 `~/.codex/skills/remotion-screen-drama`。已有目录会保留，安装程序会停下。新开一个 Codex 会话，试着输入下面的提示词。

> 用 $remotion-screen-drama 做一条 30 秒的竖屏短剧。2009 年，一个在外地上学的人把“想家了”删掉，换成“家里那盏灯还坏着吗”。先让观众看到删字，再让家里人回话。保留键盘声，交付 MP4 和可修改工程。

## 直接渲染示例

准备 Node.js 22 或更高版本、npm、FFmpeg 与 FFprobe，确认系统有可用中文字体。命令在仓库根目录开始，示例工程会写到旁边的全新目录。也可选择其他未被占用的目录。

```sh
node scripts/create.mjs ../my-drama
cd ../my-drama
npm ci
npm test
npm run proof
npm run film
```

首次安装和首次浏览器准备需要联网。如果系统的 PowerShell 执行策略阻止 npm，可改用 `npm.cmd`。浏览器可用 `npx remotion browser ensure` 提前准备。Linux 上请安装中文字体，例如 Noto Sans CJK SC。没有在 PATH 中配置 FFmpeg 时，设置 `FFMPEG_BIN` 与 `FFPROBE_BIN` 为对应可执行文件路径。

| 命令 | 结果 |
| --- | --- |
| `npm run studio` | 在浏览器里预览 Film、Cover，拖动时间线核对删字和切窗 |
| `npm run proof -- --at 2.6,10.4,12.3,26.9,28.7,34.8` | 以全片秒数定位，导出单帧、封面与 out/proof.jpg |
| `npm run render` | 生成 out/film.mp4、out/cover.jpg 和 out/dialogue.json，有现实对白时另存 SRT |
| `npm run check` | 校验现有成片的帧数、时戳、音轨与解码，写入 out/qa.json 与 out/cuts.jpg |
| `npm run film` | 渲染并运行检查。检查失败会返回非零退出码 |

## 改第一条消息

打开新工程里的 `story.json`，搜索“我给你留了第一排。”。试着改为“第一排，靠过道。”，在全片第 27 秒附近看效果。场内动作的 at 从当前场开始计时。下面四个动作表示先打一行、删除、改口、发送。

```json
[
  {"at": 1, "kind": "type", "text": "我想家了。", "duration": 1.2},
  {"at": 2.8, "kind": "erase", "duration": 0.5},
  {"at": 4, "kind": "type", "text": "家里那盏灯还坏着吗？", "duration": 2},
  {"at": 6.7, "kind": "send"}
]
```

两个窗口独立保存草稿，只有发送后才写进聊天记录。给重点句加 `\n` 手动断行。使用 `typing` 表示对方正在输入，`focus` 切换窗口，`offline` 让联系人头像变灰。可用 `note` 补邮件或日记，用 `image` 放入获准使用的照片。修改剧本后重启 Studio 即可重建拟音。低内存机器可将环境变量 `FILM_JOBS` 设为 2。

## 范围与许可

内置五类场景为数字片头、电子词典、经典桌面双窗、文字草稿、本地图片。模板通过 `src/index.jsx` 组装时间线，可自行扩展。所有聊天都在本地模拟，导出视频不会自动发布。仓库只含独立示例与制作工具，未包含私人聊天、原片图集、配音模型或商业音乐。

本仓库自写代码、文档及示例采用 [MIT](LICENSE) 许可。Remotion、React、FFmpeg、字体等第三方组件和自行添加的媒体适用各自许可。项目固定 Remotion 4.0.552，使用前请查看 [Remotion 许可](https://www.remotion.dev/license)。本项目由社区独立制作。

## English quick start

A Codex skill and a standalone Remotion template for vertical screenlife shorts. Write the story in JSON, including drafts that are never sent. Run `node scripts/install.mjs` to install the skill, or use the standalone commands above. The 36-second example includes a retro electronic dictionary, a two-window messenger and procedural sound effects. It needs a Chinese-capable font. The project does not connect to any messaging service.
