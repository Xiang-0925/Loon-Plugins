const KEY='quark_sign_req';
if(typeof $request!=='undefined'&&$request.url&&$request.url.includes('capacity/growth/sign')){$persistentStore.write(JSON.stringify({url:$request.url,headers:$request.headers,body:$request.body||''}),KEY);$done({});}
else{const s=$persistentStore.read(KEY);if(!s){$notification.post('夸克签到','未保存请求','先打开夸克点一次签到');$done();}
else{const r=JSON.parse(s);$httpClient.post({url:r.url,headers:r.headers,body:r.body},(e,resp,d)=>{$notification.post('夸克签到',e?'失败':'完成',(d||e||'').slice(0,100));$done();});}}
