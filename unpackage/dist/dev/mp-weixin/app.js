"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const store_index = require("./store/index.js");
const services_api = require("./services/api.js");
if (!Math) {
  "./pages/login/login.js";
  "./pages/home/home.js";
  "./pages/styleTest/styleTest.js";
  "./pages/tryon/tryon.js";
  "./pages/wardrobe/wardrobe.js";
  "./pages/upload/upload.js";
  "./pages/profile/profile.js";
  "./pages/settings/settings.js";
  "./pages/outfitDetail/outfitDetail.js";
  "./pages/wardrobeStats/wardrobeStats.js";
  "./pages/admin/admin.js";
  "./pages/test/test.js";
}
const _sfc_main = {
  onLaunch: function() {
    common_vendor.index.__f__("log", "at App.vue:4", "App Launch - DressCode小程序");
    if (common_vendor.wx$1 && common_vendor.wx$1.cloud) {
      common_vendor.wx$1.cloud.init({
        env: "dresscode-prod-8gqnvljx8c294b92",
        traceUser: true
      });
      common_vendor.index.__f__("log", "at App.vue:12", "云开发初始化完成，环境ID:", "dresscode-prod-8gqnvljx8c294b92");
    }
    this.$api.setMockMode(true);
    this.initApp();
  },
  onShow: function() {
    common_vendor.index.__f__("log", "at App.vue:23", "App Show");
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:26", "App Hide");
  },
  methods: {
    initApp() {
      try {
        this.$store.dispatch("user/restoreLoginState");
        this.$store.dispatch("settings/restoreSettings");
        this.$store.dispatch("outfit/restoreFavorites");
        this.$store.dispatch("wardrobe/restoreWardrobe");
        common_vendor.index.__f__("log", "at App.vue:44", "应用初始化完成");
      } catch (e) {
        common_vendor.index.__f__("error", "at App.vue:46", "初始化数据失败:", e);
      }
    }
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  app.config.globalProperties.$store = store_index.store;
  app.config.globalProperties.$api = services_api.api;
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
