const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-BhmsQ5PM.js","assets/index-DkrWMhys.css"])))=>i.map(i=>d[i]);
var de=Object.defineProperty,le=Object.defineProperties;var ce=Object.getOwnPropertyDescriptors;var Z=Object.getOwnPropertySymbols;var pe=Object.prototype.hasOwnProperty,me=Object.prototype.propertyIsEnumerable;var ee=(r,n,l)=>n in r?de(r,n,{enumerable:!0,configurable:!0,writable:!0,value:l}):r[n]=l,B=(r,n)=>{for(var l in n||(n={}))pe.call(n,l)&&ee(r,l,n[l]);if(Z)for(var l of Z(n))me.call(n,l)&&ee(r,l,n[l]);return r},W=(r,n)=>le(r,ce(n));var R=(r,n,l)=>new Promise((x,v)=>{var f=h=>{try{O(l.next(h))}catch(j){v(j)}},S=h=>{try{O(l.throw(h))}catch(j){v(j)}},O=h=>h.done?x(h.value):Promise.resolve(h.value).then(f,S);O((l=l.apply(r,n)).next())});import{r as m,D as E,j as e,a as xe,h as ge,L as fe,F as he,g as ae,M as te,_ as ue,O as be,l as ve}from"./index-BhmsQ5PM.js";import{P as ye}from"./index.esm-DtY4evGA.js";import we from"./html2canvas.esm-CkdxXkdF.js";const je="/canary-karting/icons/new-logo-nock.jpeg",K=15,Ne=Array.from({length:K*2},(r,n)=>{const l=Math.floor(n/K),x=n%K;return(l+x)%2===0}),ke=r=>Promise.all(Array.from(r.querySelectorAll("img")).map(n=>n.complete?Promise.resolve():new Promise(l=>{n.addEventListener("load",l,{once:!0}),n.addEventListener("error",l,{once:!0})}))),re=(r,n,l,x)=>{if(!r)return{position:"absolute",left:0,top:0,width:n,height:l,opacity:0};const v=Math.max(n/r.w,l/r.h),f=Math.round(r.w*v),S=Math.round(r.h*v);return{position:"absolute",width:f,height:S,left:Math.round((n-f)/2),top:x?0:Math.round((l-S)/2),maxWidth:"none",maxHeight:"none"}},Se=({winner:r,division:n,totalVotes:l,onClose:x})=>{const v=m.useRef(null),[f,S]=m.useState(null),[O,h]=m.useState("generating"),[j,C]=m.useState({dims:null,done:!1}),g=r.photo||E,M=p=>{const{naturalWidth:y,naturalHeight:b}=p.currentTarget;C(w=>w.done?w:{dims:{w:y,h:b},done:!0})},N=()=>{C(p=>p.done?p:{dims:null,done:!0})};m.useEffect(()=>{if(!j.done)return;let p=!1;return R(null,null,function*(){var b;try{yield ke(v.current),yield new Promise(u=>requestAnimationFrame(()=>requestAnimationFrame(u))),(b=document.fonts)!=null&&b.ready&&(yield document.fonts.ready),yield new Promise(u=>setTimeout(u,300));const w=yield we(v.current,{useCORS:!0,backgroundColor:"#04060b",scale:1080/450,logging:!1,width:450,height:800,windowWidth:450,windowHeight:800,onclone:u=>{const z=u.querySelector('[data-dotd-capture="true"]');z&&(z.style.position="fixed",z.style.top="0",z.style.left="0")}}),L=yield new Promise(u=>w.toBlob(u,"image/png",1));if(!L)throw new Error("blob");if(p)return;S(new File([L],`ck-piloto-del-dia-${r.driver.replace(/\s+/g,"-")}.png`,{type:"image/png"})),h("ready")}catch(w){p||h("error")}}),()=>{p=!0}},[r,j.done]);const G=()=>R(null,null,function*(){var b;if(!f)return;if((b=navigator.canShare)!=null&&b.call(navigator,{files:[f]})){try{yield navigator.share({files:[f],title:"Piloto del día"})}catch(w){(w==null?void 0:w.name)!=="AbortError"&&h("error")}return}const p=URL.createObjectURL(f),y=document.createElement("a");y.href=p,y.download=f.name,y.click(),URL.revokeObjectURL(p)}),c=l>0?(r.votes/l*100).toFixed(0):0,A=new Date().toLocaleDateString("es-ES",{day:"2-digit",month:"long",year:"numeric"}),T=p=>e.jsxs("div",{className:`dotd-story-template${p?" is-capture":""}`,ref:p?v:void 0,"data-dotd-capture":p?"true":void 0,"aria-hidden":p?"true":void 0,children:[e.jsxs("div",{className:"dotd-story-bg-wrapper",children:[e.jsx("div",{className:"dotd-story-bg",children:e.jsx("img",{src:g,alt:"",crossOrigin:"anonymous",className:"dotd-story-bg-img",style:re(j.dims,540,960,!1)})}),e.jsx("div",{className:"dotd-story-overlay"})]}),e.jsxs("div",{className:"dotd-story-tricolor",children:[e.jsx("span",{}),e.jsx("span",{}),e.jsx("span",{})]}),e.jsx("div",{className:"dotd-story-checker",children:Ne.map((y,b)=>e.jsx("span",{className:y?"on":""},b))}),e.jsxs("div",{className:"dotd-story-content",children:[e.jsx("div",{className:"dotd-story-logo-chip",children:e.jsx("div",{className:"dotd-story-logo-crop",children:e.jsx("img",{src:je,alt:"Canary Karting",className:"dotd-story-logo"})})}),e.jsx("div",{className:"dotd-story-badge",children:"PILOTO DEL DÍA"}),e.jsxs("div",{className:"dotd-story-image-card",children:[e.jsx("div",{className:"dotd-story-photo-wrapper",children:e.jsx("div",{className:"dotd-story-photo",children:e.jsx("img",{src:g,alt:r.driver,crossOrigin:"anonymous",className:"dotd-story-photo-img",onLoad:M,onError:N,style:re(j.dims,164,164,!0)})})}),e.jsxs("div",{className:"dotd-title-container",children:[e.jsx("div",{className:"dotd-story-name",children:r.driver}),e.jsx("div",{className:"dotd-story-team",children:r.team||"INDEPENDIENTE"})]}),e.jsxs("div",{className:"dotd-story-stats-grid",children:[e.jsxs("div",{className:"dotd-story-stat-box",children:[e.jsxs("span",{className:"dotd-story-stat-val",children:[c,"%"]}),e.jsx("span",{className:"dotd-story-stat-lbl",children:"DE LOS VOTOS"})]}),e.jsxs("div",{className:"dotd-story-stat-box",children:[e.jsxs("span",{className:"dotd-story-stat-val is-white",children:[n,"ª"]}),e.jsx("span",{className:"dotd-story-stat-lbl",children:"DIVISIÓN"})]})]})]}),e.jsx("div",{className:"dotd-story-footer",children:e.jsx("div",{className:"dotd-story-date",children:A})})]}),e.jsxs("div",{className:"dotd-story-tricolor is-bottom",children:[e.jsx("span",{}),e.jsx("span",{}),e.jsx("span",{})]})]});return e.jsxs("div",{className:"dotd-share-modal",role:"dialog","aria-modal":"true","aria-label":"Compartir piloto del día",onClick:x,children:[e.jsxs("div",{className:"dotd-share-panel",onClick:p=>p.stopPropagation(),children:[e.jsx("div",{className:"dotd-share-panel-tricolor","aria-hidden":"true"}),e.jsx("button",{type:"button",className:"dotd-share-close","aria-label":"Cerrar",onClick:x,children:e.jsx("i",{className:"fa-solid fa-xmark"})}),e.jsx("div",{className:"dotd-share-heading",children:"Compartir en Instagram"}),e.jsx("div",{className:"dotd-share-preview",children:e.jsx("div",{className:"dotd-share-preview-inner",children:T(!1)})}),e.jsx("button",{type:"button",className:"dotd-share-action",onClick:G,disabled:!f,children:f?e.jsxs(e.Fragment,{children:[e.jsx("i",{className:"fa-brands fa-instagram"})," Compartir"]}):e.jsxs(e.Fragment,{children:[e.jsx("i",{className:"fa-solid fa-spinner fa-spin"})," Preparando imagen…"]})}),O==="error"&&e.jsx("p",{className:"dotd-share-error",children:"No se pudo preparar o compartir la imagen. Inténtalo de nuevo."}),e.jsx("p",{className:"dotd-share-hint",children:"En el móvil, elige Instagram y después «Historia»."})]}),T(!0)]})},Pe=()=>{const r=xe(),{user:n,logout:l}=ge(),[x,v]=m.useState(()=>{const a=localStorage.getItem("leaderboard_cache");return a?JSON.parse(a):[]}),[f,S]=m.useState(()=>{const a=localStorage.getItem("dotd_results_cache");return a?JSON.parse(a):[]}),[O,h]=m.useState(x.length===0),[j,C]=m.useState(null),[g,M]=m.useState(1),[N,G]=m.useState("2026"),[c,A]=m.useState(null),[T,p]=m.useState(!1),[y,b]=m.useState(!1),[w,L]=m.useState(null),[u,z]=m.useState(null),[H,I]=m.useState(null),[U,Q]=m.useState([]),F=(a=>{if(!Array.isArray(r==null?void 0:r.dotd))return 0;const t=r.dotd.find(s=>s.división===a);return t?t.active:0})(g),$=()=>new Date().toISOString().split("T")[0];m.useEffect(()=>{R(null,null,function*(){I(null);try{const t=yield he();if(t&&t.success){const i=(t.data.calendar||[]).filter(d=>d.division==g&&(d.temporada||"2026")===N&&(d.terminada==1||d.activa==1));if(i.length>0){const d=o=>o&&o.includes("/")?new Date(o.split("/")[2],o.split("/")[1]-1,o.split("/")[0]).getTime():new Date(o).getTime();i.sort((o,V)=>d(V.fecha)-d(o.fecha));const k=i[0],J=d(k.fecha),Y=(t.data.results||[]).filter(o=>o.id_circuito==k.id_circuito&&o.division==g&&d(o.date)===J),q=Array.from(new Set(Y.map(o=>o.pilot).filter(Boolean)));I(q)}else I([])}else I([])}catch(t){console.error("Error fetching recent race:",t),I([])}})},[g,N]),m.useEffect(()=>{const a=$(),t=JSON.parse(localStorage.getItem("ck_reveals")||"{}");t[a]&&Q(t[a])},[]),m.useEffect(()=>{(()=>{const t=$(),s=JSON.parse(localStorage.getItem("ck_votes")||"{}"),i=s[t]?s[t][g]:null;if(i&&i.hasVoted){if(b(!0),x.length>0){const d=x.find(k=>k.name===i.votedFor);d&&A(d)}}else b(!1),A(null)})()},[g,x]),m.useEffect(()=>{R(null,null,function*(){try{const t=Array.isArray(r==null?void 0:r.dotd)&&r.dotd.some(d=>d.active===2||d.active===3),[s,i]=yield Promise.all([ae(!0),t?te(!0):Promise.resolve([])]);v(s),S(i),localStorage.setItem("leaderboard_cache",JSON.stringify(s)),t&&localStorage.setItem("dotd_results_cache",JSON.stringify(i)),h(!1)}catch(t){x.length===0&&C("No se pudieron cargar los datos de la votación."),h(!1)}})},[r==null?void 0:r.dotd]);const se=()=>R(null,null,function*(){const{clearCache:a}=yield ue(()=>R(null,null,function*(){const{clearCache:t}=yield import("./index-BhmsQ5PM.js").then(s=>s.Q);return{clearCache:t}}),__vite__mapDeps([0,1]));a();try{const t=Array.isArray(r==null?void 0:r.dotd)&&r.dotd.some(d=>d.active===2||d.active===3),[s,i]=yield Promise.all([ae(!0),t?te(!0):Promise.resolve([])]);v(s),S(i),localStorage.setItem("leaderboard_cache",JSON.stringify(s)),t&&localStorage.setItem("dotd_results_cache",JSON.stringify(i))}catch(t){C("Error al refrescar la lista.")}}),ie=a=>R(null,null,function*(){L(a.name);const t=$();try{if((yield be(a.name,g,n==null?void 0:n.nombre)).success){const i=JSON.parse(localStorage.getItem("ck_votes")||"{}");i[t]||(i[t]={}),i[t][g]={hasVoted:!0,date:t,division:g,votedFor:a.name},localStorage.setItem("ck_votes",JSON.stringify(i)),A(a),b(!0),p(!0),ve("vote_submitted",{driver:a.name,division:g,voted_by:(n==null?void 0:n.nombre)||"anonymous"})}else alert("Hubo un problema al registrar tu voto. Por favor, inténtalo de nuevo.")}catch(s){console.error(s),alert("Error de conexión al votar.")}finally{L(null)}setTimeout(()=>{p(!1)},5e3)}),ne=a=>{if(!U.includes(a)){const t=[...U,a];Q(t);const s=$(),i=JSON.parse(localStorage.getItem("ck_reveals")||"{}");i[s]=t,localStorage.setItem("ck_reveals",JSON.stringify(i))}},oe=(a,t,s,i)=>{a.stopPropagation(),a.preventDefault();const d=D.find(k=>k.name===t.driver)||x.find(k=>k.name===t.driver);z(W(B({},t),{photo:d==null?void 0:d.photo,team:d==null?void 0:d.team,division:s,totalVotes:i}))};let D=[];if(H===null)D=x.filter(a=>a.division===g&&a.season===N);else if(H.length>0){const a=new Map;H.forEach(t=>{let s=x.find(i=>i.name===t&&i.season===N&&i.division===g);s||(s=x.find(i=>i.name===t&&i.season===N)),s||(s=x.find(i=>i.name===t)),s?a.set(t,W(B({},s),{division:g,season:N})):a.set(t,{name:t,team:"",photo:E,division:g,season:N})}),D=Array.from(a.values())}else D=x.filter(a=>a.division===g&&a.season===N);return D.sort((a,t)=>a.name.localeCompare(t.name)),O?e.jsxs("div",{className:"container",style:{textAlign:"center",color:"#94a3b8",paddingTop:"50px"},children:[e.jsx("i",{className:"fa-solid fa-spinner fa-spin",style:{fontSize:"2em"}}),e.jsx("p",{children:"Cargando pilotos..."})]}):j?e.jsx("div",{className:"container",style:{textAlign:"center",color:"#ef4444",paddingTop:"50px"},children:j}):e.jsxs(ye,{onRefresh:se,pullingContent:"",className:"ptr",children:[e.jsxs("div",{className:"container",children:[e.jsxs("div",{className:"division-select-container fade-in",style:{marginBottom:"30px",textAlign:"center"},children:[e.jsx("p",{style:{color:"#94a3b8",marginBottom:"10px"},children:"Selecciona una división:"}),e.jsxs("select",{className:"division-dropdown",value:g,onChange:a=>M(parseInt(a.target.value)),style:{margin:"0 auto",display:"block",maxWidth:"300px"},children:[e.jsx("option",{value:"1",children:"1ª División"}),e.jsx("option",{value:"2",children:"2ª División"}),e.jsx("option",{value:"3",children:"3ª División"})]})]}),F===0?e.jsxs("div",{className:"disabled-state fade-in",children:[e.jsxs("div",{className:"disabled-icon-wrapper",children:[e.jsx("i",{className:"fa-solid fa-lock-open-slash lock-bg-icon"}),e.jsx("i",{className:"fa-solid fa-lock main-lock-icon"})]}),e.jsx("h2",{className:"disabled-title",children:"Votaciones Cerradas"}),e.jsx("div",{className:"disabled-divider"}),e.jsx("p",{className:"disabled-text",children:"Las votaciones para el Piloto del Día no están activas para esta división en este momento."})]}):F===2||F===3?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"winner-announcement fade-in",children:e.jsx("h2",{className:"dotd-results-title",children:"PILOTO DEL DÍA"})}),e.jsxs("div",{className:"winners-container fade-in",children:[(()=>{const a=f.length>0?f.reduce((s,i)=>i.date>s?i.date:s,f[0].date):null,t=a?f.filter(s=>s.date===a):[];return[g].map(s=>{const i=t.filter(o=>o.division===s);if(i.length===0)return null;const d=i.reduce((o,V)=>o+V.votes,0),k=Math.max(...i.map(o=>o.votes)),J=i.filter(o=>o.votes===k),X=J.length>1,Y=F===3||U.includes(s),q=!0;return e.jsxs("div",{className:"division-results-section fade-in",children:[e.jsxs("h3",{className:"division-result-header",children:[s,"ª División"]}),e.jsx("div",{className:"winners-reveal-grid",children:e.jsx("div",{className:`reveal-card-container ${Y?"is-revealed":""} `,onClick:()=>!Y&&q&&ne(s),children:e.jsxs("div",{className:"reveal-card-inner",children:[e.jsx("div",{className:"reveal-card-face face-front",children:e.jsxs("div",{className:"spoiler-content",children:[e.jsx("div",{className:"mystery-icon",children:e.jsx("i",{className:"fa-solid fa-user-secret"})}),e.jsx("span",{className:"tap-hint",children:"TOCAR PARA REVELAR"})]})}),e.jsx("div",{className:"reveal-card-face face-back",children:e.jsxs("div",{className:"winners-list-back",children:[X&&e.jsxs("div",{className:"tie-indicator-mini",children:[e.jsx("i",{className:"fa-solid fa-scale-balanced"}),e.jsx("span",{children:"¡EMPATE!"})]}),J.map((o,V)=>{const _=D.find(P=>P.name===o.driver)||x.find(P=>P.name===o.driver);return e.jsxs(fe,{to:`/profile?driver=${encodeURIComponent(o.driver)}&season=${N}`,className:"winner-card-mini-link fade-in",style:{animationDelay:`${V*.2}s`},children:[e.jsxs("div",{className:"winner-img-container",children:[e.jsx("img",{src:(_==null?void 0:_.photo)||E,alt:o.driver,onError:P=>{P.target.src=E}}),e.jsx("div",{className:"winner-trophy",children:e.jsx("i",{className:"fa-solid fa-trophy"})})]}),e.jsxs("div",{className:"winner-info",children:[e.jsx("div",{className:"winner-name",children:o.driver}),e.jsx("div",{className:"winner-team",children:(_==null?void 0:_.team)||"INDEPENDIENTE"}),e.jsxs("div",{className:"winner-votes",children:[d>0?(o.votes/d*100).toFixed(0):0,"% de los votos"]}),e.jsx("div",{className:"winner-share-actions",children:e.jsxs("button",{type:"button",className:"winner-share-btn","aria-label":`Compartir a ${o.driver} en Instagram`,onClick:P=>oe(P,o,s,d),children:[e.jsx("i",{className:"fa-brands fa-instagram"})," Compartir"]})})]})]},o.driver)})]})})]})})})]},s)})})(),f.length===0&&e.jsx("p",{className:"no-data-msg",children:"No hay votos registrados."})]})]}):e.jsxs("div",{className:"voting-main fade-in",children:[y&&e.jsxs("div",{className:"already-voted-msg",children:[e.jsx("i",{className:"fa-solid fa-circle-info"})," Tu voto para esta división ha sido para ",c==null?void 0:c.name]}),e.jsx("div",{className:"voting-grid",children:D.map((a,t)=>e.jsx("div",{className:"vote-card fade-in",style:{animationDelay:`${.1+t*.05}s`},children:e.jsxs("div",{className:"vote-card-inner",children:[e.jsx("div",{className:"card-bg-glow"}),e.jsxs("div",{className:"driver-img-wrapper",children:[e.jsx("div",{className:"image-ring"}),e.jsx("img",{src:a.photo||E,alt:a.name,className:"driver-img",onError:s=>{s.target.src=E}})]}),e.jsxs("div",{className:"driver-info",children:[e.jsx("h3",{className:"driver-name",children:a.name}),e.jsx("span",{className:"team-name",children:a.team})]}),e.jsx("div",{className:"card-action",children:e.jsx("button",{className:`vote-btn ${(c==null?void 0:c.name)===a.name?"voted":""}`,onClick:()=>ie(a),disabled:T||y||!!w||c!==null,children:w===a.name?e.jsx(e.Fragment,{children:e.jsx("i",{className:"fa-solid fa-spinner fa-spin"})}):(c==null?void 0:c.name)===a.name?e.jsxs(e.Fragment,{children:[e.jsx("i",{className:"fa-solid fa-check"})," Votado"]}):y?e.jsx(e.Fragment,{children:e.jsx("i",{className:"fa-solid fa-lock"})}):e.jsxs(e.Fragment,{children:[e.jsx("i",{className:"fa-solid fa-thumbs-up"})," Votar"]})})})]})},a.name))})]}),T&&e.jsx("div",{className:"success-overlay",onClick:()=>p(!1),children:e.jsxs("div",{className:"success-modal",onClick:a=>a.stopPropagation(),children:[e.jsx("div",{className:"success-icon",children:e.jsx("i",{className:"fa-solid fa-trophy"})}),e.jsx("h2",{children:"¡Voto Registrado!"}),e.jsxs("p",{children:["Has votado por ",e.jsx("strong",{children:c==null?void 0:c.name})," como Piloto del Día."]}),e.jsxs("div",{className:"driver-mini-stats",children:[e.jsx("img",{className:"driver-img",src:(c==null?void 0:c.photo)||E,alt:c==null?void 0:c.name,onError:a=>{a.target.src=E}}),e.jsxs("div",{children:[e.jsx("div",{className:"mini-name",children:c==null?void 0:c.name}),e.jsx("div",{className:"mini-team",children:c==null?void 0:c.team})]})]}),e.jsx("button",{className:"close-success-btn",onClick:()=>p(!1),children:"Cerrar"})]})}),e.jsx("style",{children:`
                    .division-dropdown {
                        margin-top: 20px;
                    }
                    .disabled-state {
                        text-align: center;
                        padding: 60px 30px;
                        background: linear-gradient(135deg, rgba(14,21,36, 0.4) 0%, rgba(5,7,13, 0.6) 100%);
                        backdrop-filter: blur(10px);
                        -webkit-backdrop-filter: blur(10px);
                        border-radius: 35px;
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        margin: 40px auto;
                        max-width: 500px;
                        box-shadow: 
                            0 20px 40px rgba(0, 0, 0, 0.4),
                            inset 0 0 20px rgba(255, 255, 255, 0.05);
                        position: relative;
                        overflow: hidden;
                    }

                    .disabled-icon-wrapper {
                        position: relative;
                        height: 100px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-bottom: 25px;
                    }

                    .main-lock-icon {
                        font-size: 3.5rem;
                        color: #94a3b8;
                        z-index: 2;
                        filter: drop-shadow(0 0 10px rgba(0, 0, 0, 0.5));
                        animation: lockShake 4s ease-in-out infinite;
                    }

                    .lock-bg-icon {
                        position: absolute;
                        font-size: 8rem;
                        color: rgba(255, 255, 255, 0.03);
                        z-index: 1;
                        transform: rotate(-15deg);
                    }

                    @keyframes lockShake {
                        0%, 90%, 100% { transform: rotate(0); }
                        92% { transform: rotate(-5deg); }
                        94% { transform: rotate(5deg); }
                        96% { transform: rotate(-5deg); }
                        98% { transform: rotate(5deg); }
                    }

                    .disabled-title {
                        font-family: 'Russo One', sans-serif !important;
                        font-size: 1.8rem !important;
                        margin-bottom: 15px !important;
                        background: linear-gradient(180deg, #fff 0%, #94a3b8 100%);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                    }

                    .disabled-divider {
                        width: 50px;
                        height: 3px;
                        background: var(--accent);
                        margin: 0 auto 20px;
                        border-radius: 2px;
                        box-shadow: 0 0 10px var(--accent);
                    }

                    .disabled-text {
                        color: #94a3b8;
                        font-size: 1.05rem;
                        line-height: 1.6;
                        margin: 0;
                    }

                    .winners-container {
                        text-align: center;
                        padding: 20px 0 80px;
                        flex-grow: 1;
                        display: flex;
                        flex-direction: column;
                    }

                    /* Ensure PullToRefresh and its children fill the height */
                    .ptr, 
                    .ptr__children {
                        display: flex;
                        flex-direction: column;
                        flex-grow: 1;
                        min-height: 100%;
                    }

                    .container {
                        padding: 1rem;
                        max-width: 800px;
                        margin: 0 auto;
                        flex-grow: 1;
                        display: flex;
                        flex-direction: column;
                        width: 100%;
                    }

                    .no-data-msg {
                        color: var(--text-muted);
                        margin-top: 20px;
                    }

                    .winner-announcement {
                        margin-bottom: 20px;
                        text-align: center;
                    }

                    .division-results-section {
                        margin-bottom: 30px;
                    }

                    .division-results-section:last-child {
                        margin-bottom: 0;
                    }

                    .division-result-header {
                        font-family: 'Russo One', sans-serif;
                        color: var(--text-muted);
                        text-transform: uppercase;
                        letter-spacing: 2px;
                        font-size: 1rem;
                        margin-bottom: 20px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 15px;
                    }

                    .division-result-header::before,
                    .division-result-header::after {
                        content: '';
                        flex-grow: 1;
                        height: 1px;
                        background: rgba(255,255,255,0.1);
                    }

                    .winner-crown {
                        font-size: 3rem;
                        color: #ffd400;
                        margin-bottom: 20px;
                        filter: drop-shadow(0 0 10px rgba(255,212,0, 0.4));
                    }

                    .winners-list {
                        display: flex;
                        flex-direction: column;
                        gap: 20px;
                        max-width: 400px;
                        margin: 0 auto;
                    }

                    .winner-card {
                        background: linear-gradient(135deg, rgba(14,21,36, 0.8) 0%, rgba(5,7,13, 0.9) 100%);
                        border: 2px solid #ffd400;
                        border-radius: 25px;
                        padding: 25px;
                        display: flex;
                        align-items: center;
                        gap: 25px;
                        text-align: left;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.4), 0 0 20px rgba(255,212,0, 0.2);
                        animation: winnerFloat 3s ease-in-out infinite;
                    }

                    @keyframes winnerFloat {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-10px); }
                    }

                    .winner-img-container {
                        position: relative;
                        width: 100px;
                        height: 100px;
                        flex-shrink: 0;
                    }

                    .winner-img-container img {
                        width: 100%;
                        height: 100%;
                        border-radius: 50%;
                        object-fit: cover;
                        object-position: top;
                        border: 3px solid #ffd400;
                    }

                    .winner-trophy {
                        position: absolute;
                        bottom: -5px;
                        right: -5px;
                        background: #ffd400;
                        color: #05070d;
                        width: 32px;
                        height: 32px;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 1rem;
                        border: 2px solid #05070d;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.5);
                    }

                    .winner-info {
                        flex-grow: 1;
                    }

                    .winner-name {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.5rem;
                        color: #ffd400;
                        line-height: 1.2;
                        margin-bottom: 5px;
                    }

                    .winner-team {
                        font-size: 0.9rem;
                        color: var(--text-muted);
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        margin-bottom: 10px;
                    }

                    .winner-votes {
                        font-weight: 700;
                        color: white;
                        background: rgba(255,255,255,0.1);
                        padding: 4px 12px;
                        border-radius: 10px;
                        display: inline-block;
                        font-size: 0.9rem;
                    }

                    .tie-indicator-mini {
                        background: linear-gradient(90deg, #ffd400 0%, #e0b800 100%);
                        color: #05070d;
                        padding: 6px 15px;
                        border-radius: 50px;
                        font-family: 'Russo One', sans-serif;
                        font-size: 0.9rem;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        margin: 0 auto 10px;
                        width: fit-content;
                        box-shadow: 0 0 15px rgba(255,212,0, 0.4);
                        letter-spacing: 1px;
                        animation: pulse 2s infinite;
                    }

                    @keyframes pulse {
                        0% { transform: scale(1); box-shadow: 0 0 15px rgba(255,212,0, 0.4); }
                        50% { transform: scale(1.05); box-shadow: 0 0 25px rgba(255,212,0, 0.6); }
                        100% { transform: scale(1); box-shadow: 0 0 15px rgba(255,212,0, 0.4); }
                    }

                    .fade-in {
                        animation: fadeIn 0.5s ease-out forwards;
                    }

                    .already-voted-msg {
                        background: rgba(11,92,220, 0.1);
                        border: 1px solid rgba(11,92,220, 0.3);
                        color: var(--accent);
                        padding: 12px 20px;
                        border-radius: 12px;
                        text-align: center;
                        margin-bottom: 20px;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                    }

                    .dotd-results-title {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.8rem;
                        margin-top: 10px;
                        background: linear-gradient(180deg, #fff 0%, #aaa 100%);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        text-transform: uppercase;
                        letter-spacing: 2px;
                    }

                    .winners-reveal-grid {
                        display: flex;
                        flex-direction: column;
                        gap: 20px;
                        max-width: 400px;
                        margin: 0 auto;
                    }

                    .reveal-card-container {
                        perspective: 1200px;
                        width: 100%;
                        cursor: pointer;
                        transition: transform 0.3s;
                    }

                    .reveal-card-container:active {
                        transform: scale(0.98);
                    }

                    .reveal-card-container.cant-tap {
                        cursor: not-allowed;
                        opacity: 0.7;
                    }

                    .reveal-card-inner {
                        position: relative;
                        width: 100%;
                        transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                        transform-style: preserve-3d;
                        display: grid;
                        grid-template-columns: 1fr;
                        align-items: stretch;
                    }

                    .reveal-card-container.is-revealed .reveal-card-inner {
                        transform: rotateY(180deg);
                    }

                    .reveal-card-face {
                        grid-area: 1 / 1 / 2 / 2;
                        backface-visibility: hidden;
                        -webkit-backface-visibility: hidden;
                        border-radius: 25px;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        width: 100%;
                    }

                    .face-back {
                        transform: rotateY(180deg);
                        justify-content: flex-start;
                        height: 100%;
                    }

                    /* Spoiler Face Styling */
                    .face-front {
                        background: linear-gradient(135deg, #0e1524 0%, #05070d 100%);
                        border: 2px dashed rgba(255,212,0, 0.3);
                        padding: 30px;
                        box-shadow: 0 10px 20px rgba(0,0,0,0.3);
                        transition: all 0.3s;
                    }

                    .reveal-card-container:active .face-front:not(.is-locked .face-front) {
                        border-color: #ffd400;
                        background: linear-gradient(135deg, #16233d 0%, #0a0f1a 100%);
                        box-shadow: 0 0 20px rgba(255,212,0, 0.2);
                    }

                    .spoiler-content {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 15px;
                    }

                    .mystery-icon {
                        font-size: 2.5rem;
                        color: #ffd400;
                        opacity: 0.6;
                        animation: pulseIcon 2s infinite;
                    }

                    .tap-hint {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1rem;
                        color: #94a3b8;
                        letter-spacing: 1px;
                        text-transform: uppercase;
                    }

                    .is-locked .face-front {
                        background: #05070d;
                        border-color: rgba(255,255,255,0.05);
                        opacity: 0.5;
                    }

                    .is-locked .mystery-icon {
                        color: #33415c;
                        animation: none;
                    }

                    @keyframes pulseIcon {
                        0%, 100% { transform: scale(1); opacity: 0.6; }
                        50% { transform: scale(1.1); opacity: 0.9; }
                    }

                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }

                    .winners-list-back {
                        display: flex;
                        flex-direction: column;
                        gap: 15px;
                        width: 100%;
                    }

                    .winner-card-mini {
                        background: linear-gradient(135deg, rgba(14,21,36, 1) 0%, rgba(5,7,13, 1) 100%);
                        border: 2px solid #ffd400;
                        border-radius: 20px;
                        padding: 15px;
                        display: flex;
                        align-items: center;
                        gap: 15px;
                        text-align: left;
                        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
                    }

                    .winner-card-mini .winner-img-container {
                        width: 60px;
                        height: 60px;
                    }

                    .winner-card-mini .winner-name {
                        font-size: 1.1rem;
                    }

                    .winner-card-mini .winner-info {
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                    }

                    .division-results-section.is-locked {
                        filter: grayscale(1);
                        pointer-events: none;
                    }

                    .vote-header {
                        text-align: center;
                        margin-bottom: 30px;
                        padding-top: 20px;
                    }
                    .vote-header h1 {
                        margin-bottom: 10px;
                    }
                    .vote-header p {
                        color: var(--text-muted);
                        font-size: 1.1rem;
                    }

                    .voting-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
                        gap: 20px;
                        margin-top: 30px;
                        padding-bottom: 100px;
                    }

                    .vote-card {
                        perspective: 1000px;
                    }

                    .vote-card-inner {
                        background: linear-gradient(135deg, rgba(14,21,36, 0.4) 0%, rgba(5,7,13, 0.6) 100%);
                        backdrop-filter: blur(8px);
                        -webkit-backdrop-filter: blur(8px);
                        border: 1px solid rgba(255, 255, 255, 0.08);
                        border-radius: 24px;
                        padding: 20px;
                        text-align: center;
                        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                        position: relative;
                        overflow: hidden;
                        display: flex;
                        flex-direction: column;
                        height: 100%;
                        z-index: 1;
                    }

                    .card-bg-glow {
                        position: absolute;
                        top: 0; left: 0; right: 0; bottom: 0;
                        background: radial-gradient(circle at center, var(--accent) 0%, transparent 70%);
                        opacity: 0;
                        transition: opacity 0.4s;
                        z-index: -1;
                        pointer-events: none;
                    }

                    .vote-card:active .card-bg-glow {
                        opacity: 0.1;
                    }

                    .vote-card-inner:active {
                        transform: translateY(-8px) scale(1.02);
                        border-color: rgba(11,92,220, 0.4);
                        box-shadow: 
                            0 20px 40px rgba(0, 0, 0, 0.4),
                            inset 0 0 15px rgba(11,92,220, 0.1);
                    }

                    .driver-img-wrapper {
                        position: relative;
                        width: 90px;
                        height: 90px;
                        margin: 0 auto 15px;
                        padding: 4px;
                        border-radius: 50%;
                        background: rgba(255, 255, 255, 0.05);
                    }

                    .image-ring {
                        position: absolute;
                        top: 0; left: 0; right: 0; bottom: 0;
                        border-radius: 50%;
                        border: 2px solid transparent;
                        border-top-color: var(--accent);
                        border-bottom-color: var(--accent);
                        transition: transform 0.8s ease;
                    }

                    .vote-card:active .image-ring {
                        transform: rotate(180deg);
                        border-color: var(--accent);
                    }

                    .driver-img {
                        width: 100%;
                        height: 100%;
                        border-radius: 50%;
                        object-fit: cover;
                        object-position: top;
                        border: 2px solid rgba(255, 255, 255, 0.1);
                        transition: all 0.3s;
                        background: #05070d;
                    }

                    .vote-card:active .driver-img {
                        border-color: var(--accent);
                        transform: scale(1.05);
                    }

                    .winner-card-mini-link {
                        text-decoration: none;
                        color: inherit;
                        background: linear-gradient(135deg, rgba(14,21,36, 0.4) 0%, rgba(5,7,13, 0.6) 100%);
                        backdrop-filter: blur(10px);
                        -webkit-backdrop-filter: blur(10px);
                        border: 1px solid rgba(255,212,0, 0.3);
                        border-radius: 30px;
                        padding: 30px 20px 25px;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 20px;
                        text-align: center;
                        box-shadow: 
                            0 12px 30px rgba(0, 0, 0, 0.4),
                            inset 0 0 20px rgba(255, 255, 255, 0.03);
                        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                        position: relative;
                        overflow: hidden;
                        width: 100%;
                        max-width: 280px;
                        margin: 0 auto;
                    }

                    .winner-card-mini-link:active {
                        transform: scale(0.97) translateY(-3px);
                        border-color: #ffd400;
                        box-shadow: 
                            0 15px 35px rgba(0, 0, 0, 0.5),
                            0 0 20px rgba(255,212,0, 0.2);
                    }

                    /* Spotlight effect */
                    .winner-card-mini-link::before {
                        content: '';
                        position: absolute;
                        top: 0; left: 50%;
                        transform: translateX(-50%);
                        width: 150px;
                        height: 150px;
                        background: radial-gradient(circle at center, rgba(255,212,0, 0.1) 0%, transparent 70%);
                        pointer-events: none;
                        z-index: 0;
                    }

                    .winner-card-mini-link .winner-img-container {
                        width: 110px;
                        height: 110px;
                        border-radius: 50%;
                        padding: 5px;
                        background: linear-gradient(135deg, rgba(255,212,0, 0.2), transparent);
                        border: 2px solid rgba(255,212,0, 0.3);
                        flex-shrink: 0;
                        position: relative;
                        z-index: 1;
                        box-shadow: 
                            0 8px 20px rgba(0,0,0,0.4),
                            0 0 15px rgba(255,212,0, 0.1);
                        transition: transform 0.4s;
                    }

                    .winner-card-mini-link:active .winner-img-container {
                        transform: scale(1.05);
                        border-color: #ffd400;
                        box-shadow: 0 0 20px rgba(255,212,0, 0.3);
                    }

                    .winner-card-mini-link .winner-img-container img {
                        width: 100%;
                        height: 100%;
                        border-radius: 50%;
                        object-fit: cover;
                        border: 2px solid rgba(255,212,0, 0.5);
                    }

                    .winner-card-mini-link .winner-trophy {
                        position: absolute;
                        bottom: 0;
                        right: 0;
                        background: #ffd400;
                        color: #05070d;
                        width: 34px;
                        height: 34px;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 1rem;
                        border: 3px solid #05070d;
                        box-shadow: 0 4px 8px rgba(0,0,0,0.5);
                    }

                    .winner-card-mini-link .winner-info {
                        position: relative;
                        z-index: 1;
                        width: 100%;
                    }

                    .winner-card-mini-link .winner-name {
                        font-family: 'Russo One', sans-serif;
                        font-size: 1.5rem;
                        line-height: 1.2;
                        color: #ffd400;
                        margin-bottom: 6px;
                        text-shadow: 0 2px 8px rgba(0,0,0,0.4);
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }

                    .winner-card-mini-link .winner-team {
                        font-weight: 600;
                        font-size: 0.85rem;
                        color: var(--text-muted);
                        text-transform: uppercase;
                        letter-spacing: 1.5px;
                        margin-bottom: 12px;
                        opacity: 0.9;
                    }

                    .winner-card-mini-link .winner-votes {
                        display: inline-block;
                        background: rgba(255,212,0, 0.1);
                        border: 1px solid rgba(255,212,0, 0.2);
                        padding: 5px 14px;
                        border-radius: 10px;
                        font-weight: 800;
                        font-size: 1rem;
                        color: #fff;
                        margin-bottom: 15px;
                    }

                    .winner-share-actions {
                        display: flex;
                        gap: 10px;
                        justify-content: center;
                    }

                    .winner-share-btn {
                        background: #ffcc00;
                        color: #05070d;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 12px;
                        font-weight: 800;
                        font-size: 0.85rem;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        transition: all 0.3s;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-top: 10px;
                    }

                    .winner-share-btn:active {
                        transform: scale(0.95);
                        background: #e6b800;
                    }

                    .division-tag {
                        position: absolute;
                        top: 12px;
                        left: 15px;
                        background: var(--accent);
                        color: white;
                        font-family: 'Russo One', sans-serif;
                        font-size: 0.7rem;
                        padding: 3px 10px;
                        border-radius: 10px;
                        box-shadow: 0 3px 8px rgba(0,0,0,0.3);
                        z-index: 2;
                    }

                    .driver-info {
                        flex-grow: 1;
                        margin-bottom: 20px;
                    }

                    .driver-name {
                        font-family: 'Montserrat', sans-serif;
                        font-size: 1rem;
                        font-weight: 800;
                        margin-bottom: 4px;
                        color: white;
                        letter-spacing: -0.5px;
                    }

                    .team-name {
                        font-size: 0.7rem;
                        font-weight: 600;
                        color: var(--text-muted);
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        opacity: 0.8;
                    }

                    .card-action {
                        margin-top: auto;
                    }

                    .vote-btn {
                        width: 100%;
                        padding: 10px;
                        background: rgba(255, 255, 255, 0.05);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        color: white;
                        border-radius: 14px;
                        font-weight: 700;
                        font-size: 0.9rem;
                        cursor: pointer;
                        transition: all 0.3s;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        overflow: hidden;
                        position: relative;
                    }

                    .vote-btn:active:not(:disabled) {
                        background: var(--accent);
                        border-color: var(--accent);
                        transform: translateY(-2px);
                        box-shadow: 0 5px 15px rgba(11,92,220, 0.4);
                    }

                    .vote-btn.voted {
                        background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
                        border-color: var(--success);
                        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
                    }

                    .vote-btn:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                    }

                    /* Success Overlay */
                    .success-overlay {
                        position: fixed;
                        top: 0; left: 0; right: 0; bottom: 0;
                        background: rgba(0, 0, 0, 0.8);
                        backdrop-filter: blur(10px);
                        z-index: 1000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 20px;
                        animation: fadeIn 0.3s ease-out;
                    }

                    .success-modal {
                        background: linear-gradient(135deg, #0e1524 0%, #05070d 100%);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 30px;
                        padding: 40px;
                        max-width: 400px;
                        width: 100%;
                        text-align: center;
                        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                        animation: scaleIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    }

                    @keyframes scaleIn {
                        from { transform: scale(0.8); opacity: 0; }
                        to { transform: scale(1); opacity: 1; }
                    }

                    .success-icon {
                        width: 80px;
                        height: 80px;
                        background: rgba(255,212,0, 0.1);
                        border: 2px solid #ffd400;
                        color: #ffd400;
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 2.5rem;
                        margin: 0 auto 20px;
                        animation: bounce 2s infinite;
                    }

                    @keyframes bounce {
                        0%, 20%, 50%, 80%, 100% {transform: translateY(0);}
                        40% {transform: translateY(-10px);}
                        60% {transform: translateY(-5px);}
                    }

                    .driver-mini-stats {
                        display: flex;
                        align-items: center;
                        gap: 15px;
                        background: rgba(255,255,255,0.05);
                        padding: 15px;
                        border-radius: 15px;
                        margin: 20px 0;
                        text-align: left;
                    }

                    .driver-mini-stats img {
                        width: 50px;
                        height: 50px;
                        border-radius: 50%;
                        border: 2px solid var(--accent);
                        object-fit: cover;
                    }

                    .mini-name {
                        font-weight: 700;
                        font-size: 1rem;
                    }

                    .mini-team {
                        font-size: 0.8rem;
                        color: var(--text-muted);
                    }

                    .close-success-btn {
                        width: 100%;
                        padding: 12px;
                        background: var(--accent);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-weight: 700;
                        cursor: pointer;
                        margin-top: 10px;
                    }

                    @media (max-width: 480px) {
                        .voting-grid {
                            gap: 12px;
                        }
                        .vote-card-inner {
                            padding: 12px;
                        }
                        .driver-img-wrapper {
                            width: 70px;
                            height: 70px;
                        }
                        .driver-name {
                            font-size: 0.95rem;
                        }
                    }
                `})]}),u&&e.jsx(Se,{winner:u,division:u.division,totalVotes:u.totalVotes,onClose:()=>z(null)},`${u.driver}-${u.division}`)]})};export{Pe as default};
