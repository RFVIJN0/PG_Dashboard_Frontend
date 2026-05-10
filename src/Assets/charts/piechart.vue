<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from "vue";
import * as echarts from "echarts";
import type { RiskLevels, TransactionLabel } from "../../typing/typing"; // 根据实际路径调整

const props = defineProps<{
  data?: RiskLevels | null;
  loading?: boolean;
}>();

const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;

// 风险等级颜色映射
const colorMap: Record<TransactionLabel, string> = {
  LEGITIMATE: "#2ecc71",   // 绿色
  SUSPICIOUS: "#f39c12",   // 橙色
  CRITICAL: "#e74c3c",     // 红色
};

// 生成图表配置
const getChartOption = (data: RiskLevels) => {
  const labels: TransactionLabel[] = ["LEGITIMATE", "SUSPICIOUS", "CRITICAL"];
  const seriesData = labels
    .filter(label => data[label] !== undefined && data[label]! > 0)
    .map(label => ({
      name: label === "LEGITIMATE" ? "正常" : label === "SUSPICIOUS" ? "可疑" : "严重风险",
      value: data[label],
      itemStyle: { color: colorMap[label] },
    }));

  return {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {d}% ({c} 笔)",
      backgroundColor: "rgba(0,0,0,0.7)",
      borderColor: "#6586ec",
      textStyle: { color: "#fff", fontSize: 12 },
    },
    legend: {
      orient: "vertical",
      left: "left",
      textStyle: { color: "#ccddee", fontSize: 12 },
      itemGap: 12,
    },
    series: [
      {
        name: "风险等级分布",
        type: "pie",
        radius: "55%",
        center: ["50%", "50%"],
        data: seriesData,
        label: {
          show: true,
          formatter: "{b}: {d}%",
          color: "#fff",
          fontSize: 12,
        },
        emphasis: {
          scale: true,
          scaleSize: 10,
        },
        avoidLabelOverlap: false,
      },
    ],
    graphic: seriesData.length === 0 ? [
      {
        type: "text",
        left: "center",
        top: "center",
        style: {
          text: "暂无数据",
          fill: "#aaa",
          fontSize: 14,
        },
      },
    ] : [],
  };
};

// 渲染图表
const renderChart = () => {
  if (!chartRef.value) return;
  if (!props.data || Object.values(props.data).every(v => !v)) {
    // 无数据时显示空白或提示，不清除实例
    if (chartInstance) {
      chartInstance.setOption(getChartOption({}), true);
    }
    return;
  }
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }
  chartInstance.setOption(getChartOption(props.data), true);
};

// 监听窗口大小变化
const handleResize = () => {
  chartInstance?.resize();
};

// 监听数据变化
watch(() => props.data, () => {
  renderChart();
}, { deep: true, immediate: true });

onMounted(() => {
  renderChart();
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  chartInstance?.dispose();
});
</script>

<template>
  <div class="pie-chart-container">
    <div v-if="loading" class="loading-placeholder">加载中...</div>
    <div ref="chartRef" class="chart" :class="{ hidden: loading }"></div>
  </div>
</template>

<style scoped>
.pie-chart-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.chart {
  width: 100%;
  height: 100%;
}

.chart.hidden {
  display: none;
}

.loading-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccddee;
  font-size: 14px;
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
}
</style>