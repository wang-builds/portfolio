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

## 水獭插画

[网页用图](../docs/notes/otter.webp) · [名片链接预览](../docs/card/hello.jpg) · [岗位实操链接预览](../docs/work/try.jpg)

水獭是专栏的小标记。插画由内置 ImageGen 绘图工具生成。文字与二维码由网页排版，二维码直接指向公开作品页。插画使用的提示词如下。

> 方形，个人专栏的原创编辑插画，无字。圆耳棕色水獭，米白口鼻，认真挑起一边眉毛。左爪拉住一截正要被剪断的深青色胶片，右爪握一支醒目的朱红铅笔，笔尖在胶片一个小格外画圈。像在最后一秒找出了容易漏看的细节。半身，轻微俯视，清晰有趣的单一剪影，面部和两只爪子都完整，主体四周留白。暖白纸上深墨绿粗细变化的手绘线条，丝网版画颗粒，少量朱红点睛，现代独立杂志的幽默感。无字母、无水印、无边框、无其他角色或道具。
