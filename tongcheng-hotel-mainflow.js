// 同程酒店 getNewMainFlowV2 改写：去掉截图里 4 处区域
// ① 顶部 4 张卡（酒店榜单/考研订房/酒店套餐/特价酒店）= primaryActionButtons
// ② V4 白金会员卡 + 积分行 = memberResources
// ③ 住5晚·送1晚 + 订房85折 + 免费早餐 = memberResources 内（与②同删）
// ④ 底部轮播横幅（含“考试订房 考后狂欢”广告）= bannerInfos
// 另清 bottomMiddleButton.configs（底部中间悬浮按钮）。
// 只在 primaryActionButtons.configViewList 里有“考研订房”或“酒店榜单”时
// 才删 primaryActionButtons 与 memberResources（确认是酒店主页，不是别的页）；
// bannerInfos 与 bottomMiddleButton 每次都清。
// 用脚本而不用 [Rewrite] jq：该接口回包是 gzip，插件的 jq 改写不生效。
// 已按 813 真实回包结构写（4 项进，primaryActionButtons 与 memberResources
// 删掉，bannerInfos 变 []）；861 的回包是 gzip/二进制读不出字段，
// 但接口与结构与 813 相同，需实测。
try {
  var obj = JSON.parse($response.body);
  var list = obj && obj.primaryActionButtons && obj.primaryActionButtons.configViewList;
  var isHotelHome = false;
  if (Array.isArray(list)) {
    for (var i = 0; i < list.length; i++) {
      var t = list[i] && list[i].title;
      if (t === "考研订房" || t === "酒店榜单") { isHotelHome = true; break; }
    }
  }
  if (isHotelHome) {
    delete obj.primaryActionButtons;
    delete obj.memberResources;
  }
  if (obj.bannerInfos) obj.bannerInfos = [];
  if (obj.bottomMiddleButton && obj.bottomMiddleButton.configs) obj.bottomMiddleButton.configs = [];
  $done({body: JSON.stringify(obj)});
} catch (e) {
  $done({});
}
