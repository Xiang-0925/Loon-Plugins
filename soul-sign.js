const KEY='soul_sign_headers';
if(typeof $request!=='undefined'&&$request.headers){$persistentStore.write(JSON.stringify($request.headers),KEY);$done({});}
else{const h=$persistentStore.read(KEY);if(!h){$notification.post('Soul签到','未保存请求头','先打开Soul进签到页');$done();}
else{$httpClient.get({url:'https://increase-openapi.soulapp.cn/increase/sign/userSign',headers:JSON.parse(h)},(e,r,d)=>{try{const j=JSON.parse(d);$notification.post('Soul签到',j.code===10001?'成功':('结果 '+j.code),j.message||'');}catch(_){$notification.post('Soul签到','失败',e||d||'');}$done();});}}
