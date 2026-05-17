<template>
  <div class="fp-table-wrapper">
    <div class="table-header-info">共 {{ total }} 个误报案例</div>
    <div class="table-scroll">
      <table class="fp-table">
        <thead>
          <tr>
            <th>交易哈希</th>
            <th>时间</th>
            <th>代币</th>
            <th>预测风险</th>
            <th>真实标签</th>
            <th>金额 (USD)</th>
            <th>推理时间 (s)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in tableData" :key="item.txHash">
            <td class="tx-hash" :title="item.txHash">{{ item.shortTxHash }}</td>
            <td class="time">{{ item.time }}</td>
            <td class="token">{{ item.tokenSymbol }}</td>
            <td>
              <span :class="['risk-badge', getRiskClass(item.predictedRisk)]">
                {{ formatRiskLabel(item.predictedRisk) }}
              </span>
            </td>
            <td>
              <span :class="['risk-badge', getRiskClass(item.groundTruth)]">
                {{ formatRiskLabel(item.groundTruth) }}
              </span>
            </td>
            <td class="amount">{{ item.usdAmount }}</td>
            <td class="reasoning-time">{{ item.reasoningTime }}</td>
          </tr>
          <tr v-if="tableData.length === 0">
            <td colspan="7" class="empty-placeholder">暂无误报案例数据</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { FPCasesStats, Case, TransactionLabel } from "@/typing/typing";

const props = defineProps<{
  stats?: FPCasesStats | null;
}>();

// 将风险等级统一转换为字符串并标准化（用于 CSS 类名）
const getRiskClass = (risk: any): string => {
  if (risk === undefined || risk === null) return "unknown";
  const str = String(risk).toLowerCase();
  if (str === "legitimate" || str === "0") return "legitimate";
  if (str === "suspicious" || str === "1") return "suspicious";
  if (str === "critical" || str === "2") return "critical";
  return "unknown";
};

// 格式化显示文本（将数字或英文转为中文）
const formatRiskLabel = (risk: any): string => {
  if (risk === undefined || risk === null) return "未知";
  const str = String(risk).toLowerCase();
  if (str === "legitimate" || str === "0") return "正常";
  if (str === "suspicious" || str === "1") return "可疑";
  if (str === "critical" || str === "2") return "严重风险";
  return str;
};

// 格式化时间戳（Unix 秒，若为毫秒则自动识别）
const formatTime = (timestamp: number): string => {
  if (!timestamp) return "—";
  const date = new Date(timestamp > 1e12 ? timestamp : timestamp * 1000);
  return date
    .toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    .replace(/\//g, "-");
};

// 截断哈希：前6位 + ... + 后4位
const shortenHash = (hash: string): string => {
  if (!hash || hash.length <= 12) return hash || "";
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
};

// 格式化金额：保留两位小数，千位分隔，加美元符号
const formatUsd = (value: string): string => {
  if (!value) return "—";
  const num = parseFloat(value.replace("$", ""));
  if (isNaN(num)) return value;
  return `$${num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// 格式化推理时间：秒，保留两位小数（自动识别毫秒）
const formatReasoningTime = (ms?: number): string => {
  if (ms === undefined || ms === null) return "—";
  let seconds = ms;
  if (seconds > 100) seconds = seconds / 1000;
  return `${seconds.toFixed(2)}`;
};

// 优先取 transfer_usd_value，否则取 permit_usd_value
const getUsdValue = (item: Case): string => {
  return item.transfer_usd_value || item.permit_usd_value || "";
};

const tableData = computed(() => {
  if (!props.stats?.items) return [];
  return props.stats.items.map((item: Case) => ({
    txHash: item.tx_hash,
    shortTxHash: shortenHash(item.tx_hash),
    time: formatTime(item.timestamp),
    tokenSymbol: item.token_symbol || "—",
    predictedRisk: item.extracted_risk_level,
    groundTruth: item.ground_truth_label,
    usdAmount: formatUsd(getUsdValue(item)),
    reasoningTime: formatReasoningTime(item.reasoning_time),
  }));
});

const total = computed(() => props.stats?.total ?? 0);
</script>

<style scoped>
.fp-table-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
}

.table-header-info {
  padding: 6px 8px;
  font-size: 12px;
  color: #2cf7fe;
  background-color: #0a172f;
  border-bottom: 1px solid #2cf7fe;
  flex-shrink: 0;
}

.table-scroll {
  flex: 1;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #2cf7fe #0a172f;
}

.fp-table {
  width: 100%;
  border-collapse: collapse;
  color: #ccddee;
  font-size: 12px;
  font-family: "Fira Mono", "Courier New", monospace;
}

.fp-table thead {
  position: sticky;
  top: 0;
  background-color: #0a172f;
  z-index: 1;
}

.fp-table th,
.fp-table td {
  padding: 8px 6px;
  border-bottom: 1px solid rgba(100, 134, 236, 0.3);
  text-align: left;
}

.fp-table th {
  font-weight: 500;
  color: #2cf7fe;
  background-color: #0a172f;
  border-bottom: 1px solid #2cf7fe;
}

/* 对齐优化 */
.fp-table td:nth-child(6),
.fp-table td:nth-child(7) {
  text-align: right;
}
.fp-table th:nth-child(6),
.fp-table th:nth-child(7) {
  text-align: right;
}

/* 交易哈希列允许截断 */
.tx-hash {
  font-family: monospace;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 风险等级徽章 */
.risk-badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-align: center;
  min-width: 70px;
}
.risk-badge.legitimate {
  background-color: rgba(46, 204, 113, 0.2);
  color: #2ecc71;
  border: 1px solid #2ecc71;
}
.risk-badge.suspicious {
  background-color: rgba(243, 156, 18, 0.2);
  color: #f39c12;
  border: 1px solid #f39c12;
}
.risk-badge.critical {
  background-color: rgba(231, 76, 60, 0.2);
  color: #e74c3c;
  border: 1px solid #e74c3c;
}
.risk-badge.unknown {
  background-color: rgba(128, 128, 128, 0.2);
  color: #aaa;
  border: 1px solid #aaa;
}

.amount,
.reasoning-time {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.empty-placeholder {
  text-align: center;
  padding: 20px;
  color: #888;
}

/* 行悬浮效果 */
.fp-table tbody tr:hover td {
  background-color: rgba(44, 247, 254, 0.1);
}

/* 滚动条样式 */
.table-scroll::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.table-scroll::-webkit-scrollbar-track {
  background: #0a172f;
}
.table-scroll::-webkit-scrollbar-thumb {
  background: #6586ec;
  border-radius: 3px;
}
.table-scroll::-webkit-scrollbar-thumb:hover {
  background: #2cf7fe;
}
</style>
