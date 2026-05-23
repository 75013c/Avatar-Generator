# Avatar Generator

一个基于浏览器运行的头像生成器，使用 Vue 3、Vite、TypeScript、Pinia 和 vue-i18n 构建。

[Read in English](./README.md)

## 预览

![website cover](./images/social-preview-1.png)

## 功能

- 支持头像形状、背景、边框、脸部、发型、配饰、服装等可视化配置。
- 支持随机生成头像，并提供撤销、重做能力。
- 支持单个头像 PNG 下载。
- 支持批量生成头像并打包下载 ZIP。
- 支持收藏头像，并可导入、导出收藏数据。
- 支持生成可分享的头像配置链接。
- 支持英文和简体中文界面文案。

## 技术栈

- Vue 3
- Vite
- TypeScript
- Pinia
- vue-i18n
- Jest
- Sass

## 环境要求

- Node.js 18 或更高版本
- npm

## 快速开始

```sh
npm install
npm run dev
```

本地开发服务由 Vite 启动，请打开终端中输出的访问地址。

## 常用命令

```sh
npm run dev       # 启动开发服务
npm run build     # 运行测试并构建生产文件
npm run preview   # 预览生产构建结果
npm run lint      # 运行 ESLint、Stylelint 和 TypeScript 检查
npm run test      # 运行单元测试
```

## Docker 部署

```sh
docker build -t avatar-generator:latest .
docker run -d -p 3000:80 --name avatar-generator avatar-generator:latest
```

启动后访问：

- http://localhost:3000

## 项目结构

```text
src/
  assets/       头像 SVG 素材与图标
  components/   UI 组件与头像渲染组件
  hooks/        复用组合逻辑
  i18n/         中英文国际化文案
  layouts/      页面布局组件
  store/        Pinia 状态管理
  styles/       全局样式与变量
  utils/        头像生成工具函数
```

## 素材来源

- 设计师：[Micah](https://www.figma.com/@Micah) on Figma
- 素材来源：[Avatar Illustration System](https://www.figma.com/community/file/829741575478342595)

## 许可证

本项目使用 MIT License。详情见 [LICENSE](./LICENSE)。
