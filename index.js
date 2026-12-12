export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/flights") {
      const direction = url.searchParams.get("direction") || "arr";
      if (!["arr", "dep"].includes(direction)) {
        return json({ ok: false, error: "direction must be arr or dep" }, 400);
      }
      const key = env.ICN_API_KEY;
      if (!key) return json({ ok: false, error: "Cloudflare Secret ICN_API_KEY가 등록되지 않았습니다." }, 503);
      const operation = direction === "arr" ? "getPassengerArrivalsDSOdp" : "getPassengerDeparturesDSOdp";
      const apiUrl = new URL(`https://apis.data.go.kr/B551177/StatusOfPassengerFlightsDSOdp/${operation}`);
      apiUrl.searchParams.set("serviceKey", key);
      apiUrl.searchParams.set("type", "json");
      try {
        const upstream = await fetch(apiUrl.toString(), { headers: { Accept: "application/json" } });
        const raw = await upstream.text();
        let payload;
        try { payload = JSON.parse(raw); }
        catch { return json({ ok: false, error: "공공데이터 API가 JSON이 아닌 응답을 반환했습니다.", detail: raw.slice(0, 400) }, 502); }
        const header = payload?.response?.header;
        if (header && String(header.resultCode) !== "00") {
          return json({ ok: false, error: `공공데이터 API 오류 ${header.resultCode}: ${header.resultMsg || ""}` }, 502);
        }
        const body = payload?.response?.body || {};
        let items = body?.items?.item ?? body?.items ?? [];
        if (items && !Array.isArray(items)) items = [items];
        if (!Array.isArray(items)) items = [];
        return json({ ok: true, items, count: items.length, source: "인천국제공항공사" }, 200, { "Cache-Control": "public, max-age=30" });
      } catch (err) {
        return json({ ok: false, error: "인천공항 API 연결 실패: " + err.message }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...extra } });
}
