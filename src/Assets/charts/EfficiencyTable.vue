<template>
  <div class="model-table-wrapper">
    <table class="model-table">
      <thead>
        <tr>
          <th>模型名称</th>
          <th>样本数</th>
          <th :title="'平均推理时间 (秒)'">
            <span class="abbr">MRT</span>
          </th>
          <th :title="'平均总 Tokens'">
            <span class="abbr">MTT</span>
          </th>
          <th :title="'平均每次报告成本 (美元)'">
            <span class="abbr">MCPR</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in tableData" :key="item.model">
          <td class="model-name">{{ item.model }}</td>
          <td>{{ item.sampleCount }}</td>
          <td>{{ item.mrt }}</td>
          <td>{{ item.mtt }}</td>
          <td>{{ item.mcpr }}</td>
        </tr>
        <tr v-if="tableData.length === 0">
          <td colspan="5" class="empty-placeholder">暂无模型效率数据</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { EfficiencyStats, EfficiencyData } from "../../typing/typing"; // 根据实际路径调整

const props = defineProps<{
  stats?: EfficiencyStats | null;
}>();

// 辅助函数：格式化数值
const formatNumber = (num: number): string => {
  if (num === undefined || num === null) return "—";
  return num.toLocaleString();
};

const formatSeconds = (seconds: number): string => {
  if (seconds === undefined || seconds === null) return "—";
  // 如果数值大于 100，判断为可能是毫秒，转换为秒
  let sec = seconds;
  if (sec > 100) sec = sec / 1000;
  return `${sec.toFixed(2)} s`;
};

const formatCost = (cost: number): string => {
  if (cost === undefined || cost === null) return "—";
  return `$${cost.toFixed(4)}`;
};

// 将 EfficiencyStats 对象转换为表格行数组
const tableData = computed(() => {
  if (!props.stats) return [];
  return Object.entries(props.stats)
    .map(([modelName, data]: [string, EfficiencyData]) => {
      const stats = data;
      return {
        model: modelName,
        sampleCount: stats.n ?? 0,
        mrt: formatSeconds(stats.reasoning_time?.mean),
        mtt: formatNumber(stats.total_tokens?.mean),
        mcpr: formatCost(stats.cost_per_report?.mean),
      };
    })
    .sort((a, b) => a.model.localeCompare(b.model)); // 按模型名排序
});
</script>

<style scoped>
.model-table-wrapper {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  /* 自定义滚动条（可选） */
  scrollbar-width: thin;
  scrollbar-color: #2cf7fe #0a172f;
}

.model-table {
  width: 100%;
  border-collapse: collapse;
  color: #ccddee;
  font-size: 13px;
  font-family: monospace;
}

.model-table thead {
  position: sticky;
  top: 0;
  background-color: #0a172f;
  z-index: 1;
}

.model-table th,
.model-table td {
  padding: 10px 8px;
  text-align: left;
  border-bottom: 1px solid rgba(100, 134, 236, 0.3);
}

.model-table th {
  font-weight: 500;
  color: #2cf7fe;
  background-color: #0a172f;
  border-bottom: 1px solid #2cf7fe;
}

.model-table td {
  font-weight: 400;
}

.model-name {
  font-weight: 500;
  color: #fff;
}

.abbr {
  cursor: help;
  border-bottom: 1px dotted #6586ec;
}

.empty-placeholder {
  text-align: center;
  padding: 20px;
  color: #888;
}

/* 悬浮行效果 */
.model-table tbody tr:hover td {
  background-color: rgba(44, 247, 254, 0.1);
}

/* 自定义滚动条 WebKit */
.model-table-wrapper::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.model-table-wrapper::-webkit-scrollbar-track {
  background: #0a172f;
}
.model-table-wrapper::-webkit-scrollbar-thumb {
  background: #6586ec;
  border-radius: 3px;
}
.model-table-wrapper::-webkit-scrollbar-thumb:hover {
  background: #2cf7fe;
}
</style>
