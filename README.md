# 高考冲刺学习计划

本地运行的高三冲刺网页应用。界面为简体中文，数据保存在浏览器 `localStorage`，不需要后端和登录。

## 本地启动

这台电脑已经装好了 Node.js，路径在 `~/.local/node`。如果终端提示找不到 `node` 或 `npm`，先执行：

```bash
export PATH="$HOME/.local/node/bin:$PATH"
```

然后在本目录运行：

```bash
cd /Users/seventeen/Documents/gaokao-sprint
npm install
npm run dev
```

也可以直接双击 `start.command`。

浏览器打开终端里给出的地址，一般是：

```text
http://localhost:5173
```

现在分数是按「80 多 / 70 多」取的估计值，可在设置里改成你的真实分数。

同一 Wi-Fi 下的手机，可用电脑的局域网 IP 访问，例如 `http://192.168.x.x:5173`。iPhone 用 Safari 打开即可，底部有今天 / 计时 / 日历 / 错题 / 更多。

发布到 GitHub Pages 后，手机用流量或任意 Wi-Fi 打开固定网址即可，电脑不用一直开着。数据只存在当前这台设备的浏览器里；电脑上的记录不会自动出现在手机上，需要时用设置里的 JSON 导出再导入。

## 功能

- 今天：倒计时、时间轴、打卡、完成率
- 计时器：当前时段倒计时和结束提醒
- 二模冲刺日历、阶段总览、每周进度
- 每晚复盘、错题本、成绩记录
- 设置中可改计划，并支持 JSON 导入导出
