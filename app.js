var app=document.getElementById("app"),state={q:"",cat:""};
var RESERVED=["home","rules","correction","submit"];
var BASE_TITLE="NetPinoy Wiki";

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function safeUrl(u){return /^https?:\/\//i.test(u||"")?u:"#"}

/* linisin at i-validate ang DATA para hindi mag-crash ang site */
var seen={};
DATA=(typeof DATA!=="undefined"&&Array.isArray(DATA)?DATA:[]).filter(function(e){
 if(!e||!/^[A-Za-z0-9-]+$/.test(e.slug||"")){console.warn("Invalid slug, nilaktawan:",e&&e.slug);return false}
 if(RESERVED.indexOf(e.slug)>-1||seen[e.slug]){console.warn("Reserved o duplicate na slug, nilaktawan:",e.slug);return false}
 seen[e.slug]=1;
 e.name=e.name||e.slug;e.alias=e.alias||"";e.cat=e.cat||"";e.known=e.known||"";e.summary=e.summary||"";
 e.timeline=Array.isArray(e.timeline)?e.timeline:[];e.related=Array.isArray(e.related)?e.related:[];
 return true;
});
function find(s){return DATA.filter(function(e){return e.slug===s})[0]}
function setTitle(t){document.title=t?t+" | "+BASE_TITLE:BASE_TITLE}

function home(){
 setTitle("");
 var h='<section class="hero"><h1>Wiki ng Pinoy Internet Culture</h1><p>Database ng mga kilala sa net: clout chasers, trolls, vloggers, at meme personalities. Public info at may source lang.</p></section>';
 h+='<div class="bar"><input id="q" type="search" aria-label="Maghanap" placeholder="Hanapin ang pangalan, alias, o keyword" value="'+esc(state.q)+'"><button type="button" class="g" id="rnd">Random</button></div>';
 h+='<div class="chips" id="chips"></div><div class="grid" id="list"></div>';
 app.innerHTML=h;
 document.getElementById("q").oninput=function(e){state.q=e.target.value;renderList()};
 document.getElementById("rnd").onclick=function(){
  if(!DATA.length)return;
  var cur=(location.hash||"").slice(1),pool=DATA.filter(function(e){return e.slug!==cur});
  var pick=(pool.length?pool:DATA)[Math.floor(Math.random()*(pool.length||DATA.length))];
  location.hash=pick.slug;
 };
 renderChips();renderList();
}
function renderChips(){
 var c=document.getElementById("chips");if(!c)return;
 var all=[""].concat(CATS),h="";
 all.forEach(function(k){h+='<button type="button" class="chip'+(state.cat===k?" on":"")+'" aria-pressed="'+(state.cat===k)+'" data-c="'+esc(k)+'">'+(k?esc(k):"Lahat")+'</button>'});
 c.innerHTML=h;
 Array.prototype.forEach.call(c.querySelectorAll("button"),function(b){b.onclick=function(){state.cat=b.getAttribute("data-c");renderChips();renderList()}});
}
function renderList(){
 var l=document.getElementById("list");if(!l)return;
 var q=state.q.trim().toLowerCase();
 var r=DATA.filter(function(e){
  if(state.cat&&e.cat!==state.cat)return false;
  return !q||(e.name+" "+e.alias+" "+e.known+" "+e.summary+" "+e.cat).toLowerCase().indexOf(q)>-1;
 });
 if(!r.length){l.innerHTML='<div class="empty" style="grid-column:1/-1">'+(DATA.length?"Walang nahanap.":"Wala pang entries.")+'</div>';return}
 l.innerHTML=r.map(function(e){return '<a class="cd" href="#'+e.slug+'"><span class="tag">'+esc(e.cat)+'</span><h3>'+esc(e.name)+'</h3><p>'+esc(e.known)+'</p></a>'}).join("");
}
function entry(e){
 setTitle(e.name);
 var h='<article class="art"><span class="tag">'+esc(e.cat)+'</span><h1>'+esc(e.name)+'</h1>';
 h+='<dl class="box"><dt>Alias</dt><dd>'+esc(e.alias||"-")+'</dd><dt>Kilala sa</dt><dd>'+esc(e.known||"-")+'</dd><dt>Kategorya</dt><dd>'+esc(e.cat||"-")+'</dd></dl>';
 h+='<h2>Buod</h2><p>'+esc(e.summary)+'</p><h2>Timeline</h2>';
 if(e.timeline.length){
  h+='<ul class="tl">';
  e.timeline.forEach(function(t){
   t=Array.isArray(t)?t:[];
   h+='<li><b>'+esc(t[0])+'</b>'+esc(t[1])+(t[3]?' <a href="'+esc(safeUrl(t[3]))+'" target="_blank" rel="noopener noreferrer">['+esc(t[2]||"source")+']</a>':'')+'</li>';
  });
  h+='</ul>';
 }else h+='<p class="empty">Wala pang timeline.</p>';
 var rel=e.related.map(function(s){var r=find(s);return r?'<a href="#'+r.slug+'">'+esc(r.name)+'</a>':""}).filter(Boolean);
 if(rel.length)h+='<h2>Kaugnay</h2><p>'+rel.join(" · ")+'</p>';
 h+='<div class="warn">May mali o gusto mong ipatanggal? <a href="#correction">Mag-request ng correction/removal</a>.</div>';
 h+='<p><a href="#home">← Bumalik sa listahan</a></p></article>';
 app.innerHTML=h;
}
function rules(){
 setTitle("Patakaran");
 app.innerHTML='<article class="art"><h1>Patakaran ng Wiki</h1><ul>'+
 '<li>Public figures at public posts lang.</li>'+
 '<li>Bawal ang personal info: address, numero, pamilya, workplace.</li>'+
 '<li>Bawal ang menor de edad.</li>'+
 '<li>May source link ang bawat claim. Facts lang, hindi opinyon o insulto.</li>'+
 '<li>Walang comments section para iwas harassment.</li>'+
 '<li>Tatanggapin ang correction at removal requests.</li></ul>'+
 '<div class="warn">Sa Pilipinas, puwedeng makasuhan ng cyber libel (RA 10175) ang mga online post. Magpakonsulta sa abogado bago ilunsad nang totoo.</div>'+
 '</article>';
}
function formPage(title,kind){
 setTitle(title);
 app.innerHTML='<article class="art"><h1>'+esc(title)+'</h1><form id="f">'+
 '<label for="fn">Pangalan ng entry</label><input id="fn" name="n" required>'+
 '<label for="fs">Source link</label><input id="fs" name="s" type="url" placeholder="https://" required>'+
 '<label for="fd">'+(kind==="c"?"Ano ang itatama o ipatatanggal?":"Bakit dapat isama? (facts lang)")+'</label><textarea id="fd" name="d" rows="5" required></textarea>'+
 '<label for="fe">Email mo (optional)</label><input id="fe" name="e" type="email">'+
 '<p><button type="submit">Ipadala</button></p></form><div id="msg" aria-live="polite"></div></article>';
 document.getElementById("f").onsubmit=function(ev){
  ev.preventDefault();var f=ev.target;
  var subj=(kind==="c"?"Correction: ":"Suggestion: ")+f.n.value;
  var body="Entry: "+f.n.value+"\nSource: "+f.s.value+"\n\n"+f.d.value+"\n\nContact: "+f.e.value;
  var m=document.getElementById("msg");
  if(typeof CONTACT_EMAIL==="string"&&/^\S+@\S+\.\S+$/.test(CONTACT_EMAIL)){
   m.innerHTML='<div class="warn">Pindutin para ipadala: <a href="mailto:'+esc(CONTACT_EMAIL)+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body)+'">Buksan ang email app</a></div>';
  }else{
   m.innerHTML='<div class="warn">Wala pang naka-set na email ng wiki (CONTACT_EMAIL sa data.js). Kopyahin ang mensahe sa ibaba at ipadala sa admin.</div><textarea rows="7" readonly aria-label="Mensahe">'+esc(subj+"\n\n"+body)+'</textarea>';
  }
 };
}
function route(){
 var h="home";
 try{h=decodeURIComponent((location.hash||"#home").slice(1))||"home"}catch(x){}
 window.scrollTo(0,0);
 Array.prototype.forEach.call(document.querySelectorAll("nav a[data-r]"),function(a){a.classList.toggle("on",a.getAttribute("data-r")===h)});
 if(h==="home")home();
 else if(h==="rules")rules();
 else if(h==="correction")formPage("Request Correction / Removal","c");
 else if(h==="submit")formPage("Mag-suggest ng Entry","s");
 else{
  var e=find(h);
  if(e)entry(e);else{setTitle("Hindi nahanap");app.innerHTML='<div class="empty">Walang page na ganyan. <a href="#home">Bumalik</a></div>'}
 }
}
/* light/dark mode, naaalala ang pinili */
function isDark(){
 var t=document.documentElement.getAttribute("data-theme");
 return t?t==="dark":window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches;
}
try{var saved=localStorage.getItem("netpinoy-theme");if(saved==="dark"||saved==="light")document.documentElement.setAttribute("data-theme",saved)}catch(x){}
document.getElementById("th").onclick=function(){
 var n=isDark()?"light":"dark";
 document.documentElement.setAttribute("data-theme",n);
 try{localStorage.setItem("netpinoy-theme",n)}catch(x){}
};
window.addEventListener("hashchange",route);
route();
