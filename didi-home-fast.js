// 滴滴首页 fast：删全部 homedown_* 推广模块，只留核心
var obj = JSON.parse($response.body);
try {
  var w = obj && obj.data && obj.data.order_cards && obj.data.order_cards.widget_card && obj.data.order_cards.widget_card.data;
  if (w && w.instances) {
    Object.keys(w.instances).forEach(function(k){ if (k.indexOf("homedown_")===0) delete w.instances[k]; });
    if (w.layout && Array.isArray(w.layout.order)) w.layout.order = w.layout.order.filter(function(x){ return !(typeof x==="string" && x.indexOf("homedown_")===0); });
  }
  if (obj && obj.data && obj.data.order_cards) delete obj.data.order_cards.super_banner_card;
} catch (e) {}
$done({body: JSON.stringify(obj)});
