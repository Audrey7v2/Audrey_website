# 作品集分享管理

访客可以转发整条分享地址。每家公司可使用独立链接。管理员停用后，该链接下的网页、附件和视频在下次请求时均返回 HTTP 410。已下载或已显示的内容无法远程收回。

## 首次部署

在电脑上安装含 npm 的 Node.js 22 或更高版本。从 GitHub 下载或克隆本仓库的最新版本，在仓库的 `share` 目录打开终端。首次在 Cloudflare 控制台启用 R2，并按账号提示设置 Workers 子域名。R2 存储桶保持私有。

```sh
npx wrangler@4.172.1 login
node build.mjs
npx wrangler@4.172.1 r2 bucket create audrey-portfolio-media
npx wrangler@4.172.1 r2 object put audrey-portfolio-media/documents/clawmind/demo.mp4 --file ../documents/clawmind/demo.mp4 --content-type video/mp4 --remote
npx wrangler@4.172.1 deploy
npx wrangler@4.172.1 secret put ADMIN_PASSWORD
```

最后一条命令会提示输入密码。使用密码管理器生成并保存一个独立的长随机 ASCII 密码。管理账号为 `admin`。密码存储在 Cloudflare Secret 中。部署命令输出的网址后加 `/admin` 即可登录。

## 发给面试公司

1. 在管理页填写公司备注，点击“创建链接”，再点击“复制链接”。将复制的完整地址发给对方。浏览器打开站点根地址会显示“此分享已失效”。
2. 用无痕窗口打开链接，检查项目演示、PDF 和视频。转发同一地址即可让另一位访客查看。
3. 点击该公司旁的“停用”并确认。刷新无痕窗口及单独打开的附件，均应显示失效。其他公司的链接继续有效。
4. 新站验收后，在 GitHub 关闭旧 Pages 发布，并将存有完整作品集的仓库改为私有。旧站或公开仓库仍可访问期间，Cloudflare 的停用操作仅对 Cloudflare 分享地址生效。

## 后续更新

从 GitHub 获取最新代码，在同一个 Cloudflare 账号、同一个 Worker 下运行 `node build.mjs` 和 `npx wrangler@4.172.1 deploy`。链接记录保存在 Durable Object，常规发布会保留现有链接。需要统一收回时在管理页点击“全部停用”。GitHub 提交本身不会自动部署这个 Worker。

构建会列出超过 25 MiB 的文件。这些文件由同一个 Worker 从私有 R2 读取。如果它们新增或变动，按照上面的上传命令使用对应的相对路径作为对象键，并指定实际的内容类型。其他作品集文件随 Worker 发布。请勿为存储桶开启公共访问。
