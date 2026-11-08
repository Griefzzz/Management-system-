# 部署说明

以下步骤以 Ubuntu / WSL / Linux 服务器为例。Windows 也可以使用同样的目录和命令，但需要先安装对应运行环境。

## 1. 环境要求

建议环境：

```text
Java 21
Maven 3.8+
Node.js 20+
MySQL 8+
Docker 与 Docker Compose
Nginx
```

如果同时部署 Dify，服务器建议至少：

```text
4 核 CPU
8GB 内存更稳，4 核 6GB 可用于演示但偏紧
100GB 以上磁盘
```

## 2. 初始化网站数据库

创建数据库：

```bash
mysql -uroot -p
```

```sql
CREATE DATABASE IF NOT EXISTS competition_teamup
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;
EXIT;
```

导入完整基线脚本：

```bash
mysql -uroot -p competition_teamup < database/baseline_competition_teamup.sql
```

也可以分开导入：

```bash
mysql -uroot -p competition_teamup < database/schema.sql
mysql -uroot -p competition_teamup < database/seed-demo.sql
```

## 3. 启动后端

进入后端目录：

```bash
cd backend
```

启动开发服务：

```bash
SERVER_PORT=8081 MYSQL_PASSWORD='你的MySQL密码' mvn spring-boot:run
```

如果数据库用户名或地址不是默认值，可以使用：

```bash
SERVER_PORT=8081 \
MYSQL_URL='jdbc:mysql://127.0.0.1:3306/competition_teamup?createDatabaseIfNotExist=true&useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true' \
MYSQL_USERNAME='root' \
MYSQL_PASSWORD='你的MySQL密码' \
mvn spring-boot:run
```

后端默认接口：

```text
http://localhost:8081/api/bootstrap
```

## 4. 启动前端

进入前端目录：

```bash
cd frontend
```

安装依赖：

```bash
npm install
```

启动开发服务：

```bash
npm run dev -- --host 0.0.0.0
```

前端默认地址：

```text
http://localhost:5173
```

生产部署时建议打包：

```bash
npm run build
```

然后将 `dist/` 交给 Nginx 托管。

## 5. 部署 Dify 智能体

先部署 Dify。Dify 推荐使用 Docker Compose 部署，部署完成后进入 Dify 工作室。

导入智能体 DSL：

```text
dify/competition_team_chatflow_v5_website_context.yml
```

如果需要知识库版，可导入：

```text
dify/competition_team_chatflow_v6_full_website_kb.yml
```

知识库材料位于：

```text
dify/dify_knowledge_base/
```

知识库文件名使用英文，具体对应关系见：

```text
dify/dify_knowledge_base/README.md
```

导入后需要：

1. 重新配置模型供应商，例如 DeepSeek 或 OpenAI-compatible。
2. 检查开始节点变量 `website_context_json`，建议设置为隐藏字段。
3. 测试对话是否正常。
4. 发布应用，复制嵌入代码中的 token。

## 6. 接入 Dify 到网站

打开：

```text
frontend/src/main.jsx
```

找到：

```js
const DIFY_CHATBOT_TOKEN = import.meta.env.VITE_DIFY_CHATBOT_TOKEN || '旧token'
```

替换为新发布应用的 token：

```js
const DIFY_CHATBOT_TOKEN = import.meta.env.VITE_DIFY_CHATBOT_TOKEN || '你的新token'
```

本地 Docker 部署 Dify 时，保持：

```js
const DIFY_CHATBOT_BASE_URL = stripTrailingSlash(import.meta.env.VITE_DIFY_CHATBOT_BASE_URL || 'http://localhost:8088')
```

不要改成 `http://localhost`，除非你已经把 Dify 代理到了 80 端口。

网站会自动生成并传入：

```text
website_context_json
```

这个变量包含当前用户能力、队伍、申请状态和推荐招募令，不需要手动填写。

## 7. Nginx 反向代理示例

开发环境可以代理到前端和后端：

```nginx
server {
    listen 8090;
    server_name _;

    location /api/ {
        proxy_pass http://127.0.0.1:8081/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:8081/uploads/;
    }

    location / {
        proxy_pass http://127.0.0.1:5173/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

生产环境更推荐：

1. 前端执行 `npm run build`。
2. Nginx 直接托管 `frontend/dist`。
3. `/api/` 代理到 Spring Boot 后端。

## 8. 常见问题

### Dify 气泡不显示

确认 Dify 入口可访问：

```bash
curl -I http://localhost:8088/embed.min.js
```

如果不可访问，启动 Dify：

```bash
cd dify-app/docker
docker compose up -d
```

### Dify 智能体重启后消失

不要执行：

```bash
docker compose down -v
docker volume prune
docker system prune --volumes
rm -rf docker/volumes
```

Dify 数据在 Docker volumes 或 `docker/volumes` 目录中，删除后工作室应用会丢失。

### 后端无法连接数据库

确认 MySQL 已启动，并且 `MYSQL_PASSWORD` 与本机数据库密码一致。

### 前端请求不到后端

开发环境默认通过 `/api` 请求后端，建议使用 Nginx 代理，或设置前端环境变量 `VITE_API_BASE`。

## 9. 备份建议

正式演示或提交前建议备份 MySQL：

```bash
mysqldump -uroot -p competition_teamup > database/current-data.sql
```

Dify 工作室应用建议导出 DSL 文件保存；如果需要完整备份 Dify，请备份 Dify 的数据库和 `docker/volumes` 目录。
