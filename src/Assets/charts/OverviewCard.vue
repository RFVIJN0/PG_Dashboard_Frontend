<template>
  <div class="overview-card">
    <div v-if="loading" class="loading-placeholder">加载中...</div>
    <div v-else-if="!data" class="empty-placeholder">暂无概览数据</div>
    <div v-else class="metrics-grid">
      <!-- 第一行：大数字 -->

      <!-- 第二行：核心检测指标 -->
      <div class="metric-row">
        <div class="metric-item">
          <div class="metric-value" :class="getRiskClass('malicious_predicted')">
            {{ formatNumber(data.malicious_predicted) }}
          </div>
          <div class="metric-label">预测恶意</div>
        </div>
        <div class="metric-item">
          <div class="metric-value" :class="getRiskClass('malicious_ground_truth')">
            {{ formatNumber(data.malicious_ground_truth) }}
          </div>
          <div class="metric-label">真实恶意</div>
        </div>
        <div class="metric-item">
          <div class="metric-value">{{ data.false_positive_cases }}</div>
          <div class="metric-label">假阳性案例</div>
        </div>
      </div>

      <!-- 第三行：性能指标 -->
      <div class="metric-row">
        <div class="metric-item">
          <div class="metric-value">{{ (data.precision * 100).toFixed(1) }}%</div>
          <div class="metric-label">精准率</div>
        </div>
        <div class="metric-item">
          <div class="metric-value">{{ (data.recall * 100).toFixed(1) }}%</div>
          <div class="metric-label">召回率</div>
        </div>
        <div class="metric-item">
          <div class="metric-value">{{ (data.f1_score * 100).toFixed(1) }}%</div>
          <div class="metric-label">F1 分数</div>
        </div>
      </div>

      <!-- 第四行：效率指标 -->
      <div class="metric-row">
        <div class="metric-item">
          <div class="metric-value">{{ formatNumber(data.avg_tokens_per_tx) }}</div>
          <div class="metric-label">平均 Tokens / 笔</div>
        </div>
        <div class="metric-item">
          <div class="metric-value">
            {{ data.avg_reasoning_time_sec?.toFixed(2) ?? "—" }} s
          </div>
          <div class="metric-label">平均推理时间</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { OverviewData } from "@/typing/typing";

const props = defineProps<{
  data?: OverviewData | null;
  loading?: boolean;
}>();

const formatNumber = (num?: number) => {
  if (num === undefined || num === null) return "—";
  return num.toLocaleString();
};

const getRiskClass = (field: "malicious_predicted" | "malicious_ground_truth") => {
  if (!props.data) return "";
  const predicted = props.data.malicious_predicted;
  const groundTruth = props.data.malicious_ground_truth;
  if (field === "malicious_predicted" && predicted > groundTruth) return "warning";
  if (field === "malicious_ground_truth" && groundTruth > predicted) return "warning";
  return "";
};
</script>

<style scoped>
.overview-card {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 12px;
  color: #ccddee;
}

.metrics-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metric-item.large {
  text-align: center;
  margin-bottom: 8px;
}
.metric-item.large .metric-value {
  font-size: 36px;
  font-weight: bold;
  color: #2cf7fe;
  line-height: 1.2;
}
.metric-item.large .metric-label {
  font-size: 14px;
  opacity: 0.8;
}

.metric-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.metric-item {
  flex: 1;
  text-align: center;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  padding: 8px 4px;
}
.metric-value {
  font-size: 20px;
  font-weight: 600;
  font-family: monospace;
}
.metric-value.warning {
  color: #f39c12;
}
.metric-label {
  font-size: 12px;
  margin-top: 4px;
  opacity: 0.7;
}

.loading-placeholder,
.empty-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #aaa;
}
</style>
