# 电路研习所

面向家庭布线初学者的中文站点，由十节零基础互动教程和一个线路草绘工具组成。课程用同一套两室一厅讲闭合回路、电压、电流、功率、线材、配电箱、分路与安全。学员练习读图、选线判断和报修，最后换一室一厅独立完成用电需求草图。项目参考 Ohmwork 的课程组织，使用 Vite、React、TypeScript、MDX、Tailwind CSS 和 KaTeX。设计器使用 Canvas 绘制户型和线路。

## 打开网站

[打开电路研习所](https://ismore.fun/home-circuit-lab/)

如果目录已有构建产物 `dist/`，可以用 Python 命令启动静态服务，然后打开 [本机预览](http://127.0.0.1:8765/)。从 GitHub 克隆后，可按下方的开发说明构建或启动开发环境。

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

## 开发

准备 Node.js 22.13 或更新版本和 pnpm 11.25，运行以下命令。开发地址为 `http://127.0.0.1:8765/`。

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

- `pnpm typecheck` 检查 TypeScript。
- `pnpm test` 测试旧版方案兼容、编辑记录和独立作业检查。
- `pnpm build` 先进行类型检查，再生成 `dist/`。
- `pnpm preview` 通过本机 HTTP 预览 `dist/`。同一端口同时只需启动一个服务。

课程正文放在 `src/content/` 下。`src/lessons/catalog.ts` 登记课程，`src/lessons/checkpoints.ts` 维护各题和对应反馈。课程实验在 `src/lessons/` 下。旧版课程记录继续显示在目录，每节课的自测题全对后单独记一次通过。设计器在 `src/designer/` 下，`model.ts` 定义方案、校验和撤销重做。

## 使用设计器

1. 载入“两室一厅 · 示例”或“空白画布”。
2. 拖入点位工具，或点击工具后点击画布。已有点位可拖动，键盘也可用方向键移动。
3. 在右侧新增回路。选中点位，在属性中设置名称、所属回路和功率，再保存修改。
4. 选中已分配回路的点位，再点“编辑走向”。从配电箱出发，在图上依次标出途经点，然后点“完成走向”。
5. 用撤销、重做回退编辑。导出 JSON 可备份方案，也可再导入继续编辑。

[一室一厅独立作业](https://ismore.fun/home-circuit-lab/#assignment)有自己的需求清单、进度和浏览器存储。完成后填写分组理由与待核验信息，检查作业，再导出带说明的 JSON。自由设计与独立作业各自在对应模式导入。

新版保留原有浏览器存储键和 JSON 格式。在原来的浏览器及 HTTP 地址打开时，新版可读到该地址下的已有记录。原先通过双击本地文件访问的方案，可用原浏览器打开项目根目录的 `index.html`，通过“导出此地址中的旧版线路方案”转到新版。此按钮会在浏览器能读取该旧方案时出现。

线条表达回路归属和设想的走向，功率统计使用手动填入的数值。实际工程的路径、载流量、保护配合和合规性须由专业人员核验。

## 资料

- [Ohmwork](https://github.com/linjiejim/ohmwork) 提供教学结构与技术选型参考。
- [GB 55038-2025《住宅项目规范》](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2025/art_66adac27fa2144bb86f98fe4c297efd6.html)
- [GB 55024-2022《建筑电气与智能化通用规范》](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_765632.html)
- [GB/T 5023.3-2008 · 固定布线用无护套电缆](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=F2AF755C9D7E952FD0F4FBFC67B5B7F6)
