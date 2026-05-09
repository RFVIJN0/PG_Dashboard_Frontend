<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import FullScreen from "./Assets/icons/FullScreen.vue";
import UnFullScreen from "./Assets/icons/UnFullScreen.vue";
import Block0 from "./Assets/blocks/Block0.vue";
import axios, { AxiosError } from "axios";

// import PieChart from "./Assets/charts/piechart.vue";

const BASE_URL = "http://localhost:8000";
const API_DICT = {
  transaction: "/api/transactions",
  transaction_detail: "/api/transactions/{tx_hash}",
  overview: "/api/stats/overview",
  monthly: "/api/stats/monthly",
  efficiency: "/api/stats/efficiency",
  fp_cases: "/api/fp_cases",
};

// ****************
// FULLSCREEN
// ****************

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

onMounted(() => {
  document.addEventListener("fullscreenchange", handleFullscreenChange);
});

onUnmounted(() => {
  document.removeEventListener("fullscreenchange", handleFullscreenChange);
});
</script>

<template>
  <div class="main">
    <header>
      <div class="header_fill buttongroup" id="HeaderLeft">
        <button class="round-edged">返回主页</button>
      </div>
      <div class="header_fill titlename">PermitGuard</div>
      <div class="header_fill buttongroup" id="HeaderRight">
        <button class="icon-btn" @click="toggleFullscreen">
          <FullScreen v-if="!isFullscreen" :size="30" fill="currentColor" />
          <UnFullScreen v-else :size="30" fill="currentColor" />
          <span class="tooltip">{{ isFullscreen ? "退出全屏" : "全屏" }}</span>
        </button>
      </div>
    </header>

    <div class="content">
      <div class="body_fill"></div>
      <div class="body_main">
        <div class="col" id="LeftCol">
          <Block0 style="height: 30%">
            <div class="">
              <!-- <div id="pie-chart"><PieChart /></div> -->
            </div>
          </Block0>
          <Block0 style="height: 40%">
            <div class=""></div>
          </Block0>
          <Block0 style="height: 30%"
            ><div class="" style="color: aliceblue; font-size: 10px">ewrfhbn</div></Block0
          >
        </div>
        <div class="col" id="MiddCol">
          <Block0 style="height: 65%">
            <!-- <div style="font-size: 0.5rem; color: white">{{ overviewData }}</div> -->
          </Block0>
          <Block0 style="height: 35%"></Block0>
        </div>
        <div class="col" id="RightCol">
          <Block0 style="height: 30%"></Block0>
          <Block0 style="height: 40%"></Block0>
          <Block0 style="height: 30%"></Block0>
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
  src: url("./Assets/fonts/FZZhengHeiS-DB-GB.ttf"), format("ttf");
  font-weight: normal;
  font-style: normal;
}

header {
  position: absolute;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100vw;
  height: 1rem;
  font-family: "Futuristic", sans-serif;
  font-size: 0.3rem;
  font-weight: 300;
  color: #fff;
  background: url("./Assets/pictures/header.png");
  background-repeat: no-repeat;
  background-size: 100% 1rem;
  user-select: none;
}

/* 标题 */
header .titlename {
  font-family: "Futuristic", sans-serif;
  font-size: 0.3rem;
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
  margin: 0.15rem;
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

/* 圆角按钮 */
.buttongroup .round-edged {
  color: #cdfcff;
  background-color: rgba(0, 0, 0, 0);
  border: 1px solid #cdfcff;
  border-radius: 0.15rem;
  padding: 0.03rem 0.1rem;
  font-size: 0.14rem;
}

.round-edged:hover {
  color: #4ed6dd;
  border-color: #4ed6dd;
}

.round-edged:active {
  color: #38989e;
  border-color: #38989e;
  transition-duration: 0.1s;
}

/* 图标按钮 */
.buttongroup .icon-btn {
  background-color: rgba(0, 0, 0, 0);
  border: none;
  height: 0.3rem;
  color: #fff; /* 默认图标颜色 */
  cursor: pointer;
  transition: color 0.2s; /* 平滑过渡 */
}

/* 通用悬停变色（所有 .icon-btn 均生效） */
.buttongroup .icon-btn:hover {
  color: #4ed6dd;
}

/* 图标按钮容器需为相对定位，以便 tooltip 相对于按钮定位 */
.buttongroup .icon-btn {
  position: relative; /* 新增 */
  background-color: rgba(0, 0, 0, 0);
  border: none;
  height: 0.3rem;
  color: #fff;
  cursor: pointer;
  transition: color 0.2s;
}

/* tooltip 默认隐藏 */
.icon-btn .tooltip {
  position: absolute;
  top: calc(100% + 8px); /* 显示在按钮下方，留出 8px 间距 */
  left: 45%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.75);
  color: #fff;
  font-size: 0.12rem;
  font-family: sans-serif;
  padding: 4px 8px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none; /* 让 tooltip 不干扰鼠标事件 */
  opacity: 0;
  transition: opacity 0.2s;
  z-index: 10;
}

/* 悬停时显示 tooltip */
.icon-btn:hover .tooltip {
  opacity: 1;
}

.content {
  height: 100vh;
  width: 100vw;
  background-color: #0a172f;
  /* background: linear-gradient(rgba(0, 0, 0, 1), rgba(0, 0, 0, 0)),
    url("./Assets/pictures/background.png");
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover; */
  user-select: none;
}

.body_fill {
  height: 1rem;
}

.body_main {
  height: calc(100vh - 1rem);
  width: 100vw;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-direction: row;
}

.col {
  /* border: #fff solid 1px; */
  margin: 0.05rem;
  height: calc(100vh - 1rem - 0.1rem);
}

#LeftCol,
#RightCol {
  flex: 2;
}
#MiddCol {
  flex: 5;
}
</style>
