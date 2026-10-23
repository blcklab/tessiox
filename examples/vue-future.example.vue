<script setup lang="ts">
import { ref } from 'vue';
import { ElementTiles } from '@blcklab/tessiox-vue';
import '@blcklab/tessiox/style.css';
const selectedId = ref<string | null>(null);
const projects = [{ id: 'luna', label: 'Luna', symbol: 'Lu' }];
</script>
<template>
  <!-- The host app owns the hero/preview and any surrounding content. -->
  <ElementTiles v-model:selected-id="selectedId" :items="projects" />
</template>
