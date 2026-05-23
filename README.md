# Avatar Generator

A browser-based avatar generator built with Vue 3, Vite, TypeScript, Pinia, and vue-i18n.

[Read in Chinese](./README-CN.md)

## Preview

![website cover](./images/social-preview-1.png)

## Features

- Visual avatar customization for shape, background, border, face, hair, accessories, and clothes.
- Random avatar generation with undo and redo support.
- Single avatar PNG download.
- Batch avatar generation and ZIP download.
- Favorite avatars with import and export support.
- Shareable avatar configuration links.
- English and Simplified Chinese interface text.

## Tech Stack

- Vue 3
- Vite
- TypeScript
- Pinia
- vue-i18n
- Jest
- Sass

## Requirements

- Node.js 18 or later
- npm

## Getting Started

```sh
npm install
npm run dev
```

The local development server is provided by Vite. Open the URL printed in the terminal.

## Common Commands

```sh
npm run dev       # Start development server
npm run build     # Run tests and build production files
npm run preview   # Preview production build
npm run lint      # Run ESLint, Stylelint, and TypeScript checks
npm run test      # Run unit tests
```

## Docker

```sh
docker build -t avatar-generator:latest .
docker run -d -p 3000:80 --name avatar-generator avatar-generator:latest
```

Then visit:

- http://localhost:3000

## Project Structure

```text
src/
  assets/       Avatar SVG assets and icons
  components/   UI components and avatar renderer
  hooks/        Shared composition logic
  i18n/         English and Chinese locale files
  layouts/      Page layout components
  store/        Pinia state management
  styles/       Global styles and variables
  utils/        Avatar generation utilities
```

## Asset Credits

- Designer: [Micah](https://www.figma.com/@Micah) on Figma
- Source material: [Avatar Illustration System](https://www.figma.com/community/file/829741575478342595)

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
