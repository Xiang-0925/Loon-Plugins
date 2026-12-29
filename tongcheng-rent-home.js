// 只记录租车首页出现的时间。请求原样发送。
(function () {
  try {
    const q = JSON.parse($request.body);
    if (Array.isArray(q.codes) && q.codes.includes("IOS_zuche_zuche_homeButton") && Number(q.channel) === 433) {
      const stamp = String(Date.now());
      $persistentStore.write(stamp, "tongcheng.rent.home.list");
      $persistentStore.write(stamp, "tongcheng.rent.home.marketingNewCoupon");
    }
  } catch (_) {}
  $done({});
})();
