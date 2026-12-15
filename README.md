# ⛅️的圣诞树

云朵兔把祝福挂上枝头，翻开书，偷偷探出头来。它会朝镜头轻轻一跳，眨眼、挥手，再叫出朋友的名字，祝对方圣诞快乐。首页保留了音乐、简体中文、繁體中文、English 和 24 款挂饰。朋友可以直接打开链接，写下自己的祝福后再读其他人的留言。

## 更新已有的 Cloudflare Worker

如果你用过之前的 Cloudflare 部署包，按这里更新即可。**保留项目中原有的 `wrangler.jsonc`、Worker 名称和 `DB` 对应的 D1 数据库。** 不需要重建表、清空数据或更改域名设置。

1. 先备份原项目。用更新包时，将里面的文件按各自的相对路径合并进原项目。同名文件以新版本为准，保留其他文件。请勿直接删除整个 `src` 或 `public` 文件夹。
2. 如果手上只有完整包，也可以从下表选取相同的文件来更新。如果自己改过这些文件，请先比较并合并改动。

| 目录 | 更新的文件 |
| --- | --- |
| `src/` | `bunny.ts`、`celebration.tsx`、`i18n.tsx`、`page.tsx`、`winter.css` |
| `public/` | `cloud-reader.webp`、`cloud-wink.webp`、`tree.css`、`tree.js` |

3. 使用原项目的发布流程。已接入自动构建的项目，按原方式提交到发布分支即可。使用命令行的项目，先在原目录运行 `npm ci` 和 `npm test`，确认目标 Worker 和 D1 后再运行 `npm run deploy`。
4. 打开首页，在网址末尾加上 `#cloudy`，可以预览兔子挂上云朵、走近和眨眼的全过程。预览不会写入留言，也不会解锁其他人的祝福。若系统开启了“减少动态效果”，会直接显示感谢画面。检查原有祝福数量是否符合预期。

**已有留言继续保存在原 D1 里。** 包内没有留言、账号或密钥。新建空数据库才会从 0 份祝福开始。不同站点之间不会自动复制留言。

## 第一次发布新项目（已有 Worker 请跳过）

1. 解压下载的 ZIP，在 [GitHub 新建仓库](https://github.com/new)，名称填 `cloudy-tree`，选 **Private** 即可。代码仓库可以保持私有，网站链接仍可公开分享。
2. 打开仓库，选择 **uploading an existing file** 或 **Add file → Upload files**。打开解压后的文件夹，把**里面的文件和文件夹一起**拖到上传区。提交后，仓库首页应该直接看到 `wrangler.jsonc`、`package.json`、`public`、`src` 等。请保留文件夹结构。仅上传 ZIP 或仅上传 public 会缺少留言功能。
3. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，进入 **Workers & Pages → Create application → GitHub**。选择创建 **Worker**，连接刚才的仓库。如需授权，可只授权这个仓库。首次使用时，按提示设置自己的 workers.dev 子域名。
4. 核对下表，点 **Save and Deploy**。部署成功后，用网站的正式网址打开首页。

| 设置项 | 填写内容 |
| --- | --- |
| Worker 名称 | `cloudy-tree`，与 wrangler.jsonc 中的 name 一致 |
| Root directory | 保持仓库根目录 |
| Production branch | 选实际提交文件的分支，通常是 `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| API 密钥与环境变量 | 本项目无需自行填写 |

配置里已声明名为 `DB` 的 D1 绑定。首次部署时 Wrangler 可自动创建数据库，第一次打开网页时会建表。以后更新请继续用同一个 Worker 和数据库。切换数据库会看到另一棵树。已有原站和这棵树各自保存留言。

## 分享之前

在网站首页网址末尾加上 `#cloudy` 就能直接播放动画。预览中的云朵挂饰只在播放时出现，关闭动画就会消失。预览不会发送留言或解锁其他人的祝福。

- 首次使用空数据库时，确认显示“已收到 0 份祝福”。点 **写下祝福 → 选一个挂饰 → 预览动画**，试试小兔子的动作。预览不写入数据库。点“把祝福挂上树”才会真的保存。
- 要使用自有域名，选中 Worker，进入 **Settings → Domains & Routes → Add → Custom Domain**，填写已在 Cloudflare 管理的域名下的闲置子域名，例如 `tree.example.com`。尽量先确定分享网址，再请朋友留言。不同域名有各自的访客凭据。
- 先请一位内地朋友分别用手机流量和 Wi-Fi 打开正式链接，确认看到树和祝福数量，并能预览兔子。默认网址和自有域名的内地访问情况都需要实测。分享时点网页右上角的分享按钮。
- 写下祝福后才能读信。持有链接并提交祝福的人可以看到其他人的署名和留言，建议大家用昵称，别写隐私内容。未提交时服务器只发送挂饰编号和图案。
- 同一浏览器通过站点 Cookie 认领一件挂饰，可以修改祝福。切换设备、清除 Cookie 或改用微信内置浏览器可能需要重新留言。没有账号验证，无法严格限制自然人只能留言一次。

## 如果网页打不开或无法保存

- **部署时报错**。检查仓库首页的文件层级和 Worker 名称。应创建 Workers 项目，使用上面的构建和部署命令。
- **能显示树，却一直无法加载数量**。检查 Worker 的 Bindings 是否将 `DB` 连到 D1。已有项目请先核对并恢复原数据库绑定。只有全新项目未自动创建数据库时，才需要新建 D1 并把它的 ID 填入 `wrangler.jsonc` 的绑定。
- **写不进去**。请使用正式的 HTTPS 链接，允许本站 Cookie 并刷新一次。网页需要通过 Worker 打开，双击 index.html 无法连接数据库。

手动绑定时只需将配置中的数据库段替换成下面一行，并填入自己的数据库名和 ID。

```json
"d1_databases": [{ "binding": "DB", "database_name": "cloudy-tree-db", "database_id": "YOUR_DATABASE_ID" }]
```

## 想在本机改代码时

使用 Node.js 22.13 或更高版本，解压后在项目目录运行。只使用 GitHub 网页部署时可以跳过本节。

```sh
npm ci
npm test
npm run dev
```

开发服务器使用本机数据库。测试使用独立的临时数据库。前端入口是 `src/entry.tsx`，三语文字在 `src/i18n.tsx`，送信和读书的动作在 `public/cloud-reader.webp`，新增的探头、笑脸、挥手和眨眼在 `public/cloud-wink.webp`，动画在 `src/bunny.ts` 和 `src/celebration.tsx`，挂饰排布在 `src/branches.ts`，留言接口在 `src/worker.ts`。图片、字体和前端构建结果都在 `public`。音乐由浏览器现场合成。若在本地改了代码，运行 `npm run build` 更新网页。

[上传文件](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [连接仓库](https://developers.cloudflare.com/workers/ci-cd/builds/) · [自动创建 D1](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning) · [绑定域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
