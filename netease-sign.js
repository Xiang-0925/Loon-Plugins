const KEY="netease_sign_req";
if(typeof $request!=="undefined"&&$request&&$request.url){
 const h={};for(const k in $request.headers){const l=k.toLowerCase();if(!["host","content-length",":authority",":method",":path",":scheme"].includes(l))h[k]=$request.headers[k];}
 $persistentStore.write(JSON.stringify({url:$request.url,headers:h,body:$request.body||""}),KEY);
 $notification.post("网易新闻签到","","请求已保存，明天起自动签到");$done({});
}else{
 const s=$persistentStore.read(KEY);
 if(!s){$notification.post("网易新闻签到","","还没保存，先手动签一次");$done({});}
 else{const r=JSON.parse(s);$httpClient.post({url:r.url,headers:r.headers,body:r.body},(e,resp,data)=>{$notification.post("网易新闻签到","",e?"失败":data.slice(0,80));$done({});});}
}
