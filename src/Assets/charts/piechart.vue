<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";
import * as echarts from "echarts";
import type { RiskLevels, TransactionLabel } from "../../typing/typing";

const props = defineProps<{
  data?: RiskLevels | null;
  loading?: boolean;
}>();

const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;
let resizeObserver: ResizeObserver | null = null;
let retryTimer: number | null = null;

const colorMap: Record<TransactionLabel, string> = {
  LEGITIMATE: "#2ecc71",
  SUSPICIOUS: "#f39c12",
  CRITICAL: "#e74c3c",
};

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
        emphasis: { scale: true, scaleSize: 10 },
        avoidLabelOverlap: false,
      },
    ],
    graphic: seriesData.length === 0
      ? [
          {
            type: "text",
            left: "center",
            top: "center",
            style: { text: "暂无数据", fill: "#aaa", fontSize: 14 },
          },
        ]
      : [],
  };
};

// 确保容器尺寸>0后再初始化
const initChartWhenReady = () => {
  if (!chartRef.value) return;
  const el = chartRef.value;
  const width = el.clientWidth;
  const height = el.clientHeight;
  if (width > 0 && height > 0) {
    if (retryTimer) clearTimeout(retryTimer);
    if (!chartInstance) {
      chartInstance = echarts.init(el);
    }
    chartInstance.resize();
    if (props.data && Object.values(props.data).some(v => v)) {
      chartInstance.setOption(getChartOption(props.data), true);
    }
  } else {
    // 50ms后重试
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = window.setTimeout(() => initChartWhenReady(), 50);
  }
};

const renderChart = () => {
  if (!chartInstance) {
    initChartWhenReady();
  } else {
    if (props.data && Object.values(props.data).some(v => v)) {
      chartInstance.setOption(getChartOption(props.data), true);
    }
    chartInstance.resize();
  }
};

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize();
  } else {
    initChartWhenReady();
  }
};

watch(
  () => props.data,
  () => {
    nextTick(() => {
      if (chartInstance) {
        if (props.data && Object.values(props.data).some(v => v)) {
          chartInstance.setOption(getChartOption(props.data), true);
        } else {
          chartInstance.setOption(getChartOption({}), true);
        }
      } else {
        initChartWhenReady();
      }
    });
  },
  { deep: true, immediate: false }
);

onMounted(() => {
  nextTick(() => {
    initChartWhenReady();
    if (chartRef.value && window.ResizeObserver) {
      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(chartRef.value);
    } else {
      window.addEventListener("resize", handleResize);
    }
  });
});

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  } else {
    window.removeEventListener("resize", handleResize);
  }
  if (retryTimer) clearTimeout(retryTimer);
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
  display: flex;
  flex-direction: column;
}
.chart {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  /* 添加最小尺寸防止获取到的宽高为0 */
  min-width: 100px;
  min-height: 100px;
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