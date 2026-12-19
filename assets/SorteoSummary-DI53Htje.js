const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jspdf.es.min-DVWt_G9n.js","assets/index-BhmsQ5PM.js","assets/index-DkrWMhys.css"])))=>i.map(i=>d[i]);
var T=(t,c,i)=>new Promise((g,a)=>{var b=e=>{try{m(i.next(e))}catch(u){a(u)}},l=e=>{try{m(i.throw(e))}catch(u){a(u)}},m=e=>e.done?g(e.value):Promise.resolve(e.value).then(b,l);m((i=i.apply(t,c)).next())});import{_ as L,r as f,n as q,o as O,j as s}from"./index-BhmsQ5PM.js";const K=t=>{if(t){const b=String(t).includes("T")?String(t):`${String(t).replace(" ","T")}Z`,l=new Date(b);if(!Number.isNaN(l.getTime())){const m=l.getUTCFullYear(),e=String(l.getUTCMonth()+1).padStart(2,"0"),u=String(l.getUTCDate()).padStart(2,"0");return`${m}-${e}-${u}`}}const c=new Date,i=c.getFullYear(),g=String(c.getMonth()+1).padStart(2,"0"),a=String(c.getDate()).padStart(2,"0");return`${i}-${g}-${a}`};let R=null;const I=()=>(R||(R=Promise.all([L(()=>import("./jspdf.es.min-DVWt_G9n.js").then(t=>t.j),__vite__mapDeps([0,1,2])),L(()=>import("./jspdf.plugin.autotable-CKtiwk4G.js"),[])]).catch(t=>{throw R=null,t})),R),V=()=>{I().catch(()=>{})};function Z(b){return T(this,arguments,function*({sorteo:t,races:c,reservas:i,divisionText:g,dateText:a}){const[{jsPDF:l},{default:m}]=yield I(),e=new l({orientation:"portrait",unit:"mm",format:"a4"});e.setFont("helvetica","bold"),e.setFontSize(18),e.setTextColor(0),e.text("Resumen del sorteo",15,20),e.setFont("helvetica","normal"),e.setFontSize(11);const u=a?`${g} · ${a}`:`${g}`;e.text(u,15,28);const h=Array.isArray(c)?c:[],j=Array.isArray(i)?i:[],k=Math.max(h.length,1),P=6,S=(180-P*(k-1))/k,w=h.reduce((n,F)=>Math.max(n,(F.asignaciones||[]).length),0);let N=10,y=2;w>24&&(N=8.5,y=1.4),w>32&&(N=7,y=1),w>42&&(N=6,y=.7);const r=40;let o=r;if(h.forEach((n,F)=>{var D,E;e.getNumberOfPages()>1&&e.setPage(1);const _=15+F*(S+P);e.setFont("helvetica","bold"),e.setFontSize(12),e.setTextColor(0),e.text(`Carrera ${n.numero}`,_,r);const U=[...n.asignaciones||[]].sort((C,$)=>Number(C.orden)-Number($.orden)).map(C=>{var $,A,M;return[String(($=C.orden)!=null?$:""),String((A=C.nombre)!=null?A:""),String((M=C.kart_numero)!=null?M:"")]});m(e,{startY:r+3,head:[["#","Piloto","Kart"]],body:U,theme:"grid",tableWidth:S,margin:{left:_,right:210-_-S,top:15,bottom:15},pageBreak:"avoid",rowPageBreak:"avoid",styles:{font:"helvetica",fontSize:N,cellPadding:y,textColor:20,lineColor:180,lineWidth:.2,overflow:"ellipsize"},headStyles:{fillColor:235,textColor:20,fontStyle:"bold"},columnStyles:{0:{cellWidth:8,halign:"center"},2:{cellWidth:13,halign:"center",fontStyle:"bold"}}}),o=Math.max(o,(E=(D=e.lastAutoTable)==null?void 0:D.finalY)!=null?E:r)}),j.length>0){const n=o+10;e.setFont("helvetica","bold"),e.setFontSize(12),e.setTextColor(0),e.text("Reservas",15,n),e.setFont("helvetica","normal"),e.setFontSize(10),e.setTextColor(20),e.text(e.splitTextToSize(j.join(", "),180),15,n+6)}const p=e.getNumberOfPages();for(let n=1;n<=p;n+=1)e.setPage(n),e.setFont("helvetica","normal"),e.setFontSize(8),e.setTextColor(120),e.text("Canary Karting",15,290),e.text(`Página ${n} de ${p}`,195,290,{align:"right"});const d=K(t==null?void 0:t.created_at),z=`sorteo-division-${t==null?void 0:t.division}-${d}.pdf`,x=e.output("blob"),v=new File([x],z,{type:"application/pdf"});if(navigator.canShare&&navigator.canShare({files:[v]}))try{yield navigator.share({files:[v],title:"Resumen del sorteo"});return}catch(n){if(n&&n.name==="AbortError")return}e.save(z)})}const Y=t=>`${t}ª División`,B=t=>t==="id inválido"?"El servidor del sorteo aún no está actualizado. Reinicia o actualiza el backend.":t,W=t=>{if(!t)return"";const c=String(t).includes("T")?String(t):`${String(t).replace(" ","T")}Z`,i=new Date(c);return Number.isNaN(i.getTime())?String(t):i.toLocaleString("es-ES",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})},Q=()=>{const[t,c]=f.useState([]),[i,g]=f.useState(null),[a,b]=f.useState(null),[l,m]=f.useState(!0),[e,u]=f.useState(""),[h,j]=f.useState(!1),k=f.useRef(0);f.useEffect(()=>{a&&V()},[a]);const P=()=>T(null,null,function*(){if(!(!a||h)){j(!0);try{yield Z({sorteo:a,races:N,reservas:y,divisionText:Y(a.division),dateText:W(a.created_at)})}catch(r){console.error("Error exportando PDF",r),alert("No se pudo generar el PDF.")}finally{j(!1)}}}),S=f.useCallback(()=>T(null,null,function*(){var z;const r=++k.current,[o,p]=yield Promise.all([q(),O()]);if(r!==k.current)return;let d=[];if(o.success&&Array.isArray(o.data)&&(d=o.data.map(x=>Number(x.division)).filter(x=>Number.isFinite(x)&&x>0)),p.success&&p.data){const x=p.data,v=Number(x.division);d.includes(v)||(d=[...d,v]),d=Array.from(new Set(d)).sort((n,F)=>n-F),c(d),g(v),b(x)}else d=Array.from(new Set(d)).sort((x,v)=>x-v),c(d),g((z=d[0])!=null?z:null),b(null),p.success||u(B(p.error)||"No se pudo cargar el sorteo.");m(!1)}),[]);f.useEffect(()=>(S(),()=>{k.current+=1}),[S]);const w=r=>T(null,null,function*(){const o=++k.current;g(r),m(!0),u("");const p=yield O(r);o===k.current&&(p.success?b(p.data):(b(null),u(B(p.error)||"No se pudo cargar el sorteo.")),m(!1))}),N=f.useMemo(()=>!a||!Array.isArray(a.carreras)?[]:[...a.carreras].sort((r,o)=>Number(r.numero)-Number(o.numero)),[a]),y=f.useMemo(()=>!a||!Array.isArray(a.reservas)?[]:a.reservas.map(r=>String(r)).filter(Boolean),[a]);return s.jsxs(s.Fragment,{children:[s.jsx("div",{className:"cks-sum",children:s.jsxs("div",{className:"cks-sum-shell",children:[s.jsxs("header",{className:"cks-sum-head",children:[s.jsx("h1",{className:"cks-sum-title",children:"Resumen del sorteo"}),s.jsx("p",{className:"cks-sum-sub",children:a?`Último sorteo · ${W(a.created_at)}`:"Sorteo de karts"})]}),t.length>0&&s.jsx("div",{className:"cks-sum-tabs",role:"tablist","aria-label":"Seleccionar división",children:t.map(r=>s.jsx("button",{type:"button",role:"tab","aria-selected":Number(i)===r,className:`cks-sum-tab${Number(i)===r?" active":""}`,onClick:()=>w(r),children:Y(r)},r))}),l&&s.jsxs("div",{className:"cks-sum-state",children:[s.jsx("i",{className:"fa-solid fa-circle-notch fa-spin"}),s.jsx("span",{children:"Cargando sorteo…"})]}),!l&&e&&s.jsxs("div",{className:"cks-sum-state cks-sum-error",children:[s.jsx("i",{className:"fa-solid fa-triangle-exclamation"}),s.jsx("span",{children:e}),s.jsx("button",{type:"button",className:"cks-sum-retry",onClick:()=>{m(!0),u(""),S()},children:"Reintentar"})]}),!l&&!e&&!a&&s.jsxs("div",{className:"cks-sum-state",children:[s.jsx("i",{className:"fa-solid fa-flag-checkered"}),s.jsx("span",{children:"Todavía no hay ningún resumen de sorteo guardado."})]}),!l&&!e&&a&&s.jsxs(s.Fragment,{children:[s.jsx("div",{className:"cks-sum-actions",children:s.jsxs("button",{type:"button",className:"cks-sum-export",onClick:P,disabled:h,children:[s.jsx("i",{className:h?"fa-solid fa-circle-notch fa-spin":"fa-solid fa-file-pdf"}),h?"Generando…":"Exportar PDF"]})}),s.jsx("div",{className:"cks-sum-races",children:N.map(r=>s.jsxs("section",{className:"cks-sum-race",children:[s.jsxs("div",{className:"cks-sum-racehead",children:[s.jsxs("span",{className:"cks-sum-racetitle",children:["Carrera ",r.numero]}),s.jsx("span",{className:"cks-sum-done",children:"Completada"})]}),s.jsx("div",{className:"cks-sum-rows",children:(r.asignaciones||[]).map(o=>s.jsxs("div",{className:"cks-sum-row",children:[s.jsx("span",{className:"cks-sum-name",children:o.nombre}),s.jsx("span",{className:"cks-sum-kart",children:o.kart_numero})]},o.orden))})]},r.numero))}),y.length>0&&s.jsxs("div",{className:"cks-sum-reservas",children:[s.jsx("span",{className:"cks-sum-reservas-label",children:"Reservas"}),y.map((r,o)=>s.jsx("span",{className:"cks-sum-reserva",children:r},`${r}-${o}`))]}),s.jsx("p",{className:"cks-sum-note",children:"Se muestra siempre el último sorteo guardado de la división seleccionada."})]})]})}),s.jsx("style",{children:G})]})},G=`
.cks-sum {
    min-height: 100%;
    padding: 26px 0 72px;
}
.cks-sum-shell {
    width: 94%;
    max-width: 1180px;
    margin: 0 auto;
}
.cks-sum-head {
    text-align: center;
    margin-bottom: 16px;
}
.cks-sum-title {
    margin: 6px 0 4px;
    font-family: 'Russo One', sans-serif;
    font-size: clamp(1.8rem, 4.5vw, 2.6rem);
    font-style: italic;
    letter-spacing: 2px;
    text-transform: uppercase;
    background: linear-gradient(180deg, #ffffff 20%, #4f8dff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 0 8px rgba(11, 92, 220, 0.45));
    margin-bottom: 6px;
}
.cks-sum-sub {
    font-size: 0.86rem;
    color: var(--text-muted);
    letter-spacing: 0.5px;
}
.cks-sum-tabs {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin: 18px 0 22px;
}
.cks-sum-tab {
    padding: 9px 18px;
    border-radius: 10px;
    border: 1px solid rgba(84, 130, 255, 0.25);
    background: rgba(14, 21, 36, 0.75);
    color: #cbd7ee;
    font-family: 'Montserrat', sans-serif;
    font-weight: 700;
    font-size: 0.88rem;
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
.cks-sum-tab:hover {
    border-color: rgba(96, 146, 255, 0.55);
    color: #ffffff;
}
.cks-sum-tab.active {
    background: rgba(47, 107, 255, 0.18);
    border-color: rgba(242, 196, 0, 0.65);
    color: #ffd400;
    box-shadow: 0 0 18px rgba(47, 107, 255, 0.25);
}
.cks-sum-races {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
}
.cks-sum-race {
    padding: 14px 16px;
    border-radius: 14px;
    background: linear-gradient(180deg, rgba(13, 22, 40, 0.96), rgba(9, 16, 30, 0.96));
    border: 1px solid rgba(84, 130, 255, 0.2);
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.32);
}
.cks-sum-racehead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
}
.cks-sum-racetitle {
    font-family: 'Montserrat', sans-serif;
    font-weight: 800;
    font-style: italic;
    font-size: 0.95rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #3b82f6;
}
.cks-sum-done {
    padding: 3px 8px;
    border-radius: 6px;
    border: 1px solid rgba(34, 197, 94, 0.4);
    background: rgba(34, 197, 94, 0.12);
    color: #39d98a;
    font-size: 0.56rem;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    white-space: nowrap;
}
.cks-sum-rows {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.cks-sum-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(6, 11, 21, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.04);
}
.cks-sum-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.92rem;
    font-weight: 600;
    color: #cbd7ee;
}
.cks-sum-kart {
    flex: none;
    padding: 2px 9px;
    border-radius: 6px;
    border: 1px solid rgba(242, 196, 0, 0.45);
    background: rgba(242, 196, 0, 0.08);
    font-family: 'Russo One', sans-serif;
    font-size: 0.95rem;
    color: #f2c400;
}
.cks-sum-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 64px 20px;
    text-align: center;
    color: #8ea0c0;
}
.cks-sum-state i { font-size: 2rem; color: #4f8dff; }
.cks-sum-error { color: #fca5a5; }
.cks-sum-error i { color: #ef4444; }
.cks-sum-retry {
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background: var(--accent);
    color: #ffffff;
    font-family: inherit;
    font-weight: 700;
    cursor: pointer;
}
.cks-sum-reservas {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 16px;
}
.cks-sum-reservas-label {
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 1.6px;
    text-transform: uppercase;
    color: #6f88b5;
}
.cks-sum-reserva {
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid rgba(142, 160, 192, 0.3);
    background: rgba(142, 160, 192, 0.08);
    font-family: 'Russo One', sans-serif;
    font-size: 0.78rem;
    color: #8ea0c0;
}
.cks-sum-note {
    margin-top: 18px;
    text-align: center;
    font-size: 0.74rem;
    color: #5f7292;
}
.cks-sum-actions { display: flex; justify-content: flex-end; margin: 0 0 14px; }
.cks-sum-export { display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border-radius: 10px; border: 1px solid rgba(84, 130, 255, 0.35); background: rgba(14, 21, 36, 0.75); color: #cbd7ee; font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 0.86rem; cursor: pointer; transition: border-color 0.2s ease, color 0.2s ease; }
.cks-sum-export:hover:not(:disabled) { border-color: rgba(84, 130, 255, 0.7); color: #fff; }
.cks-sum-export:disabled { opacity: 0.6; cursor: wait; }
@media (max-width: 520px) { .cks-sum-actions { justify-content: center; } }
@media (max-width: 900px) {
    .cks-sum-races { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
    .cks-sum { padding-top: 16px; }
    .cks-sum-tabs { gap: 8px; }
    .cks-sum-tab { padding: 8px 14px; font-size: 0.82rem; }
    .cks-sum-race { padding: 12px 13px; }
    .cks-sum-row { padding: 9px 10px; }
    .cks-sum-name { font-size: 0.9rem; }
}
`;export{Q as default};
