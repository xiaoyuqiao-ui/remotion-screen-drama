# 时间线格式

[完整示例](../assets/template/story.json) 是 36 秒的虚构短剧。写入新项目时保持 UTF-8 JSON，所有秒数可用小数，动作按最近一帧对齐。场次长度逐场四舍五入成帧后累加。文件入口是 `src/index.jsx`，状态计算在 `src/timeline.mjs`。

## 故事

| 字段 | 用途 |
| --- | --- |
| title / year / fps | 片名、四位年份和帧率。模板要求 fps 必须为数字 30 |
| people | 即使只用一个窗口也需填写 me、peer、guide 三个键。分别是主角、对话对象、第二扇窗的联系人。各含 name，可选 signature、avatar |
| disclosure / tagline | 片头和封面的小字、可选封面副标题。按实际素材与发布场景填写 |
| sound / fxVolume | 布尔值控制程序合成的键鼠与提示音。默认示例开启。音量建议 0–1 |
| audio / volume | 可选完整本地混音路径与音量。若已含拟音，设置 sound 为 false |
| font | 可选本地中文字体文件。省略时由系统字体栈显示 |
| captions | 可选数组，每项有 start、end、text。全片绝对秒数，递增且互不重叠，最后一项止于片长内 |
| scenes | 非空场次数组，按播放顺序排列 |

所有素材名都相对项目的 public 目录，例如 `photos/gate.jpg`。使用正斜杠。勿填网络链接、父目录或绝对路径。保留 `_screen-fx.wav` 给程序使用。母带从第零秒开始，建议与画面等长。修改 scene 后检查 captions 是否也要移动。

## 场次

每场都写 kind、duration，可写 name 作为 Studio 时间线标签。开新场时历史、草稿和在线状态会重置。希望保留上一场上下文时，可在同场继续，或用 at 为 0、quiet 为 true 的 say 还原必要历史。

| kind | 其他字段 | 画面 |
| --- | --- | --- |
| title | text | 星空、七段数字年号与逐字字幕。建议两行，每行 6–10 个汉字 |
| device | time、word、meaning、boot、events | 查词、接入、聊天。boot 指切入对话的秒数，须在场内。默认 active 为 guide |
| desktop | time、events，可选 active、dual | 经典蓝色桌面。active 默认 peer。dual 大于 0 时先展示双窗，过该秒数后用 0.38 秒推到当前对话 |
| note | text，可选 label、subject | 邮件草稿或纸面文字，按场长的前七成逐字输入。建议不超过八行 |
| image | src，可选 position | 整幅本地图片轻推近，可用 CSS 取景位置，例如 60% 40% |

设备与桌面时钟 time 为 24 小时制 HH:MM。桌面给发言加上场内秒数。年号只控制文案和数码管，换代界面需要调整对应组件。模板的星空联系人适合助手，也可换成任何朋友。

## 动作

每个事件有相对本场的 at 和 kind。按时间递增排列，时间相同时按文件先后执行。下表的 who 是 people 的键。

| kind | 参数与行为 |
| --- | --- |
| focus | who 取 peer 或 guide，切换到该窗，保存旧窗草稿 |
| type | text 和 duration。逐字追加到当前输入框，换行写作 JSON 的 `\n` |
| erase | duration，可选 count。默认删除当前全部草稿，指定数量时从末尾按可见字符删除 |
| send | 将当前草稿作为 me 的消息发送并清空输入框。无需再填 text |
| say | who、text。peer 或 guide 直接发到自己的窗口，me 发往当前窗。可设置 highlight 为 true 标红桌面回信，shake 为 true 轻抖当前窗 |
| typing | duration。当前桌面窗口显示对方正在输入，收到该联系人的消息时结束 |
| offline / online | 切换桌面对话对象 peer 的在线状态。guide 保持在线 |
| shake | 轻抖当前桌面聊天窗 |

同一时刻只操作一处输入。键入或删除结束前不要切窗、发送或开始另一段键入。用时间差做停顿。quiet 为 true 可静音单个动作。电子词典只显示当前窗口最后一条消息或正在输入的草稿。

```json
{
  "kind": "desktop",
  "name": "未发出的道歉",
  "time": "22:08",
  "duration": 10,
  "events": [
    {"at": 0.2, "kind": "type", "text": "你还生气吗", "duration": 1},
    {"at": 1.7, "kind": "erase", "duration": 0.45},
    {"at": 2.8, "kind": "type", "text": "对不起。", "duration": 0.8},
    {"at": 4.1, "kind": "send"},
    {"at": 4.9, "kind": "typing", "duration": 1.4},
    {"at": 6.9, "kind": "say", "who": "peer", "text": "下楼吧。\n我带了两杯热豆浆。"}
  ]
}
```

围绕关键动作做小改时，先用 `npm test` 检查输入重叠、空发送与场次边界，再按秒数检查排版。测试不会替你判读汉字、检查情节、判断配音台词或发现所有超框。
