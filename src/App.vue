<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import axios, { AxiosError } from "axios";
import FullScreen from "./Assets/icons/FullScreen.vue";
import UnFullScreen from "./Assets/icons/UnFullScreen.vue";
import Block0 from "./Assets/blocks/Block0.vue";

import PieChart from "./Assets/charts/piechart.vue";
import EfficiencyTable from "./Assets/charts/EfficiencyTable.vue";
import MonthlyTrendChart from "./Assets/charts/MonthlyTrendChart.vue";
import OverviewCard from "./Assets/charts/OverviewCard.vue";
import FPCasesTable from "./Assets/charts/FPCasesTable.vue";

import type {
  OverviewData,
  MonthlyStats,
  EfficiencyStats,
  TransactionsStats,
  FPCasesStats,
  TransactionDetails,
  Case,
} from "./typing/typing"; // 根据实际路径调整

// API 基础配置
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const API_DICT = {
  transaction: "/api/transactions",
  transaction_detail: "/api/transactions/{tx_hash}",
  overview: "/api/stats/overview",
  monthly: "/api/stats/monthly",
  efficiency: "/api/stats/efficiency",
  fp_cases: "/api/fp_cases",
};

// 数据状态
const overviewData = ref<OverviewData | null>(null);
const monthlyData = ref<MonthlyStats | null>(null);
const efficiencyData = ref<EfficiencyStats | null>(null);
const transactionsData = ref<TransactionsStats | null>(null);
const fpCasesData = ref<FPCasesStats | null>(null);
const transactionDetail = ref<TransactionDetails | null>(null); // 如需详情

// 加载状态（可按需细化）
const loading = ref({
  overview: false,
  monthly: false,
  efficiency: false,
  transactions: false,
  fpCases: false,
});

const error = ref<string | null>(null);

// 全屏逻辑
const isFullscreen = ref(false);
const toggleFullscreen = async () => {
  try {
    if (!isFullscreen.value) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) {
    console.error("全屏操作失败:", err);
  }
};
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement;
};

const fetchApi = async <T>(url: string, errorMsg: string): Promise<T | null> => {
  try {
    const response = await axios.get<T>(`${BASE_URL}${url}`);
    return response.data;
  } catch (err) {
    const axiosErr = err as AxiosError;
    console.error(`${errorMsg}:`, axiosErr.message);
    error.value = `${errorMsg} - ${axiosErr.message}`;
    return null;
  }
};

// 获取概览统计
const fetchOverview = async () => {
  loading.value.overview = true;
  const data = await fetchApi<OverviewData>(API_DICT.overview, "获取概览数据失败");
  overviewData.value = data;
  loading.value.overview = false;
};

// 获取月度统计
const fetchMonthly = async () => {
  loading.value.monthly = true;
  const data = await fetchApi<MonthlyStats>(API_DICT.monthly, "获取月度数据失败");
  monthlyData.value = data;
  loading.value.monthly = false;
};

// 获取模型效率数据
const fetchEfficiency = async () => {
  loading.value.efficiency = true;
  const data = await fetchApi<EfficiencyStats>(API_DICT.efficiency, "获取效率数据失败");
  efficiencyData.value = data;
  loading.value.efficiency = false;
};

// 获取交易列表（支持分页和过滤，这里默认第一页）
const fetchTransactions = async (page = 1, pageSize = 20, riskLevel?: string) => {
  loading.value.transactions = true;
  let url = `${API_DICT.transaction}?page=${page}&page_size=${pageSize}`;
  if (riskLevel) url += `&risk_level=${riskLevel}`;
  const data = await fetchApi<TransactionsStats>(url, "获取交易列表失败");
  transactionsData.value = data;
  loading.value.transactions = false;
};

// 获取误报案例（假阳性）
const fetchFPCases = async () => {
  loading.value.fpCases = true;
  const data = await fetchApi<FPCasesStats>(API_DICT.fp_cases, "获取误报案例失败");
  fpCasesData.value = data;
  loading.value.fpCases = false;
};

// 获取单个交易详情（需要 tx_hash）
const fetchTransactionDetail = async (txHash: string) => {
  const url = API_DICT.transaction_detail.replace("{tx_hash}", txHash);
  const data = await fetchApi<TransactionDetails>(url, `获取交易详情 ${txHash} 失败`);
  transactionDetail.value = data;
};

// 在 onMounted 中添加键盘事件监听
const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === "F11") {
    e.preventDefault(); // 阻止浏览器默认全屏
    toggleFullscreen(); // 使用自定义全屏 API
  }
};

onMounted(() => {
  document.addEventListener("fullscreenchange", handleFullscreenChange);
  window.addEventListener("keydown", handleKeydown); // 新增

  // 并行加载所有非详情接口
  Promise.all([
    fetchOverview(),
    fetchMonthly(),
    fetchEfficiency(),
    fetchTransactions(1, 10), // 只拿前10条预览
    fetchFPCases(),
  ]).catch((err) => console.error("初始数据加载失败:", err));
});

onUnmounted(() => {
  document.removeEventListener("fullscreenchange", handleFullscreenChange);
  window.removeEventListener("keydown", handleKeydown); // 清理
});
</script>

<template>
  <div class="main">
    <!-- 全局错误提示 -->
    <div v-if="error" class="error-toast">{{ error }}</div>

    <header>
      <div class="header_fill buttongroup" id="HeaderLeft">
        <button class="round-edged">返回主页</button>
      </div>
      <div class="header_fill titlename">PermitGuard</div>
      <div class="header_fill buttongroup" id="HeaderRight">
        <button class="icon-btn" @click="toggleFullscreen" aria-label="全屏模式">
          <FullScreen v-if="!isFullscreen" :size="30" fill="currentColor" />
          <UnFullScreen v-else :size="30" fill="currentColor" />
          <span class="tooltip">{{ isFullscreen ? "退出全屏" : "全屏" }}</span>
        </button>
      </div>
    </header>

    <div class="content">
      <div class="body_fill"></div>
      <div class="body_main">
        <!-- 左列 -->
        <div class="col" id="LeftCol">
          <Block0 style="height: 30%">
            <div class="chart-placeholder">
              <OverviewCard :data="overviewData" :loading="loading.overview" />
            </div>
          </Block0>
          <Block0 style="height: 40%">
            <div class="chart-placeholder">
              <div v-if="!loading.overview" class="block_title">风险等级分布</div>
              <div class="block_content">
                <PieChart
                  :data="overviewData?.risk_level_breakdown"
                  :loading="loading.overview"
                />
              </div>
            </div>
          </Block0>
          <Block0 style="height: 30%">
            <div class="chart-placeholder">效率指标</div>
          </Block0>
        </div>

        <!-- 中列 -->
        <div class="col" id="MiddCol">
          <Block0 style="height: 65%">
            <div class="chart-placeholder">总表</div>
          </Block0>
          <Block0 style="height: 35%">
            <div class="chart-placeholder">
              <div class="block_title">许可交易月度趋势</div>
              <div class="block_content">
                <MonthlyTrendChart :stats="monthlyData" :loading="loading.monthly" />
              </div>
            </div>
          </Block0>
        </div>

        <!-- 右列 -->
        <div class="col" id="RightCol">
          <Block0 style="height: 30%">
            <div class="chart-placeholder">
              <div class="block_title">模型对比</div>
              <div class="block_content">
                <EfficiencyTable :stats="efficiencyData" />
              </div>
            </div>
          </Block0>
          <Block0 style="height: 40%">
            <div class="chart-placeholder">实时交易流</div>
          </Block0>
          <Block0 style="height: 30%">
            <div class="chart-placeholder">
              <div class="block_title">误报案例列表</div>
              <div class="block_content">
                <FPCasesTable :stats="fpCasesData" />
              </div>
            </div>
          </Block0>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
* {
  transition-duration: 0.2s;
}

@font-face {
  font-family: "Futuristic";
  src: url("./Assets/fonts/FZZhengHeiS-DB-GB.ttf") format("truetype");
  font-weight: normal;
  font-style: normal;
}

/* 使用固定高度（px）替代 rem，避免 rem 基准变化带来的错乱 */
header {
  position: absolute;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 5rem; /* 固定高度 */
  font-family: "Futuristic", sans-serif;
  font-size: 18px;
  font-weight: 300;
  color: #fff;
  background: url("./Assets/pictures/header.png") no-repeat center / 100% 100%;
  user-select: none;
  padding: 0 16px;
}

header .titlename {
  font-family: "Futuristic", sans-serif;
  font-size: 24px;
  font-weight: 300;
  color: #fff;
}

/* 按钮组 */
.buttongroup {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-content: space-between;
}

/* 按钮组 */
#HeaderLeft,
#HeaderRight {
  align-self: flex-start;
  margin: 0.8rem;
}

/* 左区域：内容左对齐 */
#HeaderLeft {
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
}

/* 右区域：内容右对齐 */
#HeaderRight {
  display: flex;
  justify-content: flex-start;
  align-items: flex-end;
}

.round-edged {
  color: #cdfcff;
  background-color: transparent;
  border: 1px solid #cdfcff;
  border-radius: 6px;
  padding: 4px 12px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}
.round-edged:hover {
  color: #4ed6dd;
  border-color: #4ed6dd;
}

.icon-btn {
  position: relative;
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.icon-btn:hover {
  color: #4ed6dd;
}
.icon-btn .tooltip {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-top: 8px;
  background-color: rgba(0, 0, 0, 0.75);
  color: #fff;
  font-size: 12px;
  font-family: sans-serif;
  padding: 4px 8px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s;
  z-index: 10;
}
.icon-btn:hover .tooltip {
  opacity: 1;
}

.content {
  height: 100vh;
  width: 100vw;
  background-color: #0a172f;
  overflow-y: auto;
}

.body_fill {
  height: 60px; /* 与 header 高度一致，占据顶部空间 */
}

.body_main {
  height: calc(100vh - 60px);
  width: 100%;
  display: flex;
  gap: 12px;
  padding: 12px;
}

.col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0; /* 关键：允许 flex 子项收缩 */
}

#LeftCol,
#RightCol {
  flex: 2;
}
#MiddCol {
  flex: 5;
}

/* 临时占位样式 */
.chart-placeholder {
  color: #ccddee;
  font-size: 14px;
  padding: 12px;
  height: 100%;
  /* display: flex; */
  align-items: center;
  justify-content: center;
  /* background: rgba(255,255,255,0.05); */
  border-radius: 8px;
}

.block_title {
  width: 100%;
  height: 15%;
}

.block_content {
  width: 100%;
  height: 85%;
}

.error-toast {
  position: fixed;
  top: 70px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 0, 0, 0.8);
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  z-index: 1000;
  font-size: 14px;
}
</style>
