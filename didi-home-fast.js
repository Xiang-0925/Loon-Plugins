// 滴滴首页 fast：删 5 个推广模块（顶部横幅也删）
// 目标：conf-hk.diditaxi.com.cn/homepage/v1/other/fast
// 删：homedown_banner（顶部两张推广卡：送22元支付立减券包/宠物打车减10元）、
//     homedown_car_rental（靠谱租车）、homedown_chartered_car（省心包车）、
//     homedown_hotel（滴滴酒店）、homedown_airticket（滴滴机票）
// 留：order_cards/disorder_cards 其余部分（导航、扫码等）
var obj = JSON.parse($response.body);
try {
  var inst = obj && obj.data && obj.data.order_cards && obj.data.order_cards.widget_card && obj.data.order_cards.widget_card.data && obj.data.order_cards.widget_card.data.instances;
  if (inst) {
    delete inst.homedown_banner;
    delete inst.homedown_car_rental;
    delete inst.homedown_chartered_car;
    delete inst.homedown_hotel;
    delete inst.homedown_airticket;
  }
} catch (e) {}
$done({body: JSON.stringify(obj)});
