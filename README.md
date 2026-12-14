# CipherMail / 密邮

**CipherMail（密邮）是一个中文优先的 OpenPGP 加密 Webmail 客户端社区版。** 它基于 [Foldoy Mail](https://github.com/FoldoyMail/foldoy-mail) 的浏览器端代码，默认简体中文、默认亮色，提供中英文切换、亮暗主题、本地演示模式和重新设计的“两半虎符”品牌标识。

> **项目边界**：CipherMail 目前开源的是 Webmail 浏览器客户端，不包含邮件服务端，也不提供公共邮箱托管服务。仓库中的 `?demo` 模式只使用本地模拟数据，不会发送真实邮件。部署真实服务时需要自行提供兼容的后端、站点资源和邮件投递系统。

- 项目官网：<https://osome.work/ciphermail/>（GitHub Pages；`https://bit-cook.github.io/ciphermail/` 会自动跳转）
- GitHub 仓库：<https://github.com/bit-cook/ciphermail>
- 上游仓库：<https://github.com/FoldoyMail/foldoy-mail>
- 上游基线：`FoldoyMail/foldoy-mail@6e43b7afcca427959909ce10ef72cae2bd663e2e`
- 许可证：[AGPL-3.0](LICENSE)
- 维护性质：非官方社区衍生项目，与 Foldoy 官方无隶属关系

## 界面预览

![CipherMail 收件箱示例](docs/preview-inbox.png)

演示数据统一使用 `demo.email` 示例域名，人物采用 Alice、Bob、Charlie、Eve、Mallory、Trent 等密码学经典示例名称。演示徽标只出现在本地演示模式，正式环境不会显示。

## 为什么是 CipherMail

CipherMail 不是给普通邮箱套一层“加密”皮肤。它的安全边界来自上游客户端设计：密码在浏览器中派生，私钥只以包裹形式保存，邮件使用 OpenPGP 加密。社区版主要解决的是**可读性、可演示性和可维护性**：

- **中文优先**：默认简体中文，可随时切换英文；覆盖导航、收件箱、写信、设置、别名、筛选器、PGP、安装、迁移、恢复和锁定邮件页。
- **开箱即用的本地演示**：无需真实后端即可查看完整界面、登录流程和示例邮件。
- **统一的双语与主题体验**：语言和亮暗主题采用右上角分段控件，默认亮色，并记住显式选择。
- **透明的加密代码**：密钥派生、包裹、加密和解密逻辑位于 `static/mail/shared/pgp.js`，第三方密码学库随仓库分发并提供哈希校验。
- **更清晰的社区文档**：明确区分端到端加密、元数据、外部邮件、恢复机制和已知限制，不把“加密邮箱”误写成“匿名邮箱”。
- **为中文用户重新设计品牌**：Logo 以两半虎符相合为核心，左右符牌错位咬合，中央形成透明密钥孔。

## 快速体验

### 本地演示

```sh
python -m pip install Django
python tools/preview.py
```

打开：

- 收件箱：<http://127.0.0.1:8000/inbox/?demo>
- 登录页：<http://127.0.0.1:8000/login/?demo>
- 注册页：<http://127.0.0.1:8000/signup/?demo>
- 锁定邮件页示例：<http://127.0.0.1:8000/locked/demo-token/>

演示账号：

| 项目 | 值 |
| --- | --- |
| 邮箱 | `alice@demo.email` |
| 密码 | `fjord-morning-12` |
| 双重验证码 | `135790` |
| 恢复邮箱验证码 | `246810` |

预览壳只补齐 Django 模板、静态文件和站点 include，不实现真实注册、登录、存储或邮件投递。它用于本地查看和回归测试，不是生产部署方案。

### 项目官网

官网是单文件静态页面，CSS、JavaScript、SVG 和数据 URI 均内联，不依赖外部 CDN：

- 在线地址：<https://osome.work/ciphermail/>
- GitHub Pages 地址：<https://bit-cook.github.io/ciphermail/>（自动跳转至自定义域名）
- 源文件：[`docs/index.html`](docs/index.html)
- 发布方式：GitHub Pages，从 `main` 分支的 `/docs` 目录发布

## 加密是如何工作的

### 1. 密码不离开设备

注册或登录时，浏览器使用 **Argon2id** 将密码派生为主密钥，再通过 **HKDF** 拆分为两个值：

1. **登录值**：发送给服务端用于身份认证；服务端只保存其哈希和派生参数。
2. **私钥包裹密钥**：留在浏览器中，用 **AES-256-GCM** 包裹私钥。

服务端保存公钥和被包裹的私钥。两者不能互相解锁，服务端也无法从公钥恢复私钥。

### 2. 邮件使用 OpenPGP

- 密钥在浏览器中通过 OpenPGP.js 生成。
- 邮件采用 **PGP/MIME**，并使用 **protected headers**。
- 在支持的 Webmail 路径中，真实主题随正文一起加密，而不是以明文主题行暴露。
- 草稿和“已发送”副本也在浏览器中用用户自己的密钥加密后保存。
- 每个别名拥有独立密钥，降低别名与主地址之间的可关联性。

### 3. HTML 邮件先清理再展示

HTML 邮件先由 **DOMPurify** 严格白名单清理，再放入不能执行脚本的 **sandbox iframe** 中显示。远程图片由服务端代理获取，避免图片加载直接暴露用户 IP；代价是服务端能看到其代取的图片地址。

### 4. 搜索在本地进行

搜索索引由 Web Worker 在设备上构建并保存。加密邮件的内容不会被直接提交给服务端进行明文搜索。上游文档同时说明：在索引尚未建立、用户主动删除索引、以及 privacy+ 或自带密钥等特定情况下，搜索词可能被发送给服务端，由服务端搜索其可读内容。

完整说明见 [`docs/security.md`](docs/security.md)。

## 加密边界：服务器能看到什么

“端到端加密”不等于“服务器什么都看不到”。以下口径基于 Foldoy 官方文档，CipherMail 沿用同一客户端设计：

| 数据 | 服务端可见性 |
| --- | --- |
| Foldoy/CipherMail 用户之间经 Webmail 发送的正文、附件和主题 | 端到端加密；服务端只保存密文 |
| 发件人、收件人、时间、大小 | 可读 |
| 投递、回复、邮件列表所需头字段 | 可读 |
| 垃圾邮件检查头和命中的规则 | 可读，可能泄露内容线索 |
| 来自 Gmail 等外部服务的邮件 | 到达时可读，随后用收件人密钥加密存储 |
| 发往 Gmail 等外部地址的邮件 | 投递过程中可读，因为对方服务商必须能够读取 |
| 设置、签名、自动回复、规则、屏蔽名单、退订发件人 | 明文可读 |
| 网页端用户 IP | 不写入邮件头；网站与邮件服务器在同机交接 |
| 邮件 App 连接 IP | 邮件服务器记录 7 天 |
| 远程图片地址 | 服务端代取时可见 |
| 注册与登录记录 | 官方说明保留时间、IP/国家、浏览器等会话信息 |

主题行加密有三个上游明确列出的例外：

1. 服务器无法逐字复现加密步骤的邮件，改由服务器自行加密正文和附件；
2. 服务器自己生成的退信；
3. 邮件客户端发往另一个 Foldoy 地址、且没有自行加密的邮件。

因此，更准确的说法是：**CipherMail 保护邮件内容，不隐藏全部元数据，也不是匿名通信工具。**

## 与普通邮箱有什么不同

| 维度 | Gmail / Outlook 等传统邮箱 | CipherMail / Foldoy 客户端 |
| --- | --- | --- |
| 内容加密位置 | 主要由服务端在传输和存储层加密，服务商保留可读能力 | 浏览器端使用 OpenPGP 加密，私钥由密码在本地包裹 |
| 服务商能否读取网页端用户间邮件 | 在服务端侧具备解密和扫描能力 | 按设计不能解密用户间端到端邮件 |
| 主题行 | 通常可由服务端读取 | 支持的 Webmail 路径中随正文加密，但有例外 |
| 元数据 | 服务商可见 | 服务商仍可见收发方、时间、大小等 |
| 外部邮件 | 到达服务商时可读 | 到达 Foldoy 时可读，随后加密存储 |
| 搜索 | 通常由服务端完成 | 加密内容默认在浏览器本地搜索 |
| 广告与商业模式 | 免费服务常与广告、生态或商业账户绑定 | 上游标榜无广告、无跟踪；CipherMail 本身不运营邮件服务 |

Proton Mail、Tuta 也提供零知识或端到端加密，但它们在主题行、第三方客户端、后量子加密、产品成熟度和定价上采用不同方案。CipherMail 不宣称在所有维度都比它们更安全；它选择保留 Foldoy 的架构，并用中文化、可读文档和可运行演示降低理解与使用门槛。

## 恢复与丢失：必须先理解的三条路径

| 机制 | 能做什么 | 关键代价 |
| --- | --- | --- |
| Recovery code | 重设密码并保留原有邮件 | 必须离线安全保存；服务端只保存相关哈希和可包裹副本 |
| Recovery email | 重设登录 | 会生成新密钥，旧邮件之后只能用 recovery code 打开 |
| privacy+ 自设密钥 | 只有该密钥能打开邮件，服务端无法重置 | 开启后 recovery code 失效；密钥丢失即永久无法解密 |

如果密码、recovery code、recovery email 和 privacy+ 密钥全部丢失，上游的承诺是“包括 Foldoy 在内，没有人能打开邮件”。备份邮箱不等于备份明文密钥。

## 已知限制

CipherMail 继承上游架构，也继承其限制。部署或自托管前应认真评估：

- **服务端不开源**：公开仓库只包含浏览器端，不包含邮件服务端、员工面板和完整站点。
- **尚无独立安全审计**：客户端代码公开不等于已经经过第三方审计。
- **没有后量子密钥**：当前不是抗量子加密方案。
- **元数据仍可见**：收发方、时间、大小、投递头和部分设置无法隐藏。
- **外部邮件不是端到端加密**：进入和离开 Foldoy 的某些路径会短暂或持续暴露明文。
- **Any mail app 会降低保密性**：开启后，新到邮件以便携客户端可读的形式存储；官方明确说明此时服务端可以读取新邮件。
- **Tor 地址采用不同安全模型**：为支持无 JavaScript，服务器会在登录期间解锁邮件，依赖“不留存”而不是“服务器打不开”。
- **社区版不是生产服务**：仓库不包含完整后端，不能直接把演示模式当成可用邮箱上线。

详细威胁模型、Tor 与 Any mail app 的取舍、恢复矩阵和部署建议见 [`docs/security.md`](docs/security.md)。

## 语言与主题

- 默认语言：`zh-CN`
- 可选语言：`zh-CN`、`en`
- 默认主题：亮色
- 可选主题：亮色、暗色
- URL 参数：`?lang=en`、`?lang=zh-CN`
- 本地存储：`ciphermail-locale`、`ciphermail-theme`、`ciphermail-theme-explicit`

语言包位于：

- `static/mail/shared/i18n/locales/zh-CN.js`
- `static/mail/shared/i18n/locales/en.js`

维护命令：

```sh
python tools/build-i18n.py
node tools/check-i18n.mjs
python tools/verify-vendor.py
```

`tools/check-i18n.mjs` 会检查 key 完整性、占位符一致性和默认语言。新增文案应先加入 `tools/i18n-map.json` 或构建脚本的术语覆盖表，再生成语言包。

## 目录结构

| 路径 | 职责 |
| --- | --- |
| `static/mail/shared/i18n/` | 语言检测、切换、字典和格式化 |
| `static/mail/shared/api.js` | 服务端请求、注册、登录和邮件流程 |
| `static/mail/shared/pgp.js` | 密钥派生、包裹、加密和解密 |
| `static/mail/shared/clean.js` | HTML 邮件安全清理 |
| `static/mail/shared/ui.js` | 转义、图标、提示等小组件 |
| `static/mail/inbox/` | 收件箱、阅读、写信、设置、别名、筛选器 |
| `static/mail/signup/` | 注册、登录、找回密码、双因素、恢复码 |
| `static/mail/locked/` | 收件人打开密码加密邮件 |
| `static/mail/shared/vendor/` | 随仓库分发的第三方库 |
| `templates/mail/` | 加载脚本的 Django 模板 |
| `tools/` | 国际化校验、文案提取和 vendor 校验工具 |
| `docs/index.html` | 单文件项目官网 |
| `docs/security.md` | 加密、隐私和威胁模型说明 |
| `docs/preview-inbox.png` | README 示例图 |

## 兼容性与升级

- API 路径、请求载荷、加密流程、IndexedDB schema 和既有 `foldoy-*` 存储键保持不变。
- 本地化改动按基础设施、页面和文案拆分提交，便于与上游三方合并。
- 上游没有 semver tag，使用 commit 作为升级基线。
- 服务端返回的错误、套餐名称、站点公告和邮件模板不在此仓库内；除非后端支持 locale，否则可能继续显示英文。

## 品牌与许可

CipherMail 是社区维护的非官方衍生项目。Logo 以“两半虎符合符”为核心：左右符牌错位咬合、铭文对齐，合拢后形成完整密钥孔，象征只有双方相合才能验证与解密。

AGPL-3.0 不授予 Foldoy 商标、Logo 或域名使用权。公开部署前请确认品牌使用边界，并在界面中保留明显的源码入口和修改声明。

第三方库保留各自许可证：OpenPGP LGPL-3.0、DOMPurify Apache-2.0、hash-wasm MIT、Geist OFL-1.1。

## 主要参考来源

以下资料用于编写加密与隐私说明，访问日期为 2026-12-14：

- [Foldoy Mail GitHub README](https://github.com/FoldoyMail/foldoy-mail)
- [How foldoy encrypts your mail](https://foldoy.com/guides/how-foldoy-encrypts-your-mail/)
- [What we can see](https://foldoy.com/what-we-can-see/)
- [How to use email over Tor](https://foldoy.com/guides/email-over-tor/)
- [Private email that works in Apple Mail and Outlook](https://foldoy.com/guides/private-email-in-apple-mail/)
- [Foldoy vs Proton Mail vs Tuta](https://foldoy.com/guides/foldoy-vs-proton-mail-vs-tuta/)

上游安全问题请发送至 `support@foldoy.com`。CipherMail 社区版改动问题请在 [GitHub Issues](https://github.com/bit-cook/ciphermail/issues) 中提出。
