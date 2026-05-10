<script setup lang="ts">
const { width, height, isHover } = defineProps({
  width: {
    type: String,
    default: "100%",
  },
  height: {
    type: String,
    default: "30%",
  },
  isHover: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <svg
    viewBox="0 0 600 310"
    preserveAspectRatio="none"
    class="dv-border-svg-container"
    :width="width"
    :height="height"
  >
    <path
      :fill="`rgba(255,255,255,${isHover ? 0.1 : 0.05})`"
      d="
        M 5 20 L 5 10 L 12 3  L 60 3 L 68 10
        L 580 10 L 595 25
        L 595 305 L 20 305
        L 5 290 L 5 20
      "
      :stroke="isHover ? '#2cf7fe' : '#6586ec'"
      vector-effect="non-scaling-stroke"
    ></path>
    <path
      fill="transparent"
      stroke-width="3"
      stroke-linecap="round"
      stroke-dasharray="10, 5"
      d="M 16 9 L 61 9"
      stroke="#6586ec"
      vector-effect="non-scaling-stroke"
    ></path>
    <path
      fill="transparent"
      d="M 5 20 L 5 10 L 12 3  L 60 3 L 68 10"
      stroke="#2cf7fe"
      vector-effect="non-scaling-stroke"
    ></path>
    <path
      fill="transparent"
      d="M 595 280 L 595 305 L 570 305"
      stroke="#2cf7fe"
      vector-effect="non-scaling-stroke"
    ></path>
  </svg>
</template>

<style scoped>
.dv-border-svg-container {
  display: block;
}
</style>
