var app=document.getElementById("app"),state={q:"",cat:""};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function safeUrl(u){return /^https?:\/\//.test(u)?u:"#"}
function find(s){return DATA.filter(function(e){return e.slug===s})[0]}

function home(){
var h='<section class="hero"><h1>Wiki ng Pinoy Internet Culture</h1><p>Database ng mga kilala sa net: clout chasers, trolls, vloggers, at meme personalities. Public info at may source lang.</p></section>';
h+='<div class="bar"><input id="q" type="search" placeholder="Hanapin ang pangalan, alias, o keyword" value="'+esc(state.q)+'"><button class="g" id="rnd">Random</button></div>';
h+='<div class="chips" id="chips"></div><div class="grid" id="list"></div>';
app.innerHTML=h;
document.getElementById("q").oninput=function(e){state.q=e.target.value;renderList()};
document.getElementById("rnd").onclick=function(){location.hash=DATA[Math.floor(Math.random()*DATA.length)].slug};
renderChips();renderList();
}
function renderChips(){
var c=document.getElementById("chips");if(!c)return;
var all=[""].concat(CATS),h="";
all.forEach(function(k){h+='<button class="chip'+(state.cat===k?" on":"")+'" data-c="'+esc(k)+'">'+(k||"Lahat")+'</button>'});
c.innerHTML=h;
Array.prototype.forEach.call(c.querySelectorAll("button"),function(b){b.onclick=function(){state.cat=b.getAttribute("data-c");renderChips();renderList()}});
}
function renderList(){
var l=document.getElementById("list");if(!l)return;
var q=state.q.toLowerCase();
var r=DATA.filter(function(e){
if(state.cat&&e.cat!==state.cat)return false;
return !q||(e.name+" "+e.alias+" "+e.known+" "+e.summary+" "+e.cat).toLowerCase().indexOf(q)>-1});
if(!r.length){l.innerHTML='<div class="empty" style="grid-column:1/-1">Walang nahanap.</div>';return}
l.innerHTML=r.map(function(e){return '<a class="cd" href="#'+e.slug+'"><span class="tag">'+esc(e.cat)+'</span><h3>'+esc(e.name)+'</h3><p>'+esc(e.known)+'</p></a>'}).join("");
}
function entry(e){
var h='<article class="art"><span class="tag">'+esc(e.cat)+'</span><h1>'+esc(e.name)+'</h1>';
h+='<dl class="box"><dt>Alias</dt><dd>'+esc(e.alias)+'</dd><dt>Kilala sa</dt><dd>'+esc(e.known)+'</dd><dt>Kategorya</dt><dd>'+esc(e.cat)+'</dd></dl>';
h+='<h2>Buod</h2><p>'+esc(e.summary)+'</p><h2>Timeline</h2><ul class="tl">';
e.timeline.forEach(function(t){h+='<li><b>'+esc(t[0])+'</b>'+esc(t[1])+' <a href="'+safeUrl(t[3])+'" target="_blank" rel="noopener noreferrer">['+esc(t[2])+']</a></li>'});
h+='</ul>';
if(e.related&&e.related.length){h+='<h2>Kaugnay</h2><p>'+e.related.map(function(s){var r=find(s);return r?'<a href="#'+s+'">'+esc(r.name)+'</a>':""}).join(" · ")+'</p>'}
h+='<div class="warn">May mali o gusto mong ipatanggal? <a href="#correction">Mag-request ng correction/removal</a>.</div>';
h+='<p><a href="#home">← Bumalik sa listahan</a></p></article>';
app.innerHTML=h;
}
function rules(){
app.innerHTML='<article class="art"><h1>Patakaran ng Wiki</h1><ul>'+
'<li>Public figures at public posts lang.</li>'+
'<li>Bawal ang personal info: address, numero, pamilya, workplace.</li>'+
'<li>Bawal ang menor de edad.</li>'+
'<li>May source link ang bawat claim. Facts lang, hindi opinyon o insulto.</li>'+
'<li>Walang comments section para iwas harassment.</li>'+
'<li>Tatanggapin ang correction at removal requests.</li></ul>'+
'<div class="warn">Sa Pilipinas, puwedeng makasuhan ng cyber libel (RA 10175) ang mga online post. Magpakonsulta sa abogado bago ilunsad nang totoo.</div>'+
'<h2>Template ng bagong entry</h2><pre>'+esc('{slug:"pangalan-ng-tao",name:"Pangalan",alias:"Alias",cat:"Troll",\nknown:"Kilala sa...",summary:"Buod na facts lang.",\ntimeline:[["2023-01","Nangyari...","Pangalan ng source","https://link"]],\nrelated:["ibang-slug"]}')+'</pre></article>';
}
function formPage(title,kind){
app.innerHTML='<article class="art"><h1>'+title+'</h1><form id="f">'+
'<label>Pangalan ng entry</label><input name="n" required>'+
'<label>Source link</label><input name="s" type="url" placeholder="https://" required>'+
'<label>'+(kind==="c"?"Ano ang itatama o ipatatanggal?":"Bakit dapat isama? (facts lang)")+'</label><textarea name="d" rows="5" required></textarea>'+
'<label>Email mo (optional)</label><input name="e" type="email">'+
'<p><button type="submit">Ipadala</button></p></form><div id="msg"></div></article>';
document.getElementById("f").onsubmit=function(ev){
ev.preventDefault();var f=ev.target;
var body="Entry: "+f.n.value+"\nSource: "+f.s.value+"\n\n"+f.d.value+"\n\nContact: "+f.e.value;
var to="ilagay-ang-email-mo@example.com";
document.getElementById("msg").innerHTML='<div class="warn">Palitan muna ang email address sa code (variable <b>to</b>). Pindutin ang link para ipadala: <a href="mailto:'+to+'?subject='+encodeURIComponent((kind==="c"?"Correction: ":"Suggestion: ")+f.n.value)+'&body='+encodeURIComponent(body)+'">Buksan ang email app</a></div>';
};
}
function route(){
var h=(location.hash||"#home").slice(1);
window.scrollTo(0,0);
if(h==="home"||h==="")return home();
if(h==="rules")return rules();
if(h==="correction")return formPage("Request Correction / Removal","c");
if(h==="submit")return formPage("Mag-suggest ng Entry","s");
var e=find(h);
if(e)entry(e);else app.innerHTML='<div class="empty">Walang page na ganyan. <a href="#home">Bumalik</a></div>';
}
document.getElementById("th").onclick=function(ev){
ev.preventDefault();
var r=document.documentElement,dark=r.getAttribute("data-theme")==="dark"||(!r.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme: dark)").matches);
r.setAttribute("data-theme",dark?"light":"dark");
};
window.addEventListener("hashchange",route);
route();
