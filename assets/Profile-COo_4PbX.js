const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-BhmsQ5PM.js","assets/index-DkrWMhys.css"])))=>i.map(i=>d[i]);
var ls=Object.defineProperty,rs=Object.defineProperties;var cs=Object.getOwnPropertyDescriptors;var $=Object.getOwnPropertySymbols;var ps=Object.prototype.hasOwnProperty,ds=Object.prototype.propertyIsEnumerable;var H=(l,i,t)=>i in l?ls(l,i,{enumerable:!0,configurable:!0,writable:!0,value:t}):l[i]=t,R=(l,i)=>{for(var t in i||(i={}))ps.call(i,t)&&H(l,t,i[t]);if($)for(var t of $(i))ds.call(i,t)&&H(l,t,i[t]);return l},I=(l,i)=>rs(l,cs(i));var A=(l,i,t)=>new Promise((c,k)=>{var m=h=>{try{b(t.next(h))}catch(x){k(x)}},N=h=>{try{b(t.throw(h))}catch(x){k(x)}},b=h=>h.done?c(h.value):Promise.resolve(h.value).then(m,N);b((t=t.apply(l,i)).next())});import{u as fs,r as u,l as ms,j as s,g as B,c as U,d as Y,_ as xs}from"./index-BhmsQ5PM.js";import{P as hs}from"./index.esm-DtY4evGA.js";import{C as gs}from"./CountUp-DKVCHJwy.js";const bs=l=>{const i=String(l||"").trim();if(!i)return"Sin fecha";const t=i.includes("T")?i:`${i.replace(" ","T")}Z`,c=new Date(t);return Number.isNaN(c.getTime())?i:c.toLocaleDateString("es-ES",{day:"2-digit",month:"short",year:"numeric"})},j=l=>l?l.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim():"",F=(l,i,t,c)=>{if(!i||!(Number(i.division)>0))return null;const k=Number(i.division),m=l.filter(g=>g.season===t&&Number(g.division)===k),N=new Map;m.forEach(g=>{const v=j(g.name);N.set(v,(N.get(v)||0)+(g.points||0))});const b=Array.from(N.entries()).map(([g,v])=>({name:g,points:v})).sort((g,v)=>v.points-g.points),h=b.findIndex(g=>g.name===j(c));if(h===-1)return null;const x=h+1,C=b[0]?b[0].points:0;return{posicion:x,alLider:i.points-C,esLider:x===1}},ks=()=>{const[l]=fs(),i=l.get("driver"),t=l.get("season")||"2026",[c,k]=u.useState(null),[m,N]=u.useState([]),[b,h]=u.useState([]),[x,C]=u.useState(null),[g,v]=u.useState(!0),[T,y]=u.useState(null),[K,E]=u.useState(!1),[Z,q]=u.useState(""),[J,Q]=u.useState(null);u.useEffect(()=>{if(!i){y("No se especificó un piloto."),v(!1);return}A(null,null,function*(){try{const[e,n,o]=yield Promise.all([B(),U(),Y(i,t)]),d=o.success&&Array.isArray(o.data)?o.data:[],S=j(i),z=e.filter(f=>j(f.name)===S&&f.season===t),O=n.filter(f=>j(f.name)===S&&f.season===t);if(z.length===0)y("Piloto no encontrado.");else{const f=z.reduce((p,r)=>I(R({},r),{points:p.points+(r.points||0),wins:p.wins+(r.wins||0),podiums:p.podiums+(r.podiums||0),poles:p.poles+(r.poles||0),sanciones:p.sanciones+(r.sanciones||0),amonestaciones:p.amonestaciones+(r.amonestaciones||0),division:p.division||r.division,team:p.team||r.team,photo:p.photo||r.photo}),{points:0,wins:0,podiums:0,poles:0,sanciones:0,amonestaciones:0});k(f),C(F(e,f,t,i)),N(O),h(d)}}catch(e){console.error(e),y("Error de conexión.")}finally{v(!1)}}),ms("profile_view",{pilot:i,season:t})},[i,t]);const P=a=>{let e="",n=null,o=[];a==="victories"?(e="Victorias",o=m.filter(d=>d.position===1),n=w(o)):a==="podiums"?(e="Podios",o=m.filter(d=>d.position>0&&d.position<=3),n=w(o)):a==="poles"?(e="Poles",o=m.filter(d=>d.pole_pos===1),n=w(o)):a==="fastLaps"?(e="Vueltas Rápidas",n=G(m)):a==="sanciones"?(e="Sanciones",o=m.filter(d=>d.sancion==1),n=w(o)):a==="amonestaciones"&&(e="Amonestaciones",o=m.filter(d=>d.amonestacion==1),n=w(o)),q(e),Q(n),E(!0)},w=a=>a.length===0?s.jsx("div",{className:"event-detail-empty",children:"No hay registros."}):s.jsx("div",{className:"events-grid",children:a.map((e,n)=>s.jsxs("div",{className:"event-card",children:[s.jsxs("div",{className:"event-card-header",children:[s.jsxs("div",{className:"event-race-info",children:[s.jsx("i",{className:"fa-solid fa-flag-checkered event-icon"}),s.jsxs("span",{className:"race-name",children:[e.race,e.investigating==1&&s.jsx("span",{className:"ev-flag ev-flag-inv",title:"Bajo investigación"}),e.sancion==1&&s.jsx("span",{className:"ev-flag ev-flag-red",title:"Sanción"}),e.amonestacion==1&&s.jsx("span",{className:"ev-flag ev-flag-yellow",title:"Amonestación"})]})]}),s.jsx("span",{className:"race-date",children:e.date})]}),s.jsxs("div",{className:"event-stats-grid",children:[s.jsxs("div",{className:"stat-box sb-pos",children:[s.jsx("i",{className:"fa-solid fa-trophy stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Posición"}),s.jsxs("span",{className:"stat-value",children:["P",e.position]})]})]}),s.jsxs("div",{className:"stat-box sb-salida",children:[s.jsx("i",{className:"fa-solid fa-gauge-high stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Salida"}),s.jsxs("span",{className:"stat-value",children:["P",e.pole_pos]})]})]}),s.jsxs("div",{className:"stat-box sb-cond",children:[s.jsx("i",{className:"fa-solid fa-cloud-sun stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Condición"}),s.jsx("span",{className:"stat-value",children:e.condition})]})]}),s.jsxs("div",{className:"stat-box points-box sb-pts",children:[s.jsx("i",{className:"fa-solid fa-star stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Puntos"}),s.jsx("span",{className:"stat-value",children:e.points_gained})]})]}),e.replaces&&s.jsxs("div",{className:"stat-box sb-sust",style:{gridColumn:"span 2"},children:[s.jsx("i",{className:"fa-solid fa-gauge-high stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Sustituye a"}),s.jsx("span",{className:"stat-value",children:e.replaces})]})]})]})]},n))}),G=a=>{const e=a.filter(n=>n.fastest_lap&&n.fastest_lap!=="N/A"&&n.fastest_lap.trim()!=="-");return e.length===0?s.jsx("div",{className:"event-detail-empty",children:"No hay tiempos de vuelta rápida registrados."}):(e.sort((n,o)=>n.fastest_lap.localeCompare(o.fastest_lap)),s.jsx("div",{className:"events-grid",children:e.map((n,o)=>{const d=o===0;return s.jsxs("div",{className:`event-card ${d?"best-lap-card":""}`,children:[s.jsxs("div",{className:"event-card-header",children:[s.jsxs("div",{className:"event-race-info",children:[s.jsx("i",{className:"fa-solid fa-flag-checkered event-icon"}),s.jsx("span",{className:"race-name",children:n.race})]}),s.jsx("span",{className:"race-date",children:n.date})]}),d&&s.jsxs("div",{className:"best-lap-badge",children:[s.jsx("i",{className:"fa-solid fa-crown"})," MEJOR VUELTA"]}),s.jsxs("div",{className:"lap-time-display",children:[s.jsx("i",{className:"fa-solid fa-stopwatch lap-icon"}),s.jsx("span",{className:`lap-time ${d?"lap-time-best":""}`,children:n.fastest_lap})]}),s.jsxs("div",{className:"event-stats-grid",children:[s.jsxs("div",{className:"stat-box sb-pos",children:[s.jsx("i",{className:"fa-solid fa-trophy stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Posición"}),s.jsxs("span",{className:"stat-value",children:["P",n.position]})]})]}),s.jsxs("div",{className:"stat-box sb-cond",children:[s.jsx("i",{className:"fa-solid fa-cloud-sun stat-icon"}),s.jsxs("div",{className:"stat-content",children:[s.jsx("span",{className:"stat-label",children:"Condición"}),s.jsx("span",{className:"stat-value",children:n.condition})]})]})]})]},o)})}))};if(g)return s.jsxs("div",{className:"container",style:{textAlign:"center",color:"#94a3b8",paddingTop:"50px"},children:[s.jsx("i",{className:"fa-solid fa-spinner fa-spin"})," Cargando perfil..."]});if(T)return s.jsx("div",{className:"container",children:s.jsx("div",{className:"profile-card",children:s.jsx("h1",{style:{color:"#ef4444"},children:T})})});const W=m.filter(a=>a.position===1).length,X=m.filter(a=>a.position>0&&a.position<=3).length,ss=m.filter(a=>a.pole_pos===1).length,as=m.filter(a=>a.fastest_lap&&a.fastest_lap!=="N/A"&&a.fastest_lap.trim()!=="-").length,es=m.filter(a=>a.sancion==1).length,is=m.filter(a=>a.amonestacion==1).length,ts=c.dotdTimes,[M,...V]=(c.name||"").split(" "),ns=V.join(" ")||M,_=String(c.championship||"0");let D=0,L=[];_.includes(":")?(L=_.split("|").map(a=>{const[e,n]=a.split(":");return{year:e,div:n}}),D=L.length):D=parseInt(_)||0;const os=()=>A(null,null,function*(){const{clearCache:a}=yield xs(()=>A(null,null,function*(){const{clearCache:e}=yield import("./index-BhmsQ5PM.js").then(n=>n.Q);return{clearCache:e}}),__vite__mapDeps([0,1]));a();try{const[e,n,o]=yield Promise.all([B(),U(),Y(i,t)]),d=o.success&&Array.isArray(o.data)?o.data:[],S=j(i),z=e.filter(f=>j(f.name)===S&&f.season===t),O=n.filter(f=>j(f.name)===S&&f.season===t);if(z.length===0)y("Piloto no encontrado.");else{const f=z.reduce((p,r)=>I(R({},r),{points:p.points+(r.points||0),wins:p.wins+(r.wins||0),podiums:p.podiums+(r.podiums||0),poles:p.poles+(r.poles||0),sanciones:p.sanciones+(r.sanciones||0),amonestaciones:p.amonestaciones+(r.amonestaciones||0),division:p.division||r.division,team:p.team||r.team,photo:p.photo||r.photo}),{points:0,wins:0,podiums:0,poles:0,sanciones:0,amonestaciones:0});k(f),C(F(e,f,t,i)),N(O),h(d)}}catch(e){console.error(e),y("Error de conexión.")}});return s.jsx(hs,{onRefresh:os,pullingContent:"",children:s.jsxs("div",{className:"container",children:[s.jsxs("section",{className:"pf-hero fade-in",children:[s.jsx("img",{className:"pf-hero-photo",src:c.photo,alt:c.name}),s.jsx("div",{className:"pf-hero-shade","aria-hidden":"true"}),s.jsxs("div",{className:"pf-division-pill",children:[s.jsxs("span",{className:"pf-tri","aria-hidden":"true",children:[s.jsx("span",{}),s.jsx("span",{}),s.jsx("span",{})]}),c.division==0?"PILOTO RESERVA":`${c.division}ª DIVISIÓN`]}),s.jsxs("div",{className:"pf-hero-text",children:[V.length>0&&s.jsx("span",{className:"pf-first",children:M}),s.jsx("h1",{className:"pf-last",children:ns}),s.jsxs("div",{className:"pf-team",children:[c.teamLogo&&s.jsx("img",{src:c.teamLogo,alt:"",className:"pf-team-logo",onError:a=>{a.target.style.display="none"}}),c.team,c.investigating===1&&s.jsx("i",{className:"fa-solid fa-triangle-exclamation investigation-icon profile",title:"Bajo investigación"})]})]})]}),s.jsxs("section",{className:`pf-kpis ${x&&!x.esLider?"pf-kpis-3":"pf-kpis-2"}`,children:[s.jsxs("div",{className:"pf-kpi",children:[s.jsx("span",{className:"pf-kpi-label",children:"PUNTOS"}),s.jsx("span",{className:"pf-kpi-value pf-yellow",children:s.jsx(gs,{end:c.points})})]}),x&&s.jsxs("div",{className:"pf-kpi",children:[s.jsx("span",{className:"pf-kpi-label",children:"POSICIÓN"}),s.jsxs("span",{className:"pf-kpi-value",children:[x.posicion,"º"]})]}),x&&!x.esLider&&s.jsxs("div",{className:"pf-kpi",children:[s.jsx("span",{className:"pf-kpi-label",children:"AL LÍDER"}),s.jsx("span",{className:"pf-kpi-value pf-dim",children:`−${Math.abs(x.alLider)}`})]})]}),s.jsxs("section",{className:"pf-mini-grid fade-in",style:{animationDelay:"0.05s"},children:[s.jsxs("div",{className:"pf-mini",children:[s.jsx("i",{className:"fa-solid fa-trophy pf-ic-yellow"}),s.jsx("span",{className:"pf-mini-label",children:"Campeonatos ganados"}),s.jsx("span",{className:"pf-mini-value",children:D})]}),s.jsxs("div",{className:"pf-mini",children:[s.jsx("i",{className:"fa-solid fa-thumbs-up"}),s.jsx("span",{className:"pf-mini-label",children:"Piloto del día"}),s.jsx("span",{className:"pf-mini-value",children:ts})]})]}),L.length>0&&s.jsx("div",{className:"pf-champ-chips",children:L.map((a,e)=>s.jsxs("span",{className:"pf-champ-chip",children:[a.year," (",a.div,"ª División)"]},e))}),s.jsxs("section",{className:"pf-block fade-in",style:{animationDelay:"0.1s"},children:[s.jsx("h2",{className:"pf-block-title",children:"ESTADÍSTICAS DE LA TEMPORADA"}),s.jsxs("div",{className:"pf-stats",children:[s.jsxs("div",{className:"pf-stat toggle-modal",style:{cursor:"pointer"},onClick:()=>P("victories"),children:[s.jsxs("span",{className:"pf-stat-label",children:[s.jsx("span",{className:"pf-dot",style:{background:"var(--ck-yellow)"}}),"VICTORIAS"]}),s.jsx("span",{className:"pf-stat-value",children:W})]}),s.jsxs("div",{className:"pf-stat toggle-modal",style:{cursor:"pointer"},onClick:()=>P("podiums"),children:[s.jsxs("span",{className:"pf-stat-label",children:[s.jsx("span",{className:"pf-dot",style:{background:"var(--ck-medal-silver)"}}),"PODIOS"]}),s.jsx("span",{className:"pf-stat-value",children:X})]}),s.jsxs("div",{className:"pf-stat toggle-modal",style:{cursor:"pointer"},onClick:()=>P("poles"),children:[s.jsxs("span",{className:"pf-stat-label",children:[s.jsx("span",{className:"pf-dot",style:{background:"#a78bfa"}}),"POLES"]}),s.jsx("span",{className:"pf-stat-value",children:ss})]}),s.jsxs("div",{className:"pf-stat toggle-modal",style:{cursor:"pointer"},onClick:()=>P("fastLaps"),children:[s.jsxs("span",{className:"pf-stat-label",children:[s.jsx("span",{className:"pf-dot",style:{background:"#fb923c"}}),"V. RÁPIDAS"]}),s.jsx("span",{className:"pf-stat-value",children:as})]}),s.jsxs("div",{className:"pf-stat",children:[s.jsxs("span",{className:"pf-stat-label",children:[s.jsx("span",{className:"pf-dot",style:{background:"#f87171"}}),"SANCIONES"]}),s.jsx("span",{className:"pf-stat-value",children:es})]}),s.jsxs("div",{className:"pf-stat",children:[s.jsxs("span",{className:"pf-stat-label",children:[s.jsx("span",{className:"pf-dot",style:{background:"#facc15"}}),"AVISOS"]}),s.jsx("span",{className:"pf-stat-value",children:is})]})]})]}),b.length>0&&s.jsxs("section",{className:"pf-block fade-in",style:{animationDelay:"0.15s"},children:[s.jsxs("div",{className:"kart-history-head",children:[s.jsx("h2",{className:"pf-block-title",children:"KARTS UTILIZADOS"}),s.jsx("span",{className:"kart-history-hint",children:"Por jornada"})]}),s.jsx("div",{className:"kart-history-list",children:b.map(a=>s.jsxs("div",{className:"kart-date-card",children:[s.jsxs("div",{className:"kart-date-head",children:[s.jsxs("span",{className:"kart-date-title",children:[s.jsx("i",{className:"fa-regular fa-calendar"}),bs(a.created_at)]}),s.jsxs("span",{className:"kart-date-count",children:[a.carreras.length," ",a.carreras.length===1?"carrera":"carreras"]})]}),s.jsx("div",{className:"kart-history-grid",children:a.carreras.map(e=>s.jsxs("span",{className:"kart-chip",title:`Carrera ${e.numero}`,children:[s.jsxs("span",{className:"kart-chip-race",children:["C",e.numero]}),s.jsx("span",{className:"kart-chip-number",children:e.kart})]},`${a.sorteo_id}-${e.numero}`))})]},a.sorteo_id))})]}),K&&s.jsx("div",{className:"modal",style:{display:"flex"},onClick:a=>{a.target.className==="modal"&&E(!1)},children:s.jsxs("div",{className:"modal-content",children:[s.jsx("div",{className:"modal-tricolor","aria-hidden":"true"}),s.jsx("button",{type:"button",className:"close-button","aria-label":"Cerrar",onClick:()=>E(!1),children:s.jsx("i",{className:"fa-solid fa-xmark"})}),s.jsx("h3",{id:"modal-title",children:Z}),s.jsx("div",{id:"modal-body-content",children:J})]})}),s.jsx("style",{children:`
                    .container {
                        max-width: 900px;
                        margin: 0 auto;
                        padding: 20px;
                    }

                    /* Animations */
                    .fade-in {
                        opacity: 0;
                        animation: fadeIn 0.6s ease-out forwards;
                    }

                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }

                    /* Portada */
                    .pf-hero {
                        position: relative;
                        height: 372px;
                        overflow: hidden;
                        background: linear-gradient(180deg, #1a2232 0%, #0b0f19 100%);
                        margin: -20px -20px 0;
                    }

                    .pf-hero-photo {
                        position: absolute;
                        inset: 0;
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        object-position: center 15%;
                    }

                    .pf-hero-shade {
                        position: absolute;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        height: 230px;
                        background: linear-gradient(180deg, rgba(5,7,13,0) 0%, rgba(5,7,13,.85) 55%, var(--bg-color) 100%);
                    }

                    .pf-division-pill {
                        position: absolute;
                        top: 16px;
                        left: 20px;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        padding: 6px 10px 6px 8px;
                        border-radius: 999px;
                        background: rgba(5,7,13,.55);
                        border: 1px solid rgba(255,255,255,.14);
                        font-size: 12px;
                        font-weight: 600;
                        letter-spacing: .4px;
                        color: #fff;
                    }

                    .pf-tri {
                        display: flex;
                        width: 12px;
                        height: 12px;
                        border-radius: 2px;
                        overflow: hidden;
                    }

                    .pf-tri span { flex: 1; }
                    .pf-tri span:nth-child(1) { background: var(--ck-white); }
                    .pf-tri span:nth-child(2) { background: var(--ck-blue); }
                    .pf-tri span:nth-child(3) { background: var(--ck-yellow); }

                    .pf-hero-text {
                        position: absolute;
                        left: 20px;
                        right: 20px;
                        bottom: 22px;
                        display: flex;
                        flex-direction: column;
                        gap: 6px;
                    }

                    .pf-first {
                        font-size: 22px;
                        line-height: 1;
                        color: rgba(255,255,255,.8);
                        font-weight: 500;
                    }

                    .pf-last {
                        margin: 0 !important;
                        font-size: 46px;
                        line-height: .95;
                        text-transform: uppercase;
                        font-weight: 800;
                        color: #fff !important;
                        text-align: left;
                        letter-spacing: -.5px;
                        background: none !important;
                        -webkit-background-clip: initial !important;
                        background-clip: initial !important;
                        -webkit-text-fill-color: #fff !important;
                        transform: none !important;
                        filter: none !important;
                        font-style: normal !important;
                    }

                    .pf-team {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        font-size: 14px;
                        color: rgba(255,255,255,.72);
                        margin-top: 4px;
                    }

                    .pf-team-logo {
                        width: 18px;
                        height: 18px;
                        object-fit: contain;
                        border-radius: 4px;
                    }

                    /* Puntos / posición */
                    .pf-kpis {
                        display: grid;
                        border-top: 1px solid var(--ck-white-10);
                        border-bottom: 1px solid var(--ck-white-10);
                        margin: 0 0 14px;
                    }

                    .pf-kpis-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
                    .pf-kpis-2 { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }

                    .pf-kpi {
                        padding: 12px 0 12px 16px;
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                    }

                    .pf-kpi:first-child { padding-left: 0; }
                    .pf-kpi + .pf-kpi { border-left: 1px solid var(--ck-white-10); }

                    .pf-kpi-label {
                        font-size: 11px;
                        font-weight: 600;
                        letter-spacing: 1.2px;
                        color: rgba(255,255,255,.55);
                    }

                    .pf-kpi-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 32px;
                        line-height: 1;
                        color: #fff;
                    }

                    .pf-yellow { color: var(--ck-yellow); }
                    .pf-dim { color: rgba(255,255,255,.85); }

                    /* Campeonatos + piloto del día */
                    .pf-mini-grid {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 8px;
                    }

                    .pf-mini {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 10px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .pf-mini i {
                        font-size: 16px;
                        flex-shrink: 0;
                        color: #fff;
                    }

                    .pf-ic-yellow { color: var(--ck-yellow) !important; }

                    .pf-mini-label {
                        flex: 1;
                        font-size: 11px;
                        line-height: 1.25;
                        color: rgba(255,255,255,.7);
                    }

                    .pf-mini-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 22px;
                        line-height: 1;
                        color: #fff;
                    }

                    .pf-champ-chip {
                        font-size: 11px;
                        padding: 3px 8px;
                        border-radius: 999px;
                        border: 1px solid var(--ck-yellow);
                        color: var(--ck-yellow);
                        display: inline-block;
                        margin: 8px 6px 0 0;
                    }

                    /* Bloques */
                    .pf-block { margin-top: 18px; }

                    .pf-block-title {
                        margin: 0 0 12px;
                        font-size: 12px;
                        font-weight: 600;
                        letter-spacing: 1.6px;
                        color: rgba(255,255,255,.55);
                        text-align: left;
                        font-style: normal;
                        text-shadow: none;
                        text-transform: none;
                    }

                    .pf-stats {
                        display: grid;
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        gap: 8px;
                    }

                    .pf-stat {
                        padding: 11px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                        display: flex;
                        flex-direction: column;
                        gap: 6px;
                    }

                    .pf-stat.toggle-modal:active { transform: scale(.98); }

                    .pf-stat-label {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        font-size: 10.5px;
                        font-weight: 600;
                        letter-spacing: .8px;
                        color: rgba(255,255,255,.6);
                    }

                    .pf-dot {
                        width: 6px;
                        height: 6px;
                        border-radius: 50%;
                        flex-shrink: 0;
                    }

                    .pf-stat-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 28px;
                        line-height: 1;
                        color: #fff;
                    }

                    @media (min-width: 700px) {
                        .pf-hero {
                            margin: 0 0 0;
                            border-radius: 24px;
                        }
                    }

                    /* Historial de karts */
                    .kart-history-section {
                        margin-top: 18px;
                        background: var(--ck-card-bg);
                        border-radius: var(--ck-radius-card);
                        padding: 16px 20px 20px;
                        border: 1px solid var(--ck-white-07);
                    }

                    .kart-history-head {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                        margin-bottom: 12px;
                    }

                    .kart-history-head .pf-block-title {
                        margin-bottom: 0;
                    }

                    .kart-history-hint {
                        font-size: 0.64rem;
                        font-weight: 800;
                        letter-spacing: 1.2px;
                        text-transform: uppercase;
                        color: #64748b;
                    }

                    .kart-history-list {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
                        gap: 10px;
                    }

                    .kart-date-card {
                        padding: 10px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .kart-date-head {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 10px;
                        margin-bottom: 8px;
                    }

                    .kart-date-title {
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        font-size: 0.82rem;
                        font-weight: 700;
                        color: #cbd5e1;
                        text-transform: capitalize;
                    }

                    .kart-date-title i {
                        color: #4f8dff;
                    }

                    .kart-date-count {
                        font-size: 0.62rem;
                        font-weight: 800;
                        letter-spacing: 1px;
                        text-transform: uppercase;
                        color: #64748b;
                        white-space: nowrap;
                    }

                    .kart-history-grid {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 6px;
                    }

                    .kart-chip {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        font-family: 'Russo One', sans-serif;
                        font-size: 0.92rem;
                        color: var(--ck-white);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                        padding: 4px 10px 4px 8px;
                        border-radius: 8px;
                        min-width: 0;
                        text-align: center;
                    }

                    .kart-chip-race {
                        font-family: 'Montserrat', sans-serif;
                        font-size: 0.58rem;
                        font-weight: 800;
                        letter-spacing: 0.6px;
                        color: var(--ck-blue);
                    }

                    .kart-chip-number {
                        line-height: 1;
                        color: #fff;
                    }

                    /* Modal Styles (rediseño 2027) */
                    .modal {
                        position: fixed;
                        z-index: 1000;
                        inset: 0;
                        overflow: hidden;
                        background-color: rgba(0, 0, 0, 0.8);
                        backdrop-filter: blur(6px);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 15px;
                        overscroll-behavior: contain;
                    }

                    .modal-content {
                        background: #05070d;
                        padding: 22px 18px 18px;
                        border: 1px solid var(--ck-white-10);
                        border-radius: 16px;
                        width: 100%;
                        max-width: 560px;
                        max-height: 85vh;
                        overflow-y: auto;
                        -webkit-overflow-scrolling: touch;
                        overscroll-behavior-y: contain;
                        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
                        position: relative;
                        animation: modalSlideIn 0.25s ease-out;
                    }

                    .modal-tricolor {
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        height: 3px;
                        background: var(--ck-tricolor);
                    }

                    @keyframes modalSlideIn {
                        from { opacity: 0; transform: translateY(12px); }
                        to { opacity: 1; transform: translateY(0); }
                    }

                    .close-button {
                        all: unset;
                        position: absolute;
                        top: 14px;
                        right: 14px;
                        width: 34px;
                        height: 34px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        border: 1px solid var(--ck-white-10);
                        background: var(--ck-card-bg);
                        color: rgba(255, 255, 255, 0.8);
                        font-size: 15px;
                        cursor: pointer;
                        z-index: 10;
                    }

                    .close-button:active { transform: scale(0.95); }

                    #modal-title {
                        margin: 0 0 16px;
                        padding-right: 44px;
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.25rem;
                        color: #fff;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    }

                    .events-grid {
                        display: grid;
                        gap: 10px;
                    }

                    .event-card {
                        position: relative;
                        overflow: hidden;
                        background: var(--ck-card-gradient);
                        border: 1px solid var(--ck-white-10);
                        border-radius: 16px;
                        padding: 14px;
                    }

                    .event-card::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 55%;
                        height: 2px;
                        background: linear-gradient(90deg, var(--ck-white-45), transparent);
                    }

                    .best-lap-card { border-color: rgba(167, 139, 250, 0.6); box-shadow: 0 0 18px rgba(167, 139, 250, 0.18); }
                    .best-lap-card::before { background: linear-gradient(90deg, #a78bfa, transparent); }

                    .best-lap-badge {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        margin: 0 0 10px;
                        padding: 3px 10px;
                        border-radius: 999px;
                        border: 1px solid #a78bfa;
                        color: #a78bfa;
                        font-size: 10.5px;
                        font-weight: 600;
                        letter-spacing: 0.8px;
                    }

                    .event-card-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        gap: 10px;
                        margin-bottom: 12px;
                    }

                    .event-race-info {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        flex: 1;
                        min-width: 0;
                    }

                    .event-icon { color: rgba(255, 255, 255, 0.55); font-size: 13px; }

                    .race-name {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        font-weight: 700;
                        font-size: 15px;
                        color: #fff;
                    }

                    .race-date {
                        flex-shrink: 0;
                        padding: 3px 9px;
                        border-radius: 999px;
                        border: 1px solid var(--ck-white-10);
                        background: rgba(5, 7, 13, 0.55);
                        color: rgba(255, 255, 255, 0.7);
                        font-size: 11px;
                        font-weight: 600;
                        white-space: nowrap;
                    }

                    .ev-flag { display: inline-block; width: 8px; height: 8px; border-radius: 2px; }
                    .ev-flag-inv { background: #fb923c; border-radius: 50%; }
                    .ev-flag-red { background: #f87171; }
                    .ev-flag-yellow { background: #facc15; }

                    .lap-time-display {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 12px 14px;
                        margin-bottom: 10px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .lap-icon { color: #fb923c; font-size: 16px; }

                    .lap-time {
                        font-family: 'Russo One', sans-serif;
                        font-size: 26px;
                        line-height: 1;
                        color: #fff;
                    }

                    .lap-time-best { color: #a78bfa; }
                    .best-lap-card .lap-icon { color: #a78bfa; }

                    .event-stats-grid {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                        gap: 8px;
                    }

                    .stat-box {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 10px 12px;
                        border-radius: var(--ck-radius-card);
                        background: var(--ck-card-bg);
                        border: 1px solid var(--ck-white-07);
                    }

                    .stat-icon {
                        width: 16px;
                        text-align: center;
                        font-size: 13px;
                        color: rgba(255, 255, 255, 0.55);
                        flex-shrink: 0;
                    }

                    .sb-pos .stat-icon { color: var(--ck-yellow); }
                    .sb-salida .stat-icon { color: #a78bfa; }
                    .sb-cond .stat-icon { color: var(--ck-blue); }
                    .sb-pts .stat-icon { color: var(--ck-yellow); }
                    .sb-sust .stat-icon { color: rgba(255, 255, 255, 0.7); }

                    .stat-content {
                        display: flex;
                        flex-direction: column;
                        gap: 4px;
                        flex: 1;
                        min-width: 0;
                    }

                    .stat-label {
                        font-size: 10.5px;
                        font-weight: 600;
                        letter-spacing: 0.8px;
                        text-transform: uppercase;
                        color: rgba(255, 255, 255, 0.6);
                    }

                    .stat-value {
                        font-family: 'Russo One', sans-serif;
                        font-size: 18px;
                        line-height: 1;
                        color: #fff;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }

                    .sb-pts .stat-value { color: var(--ck-yellow); }

                    .event-detail-empty {
                        text-align: center;
                        padding: 32px 16px;
                        color: rgba(255, 255, 255, 0.55);
                        font-size: 14px;
                        border: 1px dashed var(--ck-white-10);
                        border-radius: var(--ck-radius-card);
                    }

                    @media (max-width: 600px) {
                        .modal { padding: 60px 12px 12px; }
                        .modal-content { max-height: calc(100vh - 80px); }
                        .race-name { font-size: 14px; }
                    }
                `})]})})};export{ks as default};
