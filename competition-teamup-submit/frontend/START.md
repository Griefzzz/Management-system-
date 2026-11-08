# 前端启动说明

推荐启动方式：只把前端 5173 暴露给 ngrok，前端通过 Vite 代理访问本机后端 8081。

1. 启动后端：
   cd backend
   MYSQL_USERNAME=root MYSQL_PASSWORD=你的密码 bash start-mysql-space.sh

   Windows PowerShell：
   cd backend
   $env:MYSQL_USERNAME="root"; $env:MYSQL_PASSWORD="你的密码"; bash start-mysql-space.sh

2. 启动前端：
   cd frontend
   npm install
   npm run dev

3. 启动 ngrok：
   ngrok http 5173

4. 把 ngrok 给出的 https://xxxx.ngrok-free.app 发给别人。
