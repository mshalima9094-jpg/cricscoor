var $=function(i){return document.getElementById(i)},M=$("m"),S={};
try{S=JSON.parse(localStorage.getItem("cfg")||"{}")}catch(e){}
var tab="c",view="list",cur=null,timer=null,B="https://api.bigballsdata.com";
function save(){localStorage.setItem("cfg",JSON.stringify(S))}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function msg(t){M.innerHTML='<div class="msg">'+t+'</div>'}
function pick(o){for(var i=1;i<arguments.length;i++){var v=o&&o[arguments[i]];if(v!=null&&v!=="")return v}return ""}
function nm(x){return x&&typeof x=="object"?pick(x,"name","short_name","shortName"):x}
function sc(x){if(x==null)return"–";if(typeof x!="object")return x;
 if(Array.isArray(x))return x.map(sc).join(" & ");
 if(x.runs!=null)return x.runs+(x.wickets!=null?"/"+x.wickets:"")+(x.overs!=null?" ("+x.overs+" ov)":"");
 return Object.keys(x).map(function(k){return k+": "+sc(x[k])}).join(" · ")}
async function jget(u){var r=await fetch(u,{headers:{"Authorization":"Bearer "+S.k}});
 if(r.status==401||r.status==403)throw new Error("Key ঠিক নেই বা অনুমতি নেই (HTTP "+r.status+")");
 if(r.status==429)throw new Error("রিকোয়েস্ট লিমিট শেষ, একটু পরে চেষ্টা করুন");
 if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}
function setTab(t){tab=t;view="list";$("tc").className=t=="c"?"on":"";$("tf").className=t=="f"?"on":"";load()}
$("tc").onclick=function(){setTab("c")};$("tf").onclick=function(){setTab("f")};
$("rf").onclick=function(){load()};$("st").onclick=settings;
function settings(){
 clearInterval(timer);
 M.innerHTML='<div class="cd"><b>সেটিংস</b><p class="t">bigballsdata.com ড্যাশবোর্ড থেকে নেওয়া API key এখানে বসান (ক্রিকেট ও ফুটবল দুটোর জন্য একটাই)।</p>'+
 'BigBalls API key<input id="k1" value="'+esc(S.k)+'">'+
 'অটো আপডেট<select id="iv"><option value="0">বন্ধ</option><option value="60">প্রতি ১ মিনিট</option><option value="120">প্রতি ২ মিনিট</option><option value="300">প্রতি ৫ মিনিট</option></select>'+
 '<button class="btn" id="sv">সেভ করুন</button><p class="t">ফ্রি প্ল্যানে দিনে ২,০০০ রিকোয়েস্ট।</p></div>';
 $("iv").value=S.iv||"120";
 $("sv").onclick=function(){S.k=$("k1").value.trim();S.iv=$("iv").value;save();load()}
}
function arm(){clearInterval(timer);if(+S.iv>0)timer=setInterval(load,S.iv*1000)}
async function load(){
 arm();
 if(!S.k)return msg("প্রথমে ⚙ থেকে BigBalls API key দিন।");
 if(tab=="c"){view=="card"?card(cur):cricket()}else foot()
}
function dbg(L){return L.length?'<details class="msg"><summary>raw ডেটা (ডিবাগ)</summary><pre style="text-align:left;white-space:pre-wrap;font-size:11px">'+esc(JSON.stringify(L[0],null,1))+'</pre></details>':""}
async function cricket(){
 view="list";msg("লোড হচ্ছে...");
 try{var d=await jget(B+"/v1/cricket/matches?limit=20");
 var L=d.data||[];if(!L.length)return msg("এখন কোনো ম্যাচ নেই");
 M.innerHTML=L.map(function(m,i){return '<div class="cd" data-i="'+i+'"><div class="t">'+esc(pick(m,"league","competition","series"))+' · '+esc(pick(m,"venue"))+'</div>'+
  '<div class="r"><span>'+esc(nm(m.home))+' vs '+esc(nm(m.away))+'</span></div>'+
  '<div class="r"><b>'+esc(sc(m.score))+'</b></div>'+
  '<div class="st'+(/live|progress/i.test(m.status)?' live':'')+'">'+esc(pick(m,"status","result"))+'</div></div>'}).join("")+dbg(L);
 window._L=L;
 }catch(e){msg("লোড করা গেল না: "+esc(e.message))}
}
M.onclick=function(e){var c=e.target.closest(".cd[data-i]");if(c&&tab=="c"&&view=="list"){cur=window._L[+c.dataset.i];card(cur)}};
async function card(m){
 view="card";msg("স্কোরকার্ড লোড হচ্ছে...");
 try{var d=await jget(B+"/v1/cricket/matches/"+encodeURIComponent(m.id)+"/scorecard");
 var inns=(d.data&&d.data.innings)||[];
 var h='<button class="bk" id="bk">← ফিরে যান</button><div class="cd"><b>'+esc(nm(m.home))+' vs '+esc(nm(m.away))+'</b><div class="st">'+esc(pick(m,"status","result"))+'</div></div>';
 if(!inns.length)h+='<div class="msg">স্কোরকার্ড এখনো নেই</div>';
 inns.forEach(function(inn,k){
  h+='<h3>'+esc(pick(inn,"name","team","inning")||("ইনিংস "+(k+1)))+'</h3><div class="cd"><table><tr><th>ব্যাটার</th><th>রান</th><th>বল</th><th>৪</th><th>৬</th><th>SR</th></tr>'+
  (inn.batting||[]).map(function(b){return '<tr><td>'+esc(nm(pick(b,"name","player","batsman","player_name")))+'<span class="dm">'+esc(pick(b,"dismissal","dismissal_text","how_out"))+'</span></td><td><b>'+esc(pick(b,"runs","r"))+'</b></td><td>'+esc(pick(b,"balls","b"))+'</td><td>'+esc(pick(b,"fours","4s"))+'</td><td>'+esc(pick(b,"sixes","6s"))+'</td><td>'+esc(pick(b,"strike_rate","sr"))+'</td></tr>'}).join("")+
  '</table></div><div class="cd"><table><tr><th>বোলার</th><th>ও</th><th>মে</th><th>রান</th><th>উ</th><th>ইকো</th></tr>'+
  (inn.bowling||[]).map(function(b){return '<tr><td>'+esc(nm(pick(b,"name","player","bowler","player_name")))+'</td><td>'+esc(pick(b,"overs","o"))+'</td><td>'+esc(pick(b,"maidens","m"))+'</td><td>'+esc(pick(b,"runs","r"))+'</td><td><b>'+esc(pick(b,"wickets","w"))+'</b></td><td>'+esc(pick(b,"economy","eco"))+'</td></tr>'}).join("")+'</table></div>'});
 M.innerHTML=h;$("bk").onclick=function(){view="list";cricket()}
 }catch(e){msg("লোড করা গেল না: "+esc(e.message))}
}
async function foot(){
 msg("লোড হচ্ছে...");
 try{var d=await jget(B+"/v1/matches?sport=football&limit=30");
 var L=d.data||[];if(!L.length)return msg("এখন কোনো ম্যাচ নেই");
 M.innerHTML=L.map(function(m){var s=m.score,hs,as;
  if(s&&typeof s=="object"){hs=pick(s,"home","home_score");as=pick(s,"away","away_score")}else{hs=pick(m,"home_score");as=pick(m,"away_score")}
  var live=/live|progress|play/i.test(m.status);
  return '<div class="cd"><div class="t">'+esc(pick(m,"league","competition"))+' · '+esc(pick(m,"start_time","date","kickoff"))+'</div>'+
  '<div class="r"><span>'+esc(nm(m.home))+'</span><b>'+esc(hs===""?"–":hs)+'</b></div>'+
  '<div class="r"><span>'+esc(nm(m.away))+'</span><b>'+esc(as===""?"–":as)+'</b></div>'+
  '<div class="st'+(live?' live':'')+'">'+esc(m.status)+'</div></div>'}).join("")+dbg(L);
 }catch(e){msg("লোড করা গেল না: "+esc(e.message))}
}
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
load();
