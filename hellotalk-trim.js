// HelloTalk 课程推荐 + 横幅脚本（2026-12-12）
// get_course_module: data 整段清空；platform/banner: data 清空
const url = $request.url;
let body = $response.body;
try {
  const obj = JSON.parse(body);
  if (url.includes("/learn_tab/v3/get_course_module")) {
    obj.data = {};
  } else if (url.includes("/config-center/v2/platform/banner")) {
    obj.data = [];
  }
  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });
