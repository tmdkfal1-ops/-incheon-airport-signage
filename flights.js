export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const direction = url.searchParams.get("direction") || "arr";
  if (!["arr", "dep"].includes(direction)) {
    return json({ ok:false, error:"direction must be arr or dep" }, 400);
  }
  const key = env.ICN_API_KEY;
  if (!key) return json({ ok:false, error:"관리자가 ICN_API_KEY Secret을 설정하지 않았습니다." }, 503);

  const operation = direction === "arr"
    ? "getPassengerArrivalsDSOdp"
    : "getPassengerDeparturesDSOdp";
  const apiUrl = new URL(`https://apis.data.go.kr/B551177/StatusOfPassengerFlightsDSOdp/${operation}`);
  apiUrl.searchParams.set("serviceKey", key);
  apiUrl.searchParams.set("type", "json");

  // Keep API calls server-side; public visitors never receive the secret.
  try {
    const upstream = await fetch(apiUrl.toString(), {
      headers: { "Accept": "application/json" },
      cf: { cacheTtl: 45, cacheEverything: true }
    });
    const text = await upstream.text();
    let payload;
    try { payload = JSON.parse(text); }
    catch { return json({ok:false,error:"공공데이터 API가 JSON이 아닌 응답을 반환했습니다.",detail:text.slice(0,300)},502); }

    const header = payload?.response?.header;
    if (header && String(header.resultCode) !== "00") {
      return json({ok:false,error:`공공데이터 API 오류 ${header.resultCode}: ${header.resultMsg || ""}`},502);
    }
    const body = payload?.response?.body || {};
    let items = body?.items?.item ?? body?.items ?? [];
    if (items && !Array.isArray(items)) items = [items];
    if (!Array.isArray(items)) items = [];
    return json({ok:true,items,count:items.length,source:"인천국제공항공사"},200,{
      "Cache-Control":"public, max-age=30, s-maxage=45"
    });
  } catch (e) {
    return json({ok:false,error:"인천공항 API 연결 실패: "+e.message},502);
  }
}
function json(data,status=200,extra={}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type":"application/json; charset=utf-8", "Access-Control-Allow-Origin":"*", ...extra }
  });
}
