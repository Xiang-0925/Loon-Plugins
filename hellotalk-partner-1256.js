// HelloTalk 1256 · 只在本地判断找语伴的备用原生广告位。
(function () {
  function match(req) {
    if (req.method !== "POST" || !/^https:\/\/adx-vg-req\.mossru\.com(?::443)?\/request\/?(?:\?|$)/.test(req.url)) return false;
    if (typeof req.body !== "string" || req.body.length > 262144) return false;
    const envelope = JSON.parse(req.body);
    if (!envelope || typeof envelope.p !== "string" || !envelope.p || envelope.p.length > 131072) return false;
    // p 是 Base64 编码的 JSON，三个识别字段均为 ASCII。
    const meta = JSON.parse(atob(envelope.p));
    return !!meta && meta.package_name === "com.helloTalk.helloTalk" &&
      meta.app_id === "a6282309bba3f7" && meta.pl_id === "b628b6d29bda1d";
  }
  let block = false;
  try { block = match($request); } catch (_) { /* 格式变化则放行 */ }
  if (!block) return $done({});
  // 保留原接口的响应类型、字段及类型，只把广告数组置空。
  const result = {
    code: 0,
    msg: "",
    data: { id: "", seatbid: [], change_to_native: 0, format: "0" }
  };
  $done({response: {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-HT-1256": "search-empty"
    },
    body: JSON.stringify(result)
  }});
})();
