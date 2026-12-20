// 同程旅行签到：打开领福利页存请求头，每天 8:35 自动签到
var KEY = "tongcheng_sign_headers";
var BASE = "https://app.17u.cn/welfarecenter";

function notify(title, body) { $notification.post("同程签到", title, body); }

if (typeof $request !== "undefined" && $request && $request.url) {
  var h = {}, src = $request.headers || {};
  Object.keys(src).forEach(function (k) { if (k[0] !== ":") h[k] = src[k]; });
  $persistentStore.write(JSON.stringify(h), KEY);
  notify("请求已保存", "每天 8:35 自动签到");
  $done({});
} else {
  var raw = $persistentStore.read(KEY);
  if (!raw) { notify("签到失败", "还没存请求，先打开领福利页"); $done(); }
  else {
    var headers = JSON.parse(raw);
    headers["content-type"] = "application/json";
    delete headers["content-length"]; delete headers["Content-Length"];
    var today = new Date();
    var day = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    function post(path, body, cb) {
      $httpClient.post({ url: BASE + path, headers: headers, body: JSON.stringify(body), timeout: 15000, node: "DIRECT" }, function (e, resp, data) {
        var j = null; try { j = JSON.parse(data); } catch (err) {}
        cb(e, resp, j, data);
      });
    }
    post("/index/signIndex", {}, function (e, resp, j, data) {
      if (e || !j || j.code !== 2200) {
        notify("签到失败", e ? String(e) : ("signIndex " + (resp ? resp.status : "") + " " + String(data || "").slice(0, 100)));
        $done(); return;
      }
      if (j.data && j.data.todaySign) { notify("签到成功", "今日已签到"); $done(); return; }
      post("/index/sign", { type: 1, day: day }, function (e2, resp2, j2, data2) {
        if (!e2 && j2 && j2.code === 2200) notify("签到成功", day);
        else notify("签到失败", e2 ? String(e2) : ("sign " + (resp2 ? resp2.status : "") + " " + String(data2 || "").slice(0, 100)));
        $done();
      });
    });
  }
}
