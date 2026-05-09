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
  display: block;
  position: relative;
}

.contain {
  position: absolute;
  border: 1px solid #fff;
  top: 5%;
  bottom: 5%;
  left: 2.5%;
  right: 4%;
}
</style>
