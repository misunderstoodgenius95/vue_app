# Vue Slideshow Component

A self-contained Vue.js slideshow component built with JavaScript (no TypeScript) and requiring no props. Perfect for quick integration and demonstration purposes.

## Features

- ✨ **Zero Configuration**: No props required, works out of the box
- 🎨 **Beautiful UI**: Modern, responsive design with smooth transitions
- ⏯️ **Auto-play Controls**: Toggle between auto-play and manual navigation
- 🎯 **Multiple Navigation Options**:
  - Previous/Next arrow buttons
  - Dot indicators for direct slide access
  - Keyboard navigation ready
- 📱 **Responsive Design**: Adapts to mobile and desktop screens
- 🎭 **Smooth Transitions**: Fade effects between slides
- ♿ **Accessible**: ARIA labels for screen readers

## Component Structure

```
src/
├── components/
│   └── Slideshow.vue    # Main slideshow component
└── App.vue              # Example usage
```

## Installation & Usage

### Basic Usage

Simply import and use the component:

```vue
<script setup>
import Slideshow from './components/Slideshow.vue';
</script>

<template>
  <div>
    <Slideshow />
  </div>
</template>
```

That's it! No configuration needed.

## Component Details

### Slideshow.vue

The slideshow component is completely self-contained with:

- **Hardcoded Slides**: Contains 4 example slides with different colors and content
- **Auto-play**: Automatically cycles through slides every 3 seconds
- **Manual Controls**: Pause/play button and navigation arrows
- **Indicators**: Clickable dots to jump to specific slides

### Internal Data Structure

The component manages its own slides internally:

```javascript
const slides = ref([
  {
    id: 1,
    title: 'Welcome to Vue Slideshow',
    description: 'A beautiful slideshow component built with Vue.js',
    bgColor: '#3498db'
  },
  // ... more slides
]);
```

### Key Features

#### Auto-play Functionality
- Slides change automatically every 3 seconds
- Can be toggled on/off with the play/pause button
- Automatically stops on component unmount

#### Navigation
- **Previous Button**: Navigate to the previous slide
- **Next Button**: Navigate to the next slide
- **Dot Indicators**: Click to jump to a specific slide
- **Circular Navigation**: Loops back to the first/last slide

#### Responsive Design
- Adapts to screen sizes with media queries
- Optimized for mobile devices (< 768px)
- Maintains aspect ratio and readability

## Customization

Since this component has no props, customization requires editing the component file directly:

### Change Slide Content

Edit the `slides` array in `Slideshow.vue`:

```javascript
const slides = ref([
  {
    id: 1,
    title: 'Your Custom Title',
    description: 'Your custom description',
    bgColor: '#yourColor'
  },
  // Add more slides...
]);
```

### Adjust Auto-play Speed

Modify the interval in the `startAutoPlay` function:

```javascript
autoPlayInterval = setInterval(() => {
  nextSlide();
}, 5000); // Change to 5 seconds instead of 3
```

### Modify Dimensions

Update the CSS in the `<style scoped>` section:

```css
.slideshow-container {
  max-width: 1000px; /* Change width */
  height: 500px;     /* Change height */
}
```

## Technical Details

### Built With
- **Vue 3**: Composition API with `<script setup>`
- **JavaScript**: Pure JS, no TypeScript
- **CSS**: Scoped styles with transitions

### Dependencies
- Vue 3 (ref, onMounted, onUnmounted)
- No external libraries required

### Browser Support
- Modern browsers with ES6+ support
- Chrome, Firefox, Safari, Edge (latest versions)

## Component API

### No Props
This component intentionally uses no props for simplicity and self-containment.

### No Emits
The component manages all state internally and doesn't emit events.

### Internal State
- `slides`: Array of slide objects
- `currentIndex`: Currently displayed slide index
- `isAutoPlaying`: Auto-play state (boolean)

### Methods
- `nextSlide()`: Navigate to next slide
- `prevSlide()`: Navigate to previous slide
- `goToSlide(index)`: Jump to specific slide
- `toggleAutoPlay()`: Toggle auto-play on/off
- `startAutoPlay()`: Start automatic slide progression
- `stopAutoPlay()`: Stop automatic slide progression

## Styling

The component uses scoped CSS with:
- Flexbox for layout
- CSS transitions for smooth animations
- RGBA for semi-transparent overlays
- Media queries for responsiveness

### Color Scheme
Each slide has its own background color:
- Slide 1: Blue (#3498db)
- Slide 2: Green (#2ecc71)
- Slide 3: Red (#e74c3c)
- Slide 4: Orange (#f39c12)

## Accessibility

- ARIA labels on navigation buttons
- Keyboard navigation support (can be enhanced)
- High contrast text with shadows
- Focus states on interactive elements

## Development

### Project Setup
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

## Future Enhancements

Potential improvements (requires adding props or configuration):
- [ ] Accept slides as props
- [ ] Configurable auto-play speed
- [ ] Custom transition effects
- [ ] Thumbnail navigation
- [ ] Swipe gestures for mobile
- [ ] Keyboard arrow key navigation
- [ ] Full-screen mode
- [ ] Lazy loading for images

## License

MIT License - Feel free to use and modify as needed.

## Contributing

This is a demonstration component. Feel free to fork and customize for your needs.

## Notes

- This component is designed for demonstration and learning purposes
- For production use, consider making it configurable with props
- The hardcoded slides should be replaced with dynamic data in real applications

---

**Created**: 2026-01-23
**Repository**: misunderstoodgenius95/vue_app
**Branch**: claude/vue-slideshow-component-ce22G
