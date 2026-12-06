import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import SaturnHero from './SaturnHero.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'home-hero-image': () => h(SaturnHero),
    });
  },
};
