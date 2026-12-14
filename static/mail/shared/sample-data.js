export const ME = { name: 'Alice', addr: 'alice@demo.email' };

const H = 60,
  D = 24 * H;

export const ALIASES = [
  {
    id: 'a1',
    address: 'shopping@demo.email',
    note: 'Bob 的自行车店',
    active: true,
    created_ago: 41 * D,
    received: 6,
    blocked: 0,
  },
  {
    id: 'a2',
    address: 'news@demo.email',
    note: '密码学周刊',
    active: true,
    created_ago: 88 * D,
    received: 14,
    blocked: 0,
  },
  {
    id: 'a3',
    address: 'parcels@demo.email',
    note: '快递通知',
    active: true,
    created_ago: 20 * D,
    received: 3,
    blocked: 0,
  },
  {
    id: 'a4',
    address: 'deals@demo.email',
    note: '限时活动（已停用）',
    active: false,
    created_ago: 130 * D,
    received: 41,
    blocked: 128,
  },
];

const BOB = { name: 'Bob', addr: 'bob@demo.email' };
const CHARLIE = { name: 'Charlie', addr: 'charlie@demo.email' };
const EVE = { name: 'Eve', addr: 'eve@demo.email' };
const MALLORY = { name: 'Mallory', addr: 'mallory@demo.email' };
const TRENT = { name: 'Trent', addr: 'trent@demo.email' };
const SHOP = { name: 'Bob 的自行车店', addr: 'orders@demo.email' };
const COURIER = { name: '快递机器人', addr: 'parcel@demo.email' };
const NEWS = { name: '密码学周刊', addr: 'news@demo.email' };
const SECURITY = { name: '安全通知', addr: 'security@demo.email' };
const LIBRARY = { name: '密码学图书馆', addr: 'library@demo.email' };

const meetingHtml = `
<h1>周末密码学读书会安排</h1>
<p>Alice、Charlie：</p>
<p>我们周五 16:40 坐渡轮，Trent 会在码头接我们。</p>
<p>我负责周五晚餐，Charlie 负责周六，Alice 负责周日早餐。</p>
<p>小屋第二个弯之后没有信号，出发前记得把要做的事做完。</p>
<p>柴火在棚子后面，记得穿厚袜子。</p>`;

export const MESSAGES = [
  {
    id: 'm1',
    thread_id: 't1',
    folder: 'inbox',
    from: BOB,
    to: [ME, CHARLIE],
    subject: '周末密码学读书会安排',
    ago: 14,
    unread: true,
    flagged: true,
    via_alias: null,
    text: `Alice、Charlie：

我们周五 16:40 坐渡轮，Trent 会在码头接我们。

我负责周五晚餐，Charlie 负责周六，Alice 负责周日早餐。

小屋第二个弯之后没有信号，出发前记得把要做的事做完。

柴火在棚子后面，记得穿厚袜子。

Bob`,
    html: meetingHtml,
  },
  {
    id: 'm2',
    thread_id: 't2',
    folder: 'inbox',
    from: CHARLIE,
    to: [ME, BOB],
    subject: 'Re: 周末密码学读书会安排',
    ago: 52,
    unread: true,
    flagged: false,
    via_alias: null,
    text: `周六晚餐我来做，打算炖驯鹿肉，再烤上次那种苹果蛋糕。

Alice，我可以带桌游，你把扑克牌带上。

Charlie`,
  },
  {
    id: 'm3',
    thread_id: 't3',
    folder: 'inbox',
    from: SHOP,
    to: [{ name: '', addr: 'shopping@demo.email' }],
    subject: '订单 20417 已发货',
    ago: 3 * H + 10,
    unread: false,
    flagged: false,
    via_alias: 'shopping@demo.email',
    text: `谢谢你的订单。

订单 20417 今天早上从车间发出。

冬季轮胎 29 x 2.25，带防滑钉：¥649
补胎工具套装：¥89
运费：免费

包裹会由快递机器人配送，到柜后你会收到通知。

Bob 的自行车店`,
  },
  {
    id: 'm4',
    thread_id: 't4',
    folder: 'inbox',
    from: EVE,
    to: [ME],
    subject: '周六照片和读书会笔记',
    ago: 22 * H,
    unread: false,
    flagged: false,
    via_alias: null,
    attachments: [
      {
        id: 'f1',
        name: '读书会笔记.txt',
        size: 168,
        type: 'text/plain',
        b64: 'QWxpY2XjgIFCb2LvvJoKCuWRqOWFrSAxNDowMCDlnKjlr4bnoIHlkablrp7pqozlrqTop4HjgIIK5bim5LiK44CK5bqU55So5a+G56CB5a2m44CL5ZKMIGxhcHRvcHPjgIIKCkNoYXJsaWUK',
      },
    ],
    text: `两张照片，一张在码头，一张是篝火。篝火那张有点糊，不过我很喜欢。

Eve`,
  },
  {
    id: 'm5',
    thread_id: 't5',
    folder: 'inbox',
    from: TRENT,
    to: [ME],
    subject: 'Re: 密钥轮换计划',
    ago: D + 5 * H,
    unread: false,
    flagged: false,
    via_alias: null,
    text: `确实是燃油滤清器，和你判断的一样。换掉之后第二次拉动就启动了。

船还在老地方，钥匙在蓝色水桶下面。

Trent

> 你检查燃油滤清器了吗？去年秋天也堵过。`,
  },
  {
    id: 'm6',
    thread_id: 't6',
    folder: 'inbox',
    from: LIBRARY,
    to: [ME],
    subject: '借阅的《应用密码学》周五到期',
    ago: 2 * D + 3 * H,
    unread: false,
    flagged: false,
    via_alias: null,
    text: `Alice：

你借阅的《应用密码学》本周五到期。

可以在线续借两次，也可以到任意分馆归还。

密码学图书馆`,
  },
  {
    id: 'm7',
    thread_id: 't7',
    folder: 'inbox',
    from: NEWS,
    to: [{ name: '', addr: 'news@demo.email' }],
    unsubscribe: {
      one_click: true,
      url: 'https://demo.email/news/leave',
      mailto: null,
    },
    subject: '本周密码学周刊：后量子签名',
    ago: 3 * D + 2 * H,
    unread: false,
    flagged: false,
    via_alias: 'news@demo.email',
    text: `本周精选：

1. 后量子签名算法的工程实践
2. 为什么仍然需要侧信道防护
3. 开源硬件中的密钥轮换案例

阅读全文：https://demo.email/weekly

密码学周刊`,
  },
  {
    id: 'm8',
    thread_id: 't8',
    folder: 'inbox',
    from: SECURITY,
    to: [ME],
    subject: '登录安全提醒',
    ago: 4 * D + 6 * H,
    unread: false,
    flagged: false,
    via_alias: null,
    text: `Alice：

我们检测到一次来自新设备的登录。如果是你本人，可以忽略这封邮件。

如果不是，请立即修改密码并检查应用专用密码。

CipherMail 安全中心`,
  },
  {
    id: 'm9',
    thread_id: 't9',
    folder: 'inbox',
    from: MALLORY,
    to: [ME],
    subject: '语音识别实验时间调整',
    ago: 5 * D + 1 * H,
    unread: false,
    flagged: false,
    via_alias: null,
    text: `Alice：

周三的语音识别实验改到周四 18:00，地点不变。

请带上我们上次开始的短篇文本，这次继续完成。

Mallory`,
  },
  {
    id: 'm10',
    thread_id: 't10',
    folder: 'inbox',
    from: COURIER,
    to: [{ name: '', addr: 'parcels@demo.email' }],
    subject: '包裹已放入 14 号柜',
    ago: 6 * D + 4 * H,
    unread: false,
    flagged: false,
    via_alias: 'parcels@demo.email',
    text: `你的包裹已经准备好。

14 号柜，取件码：5521

请在三天内取走。`,
    html: `<table width="100%" bgcolor="#F2F2F2" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px"><table width="560" bgcolor="#FFFFFF" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%"><tr><td style="padding:36px 40px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6"><p style="margin:0 0 24px;font-size:20px;font-weight:bold">快递机器人</p><p>你的包裹已经准备好。</p><p><b>14 号柜</b><br>取件码：<b>5521</b></p><p>请在三天内取走，否则包裹会退回发件人。</p></td></tr></table></td></tr></table>`,
  },
  {
    id: 'm11',
    thread_id: 't11',
    folder: 'inbox',
    from: BOB,
    to: [ME],
    subject: '渡轮冬季时刻表',
    ago: 8 * D,
    unread: false,
    flagged: false,
    via_alias: null,
    text: `冬季时刻表 17 日开始。周五航班有 14:10、16:40 和 19:05 三班。`,
  },
  {
    id: 'm12',
    thread_id: 't12',
    folder: 'inbox',
    from: CHARLIE,
    to: [ME],
    subject: '那本我提到的书',
    ago: 10 * D,
    unread: false,
    flagged: false,
    via_alias: null,
    text: `书名叫《灯塔之年》。开头有点慢，后面会让人放不下。`,
  },
  {
    id: 'm13',
    thread_id: 't1',
    folder: 'inbox',
    from: CHARLIE,
    to: [ME, BOB],
    subject: 'Re: 周末密码学读书会安排',
    ago: 38,
    unread: true,
    flagged: false,
    via_alias: null,
    text: `周六晚餐我来做，打算炖驯鹿肉，再烤上次那种苹果蛋糕。

Alice，我可以带桌游，你把扑克牌带上。

Charlie

> 我负责周五晚餐，Charlie 负责周六，Alice 负责周日早餐。`,
  },
  {
    id: 'm14',
    thread_id: 't14',
    folder: 'inbox',
    from: { name: '山间小屋', addr: 'cabin@demo.email' },
    to: [ME],
    subject: '冬季小屋预订确认',
    ago: 3 * D + 2 * H,
    unread: true,
    flagged: false,
    via_alias: null,
    unsubscribe: { one_click: true, url: 'https://demo.email/u', mailto: null },
    text: '三间冬季小屋已重新开放，欢迎预订。',
    html: `<html><head><style>body{margin:0}.wrap{max-width:600px;margin:0 auto;font-family:Georgia,serif;color:#222}.kicker{font-family:Helvetica,Arial,sans-serif;font-size:13px;color:#5F7A3A}h1{font-size:28px;line-height:1.2;margin:6px 0 16px;color:#111}p{font-size:16px;line-height:1.65}.card{border-top:1px solid #DDD;padding:18px 0}.foot{font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#888;border-top:1px solid #DDD;padding-top:16px}</style></head><body><div class="wrap"><p class="kicker">山间小屋 · 第 46 周</p><h1>冬季小屋重新开放</h1><p>三间小屋已重新开放，周一开放预订。</p><div class="card"><p><b>雪道已准备好</b><br>前 40 公里雪道已完成整理。</p></div><div class="card"><p><b>雪崩课程</b><br>12 月 6 日课程还剩两个名额。</p></div><p class="foot">你收到这封邮件，是因为你订阅了山间小屋通知。</p></div></body></html>`,
  },
  {
    id: 'm20',
    thread_id: 't5',
    folder: 'sent',
    from: ME,
    to: [TRENT],
    subject: 'Re: 密钥轮换计划',
    ago: 2 * D,
    unread: false,
    flagged: false,
    via_alias: null,
    text: '你检查燃油滤清器了吗？去年秋天也堵过。',
  },
  {
    id: 'm21',
    thread_id: 't9',
    folder: 'sent',
    from: ME,
    to: [MALLORY],
    subject: 'Re: 语音识别实验时间调整',
    ago: 5 * D,
    unread: false,
    flagged: false,
    via_alias: null,
    text: '周四可以，18 点见。',
  },
  {
    id: 'm30',
    thread_id: 't30',
    folder: 'drafts',
    from: ME,
    to: [BOB],
    subject: '周日早餐',
    ago: 30,
    unread: false,
    flagged: false,
    via_alias: null,
    text: '我会带鸡蛋、面包和好咖啡。有人对什么食物过敏吗？',
  },
  {
    id: 'm40',
    thread_id: 't40',
    folder: 'junk',
    from: { name: '奖品中心', addr: 'win@demo.email' },
    to: [{ name: '', addr: 'deals@demo.email' }],
    subject: '最后通知：你的旅行奖品待领取',
    ago: 2 * D,
    unread: true,
    flagged: false,
    via_alias: 'deals@demo.email',
    text: '请立即领取你的旅行奖品。',
  },
  {
    id: 'm50',
    thread_id: 't50',
    folder: 'archive',
    from: { name: '游泳馆', addr: 'pool@demo.email' },
    to: [ME],
    subject: '游泳卡已续期',
    ago: 60 * D,
    unread: false,
    flagged: false,
    via_alias: null,
    text: 'Alice：\n\n你的游泳卡已续期至 1 月 31 日。工作日泳道开放时间为 06:30 至 08:30。\n\n游泳馆',
  },
];

export const DEMO_PASSPHRASE = 'alice-bob-demo-passphrase';
