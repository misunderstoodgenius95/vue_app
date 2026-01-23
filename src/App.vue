<script setup>
import Slideshow from './components/Slideshow.vue';
</script>

<template>
  <div id="app">
    <header class="app-header">
      <h1>Vue Slideshow Component Demo</h1>
      <p>A self-contained slideshow component with no props required</p>
    </header>

    <main class="app-main">
      <Slideshow />
    </main>

    <footer class="app-footer">
      <p>Built with Vue.js | No props, self-contained component</p>
    </footer>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Helvetica Neue', sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

#app {
  padding: 20px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  text-align: center;
  color: white;
  margin-bottom: 40px;
}

.app-header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.app-header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
}

.app-footer {
  text-align: center;
  color: white;
  padding: 20px;
  opacity: 0.8;
}

@media (max-width: 768px) {
  .app-header h1 {
    font-size: 1.8rem;
  }

  .app-header p {
    font-size: 1rem;
  }
}
</style>
