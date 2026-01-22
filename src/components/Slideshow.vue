<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import type { Slide, SlideshowOptions } from '@/types/slideshow';

// Props
interface Props {
  slides: Slide[];
  options?: SlideshowOptions;
}

const props = withDefaults(defineProps<Props>(), {
  options: () => ({
    autoPlay: true,
    interval: 3000,
    showIndicators: true,
    showControls: true
  })
});

// Emits
const emit = defineEmits<{
  slideChange: [slideIndex: number];
}>();

// State
const currentSlide = ref(0);
let autoPlayInterval: ReturnType<typeof setInterval> | null = null;

// Computed
const currentSlideData = computed(() => props.slides[currentSlide.value]);
const slideCount = computed(() => props.slides.length);

// Methods
const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % slideCount.value;
  emit('slideChange', currentSlide.value);
};

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + slideCount.value) % slideCount.value;
  emit('slideChange', currentSlide.value);
};

const goToSlide = (index: number) => {
  currentSlide.value = index;
  emit('slideChange', currentSlide.value);
};

const startAutoPlay = () => {
  if (props.options?.autoPlay && !autoPlayInterval) {
    autoPlayInterval = setInterval(nextSlide, props.options.interval || 3000);
  }
};

const stopAutoPlay = () => {
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval);
    autoPlayInterval = null;
  }
};

const handleMouseEnter = () => {
  if (props.options?.autoPlay) {
    stopAutoPlay();
  }
};

const handleMouseLeave = () => {
  if (props.options?.autoPlay) {
    startAutoPlay();
  }
};

// Lifecycle
onMounted(() => {
  startAutoPlay();
});

onUnmounted(() => {
  stopAutoPlay();
});
</script>

<template>
  <div
    class="slideshow"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="slideshow-container">
      <!-- Slides -->
      <transition-group name="fade" tag="div" class="slides-wrapper">
        <div
          v-for="(slide, index) in slides"
          v-show="index === currentSlide"
          :key="slide.id"
          class="slide"
        >
          <img :src="slide.image" :alt="slide.title" class="slide-image" />
          <div class="slide-content">
            <h2 class="slide-title">{{ slide.title }}</h2>
            <p v-if="slide.description" class="slide-description">
              {{ slide.description }}
            </p>
          </div>
        </div>
      </transition-group>

      <!-- Controls -->
      <div v-if="options?.showControls" class="controls">
        <button
          class="control-btn prev-btn"
          @click="prevSlide"
          aria-label="Previous slide"
        >
          ‹
        </button>
        <button
          class="control-btn next-btn"
          @click="nextSlide"
          aria-label="Next slide"
        >
          ›
        </button>
      </div>

      <!-- Indicators -->
      <div v-if="options?.showIndicators" class="indicators">
        <button
          v-for="(slide, index) in slides"
          :key="`indicator-${slide.id}`"
          class="indicator"
          :class="{ active: index === currentSlide }"
          @click="goToSlide(index)"
          :aria-label="`Go to slide ${index + 1}`"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.slideshow {
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.slideshow-container {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* 16:9 aspect ratio */
  background-color: #000;
}

.slides-wrapper {
  position: absolute;
  top: 0;
  left: 0;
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
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.slide-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slide-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 2rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  color: white;
  text-align: left;
}

.slide-title {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
}

.slide-description {
  font-size: 1.1rem;
  opacity: 0.9;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
}

/* Controls */
.controls {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  justify-content: space-between;
  padding: 0 1rem;
  pointer-events: none;
}

.control-btn {
  pointer-events: all;
  background-color: rgba(255, 255, 255, 0.3);
  border: none;
  color: white;
  font-size: 3rem;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  padding: 0;
}

.control-btn:hover {
  background-color: rgba(255, 255, 255, 0.6);
  transform: scale(1.1);
}

.control-btn:active {
  transform: scale(0.95);
}

/* Indicators */
.indicators {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
  z-index: 10;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
  background-color: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.indicator:hover {
  background-color: rgba(255, 255, 255, 0.6);
  transform: scale(1.2);
}

.indicator.active {
  background-color: white;
  transform: scale(1.3);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .slide-title {
    font-size: 1.5rem;
  }

  .slide-description {
    font-size: 0.9rem;
  }

  .slide-content {
    padding: 1rem;
  }

  .control-btn {
    width: 40px;
    height: 40px;
    font-size: 2rem;
  }
}
</style>
