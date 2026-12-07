var $=function(i){return document.getElementById(i)},M=$("m"),S={};
try{S=JSON.parse(localStorage.getItem("cfg")||"{}")}catch(e){}
var tab="c",view="list",cur=null,timer=null;
function save(){localStorage.setItem("cfg",JSON.stringify(S))}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function msg(t){M.innerHTML='<div class="msg">'+t+'</div>'}
async function jget(u,h){var r=await fetch(u,{headers:h||{}});if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}
function setTab(t){tab=t;view="list";$("tc").className=t=="c"?"on":"";$("tf").className=t=="f"?"on":"";load()}
$("tc").onclick=function(){setTab("c")};$("tf").onclick=function(){setTab("f")};
$("rf").onclick=function(){load()};$("st").onclick=settings;
function settings(){
 clearInterval(timer);
 M.innerHTML='<div class="cd"><b>সেটিংস</b><p class="t">cricketdata.org ও football-data.org থেকে নেওয়া ফ্রি key এখানে বসান।</p>'+
 'ক্রিকেট key (CricAPI)<input id="k1" value="'+esc(S.c)+'">ফুটবল key (football-data.org)<input id="k2" value="'+esc(S.f)+'">'+
 'অটো আপডেট<select id="iv"><option value="0">বন্ধ</option><option value="60">প্রতি ১ মিনিট</option><option value="120">প্রতি ২ মিনিট</option><option value="300">প্রতি ৫ মিনিট</option></select>'+
 '<button class="btn" id="sv">সেভ করুন</button><p class="t">ফ্রি CricAPI-তে দিনে মাত্র ১০০ রিকোয়েস্ট, তাই অটো আপডেট কম রাখুন।</p></div>';
 $("iv").value=S.iv||"120";
 $("sv").onclick=function(){S.c=$("k1").value.trim();S.f=$("k2").value.trim();S.iv=$("iv").value;save();load()}
}
function arm(){clearInterval(timer);if(+S.iv>0)timer=setInterval(load,S.iv*1000)}
async function load(){
 arm();
 if(tab=="c"){if(!S.c)return msg("প্রথমে ⚙ থেকে ক্রিকেট key দিন।");view=="card"?card(cur):cricket()}
 else{if(!S.f)return msg("প্রথমে ⚙ থেকে ফুটবল key দিন।");foot()}
}
async function cricket(){
 view="list";msg("লোড হচ্ছে...");
 try{var d=await jget("https://api.cricapi.com/v1/currentMatches?apikey="+encodeURIComponent(S.c)+"&offset=0");
 if(d.status!="success")return msg("API ত্রুটি: "+esc(d.reason||d.status));
 var L=d.data||[];if(!L.length)return msg("এখন কোনো ম্যাচ নেই");
 M.innerHTML=L.map(function(m,i){return '<div class="cd" data-i="'+i+'"><div class="t">'+esc(m.matchType).toUpperCase()+' · '+esc(m.venue)+'</div>'+
  (m.score||[]).map(function(s){return '<div class="r"><span>'+esc(s.inning)+'</span><b>'+s.r+'/'+s.w+' <span class="dm" style="display:inline">('+s.o+' ওভার)</span></b></div>'}).join("")+
  '<div class="st'+(m.matchStarted&&!m.matchEnded?' live':'')+'">'+esc(m.status)+'</div></div>'}).join("");
 window._L=L;
 }catch(e){msg("লোড করা গেল না: "+esc(e.message))}
}
M.onclick=function(e){var c=e.target.closest(".cd[data-i]");if(c&&tab=="c"&&view=="list"){cur=window._L[+c.dataset.i];card(cur)}};
async function card(m){
 view="card";msg("স্কোরকার্ড লোড হচ্ছে...");
 try{var d=await jget("https://api.cricapi.com/v1/match_scorecard?apikey="+encodeURIComponent(S.c)+"&id="+m.id);
 if(d.status!="success")return msg("API ত্রুটি: "+esc(d.reason||d.status));
 var sc=(d.data&&d.data.scorecard)||[];
 var h='<button class="bk" id="bk">← ফিরে যান</button><div class="cd"><b>'+esc(m.name)+'</b><div class="st">'+esc(m.status)+'</div></div>';
 if(!sc.length)h+='<div class="msg">স্কোরকার্ড এখনো নেই</div>';
 sc.forEach(function(inn){
  h+='<h3>'+esc(inn.inning)+'</h3><div class="cd"><table><tr><th>ব্যাটার</th><th>রান</th><th>বল</th><th>৪</th><th>৬</th><th>SR</th></tr>'+
  (inn.batting||[]).map(function(b){return '<tr><td>'+esc(b.batsman&&b.batsman.name)+'<span class="dm">'+esc(b["dismissal-text"]||b.dismissal||"")+'</span></td><td><b>'+b.r+'</b></td><td>'+b.b+'</td><td>'+b["4s"]+'</td><td>'+b["6s"]+'</td><td>'+b.sr+'</td></tr>'}).join("")+
  '</table></div><div class="cd"><table><tr><th>বোলার</th><th>ও</th><th>মে</th><th>রান</th><th>উ</th><th>ইকো</th></tr>'+
  (inn.bowling||[]).map(function(b){return '<tr><td>'+esc(b.bowler&&b.bowler.name)+'</td><td>'+b.o+'</td><td>'+b.m+'</td><td>'+b.r+'</td><td><b>'+b.w+'</b></td><td>'+b.eco+'</td></tr>'}).join("")+'</table></div>'});
 M.innerHTML=h;$("bk").onclick=function(){view="list";cricket()}
 }catch(e){msg("লোড করা গেল না: "+esc(e.message))}
}
async function foot(){
 msg("লোড হচ্ছে...");
 try{var d=await jget("https://api.football-data.org/v4/matches",{"X-Auth-Token":S.f});
 var L=d.matches||[];if(!L.length)return msg("আজ কোনো ম্যাচ নেই");
 var F=new Intl.DateTimeFormat("bn-BD",{hour:"numeric",minute:"2-digit"});
 M.innerHTML=L.map(function(m){var s=m.score&&m.score.fullTime||{},live=m.status=="IN_PLAY"||m.status=="PAUSED",fin=m.status=="FINISHED";
  return '<div class="cd"><div class="t">'+esc(m.competition&&m.competition.name)+' · '+F.format(new Date(m.utcDate))+'</div>'+
  '<div class="r"><span>'+esc(m.homeTeam.shortName||m.homeTeam.name)+'</span><b>'+(s.home==null?"–":s.home)+'</b></div>'+
  '<div class="r"><span>'+esc(m.awayTeam.shortName||m.awayTeam.name)+'</span><b>'+(s.away==null?"–":s.away)+'</b></div>'+
  '<div class="st'+(live?' live':'')+'">'+(live?"● লাইভ":fin?"শেষ":"আসন্ন")+'</div></div>'}).join("");
 }catch(e){msg("লোড করা গেল না: "+esc(e.message)+"<br>ব্রাউজার ব্লক করলে একটি প্রক্সি লাগবে।")}
}
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
load();
