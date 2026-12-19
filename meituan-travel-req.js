// 美团酒店/机票/火车票：请求阶段拦截
// 推荐模块（recommend-*）与搜索框是分开的请求（抓包 1105/1107 核实）：
// 酒店推荐包 246KB、机票 32KB、火车 24KB。只含推荐/营销模块的请求
// 直接本地返回空 moduleDataList，不发往服务器、不下载大包；
// 含 searcher-base/capsule-word 的搜索框请求原样放行（不改请求体，
// 避免 mtgsig 签名失效），其回包只有 7-10KB，由响应脚本删营销模块。
try {
  var d = JSON.parse($request.body || "{}");
  var list = Array.isArray(d.moduleParamList) ? d.moduleParamList : [];
  var keep = list.some(function (m) {
    return m && (m.moduleId === "searcher-base" || m.moduleId === "capsule-word");
  });
  if (list.length && !keep) {
    $done({response: {status: 200, headers: {"Content-Type": "application/json"},
      body: "{\"code\":20000,\"msg\":\"OK\",\"moduleDataList\":[]}"}});
  } else {
    $done({});
  }
} catch (e) {
  $done({});
}
