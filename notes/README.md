# 贺洋的挑错本

[在线阅读](https://wang-builds.github.io/portfolio/notes/) · [Atom 订阅](https://wang-builds.github.io/portfolio/notes/feed.xml) · [转发题卡](https://wang-builds.github.io/portfolio/card/#save)

每篇都先把读者能看到的记录摆出来，再让读者自己决定要不要看答案。剪字那篇附了同一条合成录音的两次导出结果，门店和售后两篇用虚构数据。答题和展开答案都不会提交记录。

## 更新文章

在仓库根目录运行，使用 Python 3.9 或更新版本，无第三方依赖。

```sh
python3 notes/build.py
python3 notes/build.py --check
```

文章在 `stories`。脚本写入 `docs/notes/` 下的文章、目录和订阅源，同时更新 `docs/sitemap.xml`。分享图和题卡是独立静态文件。改题目后，请对照文章、横版分享图和带二维码的竖版题卡，确认问题、署名和链接一致。

## 售后带教

[观看 52 秒实录与分段文字](https://wang-builds.github.io/portfolio/notes/refund/#watch) · [换一单自己答](https://wang-builds.github.io/clickdrill/support-zh.html#retry-2) · [English exercise](https://wang-builds.github.io/clickdrill/support-en.html#retry-2)

客户问两件货是否都已停发。我先故意试了一句过度承诺的回答，读完系统的反馈，再把同一订单的两条记录按包裹号拆开。片尾换成同一个包裹的两条冲突记录。第二单让学员独立判断。

界面来自点练的[公开练习](https://github.com/wang-builds/clickdrill/blob/8755eec/docs/support-en.html)。订单全是虚构的。用浏览器自动点选并录制真实反馈，按原触点标记、剪辑停顿、放大界面、加证据框。英文旁白由 Sound 合成，调整响度后配中英字幕。点击音与日期框实录相同。可取[中文字幕](../docs/notes/refund/parcels-zh.srt)和[英文字幕](../docs/notes/refund/parcels-en.srt)。

网页支持时间跳转，需站点支持媒体分段请求。打开分享面板前只取本站对应的公开成片，学员的操作和回复不会写进视频。两页共用 `docs/notes/video.js`。本题正文模板为 `notes/parcels.html`。更新后请实测第一次点时间按钮、视频播放到结尾、两种语言的第二单和讲师包下载。

## 日期框录屏

[15 秒实录与字幕说明](https://wang-builds.github.io/portfolio/notes/focus/#watch) · [复测步骤和范围](date-focus.md)

三段局部录屏都在日历收起时开始。前两次沿用公开版本的鼠标处理，第三次换成本地改动。点击位置取自实际指针事件。录屏用了中文提示、局部放大、文字标注和点击音，不包含客户画面。网页上的四个按钮只回放结果。最后一帧的二维码回到同一题，分享文件只会调用浏览器的分享面板。

点击音来自 HyperFrames 随附的 Pixabay 素材 `click-soft.mp3`，只用于成片。页面用浏览器自带播放器，不能转发文件时可以直接打开或保存 MP4。

## 水獭插画

[网页用图](../docs/notes/otter.webp) · [名片链接预览](../docs/card/hello.jpg) · [岗位实操链接预览](../docs/work/try.jpg)

水獭是专栏的小标记。插画由内置 ImageGen 绘图工具生成。文字与二维码由网页排版，二维码直接指向公开作品页。插画使用的提示词如下。

> 方形，个人专栏的原创编辑插画，无字。圆耳棕色水獭，米白口鼻，认真挑起一边眉毛。左爪拉住一截正要被剪断的深青色胶片，右爪握一支醒目的朱红铅笔，笔尖在胶片一个小格外画圈。像在最后一秒找出了容易漏看的细节。半身，轻微俯视，清晰有趣的单一剪影，面部和两只爪子都完整，主体四周留白。暖白纸上深墨绿粗细变化的手绘线条，丝网版画颗粒，少量朱红点睛，现代独立杂志的幽默感。无字母、无水印、无边框、无其他角色或道具。
