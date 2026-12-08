/* Keep venue information fresh: no app/data cache, no external requests intercepted. */
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||event.request.mode!=='navigate'||new URL(event.request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(event.request).catch(()=>new Response(
  '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#69400b"><title>댕댕 · 연결 확인</title><body style="margin:0;padding:64px 24px;background:#faf7f2;color:#69400b;font:16px/1.8 system-ui;text-align:center"><h1>인터넷 연결을 확인해 주세요</h1><p>댕댕의 최신 업체 정보와 지도를 보려면<br>인터넷 연결이 필요해요.</p><button onclick="location.reload()" style="padding:12px 24px;border:0;border-radius:8px;background:#69400b;color:white;font:inherit">다시 시도</button></body></html>',
  {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
 )));
});
