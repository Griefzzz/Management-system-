# 大学生学科竞赛组队匹配与管理系统

本压缩包包含网站源码、数据库脚本、Dify 智能体 DSL 和知识库材料。

## 目录结构

```text
backend/    Spring Boot 后端源码
frontend/   React + Vite 前端源码
database/   MySQL 建表与演示数据脚本
dify/       Dify 智能体 DSL 与知识库文档
DEPLOYMENT.md 详细部署步骤
```

## 技术栈

- 前端：React、Vite、JavaScript、CSS、lucide-react
- 后端：Java 21、Spring Boot 3.3.5、Spring Web MVC、JDBC、Maven
- 数据库：MySQL
- 智能体：Dify、DeepSeek/OpenAI-compatible 模型接口
- 部署：Nginx、Docker/Docker Compose

## 快速运行

1. 创建并初始化 MySQL 数据库。
2. 启动后端。
3. 启动前端。
4. 在 Dify 中导入 `dify/competition_team_chatflow_v5_website_context.yml`。
5. 发布 Dify 应用后，把新的嵌入 token 填到 `frontend/src/main.jsx` 的 `DIFY_CHATBOT_TOKEN`。

详细命令见 `DEPLOYMENT.md`。

## 注意事项

- 压缩包没有包含 `node_modules`、`target`、`dist`、运行日志和 Docker 数据卷。
- 接收者需要自行安装 Java、Maven、Node.js、MySQL、Docker。
- 不要提交真实模型 API Key、数据库密码或生产环境密钥。
