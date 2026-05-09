<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from "vue";
import axios from "axios";
import { Pie } from "vue-chartjs";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";

import type { TooltipItem } from "chart.js";
// import type {  } from "vue-chartjs"
import type {
  OverviewData,
  RiskLevels,
  TransactionLabel,
  RiskColormap,
  BarChartData,
} from "../../typing/typing";

// 注册 Chart.js 所需组件
ChartJS.register(ArcElement, Tooltip, Legend, Title);

// ------------------- 响应式数据 -------------------
const loading = ref<boolean>(true);
const error = ref<string | null>(null);
const stats = ref<OverviewData | undefined>(undefined);
const chartData = ref<BarChartData | undefined>(undefined);

// DOM 元素引用
const rootContainer = ref(null); // 组件根元素
const pieChartRef = ref(null); // Pie 组件实例

// 饼图正方形容器的尺寸 (像素)
const pieSize = ref(0);

// 固定的三个风险标签与颜色
const RISK_LABELS = ["LEGITIMATE", "SUSPICIOUS", "CRITICAL"];
const COLOR_MAP: RiskColormap = {
  LEGITIMATE: "#2ecc71",
  SUSPICIOUS: "#f1c40f",
  CRITICAL: "#e74c3c",
};

// 饼图样式 (动态宽高)
const pieSquareStyle = computed(() => ({
  width: `${pieSize.value}px`,
  height: `${pieSize.value}px`,
}));

// 是否有有效数据 (至少有一个类别 > 0)
const hasValidData = computed(() => {
  if (!chartData.value) return false;
  const dataset = chartData.value.datasets?.[0]?.data || [];
  return dataset.some((v) => v > 0);
});

// 饼图配置选项 (响应式 + 保持比例)
const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        font: { size: 13 },
        usePointStyle: true,
        padding: 20,
      },
    },
    tooltip: {
      callbacks: {
        label: (context: TooltipItem<"pie">) => {
          const label: string = context.label || "";
          const value: number = (context.raw as number) || 0;
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          return `${label}: ${value} 笔 (${percentage}%)`;
        },
      },
    },
  },
};

// ------------------- 辅助方法 -------------------

// 辅助方法：格式化百分比
const formatPercent = (value: number | undefined | null) => {
  if (value === undefined || value === null) return "—";
  return `${(value * 100).toFixed(2)}%`;
};

// 从 API 返回的 risk_level_breakdown 中提取三个目标类别的数量，缺失则补0
const extractRiskData = (breakdown: RiskLevels | undefined) => {
  if (!breakdown || typeof breakdown !== "object") {
    return [0, 0, 0];
  }
  return RISK_LABELS.map((label) => breakdown[label as TransactionLabel] ?? 0);
};

// ------------------- 数据获取 -------------------
const fetchData = async () => {
  loading.value = true;
  error.value = null;
  try {
    // 调用 API
    const response = await axios.get("http://localhost:8000/api/stats/overview");
    const data: OverviewData = response.data;

    // 保存原始统计信息（用于指标卡片展示）
    stats.value = { ...data };

    // 提取 risk_level_breakdown 数据
    const breakdown = data.risk_level_breakdown || {};
    const riskValues = extractRiskData(breakdown);

    // 配置饼图的背景颜色数组（顺序与 RISK_LABELS 一致）
    const backgroundColors = RISK_LABELS.map(
      (label) => COLOR_MAP[label as TransactionLabel]
    );

    // 构建 Chart.js 所需的数据结构
    chartData.value = {
      labels: RISK_LABELS,
      datasets: [
        {
          data: riskValues,
          backgroundColor: backgroundColors,
          borderWidth: 1,
          borderColor: "#fff",
          hoverOffset: 8,
        },
      ],
    };
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("API 请求失败:", err);
      error.value = err.message || "网络错误，无法获取统计数据";
    } else {
      console.error("API 请求失败:", err);
      error.value = "网络错误，无法获取统计数据";
    }
  } finally {
    loading.value = false;
  }
};

// ------------------- 根容器尺寸监听 & 饼图尺寸更新 -------------------
let resizeObserver: ResizeObserver | null = null;

const updatePieSize = () => {
  if (!rootContainer.value) return;
  const { clientWidth, clientHeight } = rootContainer.value;
  if (clientWidth > 0 && clientHeight > 0) {
    const newSize = Math.min(clientWidth, clientHeight) * 0.9;
    pieSize.value = Math.floor(newSize);
  }
};

// 尺寸变化后，提醒 Chart.js 实例重新适应
const triggerChartResize = () => {
  // 等待 DOM 更新完成后再调用 chart 的 resize 方法
  nextTick(() => {
    const chartInstance = pieChartRef.value?.chart;
    if (chartInstance && typeof chartInstance.resize === "function") {
      chartInstance.resize();
    }
  });
};

// 监听 pieSize 变化，当尺寸改变时强制饼图重新适配
watch(pieSize, () => {
  triggerChartResize();
});

onMounted(() => {
  // 首次获取数据
  fetchData();

  // 初始化 ResizeObserver 监听根容器尺寸变化
  if (window.ResizeObserver && rootContainer.value) {
    resizeObserver = new ResizeObserver(() => {
      updatePieSize();
    });
    resizeObserver.observe(rootContainer.value);
  } else {
    // 降级方案：监听窗口 resize 事件
    window.addEventListener("resize", updatePieSize);
  }

  // 立即计算一次尺寸
  updatePieSize();
});

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  } else {
    window.removeEventListener("resize", updatePieSize);
  }
});
</script>

<template>
  <div class="dashboard-container">
    <div class="card">
      <!-- 加载状态 -->
      <div v-if="loading" class="status-message loading">
        <div class="spinner"></div>
        <span>正在加载风险数据...</span>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="status-message error">
        ⚠️ 数据加载失败: {{ error }}
        <button @click="fetchData" class="retry-btn">重试</button>
      </div>

      <!-- 数据展示区 -->
      <div v-else>
        <!-- 饼图区域 -->
        <div class="chart-container">
          <div class="chart-wrapper" v-if="chartData && hasValidData">
            <Pie :data="chartData" :options="chartOptions" />
          </div>
          <div v-else class="no-data-message">
            📭 没有有效的风险等级数据 (所有类别均为0)
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 根容器：填满父级 (100% 宽高) 、弹性列布局 */
.piechart-root {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: inherit;
  overflow-y: auto; /* 当内容过多时允许滚动 */
  padding: 20px 24px 24px 24px;
  box-sizing: border-box;
}

.title {
  font-size: 1.6rem;
  font-weight: 600;
  margin: 0 0 20px 0;
  color: #1e2a3a;
  border-left: 6px solid #3498db;
  padding-left: 18px;
  flex-shrink: 0;
}

/* 饼图区域：弹性占据剩余空间，用于居中放置正方形饼图 */
.pie-area {
  flex: 1 1 auto;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 0; /* 避免flex溢出 */
  margin: 12px 0;
}

/* 正方形饼图容器 — 宽高由 JS 动态控制 */
.pie-square {
  background: #fefefe;
  border-radius: 24px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.1s ease;
}

/* 指标卡片网格 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 14px;
  margin-top: 20px;
  flex-shrink: 0;
}

.metric-card {
  background: #f8fafc;
  border-radius: 20px;
  padding: 12px 8px;
  text-align: center;
  border: 1px solid #eef2f6;
  transition: 0.2s;
}
.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.08);
}

.metric-label {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #5a6e7c;
  margin-bottom: 6px;
}
.metric-value {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1f2d3d;
}

/* 状态提示 */
.status-message {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: #fff;
  border-radius: 28px;
}

.loading .spinner {
  width: 44px;
  height: 44px;
  border: 4px solid #e2e8f0;
  border-top-color: #3498db;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.error {
  color: #c0392b;
  background: #fff5f5;
}
.retry-btn {
  background: #3498db;
  border: none;
  color: white;
  padding: 6px 20px;
  border-radius: 40px;
  cursor: pointer;
}
.no-data-message {
  text-align: center;
  padding: 32px;
  color: #7f8c8d;
}
</style>
