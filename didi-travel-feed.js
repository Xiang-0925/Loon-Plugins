// 滴滴旅行页：删瀑布流推荐与顶部 Tab，保留导航
// 目标：travel-alioth.xiaojukeji.com/didi_travel_home/infoList
// 删：travel_feed_card（瀑布流：大同/西安私家团等 7 条）、special_flight_feed_card（低价机票推荐）、
//     tab_list_card_v2（顶部 Tab：小团游/低价机票/热卖酒店）、
//     recommended_level_one_tab_card（一级 Tab）
//     并从 order_cards_list 里去掉这四项
// 留：nav_list_card_v2 等导航
var obj = JSON.parse($response.body);
try {
  var oc = obj && obj.data && obj.data.order_cards;
  if (oc) {
    delete oc.travel_feed_card;
    delete oc.special_flight_feed_card;
    delete oc.tab_list_card_v2;
    delete oc.recommended_level_one_tab_card;
  }
  var list = obj && obj.data && obj.data.order_cards_list;
  if (list && list.length) {
    obj.data.order_cards_list = list.filter(function (k) {
      return k !== 'travel_feed_card' && k !== 'special_flight_feed_card' && k !== 'tab_list_card_v2' && k !== 'recommended_level_one_tab_card';
    });
  }
} catch (e) {}
$done({body: JSON.stringify(obj)});
