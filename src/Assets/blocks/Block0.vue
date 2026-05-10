<script setup lang="ts">
import FancyBorder0 from "../borders/FancyBorder0.vue";
</script>

<template>
  <div class="block">
    <FancyBorder0 class="border" width="100%" height="100%" />
    <div class="contain">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.block {
  position: relative;
  height: 100%;      /* 关键：强制继承父容器高度 */
  width: 100%;
}

.contain {
  position: absolute;
  top: 5%;
  bottom: 5%;
  left: 2.5%;
  right: 4%;
  /* 边框由 FancyBorder0 负责，这里不需要额外 border */
  overflow: auto;    /* 防止内容溢出 */
}
</style>