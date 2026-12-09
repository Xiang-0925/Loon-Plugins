// Tongcheng flight booking (book2) — hide insurance upsell + 飞享卡 + 超惠省 header
// Endpoint: POST app.ly.com/miflightapi/ts/getSearchDetail
// Verified against capture 887 (2026-12-08): data.product.packingList has 9 items.
//   [1] 全球旅行险 (INSURANCE, ¥148), [2] 航意航延组合险 (INSURANCE, ¥70),
//   [3] 航班意外险 (INSURANCE, ¥50), [4] 航班延误险 (INSURANCE, ¥30),
//   [5] 机票行李损失险 (INSURANCE, ¥30), [6] 国际飞享卡5次卡 (ANCILLARY, ¥118).
// Screenshot 1 = packingList[1]-[5] (all INSURANCE). Screenshot 2 飞享卡 = packingList[6].
// The 超惠省 section title comes from product.yxShowName ("周三超惠省").
// Price/discount fields (discountForSearch.mileage etc.) are NOT touched, so the ¥15
// mileage discount still applies at checkout; only the upsell display is removed.
// Note: "预订福利" (1350里程 / 机酒连订返现) text was NOT in capture 887, so it
// cannot be targeted from this endpoint; if it still shows, it comes from another API.
(function () {
  var body = ($response && typeof $response.body === "string") ? $response.body : "";
  if (!body) return $done({});
  var obj;
  try { obj = JSON.parse(body); } catch (e) { return $done({}); }
  var product = obj && obj.data && obj.data.product;
  if (!product || !Array.isArray(product.packingList)) return $done({});

  var changed = false;

  function filterPacking(list) {
    if (!Array.isArray(list)) return list;
    var kept = list.filter(function (item) {
      if (!item || typeof item !== "object") return false;
      if (item.type === "INSURANCE") { changed = true; return false; }
      var name = String(item.name || "");
      if (name.indexOf("飞享卡") !== -1) { changed = true; return false; }
      return true;
    });
    return kept;
  }

  product.packingList = filterPacking(product.packingList);

  // Hide the 超惠省 section header ("周三超惠省").
  if (product.yxShowName) { product.yxShowName = ""; changed = true; }
  if (Array.isArray(product.priceQuotes)) {
    product.priceQuotes.forEach(function (q) {
      if (q && q.yxShowName) { q.yxShowName = ""; changed = true; }
    });
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
