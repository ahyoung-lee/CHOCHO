const HOME='https://chocho.site/';
const TITLE='댕댕 | 애견동반 음식점·카페 찾기';
const DESCRIPTION='반려견과 함께 갈 수 있는 카페, 음식점, 술집과 애견 운동장을 찾아보세요. 내 주변 업체와 주차·실내·테라스 동반 조건을 지도에서 확인하세요.';
const xml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function createDiscovery(data){
 const day=data.checkedAt;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)throw new Error('검색 안내에는 유효한 업체정보 갱신일이 필요합니다.');
 if(!Array.isArray(data.places)||!data.places.length)throw new Error('검색 안내에는 등록 업체가 필요합니다.');
 const date=new Date(day+'T00:00:00+09:00').toUTCString();
 // Only the existing homepage is a crawlable URL; filters and map pins are not pages.
 const sitemap=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${HOME}</loc><lastmod>${day}</lastmod></url></urlset>\n`;
 const body=`<h2>댕댕이랑 좀 들어갈게.</h2><p>${DESCRIPTION}</p><p>${day} 업체정보 기준, 등록 업체 ${data.places.length}곳을 안내합니다. 업체명 검색은 전국 등록 업체를 대상으로 하며, 내 위치와 출발지 검색으로 주변 10km 이내 업체를 찾아볼 수 있어요.</p><p>주차가능, 실내 동반, 테라스 동반, 호텔링, 유치원, 애견미용 조건을 확인하고 저장한 곳과 비교 기능을 이용할 수 있어요.</p><p>반려견과 산책하다 함께 들어갈 수 있는 식당을 찾기 어려워 만든 사이트입니다. 운영자가 직접 등록한 정보이며, 영업 여부와 동반 조건은 방문 전 업체에 확인해 주세요. 등록 정보가 실제와 다르면 사이트의 업체 삭제 요청으로 알려주세요.</p>`;
 const rss=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(TITLE)}</title><link>${HOME}</link><description>${xml(DESCRIPTION)}</description><language>ko-KR</language><lastBuildDate>${date}</lastBuildDate><atom:link href="${HOME}rss.xml" rel="self" type="application/rss+xml"/><item><title>댕댕 반려견 동반 업체정보 안내</title><link>${HOME}</link><guid isPermaLink="true">${HOME}</guid><pubDate>${date}</pubDate><description>${xml(body)}</description></item></channel></rss>\n`;
 return {sitemap,rss};
}
module.exports={createDiscovery,HOME,TITLE,DESCRIPTION};
