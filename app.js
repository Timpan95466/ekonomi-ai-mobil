const KEY="ekonomi-ai-v1";
const initial={transactions:[],budgets:{},goals:[],debts:[]};
let data=load();
function load(){try{return {...initial,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return structuredClone(initial)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
const $=id=>document.getElementById(id);
const today=new Date().toISOString().slice(0,10);
$("date").value=today;$("month").value=today.slice(0,7);$("goalDate").value=today;
const month=()=> $("month").value||today.slice(0,7);
const fmt=n=>Number(n||0).toLocaleString("sv-SE",{maximumFractionDigits:0})+" kr";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function monthTx(){return data.transactions.filter(t=>t.date.slice(0,7)===month())}
function txHtml(t){return `<div class="tx"><div>${esc(t.description)}<small>${esc(t.date)} · ${esc(t.category)} · ${esc(t.kind)}</small></div><div class="amount ${t.kind==="Inkomst"?"in":"out"}">${t.kind==="Inkomst"?"+":"−"}${fmt(t.amount)}</div></div>`}
function render(){
 const tx=monthTx(),income=tx.filter(t=>t.kind==="Inkomst").reduce((s,t)=>s+t.amount,0),expenses=tx.filter(t=>t.kind==="Utgift").reduce((s,t)=>s+t.amount,0);
 $("income").textContent=fmt(income);$("expenses").textContent=fmt(expenses);$("net").textContent=fmt(income-expenses);
 $("recent").innerHTML=tx.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(txHtml).join("")||'<p class="note">Inga transaktioner denna månad ännu.</p>';
 $("allTx").innerHTML=tx.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(txHtml).join("")||'<p class="note">Listan är tom.</p>';
 let cats={};tx.filter(t=>t.kind==="Utgift").forEach(t=>cats[t.category]=(cats[t.category]||0)+t.amount);
 $("categorySummary").innerHTML=Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div>${esc(c)} <strong style="float:right">${fmt(v)}</strong><div class="progress"><span style="width:${expenses?Math.min(v/expenses*100,100):0}%"></span></div></div>`).join("")||"Lägg till transaktioner för att se översikten.";
 $("budgets").innerHTML=Object.entries(data.budgets[month()]||{}).map(([c,b])=>{let actual=tx.filter(t=>t.kind==="Utgift"&&t.category===c).reduce((s,t)=>s+t.amount,0),pct=b?Math.min(actual/b*100,100):0;return `<div><strong>${esc(c)}</strong><span style="float:right">${fmt(actual)} / ${fmt(b)}</span><div class="progress"><span style="width:${pct}%"></span></div><small class="note">Kvar: ${fmt(b-actual)}</small></div>`}).join("")||'<p class="note">Budgeten är inte satt ännu.</p>';
 $("goalList").innerHTML=data.goals.map(g=>`<div class="tx"><div><strong>${esc(g.name)}</strong><small>${fmt(g.saved)} av ${fmt(g.target)} · datum ${esc(g.date||"")}</small><div class="progress"><span style="width:${g.target?Math.min(g.saved/g.target*100,100):0}%"></span></div></div></div>`).join("")||'<p class="note">Lägg till ett sparmål.</p>';
 $("debtList").innerHTML=data.debts.map(d=>`<div class="tx"><div>${esc(d.name)}<small>Ränta ${d.interest}%</small></div><strong>${fmt(d.balance)}</strong></div>`).join("")||'<p class="note">Inga skulder registrerade.</p>';
}
$("addTx").onclick=()=>{let description=$("description").value.trim(),amount=Number($("amount").value);if(!description||amount<=0)return alert("Fyll i beskrivning och positivt belopp.");data.transactions.push({date:$("date").value||today,description,amount,kind:$("kind").value,category:$("category").value});$("description").value="";$("amount").value="";save();go("home")};
$("saveBudget").onclick=()=>{let cat=$("budgetCategory").value,amount=Number($("budgetAmount").value);if(amount<=0)return alert("Ange budget över 0 kr.");data.budgets[month()]??={};data.budgets[month()][cat]=amount;save()};
$("addGoal").onclick=()=>{let name=$("goalName").value.trim(),target=Number($("goalTarget").value),saved=Number($("goalSaved").value);if(!name||target<=0)return alert("Ange namn och målsumma.");data.goals.push({name,target,saved,date:$("goalDate").value});$("goalName").value="";save()};
$("addDebt").onclick=()=>{let name=$("debtName").value.trim(),balance=Number($("debtBalance").value),interest=Number($("debtInterest").value);if(!name||balance<0)return alert("Ange skuldnamn och saldo.");data.debts.push({name,balance,interest});save()};
$("month").onchange=render;
function go(page){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===page))}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>go(b.dataset.page));
$("export").onclick=()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ekonomi-ai-backup-"+today+".json";a.click();URL.revokeObjectURL(a.href)};
$("import").onclick=async()=>{let f=$("backupFile").files[0];if(!f)return alert("Välj backupfil.");try{data={...initial,...JSON.parse(await f.text())};save();alert("Backup importerad.")}catch(e){alert("Filen kunde inte importeras.")}};
$("csvImport").onclick=async()=>{let f=$("csvFile").files[0];if(!f)return alert("Välj CSV-fil.");let lines=(await f.text()).trim().split(/\r?\n/),headers=lines.shift().split(",").map(s=>s.trim());let needed=["date","description","amount","category","kind"];if(!needed.every(h=>headers.includes(h)))return alert("CSV saknar kolumner: "+needed.join(", "));let ix=Object.fromEntries(headers.map((h,i)=>[h,i]));let added=0;for(let line of lines){let cells=line.split(",");let amount=Number(cells[ix.amount]);if(cells[ix.date]&&cells[ix.description]&&amount>0&&["Utgift","Inkomst"].includes(cells[ix.kind])){data.transactions.push({date:cells[ix.date],description:cells[ix.description],amount,category:cells[ix.category]||"Övrigt",kind:cells[ix.kind]});added++}}save();alert(`Importerade ${added} rader. Obs: enkel CSV-tolkning, kommaseparerade fält med citattecken stöds inte.`)};
$("clear").onclick=()=>{if(confirm("Är du säker? All lokal data tas bort.")){data=structuredClone(initial);save()}};
render();
