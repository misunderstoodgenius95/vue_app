<script setup lang="ts">
import { ref } from 'vue';
import Slideshow from './components/Slideshow.vue';
import type { Slide } from './types/slideshow';

// Sample slides with placeholder images
const slides = ref<Slide[]>([
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=675&fit=crop',
    title: 'Mountain Vista',
    description: 'Experience breathtaking mountain landscapes'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&h=675&fit=crop',
    title: 'Ocean Paradise',
    description: 'Relax by the crystal clear waters'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1511593358241-7eea1f3c84e5?w=1200&h=675&fit=crop',
    title: 'Desert Sunset',
    description: 'Witness stunning desert sunsets'
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&h=675&fit=crop',
    title: 'Forest Trail',
    description: 'Explore lush green forests'
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&h=675&fit=crop',
    title: 'Northern Lights',
    description: 'Marvel at nature\'s light show'
  }
]);

const currentSlideIndex = ref(0);

const handleSlideChange = (index: number) => {
  currentSlideIndex.value = index;
  console.log(`Slide changed to: ${index + 1}`);
};
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>Vue Slideshow App</h1>
      <p class="subtitle">A beautiful image carousel with auto-play and navigation</p>
    </header>

    <main class="main">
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

      <div class="info">
        <p>
          Current slide: <strong>{{ currentSlideIndex + 1 }}</strong> of
          <strong>{{ slides.length }}</strong>
        </p>
        <p class="tip">Hover over the slideshow to pause auto-play</p>
      </div>

      <div class="features">
        <h2>Features</h2>
        <ul>
          <li>✨ Auto-play with configurable interval</li>
          <li>⏸️ Pause on hover</li>
          <li>◀️ ▶️ Previous/Next navigation controls</li>
          <li>● Dot indicators for direct slide access</li>
          <li>🎨 Smooth fade transitions</li>
          <li>📱 Fully responsive design</li>
          <li>♿ Accessible with ARIA labels</li>
          <li>⚡ Built with Vue 3 Composition API & TypeScript</li>
        </ul>
      </div>
    </main>

    <footer class="footer">
      <p>Built with Vue 3 + TypeScript + Vite</p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.header {
  text-align: center;
  margin-bottom: 1rem;
}

.header h1 {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 1.2rem;
  opacity: 0.8;
}

.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.info {
  text-align: center;
  padding: 1rem;
  background-color: rgba(102, 126, 234, 0.1);
  border-radius: 8px;
}

.info p {
  margin: 0.5rem 0;
  font-size: 1.1rem;
}

.tip {
  font-size: 0.9rem;
  opacity: 0.7;
  font-style: italic;
}

.features {
  padding: 2rem;
  background-color: rgba(118, 75, 162, 0.05);
  border-radius: 12px;
  border: 2px solid rgba(102, 126, 234, 0.2);
}

.features h2 {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.features ul {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  padding: 0;
}

.features li {
  padding: 0.75rem 1rem;
  background-color: rgba(102, 126, 234, 0.1);
  border-radius: 8px;
  font-size: 1rem;
  transition: transform 0.2s ease;
}

.features li:hover {
  transform: translateX(5px);
  background-color: rgba(102, 126, 234, 0.15);
}

.footer {
  text-align: center;
  padding: 2rem;
  opacity: 0.6;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .header h1 {
    font-size: 2rem;
  }

  .subtitle {
    font-size: 1rem;
  }

  .features ul {
    grid-template-columns: 1fr;
  }
}
</style>
