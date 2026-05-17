<template>
  <div class="monthly-trend-container">
    <div v-if="loading" class="loading-placeholder">加载中...</div>
    <div v-else-if="normalizedData.length === 0" class="empty-placeholder">
      暂无月度数据
    </div>
    <div v-else ref="chartRef" class="trend-chart"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from "vue";
import * as echarts from "echarts";

const props = defineProps<{
  stats?: any | null;
  loading?: boolean;
}>();

const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;
let resizeObserver: ResizeObserver | null = null;
let retryTimer: number | null = null;

const hasData = ref(false);

// 规范化数据：提取 data 数组，兼容多种结构
const normalizedData = computed<any[]>(() => {
  if (!props.stats) return [];
  if (Array.isArray(props.stats)) return props.stats;
  if (props.stats.data && Array.isArray(props.stats.data)) return props.stats.data;
  return [];
});

// 验证数据是否有效（宽松）
const updateHasData = () => {
  const data = normalizedData.value;
  if (data.length === 0) {
    hasData.value = false;
    return false;
  }
  hasData.value = true;
  return true;
};

// 格式化月份
const formatMonth = (period: string): string => {
  if (!period) return "";
  if (/^\d{4}-\d{2}$/.test(period)) return period;
  const date = new Date(period);
  if (!isNaN(date.getTime())) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  return period;
};

const getChartOption = (data: any[]) => {
  const months = data.map((item) => formatMonth(item.Period ?? item.period));
  const totalTx = data.map((item) => Number(item.Total_Tx ?? item.total_tx ?? 0));
  let phishingPct = data.map((item) => {
    let val = item.Phishing_Tx_Pct ?? item.phishing_tx_pct ?? 0;
    if (val <= 1 && val > 0) val = val * 100;
    return val;
  });

  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: any[]) => {
        let res = params[0].axisValue + "<br/>";
        for (const p of params) {
          if (p.seriesName === "总交易量") {
            res += `${p.marker} ${p.seriesName}: ${p.value.toLocaleString()} 笔<br/>`;
          } else {
            res += `${p.marker} ${p.seriesName}: ${p.value.toFixed(2)}%<br/>`;
          }
        }
        return res;
      },
      backgroundColor: "rgba(0,0,0,0.7)",
      borderColor: "#6586ec",
      textStyle: { color: "#fff", fontSize: 12 },
    },
    legend: {
      data: ["总交易量", "钓鱼交易占比"],
      orient: "vertical",
      left: "right",
      top: "top",
      textStyle: { color: "#ccddee", fontSize: 12 },
      itemWidth: 25,
      itemHeight: 14,
    },
    grid: {
      left: "8%",
      right: "10%",
      top: "15%",
      bottom: "5%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: months,
      axisLabel: {
        rotate: months.length > 12 ? 30 : 0,
        interval: 0,
        color: "#ccddee",
        fontSize: 10,
        margin: 10,
      },
      axisLine: { lineStyle: { color: "#6586ec" } },
      axisTick: { show: false },
    },
    yAxis: [
      {
        type: "value",
        name: "交易量 (笔)",
        nameTextStyle: { color: "#ccddee", fontSize: 11 },
        axisLabel: { color: "#ccddee", formatter: (val: number) => val.toLocaleString() },
        splitLine: { lineStyle: { color: "rgba(100,134,236,0.2)" } },
        axisLine: { show: false },
      },
      {
        type: "value",
        name: "钓鱼占比 (%)",
        nameTextStyle: { color: "#f39c12", fontSize: 11 },
        axisLabel: { color: "#f39c12", formatter: "{value}%" },
        splitLine: { show: false },
        axisLine: { show: false },
        min: 0,
        max: "dataMax" as any,
      },
    ],
    series: [
      {
        name: "总交易量",
        type: "bar",
        barWidth: "60%",
        data: totalTx,
        itemStyle: { color: "#2cf7fe", borderRadius: [4, 4, 0, 0], opacity: 0.8 },
        yAxisIndex: 0,
        label: { show: false },
      },
      {
        name: "钓鱼交易占比",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: phishingPct,
        lineStyle: { color: "#e74c3c", width: 2 },
        itemStyle: { color: "#e74c3c", borderColor: "#0a172f", borderWidth: 1 },
        yAxisIndex: 1,
        label: { show: false },
      },
    ],
    dataZoom:
      months.length > 18
        ? [
            {
              type: "slider",
              start: 0,
              end: 100,
              bottom: 0,
              height: 14,
              handleStyle: { color: "#2cf7fe" },
              textStyle: { color: "#ccddee" },
            },
          ]
        : [],
  };
};

// 渲染图表
const renderChart = () => {
  if (!chartRef.value) return;
  const data = normalizedData.value;
  if (data.length === 0) {
    if (chartInstance) chartInstance.clear();
    return;
  }
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }
  chartInstance.setOption(getChartOption(data), true);
  chartInstance.resize();
};

// 监听数据变化
watch(
  () => props.stats,
  () => {
    nextTick(() => {
      renderChart();
    });
  },
  { deep: true, immediate: true }
);

// 监听加载状态变化，重新渲染
watch(
  () => props.loading,
  (newVal) => {
    if (!newVal) {
      nextTick(() => renderChart());
    }
  }
);

// 窗口大小适配
const handleResize = () => {
  if (chartInstance) chartInstance.resize();
};

watch(
  () => props.stats,
  (newVal) => {
    console.log("🟢 stats 更新:", newVal);
    console.log("🔹 normalizedData:", normalizedData.value);
  },
  { deep: true, immediate: true }
);

onMounted(() => {
  nextTick(() => {
    renderChart();
    if (chartRef.value) {
      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(chartRef.value);
      } else {
        window.addEventListener("resize", handleResize);
      }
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

<style scoped>
.monthly-trend-container {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
}
.trend-chart {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  min-width: 200px;
  min-height: 200px;
}
.loading-placeholder,
.empty-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccddee;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}
</style>
