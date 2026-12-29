// Tongcheng mileage page 1274. Layout only by default. No cron or remote sign requests.
(() => {
  "use strict";
  // Only a deliberate opt-in enables the TC1190 free check-in. No account data is read.
  const enabled = typeof $argument === "object" && $argument !== null &&
    $argument.mileage_sign === true;
  const url = typeof $request !== "undefined" && $request ? $request.url : "";
  const day = () => new Date(Date.now()+28800000).toISOString().slice(0,10).replace(/-/g,"");
  function record(event) {
    const key="tc1190.events";
    let a=[];
    try { a=JSON.parse($persistentStore.read(key)||"[]"); } catch (_) {}
    if(!Array.isArray(a))a=[];
    a.push([Date.now(),event]);
    $persistentStore.write(JSON.stringify(a.slice(-48)),key);
  }
  function local(op) {
    const key="tc1190.attempt", date=day();
    if(op==="start"){
      record("start");
      return $persistentStore.read(key)===date ? "locked" : "ready";
    }
    if(op==="claim-"+date) {
      if($persistentStore.read(key)===date){record("locked");return "locked";}
      if($persistentStore.write(date,key)===false || $persistentStore.read(key)!==date){
        record("storage-error");return "stop";
      }
      record("claimed");
      return "allow-"+date;
    }
    if(/^(?:waiting|blocked|multiple|candidate|signed-ui|dispatched|changed|interrupted|expired|error)$/.test(op)){
      record(op);return "ok";
    }
    return "stop";
  }
  function onPage() {
    "use strict";
    const correctPage=()=>window===window.top && location.hostname==="m.17u.cn" &&
      location.pathname==="/tcnewpublic/" && document.visibilityState==="visible";
    if(window.__tc1190Active || !correctPage())return;
    window.__tc1190Active=true;
    const day=()=>new Date(Date.now()+28800000).toISOString().slice(0,10).replace(/-/g,"");
    const date=day(), started=Date.now(), initialUrl=location.href;
    const control='button,[role=button],input[type=button],p.sign,p.btn-sign,[class*="btn" i],[class*="button" i]';
    const no='a[href],form,[disabled],[aria-disabled=true],[hidden],[inert],[aria-hidden=true],.disabled,.dis,[role=dialog],[aria-modal=true],dialog';
    const norm=v=>String(v||"").replace(/\s/g,"");
    const unsafe=/补签|补打卡|支付|购买|开通|扣除|消耗|付费|扣费|扣款|兑换|抽奖|下单|续费|授权|看视频|看广告|花费|扣减|充值|[¥￥]|\d+(?:\.\d+)?元/;
    const paidAction=/(?:^|[\s_-])(?:pay(?:[-_]?sign)?|paid|buy|re[-_]?sign|make[-_]?up|purchase|payment|subscribe)(?:$|[\s_-])/i;
    const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
    let interrupted=false;
    const interrupt=()=>{interrupted=true;};
    const events=["pointerdown","touchstart","keydown","pagehide","visibilitychange"];
    for(const event of events)window.addEventListener(event,interrupt,true);
    async function message(op) {
      const r=await fetch("/__tc1274/"+op,{credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error"});
      return r.status===200 ? await r.text() : "";
    }
    const active=()=>!interrupted && correctPage() && day()===date && location.href===initialUrl &&
      Date.now()-started<20000;
    function inspectButton(b) {
      if(b.tagName!=="DIV" || !b.isConnected || b.ownerDocument!==document ||
         b.closest(no) || !b.getClientRects().length || typeof b.click!=="function")return null;
      if(norm(b.innerText||b.getAttribute("aria-label"))!=="签到")return null;
      const box=b.getBoundingClientRect(), x=box.left+box.width/2, y=box.top+box.height/2;
      const W=window.innerWidth,H=window.innerHeight;
      if(!(W>0 && H>0 && box.width>0 && box.height>0))return null;
      // 1189 observed (14%,37%), size (14%,2%). Only check the layout, never tap coordinates.
      if(x/W<0.06 || x/W>0.24 || y/H<0.23 || y/H>0.50 ||
         box.width/W<0.07 || box.width/W>0.24 || box.height/H<0.008 || box.height/H>0.075)return null;
      const hit=document.elementFromPoint(x,y);
      if(!hit || (hit!==b && !b.contains(hit)) || hit.closest(no))return null;
      let sign=false;
      for(let a=b,d=0;a;a=a.parentElement,d++){
        const cls=String(a.getAttribute("class")||""), st=window.getComputedStyle(a);
        if(/popup|dialog|modal|overlay|mask|drawer|sheet|floating|toast/i.test(cls) ||
           st.position==="fixed" || st.position==="sticky" || st.display==="none" ||
           st.visibility!=="visible" || st.pointerEvents==="none" || Number(st.opacity)<=0)return null;
        if(d<=4 && /sign|check-?in|calendar/i.test(cls))sign=true;
        if(d<=3) {
          if(unsafe.test(norm(a.innerText)) || paidAction.test(cls))return null;
          for(const k of ["aria-label","title","data-action","alt"]){
            const attr=a.getAttribute(k)||"";
            if(unsafe.test(norm(attr)) || paidAction.test(attr))return null;
          }
        }
        if(d>0 && /auto|hidden|scroll|clip/.test(st.overflowX+" "+st.overflowY)){
          const r=a.getBoundingClientRect();
          if(x<r.left || x>=r.right || y<r.top || y>=r.bottom)return null;
        }
      }
      return sign ? {b,x,y,w:box.width,h:box.height} : null;
    }
    function scan() {
      const text=norm(document.body?.innerText);
      if(!active())return {reason:"interrupted"};
      if(/今日已签到|今日已打卡|明日再来|明天再来|今天已签到/.test(text))return {reason:"signed-ui"};
      if(!/里程积分|里程余额/.test(text) || !/签到日历|我的连签天数|连续签到|每日签到/.test(text))return {reason:"waiting"};
      const set=new Set(), matches=[];
      // The verified control is in the main document. Never inspect other frames for actions.
      for(const el of document.querySelectorAll(control)){
        if(norm(el.innerText||el.getAttribute("aria-label"))!=="签到" || set.has(el))continue;
        set.add(el);
        const item=inspectButton(el);
        if(item)matches.push(item);
      }
      if(matches.length!==1)return {reason:matches.length?"multiple":set.size?"blocked":"waiting"};
      return {reason:"candidate",...matches[0]};
    }
    const same=(a,b)=>!!a?.b && a.b===b.b && ["x","y","w","h"].every(k=>Math.abs(a[k]-b[k])<=2);
    async function run(){
      if(await message("start")!=="ready")return;
      let last=null,reported="";
      while(active()){
        await wait(850);
        const cur=scan();
        if(cur.reason==="signed-ui" || cur.reason==="interrupted"){await message(cur.reason);return;}
        if(cur.reason!==reported){reported=cur.reason;await message(reported);}
        if(same(last,cur)){
          if(!active() || await message("claim-"+date)!=="allow-"+date)return;
          // Recheck the same live DOM node after the asynchronous daily lock.
          if(!same(cur,scan())){await message("changed");return;}
          cur.b.click();
          await message("dispatched"); // This is not a business receipt.
          return;
        }
        last=cur;
      }
      await message(interrupted?"interrupted":"expired");
    }
    run().catch(()=>message("error").catch(()=>{})).finally(()=>{
      for(const event of events)window.removeEventListener(event,interrupt,true);
    });
  }
  let out={};
  try {
    const m=/^https:\/\/m\.17u\.cn\/__tc1274\/([a-z0-9-]+)$/.exec(url);
    if(m){
      out={response:{status:200,headers:{"Content-Type":"text/plain","Cache-Control":"no-store"},body:"stop"}};
      if (enabled) out.response.body=local(m[1]);
    }else if(/^https:\/\/m\.17u\.cn\/tcnewpublic\/(?:\?|$)/.test(url) && typeof $response!=="undefined" && $response){
      let html=$response.body;
      // Keep the TC1190 daily guard and action independent of the cosmetic rules.
      if (typeof html==="string" && /mileage-[a-z0-9]+\.js/i.test(html) &&
          /<\/body\s*>/i.test(html) && !html.includes("tc-mileage-layout-1274") &&
          !/tc-mileage-(?:check|diagnostic)-118[6789]/.test(html)) {
        const style="<style id=\"tc-mileage-layout-1274\">.mileage-page .nav-title > .nav-title-banner-box,.mileage-page > .tile-module,.mileage-page > .task-module{display:none!important}body:has(.mileage-page) .nav-title > .nav-title-icon + .nav-title-banner-box{display:none!important}</style>";
        html=html.replace(/<\/(?:head|body)\s*>/i, tail=>style+tail);
        out={body:html};
      }
      if(enabled && typeof html==="string" && /mileage-[a-z0-9]+\.js/i.test(html) &&
         /<\/body\s*>/i.test(html) && !/tc-mileage-(?:check|diagnostic)-(?:118[6789]|1190)/.test(html)){
        const tag='<script id="tc-mileage-check-1190">('+onPage.toString()+')();</script>';
        out={body:html.replace(/<\/body\s*>/i,tail=>tag+tail)};
        record("rewrite");
      }else if(enabled) record("skip");
    }
  }catch(_){console.log("TC1274 layout or guard unavailable");}
  $done(out);
})();
