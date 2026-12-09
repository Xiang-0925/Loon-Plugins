// 网易新闻 [Rewrite] jq 改写转脚本（2026-12-07）
// jq 改写在这台 Loon 上对网易经常不触发，改走 http-response 脚本。
// 覆盖原来 [Rewrite] 里的 6 条：
// 1. 顶部频道 topicsetList：删 直播(00340UUI) 和 易城live(04998P7J)
// 2. 配置 ft：底部栏删 video/discovery/community；我的页功能列表清空；活动横幅置空
// 3. 热搜词 hot-word：四个热搜列表清空
// 4. 分类页 tabList：bannerList 清空
// 5. 相关主题 relatedMotifList：recommendMotif 清空
// 6. 消息气泡 homeunreadbubble：bubbleList 清空
// 其余字段原样不动。
(function () {
  var url = $request.url || "";
  var body = $response.body || "";
  var data;
  try { data = JSON.parse(body); } catch (e) { $done({}); return; }

  if (url.indexOf("/nc-gateway/api/v1/topicset/ios/topicsetList") !== -1) {
    if (data && data.data && Array.isArray(data.data.tList)) {
      data.data.tList = data.data.tList.filter(function (t) {
        return t.topicid !== "00340UUI" && t.topicid !== "04998P7J";
      });
    }
  } else if (url.indexOf("/nc/gl/newsclient/ft") !== -1) {
    if (data && data.features && typeof data.features === "object") {
      var f = data.features;
      if (f.tab_setting && f.tab_setting.value) {
        try {
          var tab = JSON.parse(f.tab_setting.value);
          if (tab && Array.isArray(tab.tab)) {
            tab.tab = tab.tab.filter(function (t) {
              return t.id !== "video" && t.id !== "discovery" && t.id !== "community";
            });
            f.tab_setting.value = JSON.stringify(tab);
          }
        } catch (e) {}
      }
      if (f.mycenter_funclist_config && f.mycenter_funclist_config.value) {
        try {
          var func = JSON.parse(f.mycenter_funclist_config.value);
          if (func && typeof func === "object") {
            func.funcList = [];
            f.mycenter_funclist_config.value = JSON.stringify(func);
          }
        } catch (e) {}
      }
      if (f.pc_activity_banner_1) {
        f.pc_activity_banner_1.value = "{}";
      }
    }
  } else if (url.indexOf("/nc/api/v1/search/hot-word") !== -1) {
    if (data && data.data && typeof data.data === "object") {
      data.data.RollhotWordList = [];
      data.data.hotWordList = [];
      data.data.weiboHotWordList = [];
      data.data.hotWordAllSiteList = [];
      data.data.list = {};
    }
  } else if (url.indexOf("/nc-reader/api/v2/category/tabList") !== -1) {
    if (data && data.data && typeof data.data === "object") {
      data.data.bannerList = [];
    }
  } else if (url.indexOf("/nc-reader/api/v1/motif/action/relatedMotifList") !== -1) {
    if (data && data.data && typeof data.data === "object") {
      data.data.recommendMotif = [];
    }
  } else if (url.indexOf("/nc-notify/api/v1/notify/homeunreadbubble") !== -1) {
    if (data && data.data && typeof data.data === "object") {
      data.data.bubbleList = [];
    }
  } else {
    $done({});
    return;
  }

  $done({ body: JSON.stringify(data) });
})();
