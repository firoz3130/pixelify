# Pixelify

Pixelify is an independent, browser-based photo-to-pixel-art editor. It lets you transform PNG, JPG, and WebP images into polished retro artwork, fine-tune the result, compare it with the original, and export a high-resolution PNG.

Pixelify is built by [Firos K.](https://firos.in), with the goal of making creative image transformation fast, private, and accessible.

## Features

- Image upload with drag-and-drop support
- Instant canvas-based pixel art processing
- Classic, 16-bit, monochrome, Gameboy, vaporwave, retro poster, and custom styles
- Pixel size, contrast, brightness, saturation, and color controls
- Two-tone retro poster palettes with dithering
- Side-by-side original and result comparison
- Zoom controls and responsive editing workspace
- PNG export with original or scaled output resolution
- Local-only image processing

## Technology stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- HTML Canvas API

## Installation

### Prerequisites

- Node.js 20 or later
- npm

### Local development

```sh
git clone https://github.com/firoz3130/pixelify.git
cd pixelify
npm install
npm run dev
```

Open the local URL shown by Vite in your terminal.

## Available commands

```sh
npm run dev      # Start the development server
npm run build    # Create a production build
npm run preview  # Preview the production build
npm run lint     # Run ESLint
npm test         # Run the test suite
```

## Screenshots

Add screenshots of the landing page and editor workspace here:

- `screenshots/home.png`
- `screenshots/editor.png`
- `screenshots/export.png`

## Privacy

Pixelify processes images entirely in the browser. Uploaded images are not sent to a server, stored remotely, or included in any upload request. Files remain on the user's device while the editor is in use.

## Author

- **Firos K.**
- [Portfolio](https://firos.in)
- [GitHub](https://github.com/firoz3130)

## License

This project is licensed under the Apache License 2.0. See [LICENSE](LICENSE) for details.
