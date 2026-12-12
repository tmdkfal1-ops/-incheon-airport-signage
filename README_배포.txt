인천공항 공개 디지털 사이니지 - Cloudflare Pages 배포 패키지

이 패키지는 Cloudflare Pages Functions를 이용해 공개 사이트로 배포하는 형태입니다.
- index.html: 누구나 접속 가능한 전광판
- functions/api/flights.js: 서버 측 API 중계. 인증키는 브라우저에 노출되지 않음

배포 순서
1) https://dash.cloudflare.com 에 가입/로그인
2) GitHub에 새 저장소를 만들고 이 압축파일의 내용물을 업로드
3) Cloudflare 대시보드 > Workers & Pages > Create > Pages > Connect to Git
4) 저장소 선택
5) Framework preset: None, Build command: 비움(또는 exit 0), Build output directory: /
   (Cloudflare Pages에서 Functions 디렉터리가 프로젝트 루트에 있어야 합니다.)
6) 배포 후 프로젝트 Settings > Variables and Secrets > Add > Secret
   Name: ICN_API_KEY
   Value: 공공데이터포털에서 재발급한 일반 인증키(Decoding)
7) 저장 후 새 배포(또는 재배포)
8) 배포된 https://프로젝트이름.pages.dev 주소를 LG TV/휴대폰에서 열기

주의
- 이전에 채팅에 공유한 키는 폐기/재발급하세요. 이 패키지에는 키를 넣지 않았습니다.
- 이 사이트는 공개 전광판이며 API 키 변경/관리 메뉴는 공개하지 않습니다. 관리자만 Cloudflare 계정에 로그인해 Secret을 변경합니다.
- 현재 API operation 명칭은 질문에서 제공한 도착 주소와 동일 서비스의 출발 operation을 사용합니다.
- API 문서에 따라 기본 필수 인자는 serviceKey이며 JSON 요청은 type=json입니다. API 응답 구조가 계정/승인 설정에 따라 다르면 함수 응답 매핑을 조정해야 할 수 있습니다.
- Cloudflare 공식 가이드: https://developers.cloudflare.com/pages/ 및 https://developers.cloudflare.com/pages/functions/
