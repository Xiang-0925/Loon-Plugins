// 滴滴打车首页：删 xp-card-01 整个推广卡片区（截图里全部模块）
// 目标：api-hk.udache.com/gulfstream/porsche/v1/dache_homepage_layout
// 删：data.instances["xp-card-01"]（含 6 项：首单7.5折横幅、重庆专属特权/惊喜券、
//     V2会员7项权益、省钱套餐/甄选拼团、勾选出租车/邀好友轮播、证照信息）
//     并从 data.layout.order 里去掉 xp-card-01
// 留：其余实例（打车主卡、订单容器、核心图标、金刚位、沟通卡、头部、会员入口、反馈）
var obj = JSON.parse($response.body);
try {
  var inst = obj && obj.data && obj.data.instances;
  if (inst) { delete inst["xp-card-01"]; }
  var order = obj && obj.data && obj.data.layout && obj.data.layout.order;
  if (order && order.length) {
    obj.data.layout.order = order.filter(function (k) { return k !== 'xp-card-01'; });
  }
} catch (e) {}
$done({body: JSON.stringify(obj)});
