(function(){
  var DAY=86400000, now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  function dt(off){return new Date(today.getTime()+off*DAY)}
  function fmt(d){return d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  var assigns=[
    ["DBMS","ER diagram and normalization",2],["Operating Systems","Process scheduling programs",5],
    ["Computer Networks","Subnetting worksheet",9],["Software Engineering","SRS for mini project",-1],
    ["Engineering Maths","Unit 2 problem set",-4,true],["DBMS Lab","SQL queries file",-7,true]
  ].map(function(a){return {s:a[0],t:a[1],due:dt(a[2]),done:!!a[3]}});
  var results={
    "Semester 4":[["Data Structures",4,34,52],["Discrete Maths",4,30,41],["Computer Organization",3,28,39],["OOP with Java",4,35,55],["Technical Writing",2,32,44]],
    "Semester 3":[["Maths III",4,29,38],["Digital Electronics",3,31,46],["Python Programming",3,36,50],["Data Communication",3,27,35],["Environmental Studies",2,33,48]]
  };
  var regular=["Database Management Systems","Operating Systems","Computer Networks","Software Engineering","Engineering Maths"];
  var backlog=["Data Communication (Semester 3)","Discrete Maths (Semester 4)"];
  var examDue=dt(9), filter="All", formDone=null;
  try{var d=JSON.parse(localStorage.getItem("sp-done")||"{}");Object.keys(d).forEach(function(i){if(assigns[i]){assigns[i].done=true;assigns[i].file=typeof d[i]==="string"?d[i]:""}})}catch(e){}
  try{formDone=JSON.parse(localStorage.getItem("sp-form"))}catch(e){}
  try{var th=localStorage.getItem("sp-theme");if(th)document.documentElement.setAttribute("data-theme",th)}catch(e){}

  function grade(t){return t>=90?["O",10]:t>=80?["A+",9]:t>=70?["A",8]:t>=60?["B+",7]:t>=50?["B",6]:t>=40?["C",5]:["F",0]}
  function sgpa(list){var c=0,p=0;list.forEach(function(r){c+=r[1];p+=r[1]*grade(r[2]+r[3])[1]});return {c:c,v:p/c}}
  var att=[["DBMS",24,30],["Operating Systems",20,28],["Computer Networks",18,26],["Engineering Maths",27,30],["Software Engineering",15,24]].map(function(x){return {n:x[0],a:x[1],t:x[2]}});
  function totals(){var a=0,t=0;att.forEach(function(s){a+=s.a;t+=s.t});return a+" of "+t+" classes"}
  function status(a){return a.done?["Submitted","b-ok"]:a.due<today?["Overdue","b-bad"]:["Pending","b-warn"]}

  function renderDash(){
    var pend=assigns.filter(function(a){return !a.done}).length;
    var cards=document.getElementById("cards");cards.innerHTML="";
    [["Attendance",totals(),"Click to see full attendance"],["Pending assignments",pend,pend?"Check the Assignments tab":"All submitted"],["Exam form",formDone?"Submitted":"Not filled",formDone?"Ref "+formDone.ref:"Last date "+fmt(examDue)]].forEach(function(c){
      var d=el("div","card");if(c[0]==="Attendance"){d.className="card click";d.tabIndex=0;d.setAttribute("role","link");d.onclick=function(){location.hash="#attendance"};d.onkeydown=function(e){if(e.key==="Enter")location.hash="#attendance"}}d.appendChild(el("div","l",c[0]));d.appendChild(el("div","v",c[1]));d.appendChild(el("div","n",c[2]));cards.appendChild(d)});
    var ul=document.getElementById("dueSoon");ul.innerHTML="";
    var list=assigns.filter(function(a){return !a.done}).sort(function(a,b){return a.due-b.due});
    if(!list.length)ul.appendChild(el("li","muted","Nothing due. Nice work."));
    list.slice(0,4).forEach(function(a){var li=el("li","row");var l=el("div");l.appendChild(el("strong",null,a.t));l.appendChild(el("div","muted",a.s));li.appendChild(l);var s=status(a);li.appendChild(el("span","badge "+s[1],a.due<today?"Overdue":"Due "+fmt(a.due)));ul.appendChild(li)});
    var n=document.getElementById("notices");n.innerHTML="";
    [["Exam form last date is "+fmt(examDue)+".","Exam"],["Semester 4 results are declared.","Result"],["Library books must be returned by "+fmt(dt(6))+".","Library"]].forEach(function(x){var li=el("li","row");li.appendChild(el("span",null,x[0]));li.appendChild(el("span","badge b-warn",x[1]));n.appendChild(li)});
  }

  function renderAssign(){
    var tabs=document.getElementById("atabs");tabs.innerHTML="";
    ["All","Pending","Submitted"].forEach(function(f){var b=el("button","tab"+(f===filter?" on":""),f);b.type="button";b.onclick=function(){filter=f;renderAssign()};tabs.appendChild(b)});
    var body=document.getElementById("abody");body.innerHTML="";
    assigns.forEach(function(a,i){
      var s=status(a);if(filter==="Pending"&&a.done)return;if(filter==="Submitted"&&!a.done)return;
      var tr=el("tr");tr.appendChild(el("td",null,a.s));tr.appendChild(el("td",null,a.t));tr.appendChild(el("td",null,fmt(a.due)));
      var td=el("td");td.appendChild(el("span","badge "+s[1],s[0]));tr.appendChild(td);
      var ac=el("td");
      if(!a.done){var inp=el("input");inp.type="file";inp.accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt,.png,.jpg,.jpeg";inp.style.display="none";inp.setAttribute("aria-label","Choose file for "+a.t);var b=el("button","btn sm","Upload and submit");b.type="button";b.onclick=function(){inp.click()};inp.onchange=function(){var f=inp.files[0];if(!f)return;if(f.size>10*1024*1024){b.textContent="File too big (max 10 MB)";return}a.done=true;a.file=f.name;try{var m={};assigns.forEach(function(x,j){if(x.done)m[j]=x.file||""});localStorage.setItem("sp-done",JSON.stringify(m))}catch(e){}renderAssign();renderDash()};ac.appendChild(inp);ac.appendChild(b)}else if(a.file){var fl=el("span","muted",a.file);fl.style.fontSize="14px";ac.appendChild(fl)}
      tr.appendChild(ac);body.appendChild(tr)});
  }

  function renderResults(){
    var k=document.getElementById("sem").value,list=results[k],body=document.getElementById("rbody");body.innerHTML="";
    list.forEach(function(r){var t=r[2]+r[3],g=grade(t),tr=el("tr");
      tr.appendChild(el("td",null,r[0]));[r[1],r[2],r[3],t].forEach(function(v){tr.appendChild(el("td","num",v))});
      var td=el("td");td.appendChild(el("span","badge "+(g[0]==="F"?"b-bad":"b-ok"),g[0]));tr.appendChild(td);body.appendChild(tr)});
    var s=sgpa(list),sum=document.getElementById("rsum");sum.innerHTML="";
    [["SGPA",s.v.toFixed(2)],["Credits",s.c],["Result","Pass"]].forEach(function(x){var d=el("div");d.appendChild(el("b",null,x[1]));d.appendChild(el("span","muted",x[0]));sum.appendChild(d)});
  }

  function renderAtt(){
    var cs=document.getElementById("acards");cs.innerHTML="";
    var A=0,T=0;att.forEach(function(s){A+=s.a;T+=s.t});
    [["Classes attended",A,"Across all subjects"],["Classes absent",T-A,"Across all subjects"],["Total classes",T,"Held so far"]].forEach(function(c){var d=el("div","card");d.appendChild(el("div","l",c[0]));d.appendChild(el("div","v",c[1]));d.appendChild(el("div","n",c[2]));cs.appendChild(d)});
    var body=document.getElementById("atbody");body.innerHTML="";
    att.forEach(function(s){
      var tr=el("tr");
      tr.appendChild(el("td",null,s.n));tr.appendChild(el("td","num",s.a));tr.appendChild(el("td","num",s.t-s.a));tr.appendChild(el("td","num",s.t));
      body.appendChild(tr)});
  }

  function fee(){var n=document.querySelectorAll("#bk input:checked").length;document.getElementById("fee").textContent="₹"+(1200+400*n).toLocaleString("en-IN")}
  function renderForm(){
    var box=document.getElementById("formBox");
    if(formDone){
      box.className="panel done";box.innerHTML="";
      box.appendChild(el("h2",null,"Exam form submitted"));
      box.appendChild(el("p",null,"Reference number: "+formDone.ref));
      box.appendChild(el("p",null,"Papers: "+formDone.papers+". Total fee: ₹"+formDone.fee.toLocaleString("en-IN")+"."));
      box.appendChild(el("p","muted","Pay the fee at the accounts office before "+fmt(examDue)+". Keep this reference number for your admit card."));
      var b=el("button","btn","Fill again");b.type="button";b.onclick=function(){formDone=null;try{localStorage.removeItem("sp-form")}catch(e){}location.reload()};box.appendChild(b);return}
    document.getElementById("last").textContent="Last date to submit: "+fmt(examDue)+".";
    var reg=document.getElementById("reg"),bk=document.getElementById("bk");reg.innerHTML="";bk.innerHTML="";
    regular.forEach(function(r){var l=el("label","chk");var i=el("input");i.type="checkbox";i.checked=true;i.disabled=true;l.appendChild(i);l.appendChild(el("span",null,r));reg.appendChild(l)});
    backlog.forEach(function(r){var l=el("label","chk");var i=el("input");i.type="checkbox";i.onchange=fee;i.value=r;l.appendChild(i);l.appendChild(el("span",null,r));bk.appendChild(l)});
    document.getElementById("ef").onsubmit=function(e){
      e.preventDefault();
      var picks=[].slice.call(document.querySelectorAll("#bk input:checked")).map(function(i){return i.value});
      formDone={ref:"EXF"+String(Date.now()).slice(-6),papers:regular.length+picks.length+" ("+regular.length+" regular"+(picks.length?", "+picks.length+" backlog":"")+")",fee:1200+400*picks.length};
      try{localStorage.setItem("sp-form",JSON.stringify(formDone))}catch(x){}
      renderForm();renderDash();
    };
    fee();
  }

  var titles={dashboard:"Dashboard",attendance:"Attendance",assignments:"Assignments",results:"Results","exam-form":"Exam form"};
  function route(){
    var v=(location.hash||"#dashboard").slice(1);if(!titles[v])v="dashboard";
    document.querySelectorAll(".view").forEach(function(s){s.classList.toggle("on",s.id==="v-"+v)});
    document.querySelectorAll("nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("data-v")===v)});
    document.getElementById("title").textContent=titles[v];
  }
  window.addEventListener("hashchange",route);

  var sem=document.getElementById("sem");Object.keys(results).forEach(function(k){var o=el("option",null,k);o.value=k;sem.appendChild(o)});sem.onchange=renderResults;
  document.getElementById("theme").onclick=function(){
    var r=document.documentElement,c=r.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"),n=c==="dark"?"light":"dark";
    r.setAttribute("data-theme",n);try{localStorage.setItem("sp-theme",n)}catch(e){}};

  document.getElementById("reset").onclick=function(){try{localStorage.removeItem("sp-done");localStorage.removeItem("sp-form")}catch(e){}location.reload()};
  renderDash();renderAtt();renderAssign();renderResults();renderForm();route();
})();
