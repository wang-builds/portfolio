# 同一个日期框，为什么有人能点开？

贺洋 · 2026 年 12 月 29 日 · [点四个位置，看两次测试结果](https://wang-builds.github.io/portfolio/notes/focus/)

[DataEase 公开反馈 #20554](https://github.com/dataease/dataease/issues/20554) 说，发布后的仪表板里，日期范围有些地方点了没反应。截图里标出了具体位置，这个细节最有用。

## 我的复测记录

每一次都从日历收起、输入框没有焦点的状态开始。用鼠标点目标中间，先看日历面板是否可见，再读两个输入框的 `aria-expanded` 展开状态。只看点击事件有没有送达，很容易误判。

| 第一次点的位置 | 原处理逻辑 | 本地调整后 |
| --- | --- | --- |
| 开始日期 | 未展开 | 展开 |
| “至” | 展开 | 展开 |
| 结束日期 | 未展开 | 展开 |
| 日历图标 | 展开 | 展开 |

这张表用 Vue 3.5.35 和 element-plus-secondary 2.1.4，在 Chromium、WebKit 两种浏览器内核分别验证。网页按表回放结果，可以在手机上试。回放不会在手机里运行 DataEase。

## 缩小范围

1. 单放日期范围控件。分别换成 2.1.2、2.1.3、2.1.4，两个内核分别点四个位置，24 次都能打开。
2. 用公开版的 [Time.vue](https://github.com/dataease/dataease/blob/7417798d5bb1f59103f23d446154e0d435dafb5e/core/core-frontend/src/custom-component/v-query/Time.vue#L585-L612)，设为日期范围、可编辑、初始值为空。在外层接入 [ComponentWrapper.vue 的鼠标处理](https://github.com/dataease/dataease/blob/7417798d5bb1f59103f23d446154e0d435dafb5e/core/core-frontend/src/components/data-visualization/canvas/ComponentWrapper.vue#L205-L224)，按预览模式运行。点左、右输入框时，鼠标按下事件到了，默认动作却被取消，输入框没得到焦点。点“至”和图标仍可打开。
3. 在下拉搜索框原有的例外旁，加上日期范围输入框 `ed-range-input`。保留组件点击通知和停止冒泡的行为。重新从收起状态开始，四个位置都能展开。
4. 再试一次边界。先粘贴一个不存在的 2 月 31 日，再填起始时间，试一个早于起始日的结束时间。这些动作不应提交查询。填一对有效日期后只应提交一次。用模拟粘贴事件测试，不读剪贴板。

## 我还检查了什么

用 Playwright Test 跑了两组各 21 项检查，验证改前现象、改后点击、关闭再打开、单日期、日/月/年/日期时间四类范围、键盘聚焦、普通文本和下拉搜索框、选择与清空等。42 项均通过。模拟查询回调只做计数和记录日期，没有查询数据库。

公开基线是 [v3.4.0](https://github.com/dataease/dataease/tree/7417798d5bb1f59103f23d446154e0d435dafb5e)。核对的 [开发快照](https://github.com/dataease/dataease/tree/64ef4c850bdf507ce80622e7e620af51e67ff2ed) 在这段鼠标处理逻辑上与发布版相同。测试编译了真实日期组件，用替身提供画布状态、翻译、点击通知和查询回调。未启动完整企业版、移动端选择器或后端。没有使用客户数据，也不能据此认定某个安装包已经修复。
