# 冬夜 · Alpine Nocturne

用原生 WebGL 2 绘制的圣诞水晶球：雪山、木屋、圣诞树和雪人，全部由代码生成，没有模型、贴图或运行时依赖。

## 快速开始

需要 Node.js 20.19+ 或 22.12+。

```sh
npm install
npm run dev
```

| 命令 | 作用 |
|---|---|
| `npm run dev` | 启动开发服务器（http://localhost:8090），保存后自动刷新 |
| `npm run build` | 检查代码并构建成单个文件 `dist/index.html` |
| `npm run preview` | 本地预览构建结果 |
| `npm run lint` | 只检查代码 |

`dist/index.html` 不依赖网络和服务器，双击即可打开，也可以直接发给别人。根目录的 `index.html` 是开发入口，不能双击打开。

## 操作

| 操作 | 效果 |
|---|---|
| 拖动 / ← → | 环视 |
| 轻触 / 空格 | 扬雪 |
| 双击 / 回车 | 开关自动旋转 |
| 滚轮 / 双指 | 缩放 |
| Home | 视角复位 |
| D / 右上角按钮 | 切换白天和夜晚，下次打开时保持上次的选择 |
| P | 保存为 PNG |

在网址后加角度可以指定初始朝向，例如 `#90`。

## 目录结构

```
index.html          开发入口
src/
  main.js           显示加载提示，再载入 app.js
  app.js            渲染循环
  input.js          鼠标、触摸和键盘
  daylight.js       昼夜切换
  style.css
  core/             画布、数学函数、共享状态、清晰度调节
  scene/            场景几何体，每个物体一个构建函数
    layout.js       主要物体的位置、大小和种子
    index.js        构建顺序
    geometry.js     盒、球、杆等基本形状，以及自由曲面 surface()
    snowroof.js     屋顶积雪：整张翻过屋脊，木屋和门廊共用
    knitwear.js     雪人的帽子和围巾
    decorations.js  桌面摆设怎么摆：分成几组，逐件定位
    trimmings.js    桌面摆设的模型：松枝、彩球、蜡烛、马克杯等
    room/           背景里的客厅，单位是厘米
      space.js      房间尺寸、门窗和主要家具的位置、材质编号
      shell.js      墙、地板、门窗、窗帘和窗外花园
      hearth.js     壁炉和壁炉架上的摆设
      spruce.js     落地圣诞树和礼物
      furniture.js  沙发、扶手椅、书架、边柜、灯和画
      lighting.js   白天和夜晚各自的光源
  render/           着色器、阴影、倒影、粒子和后期
    alps.glsl       远山：启动时生成一次全景贴图
    room.js         启动时计算客厅的光影，存成夜晚、白天和炉火几张全景图
    room.glsl       客厅的材质和光照
    garden.glsl     窗外的花园
    backdrop.js     按当前视角画出客厅，再虚化
    fire.js         跳动的炉火，以及它照亮周围的强弱
    wood.glsl       桌面木纹：启动时生成一次贴图
    table.glsl      桌面的光照和倒影
```

## 修改场景

木屋、树、雪人、礼物和灯笼的位置都在 `src/scene/layout.js` 里，改一处即可，阴影和暖光会跟着移动。石径、栅栏和灌木的位置写在各自的构建函数里。

桌面摆设在 `src/scene/decorations.js` 里分组摆放，每组用"角度、距离"定位，0 度是开场画面的正前方。蜡烛会照亮周围，所以位置写在 `layout.js` 里。

新增物体要在 `src/scene/index.js` 里调用，并注意两点：

- **放在正确的分段里。** 渲染器按索引区间绘制，水晶球内的物体要放在 `baseStart` 之前，桌面摆件放在 `ornamentStart` 和 `glassStart` 之间。
- **用到随机数的物体要先调用 `reseed(种子)`。** 这包括使用 `r()` 或 `bulb()` 的物体。每个物体有自己的种子，改动其中一个不会影响其他物体；换一个种子就能得到不同的细节。

圣诞树灯串映在雪上的光是按现在的树高调的，大幅改变树的高度时，需要调整 `src/render/materials.js` 里对应的数值。

## 白天和夜晚

着色器里的 `day` 从 0（夜晚）平滑变到 1（白天），两种模式的颜色都写成 `mix(夜晚, 白天, day)`。灯光用 `lamps(白天强度)` 减弱。过渡时长在 `src/daylight.js` 里。

## 背景里的客厅

客厅是完整的三维场景。光影很费时，所以只在启动时计算一次，存成全景图；之后每当视角变化，就用真实的模型重画房间，颜色从全景图里取。视角不变时直接沿用上一次的画面。手机上会自动使用较小的全景图。

炉火的光单独存放，分左右两半，亮度由 `src/render/fire.js` 里的 `updateFire()` 每帧给出，房间、桌面和玻璃上的反光都跟着它变化。

## 性能

帧率持续偏低时会自动降低渲染分辨率，恢复流畅后再逐步调回，规则在 `src/core/quality.js`。
