// 网易新闻 文章页模块隐藏（抓包 864 验证）
// 1. 大家都在搜：GET gw.m.163.com/nc/api/v1/article/query-search-words
//    回包 data.items 是两个热搜词，清空后模块没内容。
// 2. 跟贴热议榜：GET gw.m.163.com/gentie-web/api/v3/products/*/threads/*/app/comments/detail
//    回包 data.rankingList 是榜单（cmtDocs 3 项），整个删掉，评论本身不动。
// 其余字段原样不动。
(function () {
  var url = $request.url || "";
  var body = $response.body || "";
  var data;
  try { data = JSON.parse(body); } catch (e) { $done({}); return; }

  if (url.indexOf("/nc/api/v1/article/query-search-words") !== -1) {
    if (data && data.data && Array.isArray(data.data.items)) {
      data.data.items = [];
    }
  } else if (url.indexOf("/gentie-web/api/v3/products/") !== -1 && url.indexOf("/app/comments/detail") !== -1) {
    if (data && data.data && data.data.rankingList) {
      delete data.data.rankingList;
    }
  } else {
    $done({});
    return;
  }

  $done({ body: JSON.stringify(data) });
})();
