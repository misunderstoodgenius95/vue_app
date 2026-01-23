<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// Slides data - hardcoded since no props
const slides = ref([
  {
    id: 1,
    title: 'Welcome to Vue Slideshow',
    description: 'A beautiful slideshow component built with Vue.js',
    bgColor: '#3498db'
  },
  {
    id: 2,
    title: 'Slide Two',
    description: 'Navigate through slides with ease',
    bgColor: '#2ecc71'
  },
  {
    id: 3,
    title: 'Slide Three',
    description: 'Auto-play and manual controls available',
    bgColor: '#e74c3c'
  },
  {
    id: 4,
    title: 'Final Slide',
    description: 'Click the dots or use arrows to navigate',
    bgColor: '#f39c12'
  }
]);

const currentIndex = ref(0);
const isAutoPlaying = ref(true);
let autoPlayInterval = null;

// Navigate to next slide
const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.value.length;
};

// Navigate to previous slide
const prevSlide = () => {
  currentIndex.value = currentIndex.value === 0
    ? slides.value.length - 1
    : currentIndex.value - 1;
};

// Go to specific slide
const goToSlide = (index) => {
  currentIndex.value = index;
};

// Toggle auto-play
const toggleAutoPlay = () => {
  isAutoPlaying.value = !isAutoPlaying.value;
  if (isAutoPlaying.value) {
    startAutoPlay();
  } else {
    stopAutoPlay();
  }
};

// Start auto-play
const startAutoPlay = () => {
  stopAutoPlay(); // Clear any existing interval
  autoPlayInterval = setInterval(() => {
    nextSlide();
  }, 3000); // Change slide every 3 seconds
};

// Stop auto-play
const stopAutoPlay = () => {
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval);
    autoPlayInterval = null;
  }
};

// Lifecycle hooks
onMounted(() => {
  if (isAutoPlaying.value) {
    startAutoPlay();
  }
});

onUnmounted(() => {
  stopAutoPlay();
});
</script>

<template>
  <div class="slideshow-container">
    <!-- Slides -->
    <div class="slides-wrapper">
      <transition-group name="slide" mode="out-in">
        <div
          v-for="(slide, index) in slides"
          v-show="index === currentIndex"
          :key="slide.id"
          class="slide"
          :style="{ backgroundColor: slide.bgColor }"
        >
          <div class="slide-content">
            <h2 class="slide-title">{{ slide.title }}</h2>
            <p class="slide-description">{{ slide.description }}</p>
            <div class="slide-number">{{ index + 1 }} / {{ slides.length }}</div>
          </div>
        </div>
      </transition-group>
    </div>

    <!-- Navigation Arrows -->
    <button class="nav-button prev" @click="prevSlide" aria-label="Previous slide">
      &#10094;
    </button>
    <button class="nav-button next" @click="nextSlide" aria-label="Next slide">
      &#10095;
    </button>

    <!-- Indicators/Dots -->
    <div class="indicators">
      <button
        v-for="(slide, index) in slides"
        :key="`indicator-${slide.id}`"
        class="indicator"
        :class="{ active: index === currentIndex }"
        @click="goToSlide(index)"
        :aria-label="`Go to slide ${index + 1}`"
      ></button>
    </div>

    <!-- Controls -->
    <div class="controls">
      <button
        class="control-button"
        @click="toggleAutoPlay"
        :aria-label="isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'"
      >
        {{ isAutoPlaying ? '⏸ Pause' : '▶ Play' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.slideshow-container {
  position: relative;
  width: 100%;
  max-width: 800px;
  height: 400px;
  margin: 0 auto;
  overflow: hidden;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.slides-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.5s ease-in-out;
}

.slide-content {
  text-align: center;
  color: white;
  padding: 20px;
}

.slide-title {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.slide-description {
  font-size: 1.2rem;
  margin-bottom: 1rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.slide-number {
  font-size: 0.9rem;
  opacity: 0.8;
  margin-top: 1rem;
}

/* Transition animations */
.slide-enter-active,
.slide-leave-active {
  transition: opacity 0.5s ease-in-out;
}

.slide-enter-from {
  opacity: 0;
}

.slide-leave-to {
  opacity: 0;
}

/* Navigation buttons */
.nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  padding: 16px;
  cursor: pointer;
  font-size: 18px;
  transition: background-color 0.3s;
  border-radius: 0 3px 3px 0;
  z-index: 10;
}

.nav-button:hover {
  background-color: rgba(0, 0, 0, 0.8);
}

.nav-button.prev {
  left: 0;
  border-radius: 0 3px 3px 0;
}

.nav-button.next {
  right: 0;
  border-radius: 3px 0 0 3px;
}

/* Indicators */
.indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 10;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  border: none;
  cursor: pointer;
  transition: all 0.3s;
}

.indicator:hover {
  background-color: rgba(255, 255, 255, 0.8);
}

.indicator.active {
  background-color: white;
  transform: scale(1.2);
}

/* Controls */
.controls {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
}

.control-button {
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.control-button:hover {
  background-color: rgba(0, 0, 0, 0.8);
}

/* Responsive design */
@media (max-width: 768px) {
  .slideshow-container {
    height: 300px;
  }

  .slide-title {
    font-size: 1.8rem;
  }

  .slide-description {
    font-size: 1rem;
  }

  .nav-button {
    padding: 12px;
    font-size: 14px;
  }
}
</style>
