// 网易新闻“我的”页精简脚本
// 处理三个接口（都是 JSON；jq 改写在这台 Loon 上不触发，改走脚本）：
//  1. /commons-user-config/api/v2/commons/config/user/global
//     VIP 卡：vipGuideText 改空 {}、benefits 改空 []
//     我的圈子：switchConfig.groupChatFunction / groupChatTab 由 1 改 0
//  2. /commons-user-main/api/v1/commons/user/profile/main
//     创作中心：删掉 creativeCenter
//  3. /commons-user-main/api/v1/commons/user/profile/signTask
//     签到：整个 data 改空 {}
// 其余字段原样不动。藏不了的（App 原生写死、无开关）：
//   我的关注、任务中心、金币商城、全部服务（意见反馈/深色模式/我的钻石）、参与用户共建
try {
  var body = JSON.parse($response.body);
  var url = $request.url || "";
  if (url.indexOf("/commons/config/user/global") !== -1) {
    if (body.data) {
      body.data.vipGuideText = {};
      body.data.benefits = [];
      if (body.data.switchConfig) {
        body.data.switchConfig.groupChatFunction = 0;
        body.data.switchConfig.groupChatTab = 0;
      }
    }
  } else if (url.indexOf("/commons/user/profile/main") !== -1) {
    if (body.data && body.data.creativeCenter) {
      delete body.data.creativeCenter;
    }
  } else if (url.indexOf("/commons/user/profile/signTask") !== -1) {
    body.data = {};
  }
  $done({ body: JSON.stringify(body) });
} catch (e) {
  $done({});
}
