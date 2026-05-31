# 智联招聘自动打招呼 Chrome 扩展

智联招聘招聘端自动打招呼工具，支持关键词匹配候选人工作经历。

## 功能特性

- ✅ 关键词输入和保存
- ✅ 自动扫描候选人工作经历
- ✅ 关键词匹配后自动点击"打招呼"
- ✅ 随机时间间隔（避免被检测）
- ✅ 自动滚动加载更多候选人
- ✅ 实时统计已打招呼人数
- ✅ 开始/停止控制

## 安装步骤

### 1. 准备图标文件

在 `icons` 目录下放置以下尺寸的 PNG 图标：
- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

可以使用任意图标生成工具，或使用在线工具如 https://favicon.io/

### 2. 加载扩展

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启右上角"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择本项目文件夹

### 3. 使用扩展

1. 访问智联招聘招聘端：https://rd.zhaopin.com
2. 进入候选人列表页面
3. 点击扩展图标打开弹窗
4. 输入关键词（逗号分隔），如：`React, Node.js, 3年经验`
5. 点击"保存关键词"
6. 调整打招呼间隔（默认 3-8 秒）
7. 点击"开始自动打招呼"
8. 等待完成或点击"停止"

## 文件结构

```
zhaopin/
├── manifest.json          # 扩展配置
├── popup.html             # 弹窗界面
├── popup.css              # 弹窗样式
├── popup.js               # 弹窗逻辑
├── content.js             # 页面内容脚本
├── content.css            # 页面样式
├── background.js          # 后台服务
├── icons/                 # 图标目录
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # 本文件
```

## 注意事项

### DOM 选择器适配

当前选择器基于智联招聘常见页面结构编写，可能需要根据实际页面调整：

```javascript
const SELECTORS = {
  candidateCard: '.resume-card, .candidate-card, ...',
  workExperience: '.work-experience, .experience, ...',
  greetButton: 'button:has-text("打招呼"), ...',
  scrollContainer: '.list-container, ...'
};
```

如果自动打招呼不工作，请：
1. 打开候选人页面
2. 按 F12 打开开发者工具
3. 使用元素选择器查看实际的 DOM 结构
4. 修改 `content.js` 中的 `SELECTORS` 对象

### 调试方法

1. 在扩展弹窗页面右键 → 检查，查看弹窗日志
2. 在候选人页面按 F12 → Console，查看内容脚本日志
3. 在 `chrome://extensions/` 页面点击"背景页"查看后台日志

## 注意事项

⚠️ **使用风险**：自动打招呼可能违反智联招聘的使用条款，请谨慎使用。

⚠️ **频率限制**：建议设置较长的间隔时间（5-10秒），避免触发反爬虫机制。

⚠️ **账号安全**：高频使用可能导致账号被限制，请适度使用。

## 开发说明

如需修改或扩展功能：

1. 修改选择器：编辑 `content.js` 中的 `SELECTORS` 对象
2. 调整 UI：编辑 `popup.html` 和 `popup.css`
3. 添加功能：在 `content.js` 中扩展逻辑

## 许可证

MIT License
