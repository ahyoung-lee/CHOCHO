const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function open(hostname,{framed=false,protocol='https:'}={}){
 const result={redirect:null,classes:[],notice:null};
 const document={documentElement:{classList:{add(value){result.classes.push(value);}}},createElement(){return {className:'',textContent:'',setAttribute(){},appendChild(node){this.child=node;}};},body:{appendChild(node){result.notice=node;}}};
 const window={location:{hostname,protocol,replace(url){result.redirect=url;}},document};
 window.self=window;window.top=framed?{}:window;
 vm.runInNewContext(fs.readFileSync('public/site-guard.js','utf8'),{window});return result;
}
for(const host of ['chocho.site','www.chocho.site','ahyoung-lee.github.io','localhost','127.0.0.1','[::1]'])assert.equal(open(host).redirect,null,host);
for(const host of ['copy.example','chocho.site.evil.example','evil-chocho.site'])assert.equal(open(host).redirect,'https://chocho.site/');
assert.equal(open('',{protocol:'file:'}).redirect,'https://chocho.site/');
const frame=open('chocho.site',{framed:true});assert(frame.classes.includes('site-embedded'));assert.equal(frame.notice.child.href,'https://chocho.site/');assert.equal(frame.notice.child.target,'_top');
console.log('PASS official host, copied-domain redirect and embedded-page notice');
