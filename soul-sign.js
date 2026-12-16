// Soul 每日签到：进签到页存请求头+网址，cron 每天 9:05 重放 userSign
// 抓包 1053：GET increase-openapi.soulapp.cn/increase/sign/userSign?bi=...
const KEY = 'soul_sign_req';
if (typeof $request !== 'undefined' && $request.headers) {
  const headers = {};
  for (const k in $request.headers) {
    const lk = k.toLowerCase();
    if (lk[0] === ':' || lk === 'host' || lk === 'content-length' ||
        lk === 'accept-encoding' || lk === 'connection') continue;
    headers[k] = $request.headers[k];
  }
  const url = ($request.url || '').replace('/increase/sign/querySign', '/increase/sign/userSign');
  const first = !$persistentStore.read(KEY);
  $persistentStore.write(JSON.stringify({ url, headers }), KEY);
  if (first) $notification.post('Soul签到', '请求头已保存', '之后每天 9:05 自动签到');
  $done({});
} else {
  const saved = $persistentStore.read(KEY);
  if (!saved) {
    $notification.post('Soul签到', '未保存请求头', '先打开 Soul 进一次签到页');
    $done();
  } else {
    let req;
    try { req = JSON.parse(saved); } catch (e) { req = null; }
    const url = (req && req.url) || 'https://increase-openapi.soulapp.cn/increase/sign/userSign';
    const headers = (req && req.headers) || req || {};
    $httpClient.get({ url, headers }, (e, r, d) => {
      try {
        const j = JSON.parse(d);
        $notification.post('Soul签到', j.code === 10001 ? '成功' : ('结果 ' + j.code), j.message || '');
      } catch (_) {
        $notification.post('Soul签到', '失败', e || d || '');
      }
      $done();
    });
  }
}
