# 密邮 / CipherMail

**CipherMail（密邮）是 [Foldoy Mail](https://github.com/FoldoyMail/foldoy-mail) 的非官方中文社区版。** 默认使用简体中文，可随时切换英文；保留上游的浏览器端 OpenPGP 加密、零知识密钥派生、邮件清理和本地搜索设计。

- 上游基线：`FoldoyMail/foldoy-mail@6e43b7afcca427959909ce10ef72cae2bd663e2e`
- 许可证：AGPL-3.0，见 `LICENSE`
- 当前范围：Webmail 浏览器客户端；**不包含 Foldoy 服务端、 staff panel、站点页头页脚、条款/隐私页面或邮件发送服务**

## 示例预览

![CipherMail 收件箱示例](docs/preview.png)

本地演示使用 `demo.email` 示例域名和 Alice、Bob、Charlie、Eve 等密码学经典人物，邮件内容为中文示例数据。

- 收件箱：`http://127.0.0.1:8000/inbox/?demo`
- 登录页：`http://127.0.0.1:8000/login/?demo`
- 注册页：`http://127.0.0.1:8000/signup/?demo`
- 默认账号：`alice@demo.email`
- 默认密码：`fjord-morning-12`
- 双重验证码：`135790`
- 恢复邮箱验证码：`246810`

## 语言与国际化

- 默认语言：`zh-CN`
- 默认主题：亮色（可切换暗色）
- 可选语言：`zh-CN`、`en`
- 切换方式：页面语言按钮，或 URL 参数 `?lang=en` / `?lang=zh-CN`
- 持久化：`localStorage["ciphermail-locale"]`
- 语言包：`static/mail/shared/i18n/locales/en.js`、`zh-CN.js`
- 运行时：`static/mail/shared/i18n/core.js`
- 启动脚本：`static/mail/shared/i18n/boot.js`

模板使用 `data-i18n` / `data-i18n-attr`，JavaScript 使用 `tr()`。日期、数字和美元金额通过 `Intl.*` 按当前语言格式化，币种仍为 USD。

### 维护命令

```sh
python tools/build-i18n.py
node tools/check-i18n.mjs
python tools/verify-vendor.py
```

`tools/check-i18n.mjs` 会检查 key 完整性、占位符一致性和默认语言。新增文案应先加入 `tools/i18n-map.json` 或 `tools/build-i18n.py` 的术语覆盖表，再生成语言包。

## 浏览器内发生的事情

- **密码不离开设备。** Argon2id 将密码派生为主密钥，HKDF 拆分出登录值和私钥包裹密钥。
- **邮件使用 OpenPGP。** 消息为 PGP/MIME，并使用 protected headers；密钥仅在浏览器生成，服务端只保存包裹后的形式。
- **HTML 邮件先清理再展示。** DOMPurify 严格白名单配合 sandbox iframe。
- **搜索在本地。** 索引由 Web Worker 构建并保存在设备上。

## 目录结构

| 路径                          | 职责                                   |
| ----------------------------- | -------------------------------------- |
| `static/mail/shared/i18n/`    | 语言检测、切换、字典和格式化           |
| `static/mail/shared/api.js`   | 服务端请求、注册、登录和邮件流程       |
| `static/mail/shared/pgp.js`   | 密钥派生、包裹、加密和解密             |
| `static/mail/shared/clean.js` | HTML 邮件安全清理                      |
| `static/mail/shared/ui.js`    | 转义、图标、提示等小组件               |
| `static/mail/inbox/`          | 收件箱、阅读、写信、设置、别名、筛选器 |
| `static/mail/signup/`         | 注册、登录、找回密码、双因素、恢复码   |
| `static/mail/locked/`         | 收件人打开密码加密邮件                 |
| `static/mail/shared/vendor/`  | 三个随仓库分发的第三方库               |
| `templates/mail/`             | 加载脚本的 Django 模板                 |
| `tools/`                      | 国际化校验、文案提取和 vendor 校验工具 |

## 构建与运行

项目没有框架、打包器或 `package.json`，浏览器直接加载 ES module。模板包含 Django 标签，并引用仓库外的站点 include、CSS、manifest 路由和 nojs 表单，因此**不能直接作为纯静态站点独立运行**。

localhost 下存在 `?demo` 演示模式。仓库提供了仅用于本地查看的 Django 预览壳：

```sh
python -m pip install Django
python tools/preview.py
```

然后打开 `http://127.0.0.1:8000/inbox/?demo`；注册页为 `/signup/?demo`，登录页为 `/login/?demo`。预览壳只补齐模板、静态文件和站点 include，不实现真实邮件服务端。部署修改版时仍需自行提供对应后端和缺失的站点资源。

## 兼容性与升级

- API 路径、请求载荷、加密流程、IndexedDB schema 和既有 `foldoy-*` 存储键保持不变。
- 本地化改动按基础设施、页面和文案拆分提交，便于与上游三方合并。
- 上游没有 semver tag，使用 commit 作为升级基线。
- 服务端返回的错误、套餐名称、站点公告和邮件模板不在此仓库内；除非后端支持 locale，否则可能继续显示英文。

## 品牌与许可

CipherMail 是社区维护的非官方衍生项目，与 Foldoy 官方无隶属关系。Logo 以“两半虎符合符”为核心：左右符牌错位咬合、铭文对齐，合拢后形成完整密钥孔，象征只有双方相合才能验证与解密。AGPL-3.0 不授予 Foldoy 商标、Logo 或域名使用权；公开部署前请确认品牌使用边界，并在界面中保留明显的源码入口和修改声明。

第三方库保留各自许可证：OpenPGP LGPL-3.0、DOMPurify Apache-2.0、hash-wasm MIT、Geist OFL-1.1。

## 安全

上游安全问题请发送至 `support@foldoy.com`。
