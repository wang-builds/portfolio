"""Render 贺洋的挑错本 into docs/notes. Python 3.9+, no network or dependencies."""
from pathlib import Path
from html import escape as esc
from html.parser import HTMLParser
from urllib.parse import quote, unquote
from xml.etree import ElementTree as ET
import json
import sys

OUT = Path(__file__).resolve().parents[1] / "docs" / "notes"
SITE = "https://wang-builds.github.io/portfolio/"
URL = SITE + "notes/"
ME = "https://github.com/a3152557994-ship-it"
MAIL = "a3152557994@gmail.com"
CUT = "https://github.com/wang-builds/cutword"
TOPIC = CUT + "/discussions/1"
PROOF = CUT + "/blob/bfdf3a1cd672d7e60585a3a7ed0c410ff6fb8f16/docs/sample/negation.md"
DRILL = "https://wang-builds.github.io/clickdrill/support-zh.html"
NAME = "贺洋的挑错本"
RELEASE = "2026-12-29T19:05:00+08:00"
FOCUS_DATE = "2026-12-29T20:03:00+08:00"
CHECK = "--check" in sys.argv
AUTHOR = {"@type": "Person", "@id": SITE + "#yang-he", "name": "贺洋",
          "alternateName": "Yang He", "url": SITE, "sameAs": [ME]}

class CheckLinks(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in {"href", "src", "poster", "action"} and value:
                if any(c in unquote(value) for c in "{}"):
                    raise ValueError(f"Unresolved link in <{tag}> at {self.getpos()}: {value}")

def save(name, data):
    target = OUT / name
    if target.suffix == ".html":
        links = CheckLinks()
        links.feed(data)
        links.close()
    if CHECK:
        assert target.read_text(encoding="utf-8") == data, f"Run notes/build.py to update {name}"
    else:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(data, encoding="utf-8")

def mailto(subject, template):
    return f'mailto:{MAIL}?subject={quote(subject)}&amp;body={quote(template)}'

def page(slug, title, description, main, date=RELEASE):
    rel = "../" if slug else ""
    back = "../" if slug else "./"
    idea = mailto("挑错本｜一起试一道题", "贺洋你好，我想一起试的场景是……\n最容易做错的一步是……\n我能参与的是……")
    page_url = URL + (slug + "/" if slug else "")
    subject = {"cut":"剪字误剪实测", "stock":"门店库存验收", "refund":"分包发货与退款",
               "focus":"DataEase 日期筛选排障"}
    full_title = f"{title}｜{subject[slug]} · {NAME}" if slug else NAME + "｜剪辑、门店、客服和软件排障"
    image = URL + (slug or "notes") + ".jpg"
    data = {"@context":"https://schema.org", "@type":"BlogPosting" if slug else "Blog",
            "name":title, "description":description, "inLanguage":"zh-CN", "url":page_url,
            "author":AUTHOR, "image":image}
    if slug:
        data.update(headline=title, datePublished=date, mainEntityOfPage=page_url,
                    isPartOf={"@type":"Blog", "url":URL, "name":NAME})
    else:
        data["blogPost"] = [{"@type":"BlogPosting", "url":URL+s["slug"]+"/",
                             "headline":s["title"]} for s in reversed(stories)]
    if slug == "focus":
        data["video"] = {
            "@type": "VideoObject", "name": title,
            "description": "我用 DataEase 的公开日期组件，录下两次不同的点击和一次本地调整后的复测。",
            "thumbnailUrl": page_url + "first.jpg", "duration": "PT15S",
            "contentUrl": page_url + "date.mp4",
            "uploadDate": "2026-12-29", "author": AUTHOR,
        }
    if slug == "refund":
        data["video"] = {
            "@type": "VideoObject", "name": "带新人回这通电话 · Did you stop both parcels?",
            "description": "在点练里回一张虚构的售后工单。先试答，再查包裹号，最后换一单自己试。英文合成旁白与中英字幕。",
            "thumbnailUrl": page_url + "poster.jpg", "duration": "PT52.4S",
            "contentUrl": page_url + "parcels.mp4", "inLanguage": "en",
            "uploadDate": "2026-12-29", "author": AUTHOR,
        }
    schema = json.dumps(data, ensure_ascii=False, indent=2).replace("<", r"\u003c")
    published = f'<meta property="article:published_time" content="{date}">' if slug else ''
    if slug == "focus":
        published += '\n<link rel="stylesheet" href="replay.css">\n<script src="replay.js" defer></script>'
    if slug == "refund":
        published += '\n<link rel="stylesheet" href="lesson.css">\n<script src="lesson.js" defer></script>'
    if slug in {"focus", "refund"}:
        published += '\n<script src="../video.js" defer></script>'
    return f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full_title)}</title>
<meta name="description" content="{esc(description)}">
<meta name="author" content="贺洋 / Yang He">
<meta name="theme-color" content="#fffaf0">
<link rel="canonical" href="{page_url}">
<link rel="alternate" type="application/atom+xml" href="{URL}feed.xml" title="{NAME}">
<meta property="og:type" content="{'article' if slug else 'website'}">
<meta property="og:locale" content="zh_CN">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{esc(full_title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{page_url}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(full_title)}，画面是一只用红笔检查胶片的水獭">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(full_title)}">
<meta name="twitter:description" content="{esc(description)}">
<meta name="twitter:image" content="{image}">
{published}
<script type="application/ld+json">
{schema}
</script>
<link rel="stylesheet" href="{rel}paper.css">
<script src="{rel}send.js" defer></script>
</head>
<body>
<header><nav aria-label="栏目"><a class="logo" href="{back}">{NAME}</a><span><a href="{rel}../">作品</a><a href="#meet">找贺洋</a></span></nav></header>
<main>
{main}
<section id="meet">
<h2>交个朋友</h2>
<p>我是<a href="{ME}">贺洋</a>。做过 IT 运维、软件部署和用户培训，也在维护剪字和点练。</p>
<p>想认识在录课、带新人或做工具的朋友。哪一步你已经教了好几次，别人还是会点错？说个虚构例子就行。我们可以试着把它做成一道能当场验证的题。</p>
<div class="contacts"><a href="{idea}">聊一个点子 ↗</a><a href="{rel}../card/">存贺洋的名片</a><a href="{rel}../#services">项目合作</a><a href="{rel}../#hire">招聘与实操</a></div>
<p class="small"><a href="mailto:{MAIL}">{MAIL}</a>　请勿发送客户信息或未公开素材。</p>
</section>
</main>
<footer><div><a href="{ME}">贺洋 · Yang He</a><a href="{URL}feed.xml">订阅（Atom）</a><a href="{back}">全部笔记 ↑</a></div>
<p>案例开发、文字整理和插画有 AI 协助。这里不收集答题记录。</p></footer>
</body></html>
'''

def share(slug, subject):
    url = URL + slug + "/"
    return f'''<div class="share" data-title="{esc(subject)}" data-url="{url}">
<button type="button" class="share-native" hidden>分享这道题</button>
<button type="button" class="copy" hidden>复制题目和链接</button>
<a href="../../card/{slug}.jpg" class="picture">打开题卡大图</a>
<span role="status" aria-live="polite"></span>
<noscript><a href="{url}">本题固定链接</a></noscript>
<label hidden>请长按复制<textarea rows="3" readonly></textarea></label>
</div>'''

def choices(q, rows, action):
    return f'''<section class="evidence" aria-label="原始记录">
<h2>{q}</h2><dl>{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)}</dl></section>
{action}'''

stories = [
    dict(slug="cut",no="01",kind="剪辑实测",title="“别把这段掐掉”，30 元怎么没了？",lines=("“别把这段掐掉”","30 元怎么没了？"),
         intro="我给自己的剪辑工具出了一道题。录音里有两个价格，中间叮嘱了一句别剪。猜猜它最后留了几句？",
         question="原录音的三句话",
         rows=[("第 1 句","售价三十元。"),("第 2 句","<mark>别把</mark>这段掐掉。"),("第 3 句","售价四十元。")],
         reveal="看成片字幕和原因",answer="只剩最后一句。",tag="合成录音 · Mac 实测",
         verdict='''<p>更奇怪的是，软件明明听到了“别”。我把识别记录翻到第 2.46 秒，那个字就在那儿。</p>
<div class="pair"><div><em>原来 · 1.18 秒</em><s>售价 ¥30</s><s>别把这段掐掉</s><b>售价 ¥40</b></div><div><em>改后 · 4.38 秒</em><b>售价 ¥30</b><b>别把这段掐掉</b><b>售价 ¥40</b></div></div>
<p class="small">同一条 6.58 秒的合成录音。上面是两次实际导出的字幕对照，省略了标点。时长含自动压缩停顿的结果。</p>''',
         note=f'''<h2>为什么连第一句也丢了？</h2>
<p>旧程序只要在短句里找到“这段掐掉”，就认定我要重录。接着它把前后两句拿来比。两句都在报售价，听上去像是说错了再报一次，于是第一句跟着没了。</p>
<p>现在让它先看完整的一句。单独说“这段剪掉”，和说“别把这段剪掉”，会得到不同的结果。如果“不对重来”连在前一句末尾，还会检查后面是不是又从头说了一次。</p>
<p>这样做会多留一些废话。我愿意在粗剪时多删一句，也不想在交片后才发现价格少了一个。</p>
<aside><b>但这一关还没过</b><p>我把“掐掉”换成“剪掉”又试了一次，这台 Mac 把它听成“减掉”。所以剪报价、日期和承诺时，我会连前后各一句一起听。</p></aside>
<p>这次修复在 Mac 版源码里。已发布的安装包没换，网页手动剪字幕也不用这套判断。</p>
<p><a href="{PROOF}">完整字幕和复测方法 ↗</a>　<a href="{CUT}/commit/bfdf3a1cd672d7e60585a3a7ed0c410ff6fb8f16">看代码改动 ↗</a></p>
''',
         follow=f'''<h2>你会怎么喊停？</h2><p>“请大家再来一遍”，在录课时可能是要留的。你也可以编一句，旁边标个“留”或“剪”。</p>
<p><a class="action" href="{TOPIC}">去剪字讨论区出题 ↗</a></p>
<p class="small">公开留言需要 GitHub 账号。也可以直接<a href="{mailto("剪字｜给贺洋出一道题", "台词（虚构）……　我会选留／剪，因为……")}">私下发给我</a>。</p>'''),
    dict(slug="stock",no="02",kind="门店实施",title="两边都是 27 盒，能签字了吗？",lines=("两边都是 27 盒","能签字了吗？"),
         intro="假设你在给一家店换收银系统。导入燕麦奶的库存，总数刚好对上了。店长催你签字，你还查什么？",
         question="两张单子，合计都对",tag="虚构门店 · 验收练习",
         rows=[("盘点单","2 箱 × <mark>12</mark> 盒 ＋ 3 盒 ＝ 27 盒"),("系统里","2 箱 × <mark>10</mark> 盒 ＋ 7 盒 ＝ 27 盒")],
         reveal="假如明天再收一箱",answer="第二天就少了两盒。",verdict='''<p>如果中间没有卖出，店里应该有 39 盒，按软件里的箱规收货却只会记到 37 盒。有人把散件从 3 改成了 7，今天的总数就对上了，明天却又得找那两盒。</p>''',
         note=f'''<h2>我会把这笔验收分两步</h2>
<p>先把每箱改回 12 盒，散件改回 3。接着拿一笔测试单，卖出 2 盒，再按原单退回。最后把同一次退货再提交一遍，看看系统会不会多加两盒。</p>
<aside><b>把这行数抄到验收单上</b><p>期初 27 → 试卖 25 → 退回 27 → 重复提交仍是 27。这里只演练一个仓库、一笔测试退货。</p></aside>
<p>我还想知道店员会不会自己做。我会换一箱别的饮料，请他讲一遍怎么从外箱算到单瓶。换了商品还能做对，培训才算有点用。</p>
''',
         follow='''<p><a class="action" href="../../work/#launch">打开模拟收银系统 →</a></p>
<p class="small">练习从错误箱规和 3 盒散件开始。试着把散件改成 7，就能复现上面的情况。<a href="https://github.com/wang-builds/portfolio/blob/main/cases/README.md">查看验收说明 ↗</a></p>'''),
    dict(slug="refund",no="03",kind="售后培训",title="钱已经退了，货都拦住了吗？",lines=("钱已经退了","货都拦住了吗？"),
         intro="客户打来电话，想确认两件货是不是都停发了。你手里只有一张订单和三条记录。你会怎么回？",
         question="工单 T-83 的三条记录",tag="虚构工单 · 新人练习",
         rows=[("10:05","仓库已把 P4 交出。"),("10:06","仓库确认 <mark>P3</mark> 停发。"),("10:09","快递系统有 <mark>P4</mark> 的揽收记录。")],
         reveal="听听我会怎么答",answer="只能确认一件停发。",verdict='''<p>“我查到一件已经停发。另一件快递员已揽收，我先联系快递核实能否拦截，今天 10:30 前再告诉您进度。”</p><p class="small">这里假设能在 10:30 前回访。实际答复要按团队能做到的时间说。</p>''',
         note=f'''<h2>为什么要分开回？</h2>
<p>退款看的是钱，停发看的是仓库，拦截还得等物流回执。把三件事混到一句“已经处理好了”里，下一通电话就很难接了。</p>
<aside><b>给下一班留三行</b><p>P3 已停发，留存 10:06 的回执。<br>P4 已揽收，等物流处理编号。<br>即使没拿到结果，也按约定时间回电话。</p></aside>
<p>带新人练时，我会把问题再改一点。如果同一个包裹既有停发记录，又有揽收扫描，刚才那套说法还能不能用？</p>
''',
         follow=f'''<p><a class="action" href="../../work/#support/T-83">去工单里查两份回执 →</a></p>
<p><a href="{DRILL}">换四通电话试答 ↗</a>　<a href="{DRILL}#coach">看讲师说明和下载包 ↗</a></p>'''),
    dict(slug="focus", no="04", date=FOCUS_DATE, kind="软件排障",
         title="同一个日期框，怎么你能点开？", lines=("同一个日期框，","怎么你能点开？"),
         intro="有人说日期框点不开。你过去一试，日历却弹了出来。要是只能再问一句，你会问什么？",
         question="你先点哪里？", tag="公开报错 · 组件实测",
         rows=[("开始日期","改前没展开，调整后能展开。"),("结束日期","改前没展开，调整后能展开。"),
               ("至、日历","两次都能展开。")],
         reveal="看我会怎么问",answer="“你点的是哪几个字？能指给我看吗？”",
         verdict='''<p>我在 DataEase 的公开反馈里看到一张截图。提问的人用红框圈了左右两块日期输入区，又用绿框圈出中间的“至”和右边的日历图标。只有绿框里的地方能点开。</p>
<p>如果我习惯点图标，试十次也很可能说“我这儿没问题”。</p>''',
         note='''<h2>先把日历单独拿出来试</h2>
<p>我用两种浏览器内核、三个版本的日期控件，每次从收起状态点一处。开始日期、“至”、结束日期、日历图标，24 次全能打开。</p>
<p>再给它加回仪表板处理鼠标按下的那段逻辑，红框里的两处就失灵了。点击确实到了输入框，可外层把浏览器接着要做的事拦了。输入框没能拿到焦点，日历也就没展开。</p>
<h2>我改了哪一步？</h2>
<p>项目已经给下拉搜索框留了例外。我在本地把日期范围的两个输入框也加进去。这样点击仍会通知画布，浏览器也能把光标放进去。再测四个位置，都能打开。</p>
<aside><b>我会怎么回这通电话</b><p>“我复现了。您先试试点中间的‘至’，或者点右边的小日历。选完看一下起止日期对不对。我这边把两个点不动的位置都记下了。”</p></aside>
<p>这是根据公开问题做的独立排查。测试用的是公开版日期组件和外层鼠标处理代码，没连接企业版或客户系统。上面的调整只代表我的本地测试结果。</p>
<p><a href="https://github.com/dataease/dataease/issues/20554">看原始反馈 ↗</a>　<a href="https://github.com/wang-builds/portfolio/blob/main/notes/date-focus.md">查看复测记录和边界 ↗</a></p>''',
         follow='''<h2>换你带一次新人</h2>
<p>如果同事只能说“没反应”，试着先请他指出点了哪里，再确认他希望出现什么。也可以用下一道题练习怎么向客户解释。</p>
<p><a class="action" href="https://wang-builds.github.io/clickdrill/support-zh.html">试接四通售后电话 →</a></p>''')
]


art = '<img class="otter" src="{base}otter.webp" width="1254" height="1254" alt="拿红笔检查胶片的一只水獭">'
def index_row(t):
    return f'''<a class="entry" href="{t['slug']}/"><span>{t['no']}</span>
<div><small>{t['kind']}</small><h2>{t['title']}</h2>
<p>{t['intro']}</p></div><b aria-hidden="true">↗</b></a>'''

def render():
    index_intro = "我叫贺洋。做工具，也挑自己工具的错。每篇留一道题，先猜，再看我怎么查。"
    homepage = f'''<section class="intro">
<div><div class="tag">贺洋 · Yang He</div><h1>挑错本</h1>
<p>{index_intro}</p></div>{art.format(base='')}</section>
<section aria-label="题目目录">{"".join(index_row(t) for t in reversed(stories))}</section>'''
    save("index.html", page("", NAME, index_intro, homepage))
    feed = ET.Element("feed", xmlns="http://www.w3.org/2005/Atom")
    for k,v in [("id", URL), ("title", NAME), ("updated", max(t.get("date", RELEASE) for t in stories))]:
        ET.SubElement(feed, k).text = v
    ET.SubElement(feed, "link", rel="self", href=URL+"feed.xml")
    ET.SubElement(feed, "link", href=URL)
    author = ET.SubElement(feed,"author")
    ET.SubElement(author,"name").text = "贺洋"
    ET.SubElement(author,"uri").text = ME
    latest = list(reversed(stories))
    for i,t in enumerate(latest):
        slug = t["slug"]
        date = t.get("date", RELEASE)
        nxt = latest[(i+1) % len(latest)]
        question = choices(t['question'], t['rows'], '')
        if slug == "focus":
            question = (Path(__file__).with_name("replay.html").read_text(encoding="utf-8")
                        + "<noscript>" + question + "</noscript>")
        reveal = f'''<details class="answer"><summary>{t['reveal']}</summary>
<div class="solved"><h2>{t['answer']}</h2>{t['verdict']}</div><div class="analysis">{t['note']}</div></details>'''
        clips = {"focus": ("recording.html", "看 15 秒实录"), "refund": ("parcels.html", "看 52 秒带教")}
        media, play = "", ""
        if slug in clips:
            partial, label = clips[slug]
            media = Path(__file__).with_name(partial).read_text(encoding="utf-8")
            play = f' <a href="#watch">{label} ↓</a>'
        body = f'''<article>
<div class="intro"><div><div class="tag">第 {t['no']} 题　{t['kind']}</div>
<h1>{"<br>".join(t["lines"])}</h1></div>{art.format(base="../")}</div>
<div class="meta"><a href="{ME}">贺洋</a>　<time datetime="{date}">{date[:10].replace("-", ".")}</time>　{t['tag']}</div>
<p class="lead">{t['intro']}{play}</p>
{question}{reveal}{media}
{share(slug,t['title'])}
<div class="followup">{t['follow']}</div>
</article>
<a class="next" href="../{nxt['slug']}/"><small>再看一道　{nxt['kind']}</small><b>{nxt['title']} →</b></a>'''
        save(slug+"/index.html", page(slug,t["title"],t["intro"],body,date))
        entry = ET.SubElement(feed,"entry")
        url = URL+slug+"/"
        ET.SubElement(entry,"link",href=url)
        for k,v in [("id",url),("title",t["title"]),("updated",date),("summary",t["intro"])]:
            ET.SubElement(entry,k).text = v
    ET.indent(feed)
    save("feed.xml", ET.tostring(feed,encoding='utf-8',xml_declaration=True).decode()+'\n')
    sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for page_url in [SITE, SITE+"card/", SITE+"work/", URL] + [URL+t["slug"]+"/" for t in stories]:
        ET.SubElement(ET.SubElement(sitemap, "url"), "loc").text = page_url
    ET.indent(sitemap)
    save("../sitemap.xml", ET.tostring(sitemap,encoding="utf-8",xml_declaration=True).decode()+"\n")

if __name__ == "__main__":
    render()
