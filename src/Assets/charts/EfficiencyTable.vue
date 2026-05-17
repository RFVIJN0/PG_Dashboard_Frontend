<template>
  <div class="model-table-wrapper">
    <table class="model-table">
      <thead>
        <tr>
          <th>模型名称</th>
          <th title="样本数">
            <span>n.Sams</span>
          </th>
          <!-- <th>样本数</th> -->
          <th title="平均推理时间 (秒)">
            <span class="abbr">MRT/s</span>
          </th>
          <th title="平均总 Tokens">
            <span class="abbr">MTT</span>
          </th>
          <th title="平均每次报告成本 (美元)">
            <span class="abbr">MCPR</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in tableData" :key="item.model">
          <td class="model-name">{{ item.model }}</td>
          <td class="number-cell">{{ item.sampleCount }}</td>
          <td class="decimal-cell">{{ item.mrt }}</td>
          <td class="number-cell">{{ item.mtt }}</td>
          <td class="money-cell">{{ item.mcpr }}</td>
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
import type { EfficiencyStats, EfficiencyData } from "@/typing/typing";

const props = defineProps<{
  stats?: EfficiencyStats | null;
}>();

// 格式化 MRT：保留两位小数，不添加单位
const formatMRT = (seconds: number): string => {
  if (seconds === undefined || seconds === null) return "—";
  let sec = seconds;
  if (sec > 100) sec = sec / 1000; // 毫秒转秒
  return sec.toFixed(2);
};

// 格式化 MTT：整数千位分隔
const formatMTT = (tokens: number): string => {
  if (tokens === undefined || tokens === null) return "—";
  return tokens.toLocaleString();
};

// 格式化 MCPR：美元符号 + 四位小数
const formatMCPR = (cost: number): string => {
  if (cost === undefined || cost === null) return "—";
  return `$${cost.toFixed(4)}`;
};

const tableData = computed(() => {
  if (!props.stats) return [];
  return Object.entries(props.stats).map(
    ([modelName, data]: [string, EfficiencyData]) => ({
      model: modelName,
      sampleCount: data.n ?? 0,
      mrt: formatMRT(data.reasoning_time?.mean),
      mtt: formatMTT(data.total_tokens?.mean),
      mcpr: formatMCPR(data.cost_per_report?.mean),
    })
  );
});
</script>

<style scoped>
.model-table-wrapper {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #2cf7fe #0a172f;
}

.model-table {
  width: 100%;
  border-collapse: collapse;
  color: #ccddee;
  font-size: 10px;
  font-family: "Fira Mono", "Courier New", monospace; /* 等宽字体有助于数字对齐 */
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
  border-bottom: 1px solid rgba(100, 134, 236, 0.3);
}

.model-table th {
  font-weight: 500;
  color: #2cf7fe;
  background-color: #0a172f;
  border-bottom: 1px solid #2cf7fe;
  text-align: left; /* 默认左对齐，后面单独覆盖 */
}

/* 列对齐规则 */
.model-table th:nth-child(1),
.model-table td:nth-child(1) {
  text-align: left; /* 模型名称 */
}

.model-table th:nth-child(2),
.model-table td:nth-child(2) {
  text-align: right; /* 样本数 */
}

.model-table th:nth-child(3),
.model-table td:nth-child(3) {
  text-align: right; /* MRT 小数右对齐 */
}

.model-table th:nth-child(4),
.model-table td:nth-child(4) {
  text-align: right; /* MTT 整数右对齐 */
}

.model-table th:nth-child(5),
.model-table td:nth-child(5) {
  text-align: right; /* MCPR 金额右对齐 */
}

/* 数字单元格：使用等宽数字特性 */
.number-cell,
.decimal-cell,
.money-cell {
  font-variant-numeric: tabular-nums;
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
