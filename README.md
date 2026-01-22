# Vue Slideshow App

A beautiful, responsive image slideshow application built with Vue 3, TypeScript, and Vite.

## Features

- ✨ **Auto-play** with configurable interval
- ⏸️ **Pause on hover** for better user control
- ◀️ ▶️ **Navigation controls** for previous/next slides
- ● **Dot indicators** for direct slide access
- 🎨 **Smooth fade transitions** between slides
- 📱 **Fully responsive** design that works on all devices
- ♿ **Accessible** with proper ARIA labels
- ⚡ **Modern stack**: Vue 3 Composition API + TypeScript + Vite

## Project Structure

```
vue_app/
├── src/
│   ├── assets/          # Static assets
│   ├── components/      # Vue components
│   │   └── Slideshow.vue
│   ├── types/           # TypeScript type definitions
│   │   └── slideshow.ts
│   ├── App.vue          # Root component
│   ├── main.ts          # Application entry point
│   ├── style.css        # Global styles
│   └── vite-env.d.ts    # Vite type definitions
├── public/              # Public static files
├── index.html           # HTML entry point
├── package.json         # Dependencies and scripts
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
├── CLAUDE.md            # AI assistant guidelines
└── README.md            # This file
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Component Usage

The `Slideshow` component is highly customizable and easy to use:

```vue
<script setup lang="ts">
import Slideshow from './components/Slideshow.vue';
import type { Slide } from './types/slideshow';

const slides: Slide[] = [
  {
    id: 1,
    image: 'path/to/image1.jpg',
    title: 'Slide Title',
    description: 'Optional description'
  },
  // ... more slides
];
</script>

<template>
  <Slideshow
    :slides="slides"
    :options="{
      autoPlay: true,
      interval: 4000,
      showIndicators: true,
      showControls: true
    }"
    @slide-change="handleSlideChange"
  />
</template>
```

### Props

#### `slides` (required)
- Type: `Slide[]`
- Array of slide objects containing image, title, and optional description

#### `options` (optional)
- Type: `SlideshowOptions`
- Default:
  ```typescript
  {
    autoPlay: true,      // Enable auto-play
    interval: 3000,      // Time between slides (ms)
    showIndicators: true, // Show dot indicators
    showControls: true    // Show prev/next buttons
  }
  ```

### Events

#### `slide-change`
- Payload: `slideIndex: number`
- Emitted when the active slide changes

## TypeScript Types

```typescript
interface Slide {
  id: number;
  image: string;
  title: string;
  description?: string;
}

interface SlideshowOptions {
  autoPlay?: boolean;
  interval?: number;
  showIndicators?: boolean;
  showControls?: boolean;
}
```

## Customization

### Styling

The component uses scoped styles that can be customized by modifying `Slideshow.vue`. Key CSS classes:

- `.slideshow` - Main container
- `.slide` - Individual slide wrapper
- `.slide-image` - Slide image
- `.slide-content` - Text overlay
- `.control-btn` - Navigation buttons
- `.indicator` - Dot indicators

### Transitions

Fade transitions are implemented using Vue's `<transition-group>`:

```css
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
```

You can modify the transition duration, easing, or implement different effects.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Tech Stack

- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Next-generation build tool
- **Composition API** - Modern Vue component architecture

## Development

### Code Style

- Indentation: 2 spaces
- Semicolons: Required
- Quotes: Single quotes
- Max line length: 100 characters

### Project Guidelines

See [CLAUDE.md](./CLAUDE.md) for comprehensive development guidelines and best practices.

## License

MIT

## Contributing

Contributions are welcome! Please read [CLAUDE.md](./CLAUDE.md) for development guidelines.

---

**Built with ❤️ using Vue 3 + TypeScript + Vite**
