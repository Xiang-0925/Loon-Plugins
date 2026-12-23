// 同程旅行签到：打开领福利页存完整请求（URL+请求头+加密 body 原始字节），每天 8:35 原样重放
// 抓包 1133 实测：signIndex 是 POST .../signIndex?version=11.5.5&token=&channel=&ext=
// body 304 字节二进制加密、回包也是加密的，脚本读不出 todaySign，所以通知只报 HTTP 状态，不假报成功
var KEY = "tongcheng_sign_full_req";
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function notify(title, body) { $notification.post("同程签到", title, body); }

function bytesToB64(bytes) {
  var out = "";
  for (var i = 0; i < bytes.length; i += 3) {
    var a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)] : "=";
    out += i + 2 < bytes.length ? B64[c & 63] : "=";
  }
  return out;
}

function b64ToBytes(s) {
  var clean = String(s || "").replace(/[^A-Za-z0-9+/]/g, "");
  var out = [];
  for (var i = 0; i < clean.length; i += 4) {
    var a = B64.indexOf(clean[i]), b = B64.indexOf(clean[i + 1] || "A");
    var c = i + 2 < clean.length ? B64.indexOf(clean[i + 2]) : -1;
    var d = i + 3 < clean.length ? B64.indexOf(clean[i + 3]) : -1;
    out.push(((a << 2) | (b >> 4)) & 255);
    if (c >= 0) out.push((((b & 15) << 4) | (c >> 2)) & 255);
    if (d >= 0) out.push((((c & 3) << 6) | d) & 255);
  }
  return new Uint8Array(out);
}

if (typeof $request !== "undefined" && $request && $request.url) {
  if (($request.method || "POST").toUpperCase() !== "POST") { $done({}); }
  else {
    var h = {}, src = $request.headers || {};
    Object.keys(src).forEach(function (k) {
      var lk = k.toLowerCase();
      if (k[0] !== ":" && lk !== "content-length" && lk !== "host") h[k] = src[k];
    });
    var body = $request.body;
    var bytes = null;
    if (body && typeof body !== "string" && typeof body.length === "number") bytes = new Uint8Array(body);
    else if (typeof body === "string" && body.length) {
      bytes = new Uint8Array(body.length);
      for (var i = 0; i < body.length; i++) bytes[i] = body.charCodeAt(i) & 255;
    }
    if (!bytes || !bytes.length) {
      notify("保存失败", "没读到 body，刷新插件后重进领福利页");
      $done({});
    } else {
      $persistentStore.write(JSON.stringify({
        url: $request.url, method: "POST", headers: h, bodyB64: bytesToB64(bytes)
      }), KEY);
      notify("请求已保存", "完整请求 " + bytes.length + " 字节，每天 8:35 自动签到");
      $done({});
    }
  }
} else {
  var raw = $persistentStore.read(KEY);
  if (!raw) { notify("签到失败", "还没存完整请求，先打开领福利页"); $done(); }
  else {
    var r = null;
    try { r = JSON.parse(raw); } catch (e) {}
    if (!r || !r.url || !r.bodyB64) { notify("签到失败", "旧存档不能用，打开领福利页重新存"); $done(); }
    else {
      $httpClient.post({
        url: r.url, headers: r.headers || {}, body: b64ToBytes(r.bodyB64),
        timeout: 15000, node: "DIRECT", "binary-mode": true, alpn: "h2"
      }, function (err, resp, data) {
        if (err) notify("签到失败", String(err));
        else {
          var len = data && typeof data.length === "number" ? data.length : 0;
          var status = resp ? resp.status : 0;
          if (status === 200 && len > 1000) notify("已重放", "HTTP 200，回包 " + len + " 字节，进领福利页确认签上没有");
          else notify("签到失败", "HTTP " + status + "，回包 " + len + " 字节，手动进领福利页签一次");
        }
        $done();
      });
    }
  }
}
