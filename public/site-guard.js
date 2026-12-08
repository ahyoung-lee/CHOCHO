/* CHOCHO original site code. Copying and redistribution require permission.
 * This is a removable deterrent for unchanged mirrors, not access control. */
(()=>{
 'use strict';
 const host=window.location.hostname.toLowerCase();
 const allowed=['chocho.site','www.chocho.site','ahyoung-lee.github.io','localhost','127.0.0.1','[::1]'];
 if(!allowed.includes(host)){
  window.location.replace('https://chocho.site/');return;
 }
 if(window.self!==window.top){
  const doc=window.document;
  doc.documentElement.classList.add('site-embedded');
  const notice=doc.createElement('div');notice.className='official-site-notice';notice.setAttribute('role','alert');
  notice.textContent='댕댕은 공식 사이트에서 이용해 주세요. ';
  const link=doc.createElement('a');link.href='https://chocho.site/';link.target='_top';link.rel='noopener';link.textContent='공식 사이트 열기';
  notice.appendChild(link);doc.body.appendChild(notice);
 }
})();
