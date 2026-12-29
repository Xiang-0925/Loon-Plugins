// 仅在租车首页标记后 3 秒内处理一次对应展示响应。未识别的结构原样传递。
(function () {
  function filter() {
    const match = $request.url.match(/\/crapi\/coupon\/(list|marketingNewCoupon)\/?(?:\?|$)/);
    if (!match || Number($response.status) !== 200) return {};
    const kind = match[1];
    const key = "tongcheng.rent.home." + kind;
    const stamp = Number($persistentStore.read(key));
    const elapsed = Date.now() - stamp;
    if (!(stamp > 0 && elapsed >= 0 && elapsed <= 3000)) return {};
    const req = JSON.parse($request.body);
    if (!req || Object.keys(req).length !== 1) return {};
    if (kind === "list" ? req.status !== 1 : typeof req.refId !== "string") return {};
    $persistentStore.write(undefined, key);
    const result = JSON.parse($response.body);
    if (!result || result.success !== true) return {};
    const data = result.data;
    if (kind === "list") {
      if (!data || !Array.isArray(data.usableList) || !data.usableList.length ||
          !Array.isArray(data.unUsableList) || data.unUsableList.length ||
          data.count !== data.usableList.length ||
          !data.usableList.every(v => v && v.subCategory === "RENTALVOUCHER_RENTALCAR_DISCOUNT")) return {};
    } else {
      if (!Array.isArray(data)) return {};
    }
    // 首页返回空数据，避免空的券列表对象仍被当作一张可用卡片。
    result.data = null;
    return {body: JSON.stringify(result)};
  }
  let out = {};
  try { out = filter(); } catch (_) {}
  $done(out);
})();
