// Removing prompt consumption, standalone detection or navigation fallback breaks these tests.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('public/pwa.js','utf8');
function page({ios=false,standalone=false,ua='',registerFail=false}={}){
 const events={},mediaEvents={};
 const nodes=Object.fromEntries(['installApp','installDialog','installInstructions','closeInstall'].map(id=>[id,{hidden:true,textContent:'',listeners:{},addEventListener(t,fn){this.listeners[t]=fn;},showModal(){this.open=true;},close(){this.open=false;}}]));
 const media={matches:standalone,addEventListener(t,fn){mediaEvents[t]=fn;}};
 const context={window:{isSecureContext:true,matchMedia:()=>media,addEventListener(t,fn){events[t]=fn;}},document:{getElementById:id=>nodes[id]},navigator:{userAgent:ua,platform:ios?'iPhone':'Linux',maxTouchPoints:ios?5:0,standalone:false,serviceWorker:{register:async()=>{if(registerFail)throw Error('disabled');}}}};
 vm.runInNewContext(source,context);
 return {nodes,events,media,mediaEvents,click:()=>nodes.installApp.listeners.click()};
}
(async()=>{
 const installed=page({standalone:true});assert.equal(installed.nodes.installApp.hidden,true);
 const iphone=page({ios:true});await iphone.click();assert.match(iphone.nodes.installInstructions.textContent,/공유/);assert.equal(iphone.nodes.installDialog.open,true);
 iphone.nodes.closeInstall.listeners.click();assert.equal(iphone.nodes.installDialog.open,false);
 const inapp=page({ua:'KAKAOTALK'});await inapp.click();assert.match(inapp.nodes.installInstructions.textContent,/Chrome|크롬|Safari|사파리/);
 const android=page();assert.equal(android.nodes.installApp.hidden,false);await android.click();assert.equal(android.nodes.installDialog.open,true);
 let prompts=0,prevented=0;
 android.events.beforeinstallprompt({preventDefault(){prevented++;},async prompt(){prompts++;},userChoice:Promise.resolve({outcome:'dismissed'})});
 await android.click();await android.click();assert.equal(prompts,1,'a dismissed prompt cannot be reused');assert.equal(prevented,1);assert.equal(android.nodes.installApp.hidden,false);
 android.events.beforeinstallprompt({preventDefault(){},async prompt(){throw Error('unavailable');},userChoice:Promise.resolve({outcome:'dismissed'})});
 await android.click();assert.equal(android.nodes.installDialog.open,true);
 android.events.beforeinstallprompt({preventDefault(){},async prompt(){},userChoice:Promise.resolve({outcome:'accepted'})});
 await android.click();assert.equal(android.nodes.installApp.hidden,true);
 android.events.appinstalled();assert.equal(android.nodes.installApp.hidden,true);
 const display=page();display.media.matches=true;display.mediaEvents.change();assert.equal(display.nodes.installApp.hidden,true);
 page({registerFail:true});await new Promise(resolve=>setImmediate(resolve));
 const handlers={};let fail=false;
 vm.runInNewContext(fs.readFileSync('public/sw.js','utf8'),{self:{location:{origin:'https://chocho.site'},addEventListener(t,fn){handlers[t]=fn;}},URL,Response,fetch:async()=>{if(fail)throw Error('offline');return new Response('fresh data');}});
 async function request(url,mode='navigate',method='GET'){
  let result;handlers.fetch({request:{url,mode,method},respondWith(value){result=value;}});return result;
 }
 assert.equal(await request('https://other.site/'),undefined);assert.equal(await request('https://chocho.site/','navigate','POST'),undefined);
 assert.equal(await request('https://chocho.site/data.js','cors'),undefined);
 assert.equal(await (await request('https://chocho.site/')).text(),'fresh data');fail=true;
 const offline=await request('https://chocho.site/');assert.equal(offline.status,503);assert.match(offline.headers.get('Content-Type'),/text\/html/);assert.match(await offline.text(),/인터넷/);
 console.log('PASS PWA prompt lifecycle, install guidance, standalone and network fallback');
})().catch(error=>{console.error(error);process.exitCode=1;});
