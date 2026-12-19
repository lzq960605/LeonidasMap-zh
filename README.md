# LeonidasMap 简体中文版

[下载中文补丁](https://github.com/lzq960605/LeonidasMap-zh/releases/latest) · [上游项目](https://github.com/Cowboy9793/LeonidasMap) · [English](README.en.md) · [Português](README.pt-BR.md)

LeonidasMap 是用于 GTA VI 故事模式的 PS5 互动地图。在同一局域网内，用手机、电脑或 PS5 浏览器查看玩家位置、筛选收藏品、记录收集进度，或将地点标记到游戏地图。

## 中文版改动

- 默认简体中文，保留英语和巴西葡萄牙语，浏览器会记住语言选择。
- 翻译 103 条界面文案和 55 个分类名称，包括筛选、批量标记、手柄提示和连接错误。
- 支持按中文分类、常用地点名称和原始名称搜索。输入“陨石”或“保险箱”即可试用。

## 下载与生成

适用于上游 **v0.9.45**。仅供个人非商业使用，详见 [上游许可](LICENSE)。请在 Windows 上操作。

1. 下载并解压 [中文补丁 ZIP](https://github.com/lzq960605/LeonidasMap-zh/releases/download/v0.9.45-zh.1/LeonidasMap-zh-CN.zip)。
2. 从上游下载 [原版 leonidasmap.elf](https://github.com/Cowboy9793/LeonidasMap/releases/download/v0.9.45/leonidasmap.elf)，放入解压后的补丁目录。
3. 双击 **build.cmd**。工具会离线校验原版文件，生成 **leonidasmap-zh-CN.elf**，并核对结果。原文件保持不变。
4. 首次使用另需 [上游地图数据包](https://github.com/Cowboy9793/LeonidasMap/releases/download/v0.9.45/leonidasmap-data.zip)。已安装的用户可以沿用原数据。

仓库根目录的 `leonidasmap.elf` 是上游原版。中文网页源码位于 [web](web/)，补丁使用 [zh](zh/) 中的压缩资源。

## 使用

1. 已安装原版地图数据的用户可直接沿用原目录。首次使用时解压 leonidasmap-data.zip，把 config.json、markers.json、LICENSE-DATA.txt 和 tiles 文件夹放到 /data/leonidasmap/ 下。保留原有 collected.json 和自定义配置。
2. 使用原有 ELF 加载器加载 leonidasmap-zh-CN.elf。避免同时运行两份程序。
3. 在同一局域网的手机、电脑或主机浏览器中打开主机通知给出的网址，默认端口为 9793。若仍显示旧页面，请刷新网页缓存。
4. 顶栏可选择中文、PT 或 EN。搜索框支持中文分类或原始名称，例如“陨石”“保险箱”。在游戏中按住 R1 再按方向键下，可移除 10 米内最近的标记并标记为已收集。

## 范围与验证

仅替换原版 ELF 内的网页与脚本，未修改服务器程序逻辑。简体中文覆盖主要界面、分类、部分常见名称和区域提示。部分地名、长说明、系统通知仍保留原语言。网页使用真实地图数据和模拟主机接口进行桌面及手机宽度测试，尚未在 PS5 上验证加载、游戏联动或游戏内中文字形。

原版许可见 LICENSE，地图及标记来源见 LICENSE-DATA.txt。

## 手柄操作

| 按键 | 地图操作 |
|---|---|
| 左摇杆 | 移动地图 |
| L2 / R2 | 缩小 / 放大 |
| L3 或三角键 | 定位自己 |
| 方块键 | 打开或收起图例和筛选 |
| 方向键上下 | 选择条目 |
| 方向键左右或 L1 / R1 | 切换类别或地点 |
| 叉键 / 圆圈键 | 确认或标记 / 返回 |

## 上游演示

以下为原版操作演示，界面语言与中文版不同。

![上游地图演示](media/leonidasmap-show.gif)

[手机端同步演示](media/leonidasmap-mobile.mp4)

## 手柄操作

| 按键 | 地图操作 |
|---|---|
| 左摇杆 | 移动地图 |
| L2 / R2 | 缩小 / 放大 |
| L3 或三角键 | 定位自己 |
| 方块键 | 打开或收起图例和筛选 |
| 方向键上下 | 选择条目 |
| 方向键左右或 L1 / R1 | 切换类别或地点 |
| 叉键 / 圆圈键 | 确认或标记 / 返回 |

## 上游演示

以下为原版操作演示，界面语言与中文版不同。

![上游地图演示](media/leonidasmap-show.gif)

[手机端同步演示](media/leonidasmap-mobile.mp4)
