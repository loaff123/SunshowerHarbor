# Sunshower Harbor · 太阳雨中的小渔港堤岸

**[Explore in your browser · 在线体验](https://loaff123.github.io/SunshowerHarbor/)**　|　[60-second tour · 一分钟运镜](https://loaff123.github.io/SunshowerHarbor/?tour)　|　[4K gallery · 高清图册](https://loaff123.github.io/SunshowerHarbor/shots/)

[English](#english) · [简体中文](#简体中文)

[![Nagiura Harbor in a sunshower · 太阳雨中的凪浦港](shots/previews/01-nagiura.jpg)](https://loaff123.github.io/SunshowerHarbor/)

## English

It’s 4:27 on a July afternoon. The last ferry leaves Nagiura at five. Two instrument cases sit on the steps and a ginger cat is waiting out the rain under a boat.

This interactive Three.js miniature runs in a WebGL 2 browser. Codex built the scene from the [design brief](https://github.com/Wendystar0628/AI-All-Round-Bench) and a visual reference. The models, textures and motion are generated in code. Give the harbor a few seconds to appear on the first visit.

| [Step aboard](https://loaff123.github.io/SunshowerHarbor/?view=helm) | [Dive below the pier](https://loaff123.github.io/SunshowerHarbor/?view=anchor) | [Find the cat](https://loaff123.github.io/SunshowerHarbor/?view=shelter) |
| --- | --- | --- |
| [![Wheelhouse](shots/previews/25-helm.jpg)](https://loaff123.github.io/SunshowerHarbor/?view=helm) | [![Underwater](shots/previews/22-anchor.jpg)](https://loaff123.github.io/SunshowerHarbor/?view=anchor) | [![Cat under the boat](shots/previews/06-shelter.jpg)](https://loaff123.github.io/SunshowerHarbor/?view=shelter) |

### Explore

Drag to orbit, right-drag to pan and scroll to zoom. Double-click a detail to focus on it. On a touchscreen, drag with one finger to orbit and use two to pan or pinch. Press **Space** to start the tour or drag to take over. **Home** resets the view.

| Key | View | With Shift |
| --- | --- | --- |
| 1 | Fishing fleet | Music stand by the window |
| 2 | Seagulls | Kitchen |
| 3 | Follow the cat | Tatami room |
| 4 | Ride the white boat | Radar and fish finder |
| 5 | Warehouse | Fish crates and ice |
| 6 | Ferry terminal | Tote bag and ticket |
| 7 | School of fish | Cutaway view |
| 8 | Lighthouse | Lantern optics |
| 9 | Hillside path | Instruments and umbrella |
| 0 | Harbor overview | Hermit crab |

### Run offline

Download and extract the repository. With Node.js installed, double-click **启动渔港.cmd** on Windows or run `node server.cjs --quiet` in the project directory and open the local address it prints. All dependencies ship with the project. A browser with hardware acceleration works best. If your device struggles with WebGL, the [gallery](https://loaff123.github.io/SunshowerHarbor/shots/) also works on its own.

The camera sequence lives in `src/tour.js`. For frame-by-frame capture, see the [export example](#一分钟镜头与逐帧接口) below. Three.js r180, OrbitControls and RoundedBoxGeometry are included under the [MIT license](vendor/LICENSE).

## 简体中文

**[直接进入渔港](https://loaff123.github.io/SunshowerHarbor/)**　|　[跟随一分钟运镜](https://loaff123.github.io/SunshowerHarbor/?tour)　|　[浏览 28 张 4K 照片](https://loaff123.github.io/SunshowerHarbor/shots/)

在线版无需下载安装，首次打开请稍等几秒。鼠标拖动旋转，滚轮缩放。触屏可单指旋转，双指缩放或平移。在线图册可以从每张照片直接回到对应的三维机位。

七月二十一日，凪浦港。候船室的钟指向下午四点二十七分，去水之岛的末班船五点开。长椅上落着吹奏乐部的帆布包，台阶边放着两只乐器箱。雨快停时，躲在船底的橘猫会自己走出来。

这是一个使用 Three.js 制作的实时三维微缩场景，由 Codex 根据[设计题面](https://github.com/Wendystar0628/AI-All-Round-Bench)和视觉参考独立编写。鼠标可以一路从堤岸转到水下，或者跟着渔船出港。场景模型、纹理和动画由代码生成。

| [船舱](shots/25-helm.png) | [水线之下](shots/22-anchor.png) | [船底的橘猫](shots/06-shelter.png) |
| --- | --- | --- |
| ![船舱](shots/previews/25-helm.jpg) | ![水线](shots/previews/22-anchor.jpg) | ![橘猫](shots/previews/06-shelter.jpg) |

## 离线运行

从 GitHub 下载时，选择 **Code → Download ZIP** 后完整解压。Windows 需要 Node.js（本项目用 Node.js 22 测试），推荐使用开启硬件加速的 Chrome 或 Edge。下文中的本机链接需在启动后使用。

双击 **启动渔港.cmd**。启动器会打开默认浏览器。第一次进入时需要几秒钟生成模型、绘制贴图并准备着色器。保留启动窗口，结束后在窗口里按 `Ctrl+C` 或关掉窗口即可。

- 默认从 [港口全景](http://127.0.0.1:48735/index.html) 开始。**按空格**看一分钟运镜。片尾回到全景，白船还会继续航行，再回到泊位。
- 想看小细节，按 **4** 进入驾驶舱，按 **7** 下潜，按 **Shift + 1** 去坡上的练习室。按 **Home** 随时回到港外。
- [4K 图册](shots/index.html) 可以直接双击打开。点击照片放大，用方向键翻页，按 Esc 收起。通过[本地服务打开图册](http://127.0.0.1:48735/shots/index.html)时，还可以从照片进入同一时刻和机位的三维场景。

## 自由观察

| 操作 | 效果 |
| --- | --- |
| 左键拖动 | 绕观察点旋转 |
| 右键拖动，或 Shift + 左键拖动 | 平移，向下移动观察点可看水线及剖面 |
| 滚轮 | 向鼠标所指位置缩放 |
| 双击模型 | 平滑推近，围绕点到的物件旋转。如果点到船，镜头会跟着船走 |
| 空格 | 从头播放一分钟运镜，播放中再按一次回到全景。拖动或滚动可在当前镜头接手 |
| 0、Home 或 Esc | 回到全景，环境时间继续走 |

镜头可以穿过窗户、船舱与水面，方便近看。若不小心进入墙体，按 **0** 复位。登船后可以拖动视角，滚轮推近仪表。右键平移或拉得足够远就会离船。

| 数字 | 直接按 | 同时按 Shift |
| --- | --- | --- |
| 1 | 泊位与四艘船 | 临窗的谱架 |
| 2 | 靠近海鸥 | 民居厨房 |
| 3 | 跟着港猫 | 和室与电扇 |
| 4 | 随白船出港 | 雷达及鱼探仪 |
| 5 | 渔协仓库 | 鱼箱与碎冰 |
| 6 | 候船室 | 帆布包与船票 |
| 7 | 鱼群 | 透明剖面 |
| 8 | 灯塔与防波堤 | 灯室光学装置 |
| 9 | 山坡小路 | 乐器箱和伞 |
| 0 | 全景 | 海床上的寄居蟹 |

## 运行条件

Windows 启动脚本调用本机的 Node.js，只监听 `127.0.0.1`。优先使用端口 48735。如果有其他程序占用，会换到空闲端口，实际地址见启动窗口。也可以在项目根目录运行 `node server.cjs --quiet`，或用其他静态服务器以本目录为站点根目录打开 `index.html`。浏览器须支持 WebGL 2 和 ES 模块，建议启用硬件加速的 Chrome 或 Edge。避免直接用 `file://` 加载三维入口。

运行所需的库已放在 `vendor/`，无需联网、安装 npm 包或执行构建。场景不会读取参考图、图册、题面或开发过程文件。小屏幕或显存有限时可以缩小窗口。美术采用双倍宽高的离屏采样，4K 窗口对显卡要求较高。

## 一分钟镜头与逐帧接口

访问 [自动播放](http://127.0.0.1:48735/index.html?tour) 会从头走完 14 个镜头。整段长 60 秒。程序导出时请在普通入口等待 `window.videoExport` 就绪，先设置浏览器视口，建议设备像素比 1。下例在页面上下文运行，每次 `frame(i)` 返回后由宿主截图。

```js
const film = window.videoExport
const { frames } = await film.begin('tour', { fps: 60 })
try {
  for (let i = 0; i < frames; i++) {
    await film.frame(i)
    // 在这里截取浏览器画面
  }
} finally {
  film.end()
}
```

`runs` 为 `['tour']`。3 帧/秒共 180 帧，60 帧/秒共 3600 帧。帧从零开始，内部时间为 `i / fps` 秒。导出时独占相机和时钟，结束后恢复交互。输出尺寸由浏览器决定，已按 3840 × 2160 设计。逐帧采集与机器实时播放帧率无关。项目不包含预录视频。

## 源码导览

- `src/main.js` 组装模型、分配渲染层、处理鼠标与导出。`tour.js` 编排镜头，`postcards.js` 保存图册机位和时间。
- `model.js` 提供几何与合批工具。`light.js`、`surfaces.js`、`shafts.js` 处理分色、阴影、轮廓、材质和光柱。
- `sea.js`、`wash.js`、`motion.js` 共享波面、航路与尾流。海面和积水用实时平面反射，按水波扰动和分色。船只依曲线航行，水面和系泊响应为风格化近似。
- `boats.js`、`wheelhouse.js`、`mooring.js` 负责船、内舱与缆绳。`quay.js`、`architecture.js`、`hill.js` 搭建岸壁、港口与民居。
- `rain.js`、`breeze.js`、`cat.js`、`gulls.js`、`tidepool.js` 组织天气、动物与观看距离反应。

凪浦是虚构的港口。模型、图案、标牌和动画由本项目代码生成。Three.js r180 及随附的 OrbitControls 和 RoundedBoxGeometry 使用 [MIT 许可](vendor/LICENSE)。
