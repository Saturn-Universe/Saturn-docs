<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

const props = defineProps<{
  name: string;
  alt: string;
  caption?: string;
}>();

const { isDark } = useData();

const lightSrc = computed(() => withBase(`/assets/${props.name}-light.svg`));
const darkSrc = computed(() => withBase(`/assets/${props.name}-dark.svg`));
</script>

<template>
  <figure class="saturn-diagram">
    <img
      class="saturn-only-light saturn-diagram-img"
      :src="lightSrc"
      :alt="alt"
      loading="lazy"
    />
    <img
      class="saturn-only-dark saturn-diagram-img"
      :src="darkSrc"
      :alt="alt"
      loading="lazy"
    />
    <figcaption v-if="caption" class="saturn-diagram-caption">{{ caption }}</figcaption>
  </figure>
</template>
