/* Installation is independent of map/search initialization. */
(()=>{
 'use strict';
 const button=document.getElementById('installApp');
 const dialog=document.getElementById('installDialog');
 const instructions=document.getElementById('installInstructions');
 const display=window.matchMedia('(display-mode: standalone)');
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||/iPhone|iPad/.test(navigator.platform)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const inApp=/KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|; wv\)/i.test(navigator.userAgent);
 let deferred=null,installed=false,busy=false;
 const standalone=()=>display.matches||navigator.standalone===true;
 function refresh(){button.hidden=installed||standalone();}
 function showInstructions(){
  instructions.textContent=inApp
   ?'앱 안에서는 설치가 제한될 수 있어요. 이 페이지를 '+(ios?'사파리':'Chrome(크롬) 또는 삼성 인터넷')+'로 연 뒤 다시 앱 설치를 눌러 주세요.'
   :ios?'사파리에서 공유 버튼(□↑)을 누른 뒤 ‘홈 화면에 추가’를 선택하고 ‘추가’를 눌러 주세요. 항목이 보이지 않으면 공유 메뉴를 아래로 내려 확인해 주세요.'
   :'브라우저 메뉴(⋮ 또는 ≡)에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택해 주세요. 설치 항목이 없다면 Chrome(크롬)이나 삼성 인터넷으로 열어 주세요.';
  if(!dialog.open)dialog.showModal();
 }
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();deferred=event;refresh();
 });
 window.addEventListener('appinstalled',()=>{
  installed=true;deferred=null;refresh();if(dialog.open)dialog.close();
 });
 display.addEventListener('change',refresh);
 document.getElementById('closeInstall').addEventListener('click',()=>dialog.close());
 button.addEventListener('click',async()=>{
  if(busy||installed||standalone())return;
  if(!deferred){showInstructions();return;}
  const prompt=deferred;deferred=null;busy=true;button.disabled=true;
  try{
   await prompt.prompt();
   const choice=await prompt.userChoice;
   if(choice.outcome==='accepted'){installed=true;if(dialog.open)dialog.close();}
  }catch(_){showInstructions();}
  finally{busy=false;button.disabled=false;refresh();}
 });
 refresh();
 if(window.isSecureContext&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(()=>{/* Installation guidance still works if workers are disabled. */});
 }
})();
