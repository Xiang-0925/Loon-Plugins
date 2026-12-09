// 滴滴货运首页：删推广瓷片区与底部横幅，保留金刚位快捷入口
// 目标：freight.xiaojukeji.com/gateway?api=freight.d.core.multiDisplayV2
// 删（截图里的整块推广区）：
//   freight_home_porcelain_carousel_v3_1/2/3（轮播瓷片：搬家85折/有人车大促/顶导左瓷片）
//   freight_home_porcelain_fixed_v3_1（省钱中心/优惠券包）
//   freight_home_porcelain_fixed_v3_2（大促充值兜底/特惠充值）
//   freight_home_low_banner_v3_1（底部banner）
// 留：freight_jingangwei_v3（金刚位：滴滴搬家/企业用车/成为司机/快送跑腿/滴滴宠物/帮个忙）
//     freight_jingang_guidebubble_v3、596_home_bottom_feedback、new_homepage_service_info
var obj = JSON.parse($response.body);
try {
  var rp = obj && obj.data && obj.data.resourcePositions;
  if (rp) {
    delete rp.freight_home_porcelain_carousel_v3_1;
    delete rp.freight_home_porcelain_carousel_v3_2;
    delete rp.freight_home_porcelain_carousel_v3_3;
    delete rp.freight_home_porcelain_fixed_v3_1;
    delete rp.freight_home_porcelain_fixed_v3_2;
    delete rp.freight_home_low_banner_v3_1;
  }
} catch (e) {}
$done({body: JSON.stringify(obj)});
