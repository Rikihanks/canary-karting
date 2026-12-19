var ue=Object.defineProperty,me=Object.defineProperties;var fe=Object.getOwnPropertyDescriptors;var K=Object.getOwnPropertySymbols;var xe=Object.prototype.hasOwnProperty,ge=Object.prototype.propertyIsEnumerable;var Y=(r,a,t)=>a in r?ue(r,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[a]=t,E=(r,a)=>{for(var t in a||(a={}))xe.call(a,t)&&Y(r,t,a[t]);if(K)for(var t of K(a))ge.call(a,t)&&Y(r,t,a[t]);return r},$=(r,a)=>me(r,fe(a));var L=(r,a,t)=>new Promise((i,o)=>{var x=d=>{try{b(t.next(d))}catch(u){o(u)}},p=d=>{try{b(t.throw(d))}catch(u){o(u)}},b=d=>d.done?i(d.value):Promise.resolve(d.value).then(x,p);b((t=t.apply(r,a)).next())});import{r as N,p as W,o as je,q as he,g as be,D as ve,j as e,L as Ne}from"./index-BhmsQ5PM.js";const ye=1200,we=1e4;function ie(r){return"jornada2027_"+r}function ke(r){try{const a=localStorage.getItem(ie(r));return a?JSON.parse(a):null}catch(a){return null}}function V(r,a){try{localStorage.setItem(ie(r),JSON.stringify(a))}catch(t){}}function Ce(){const r=new Date,a=t=>String(t).padStart(2,"0");return`${r.getFullYear()}-${a(r.getMonth()+1)}-${a(r.getDate())}`}function Se(r){const a=(r.carreras||[]).find(i=>Number(i.numero)===1),t=((a==null?void 0:a.asignaciones)||[]).slice().sort((i,o)=>i.orden-o.orden).map(i=>({orden:Number(i.orden),nombre:i.nombre,sustituye_a:null,peso:null}));return{fecha:Ce(),pilotos:t,posiciones:{qualy:[],carrera1:[],carrera2:[]},desempates:[]}}function X(r){var a,t,i,o,x,p,b;return{fecha:(a=r.fecha)!=null?a:null,pilotos:Array.isArray(r.pilotos)?r.pilotos:[],posiciones:{qualy:(i=(t=r.posiciones)==null?void 0:t.qualy)!=null?i:[],carrera1:(x=(o=r.posiciones)==null?void 0:o.carrera1)!=null?x:[],carrera2:(b=(p=r.posiciones)==null?void 0:p.carrera2)!=null?b:[]},desempates:Array.isArray(r.desempates)?r.desempates:[]}}function ze(r){const[a,t]=N.useState("cargando"),[i,o]=N.useState(null),[x,p]=N.useState(null),[b,d]=N.useState({estado:"pendiente",ultimoGuardado:null,error:null}),u=N.useRef(null),y=N.useRef(null),l=N.useRef(0),s=N.useRef(0),c=N.useRef(null),m=N.useRef(null),v=N.useRef(!1),C=N.useRef(!1),j=N.useRef(()=>{});N.useEffect(()=>(C.current=!0,()=>{C.current=!1,c.current&&clearTimeout(c.current),m.current&&clearTimeout(m.current)}),[]);const z=N.useCallback(n=>{c.current&&clearTimeout(c.current),c.current=setTimeout(()=>{j.current()},n)},[]),M=N.useCallback(()=>{m.current&&clearTimeout(m.current),m.current=setTimeout(()=>{j.current()},we)},[]),P=N.useCallback(()=>L(null,null,function*(){var _;const n=u.current,g=y.current;if(!n||!g)return;const h=l.current;d({estado:"guardando",ultimoGuardado:null,error:null});const w={sorteoId:n.id,fecha:(_=g.fecha)!=null?_:null,id_circuito:null,pilotos:g.pilotos,posiciones:g.posiciones,desempates:g.desempates},R=yield W(w);C.current&&h===l.current&&(R.success?(v.current=!1,m.current&&clearTimeout(m.current),V(n.id,{jornada:g,pendiente:!1,guardadoEn:new Date().toISOString()}),d({estado:"guardado",ultimoGuardado:new Date,error:null})):(v.current=!0,V(n.id,{jornada:g,pendiente:!0,guardadoEn:new Date().toISOString()}),d({estado:"sin-conexion",ultimoGuardado:null,error:R.error||"Error de conexión"}),M()))}),[M]);N.useEffect(()=>{j.current=P},[P]);const S=N.useCallback(n=>{const g=y.current;if(!g)return;const h=n(g);if(!h||h===g)return;y.current=h,p(h);const w=u.current;w&&(l.current+=1,v.current=!0,V(w.id,{jornada:h,pendiente:!0,guardadoEn:new Date().toISOString()}),d({estado:"pendiente",ultimoGuardado:null,error:null}),z(ye))},[z]),f=N.useCallback(n=>{S(g=>$(E({},g),{pilotos:typeof n=="function"?n(g.pilotos):n}))},[S]),k=N.useCallback(n=>{S(g=>$(E({},g),{posiciones:typeof n=="function"?n(g.posiciones):n}))},[S]),A=N.useCallback(n=>{S(g=>$(E({},g),{desempates:typeof n=="function"?n(g.desempates):n}))},[S]),T=N.useCallback(n=>{S(g=>$(E({},g),{fecha:typeof n=="function"?n(g.fecha):n}))},[S]),D=N.useCallback(()=>L(null,null,function*(){var B;const n=++s.current;t("cargando"),c.current&&clearTimeout(c.current),m.current&&clearTimeout(m.current);const g=u.current,h=y.current;if(g&&h&&v.current){const pe={sorteoId:g.id,fecha:(B=h.fecha)!=null?B:null,id_circuito:null,pilotos:h.pilotos,posiciones:h.posiciones,desempates:h.desempates};W(pe).then(H=>{H&&H.success&&(v.current=!1,V(g.id,{jornada:h,pendiente:!1,guardadoEn:new Date().toISOString()}))}).catch(()=>{})}u.current=null,y.current=null,v.current=!1,l.current=0,o(null),p(null);const w=yield je(r);if(n!==s.current)return;if(!w.success){t("error"),d({estado:"pendiente",ultimoGuardado:null,error:w.error||"Error al cargar"});return}if(!w.data){t("sin-sorteo");return}const R=w.data;u.current=R,o(R);const _=yield he(R.id);if(n!==s.current)return;let O=_.success&&_.data?X(_.data):Se(R);const q=ke(R.id);let I=!1;q&&q.pendiente===!0&&q.jornada&&(O=X(q.jornada),I=!0),y.current=O,p(O),t("listo"),I?(v.current=!0,d({estado:"pendiente",ultimoGuardado:null,error:null}),z(0)):d({estado:"guardado",ultimoGuardado:null,error:null})}),[r,z]);N.useEffect(()=>{D()},[D]);const F=N.useCallback(()=>{P()},[P]);return{estado:a,sorteo:i,jornada:x,setPilotos:f,setPosiciones:k,setDesempates:A,setFecha:T,guardado:b,recargar:D,reintentar:F}}const Ae=75,Pe=5,Re={1:3,2:2,3:1},G={1:25,2:18,3:15,4:12,5:10,6:8,7:6,8:4,9:2,10:1},J=1;function _e(r){if(typeof r=="number")return Number.isFinite(r)?r:NaN;if(typeof r!="string")return NaN;const a=r.trim().replace(",",".");return a===""?NaN:Number(a)}function Ee(r){const a=_e(r);return!Number.isFinite(a)||a<=0?null:Math.round(Math.max(0,Ae-a)*10)/10}function $e(r){return r==null||!Number.isFinite(r)?null:r<=0?0:Math.ceil(Math.round(r*10)/10/Pe)}function Te(r){if(!Array.isArray(r)||r.length===0)return null;const a=r.length,t=r.map(x=>x.posicion);if(new Set(t).size!==a)return null;for(const x of t)if(!Number.isInteger(x)||x<1||x>a)return null;const o=r.map(x=>({orden:x.orden,posicionSalida:a+1-x.posicion}));return o.sort((x,p)=>x.posicionSalida-p.posicionSalida),o}function oe({qualy:r=[],carrera1:a=[],carrera2:t=[]}={},i=[]){const o=[r,a,t],x=new Set(Array.isArray(i)?i:[]);for(const l of o)if(Array.isArray(l))for(const s of l)s&&s.orden!==void 0&&s.orden!==null&&x.add(s.orden);const p=Array.from(x).sort((l,s)=>l-s),b=new Map(p.map(l=>[l,{orden:l,puntosQualy:0,puntosCarrera1:0,puntosCarrera2:0,puntosVueltaRapida:0,total:0}])),d=Array.isArray(r)?r:[];for(const l of d){if(!l)continue;const s=b.get(l.orden);s&&(s.puntosQualy=Re[l.posicion]||0)}const u=Array.isArray(a)?a:[];for(const l of u){if(!l)continue;const s=b.get(l.orden);s&&(s.puntosCarrera1=G[l.posicion]||0,l.vuelta_rapida&&(s.puntosVueltaRapida+=J))}const y=Array.isArray(t)?t:[];for(const l of y){if(!l)continue;const s=b.get(l.orden);s&&(s.puntosCarrera2=G[l.posicion]||0,l.vuelta_rapida&&(s.puntosVueltaRapida+=J))}for(const l of b.values())l.total=l.puntosQualy+l.puntosCarrera1+l.puntosCarrera2+l.puntosVueltaRapida;return p.map(l=>b.get(l))}function Z(r,a){return{ordenes:r.map(i=>i.orden).sort((i,o)=>i-o),vueltaNecesaria:a}}function ee(r,a,t){const i=r[a];if(Array.isArray(i))return i[t-1]}function le(r,a,t){if(r.length<=1)return{ordenados:r.slice(),pendientes:[]};if(t>3)return{ordenados:r.slice().sort((u,y)=>u.orden-y.orden),pendientes:[Z(r,null)]};if(r.some(d=>{const u=ee(a,d.orden,t);return u==null}))return{ordenados:r.slice().sort((u,y)=>u.orden-y.orden),pendientes:[Z(r,t)]};const o=r.map(d=>$(E({},d),{t:ee(a,d.orden,t)}));o.sort((d,u)=>d.t-u.t);const x=[],p=[];let b=0;for(;b<o.length;){let d=b;for(;d+1<o.length&&o[d+1].t===o[b].t;)d++;const u=o.slice(b,d+1);if(u.length===1)x.push(u[0]);else{const y=le(u,a,t+1);x.push(...y.ordenados),p.push(...y.pendientes)}b=d+1}return{ordenados:x,pendientes:p}}function Me({qualy:r,carrera1:a,carrera2:t}={},i={},o=[]){const p=oe({qualy:r,carrera1:a,carrera2:t},o).slice().sort((s,c)=>c.total-s.total||s.orden-c.orden),b=[],d=[];let u=0;for(;u<p.length;){let s=u;for(;s+1<p.length&&p[s+1].total===p[u].total;)s++;const c=p.slice(u,s+1),m=le(c,i,1);b.push(...m.ordenados),d.push(...m.pendientes),u=s+1}const y=b.map((s,c)=>({posicionSalida:c+1,orden:s.orden,total:s.total,desglose:{puntosQualy:s.puntosQualy,puntosCarrera1:s.puntosCarrera1,puntosCarrera2:s.puntosCarrera2,puntosVueltaRapida:s.puntosVueltaRapida}})),l=new Map(y.map(s=>[s.orden,s.posicionSalida]));return d.sort((s,c)=>{const m=Math.min(...s.ordenes.map(C=>l.get(C))),v=Math.min(...c.ordenes.map(C=>l.get(C)));return m-v}),{parrilla:y,empatesPendientes:d,completa:d.length===0}}function De(r){if(typeof r!="string")return null;const a=r.trim().replace(",",".");if(a==="")return null;let t=0,i;if(a.includes(":")){const x=a.split(":");if(x.length!==2)return null;const[p,b]=x;if(!/^\d+$/.test(p)||!/^\d+(\.\d{1,3})?$/.test(b)||(t=parseInt(p,10),i=Number(b),!(i>=0&&i<60)))return null}else{if(!/^\d+(\.\d{1,3})?$/.test(a))return null;i=Number(a)}if(!Number.isFinite(i))return null;const o=Math.round((t*60+i)*1e3);return o<=0?null:o}function ae(r){if(r==null)return"";const a=Math.max(0,Math.round(Number(r)));if(!Number.isFinite(a))return"";const t=Math.floor(a/6e4),i=Math.floor(a%6e4/1e3),o=a%1e3;return`${t}:${String(i).padStart(2,"0")}.${String(o).padStart(3,"0")}`}function qe({qualy:r=[],carrera1:a=[],carrera2:t=[],carrera3:i=[]}={},o=[]){const x=oe({qualy:r,carrera1:a,carrera2:t},o),p=new Map((Array.isArray(i)?i:[]).filter(Boolean).map(d=>[d.orden,d])),b=x.map(d=>{const u=p.get(d.orden),y=u&&G[u.posicion]||0,l=u&&u.vuelta_rapida?J:0,s=d.puntosVueltaRapida+l;return{orden:d.orden,puntosQualy:d.puntosQualy,puntosCarrera1:d.puntosCarrera1,puntosCarrera2:d.puntosCarrera2,puntosCarrera3:y,puntosVueltaRapida:s,posicionCarrera3:u?u.posicion:null,total:d.total+y+l}});return b.sort((d,u)=>{var y,l;return u.total-d.total||((y=d.posicionCarrera3)!=null?y:1/0)-((l=u.posicionCarrera3)!=null?l:1/0)||d.orden-u.orden}),b.map((d,u)=>$(E({},d),{posicion:u+1}))}function re(r){if(typeof r!="string")return null;const a=r.trim().replace(",",".");if(a==="")return null;const t=Number(a);return!Number.isFinite(t)||t<=0||t>=300?null:Math.round(t*10)/10}function te(r){return typeof r!="number"||!Number.isFinite(r)?"":String(r.toFixed(1)).replace(".",",")}function Q(r){return String(r!=null?r:"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}const Oe=({peso:r,onChange:a})=>{const[t,i]=N.useState(()=>te(r));return e.jsx("input",{type:"text",inputMode:"decimal",className:"j27-peso-input",value:t,placeholder:"75,0",onChange:o=>{i(o.target.value),a(re(o.target.value))},onBlur:()=>{i(te(re(t)))}})},Fe=({sorteo:r,jornada:a,setPilotos:t,setPosiciones:i,setDesempates:o})=>{const[x,p]=N.useState([]),[b,d]=N.useState({}),[u,y]=N.useState(null),[l,s]=N.useState(""),[c,m]=N.useState(!1),[v,C]=N.useState("");N.useEffect(()=>{let n=!0;return be().then(g=>{if(!n)return;const h=g||[],w=Array.from(new Set(h.map(_=>_&&_.name).filter(Boolean)));p(w);const R={};h.forEach(_=>{_&&_.name&&(R[Q(_.name)]=_.photo||"")}),d(R)}).catch(()=>{}),()=>{n=!1}},[]);const j=N.useMemo(()=>{const n={};return((r==null?void 0:r.carreras)||[]).forEach(g=>{(g.asignaciones||[]).forEach(h=>{var R;const w=Number(h.orden);n[w]||(n[w]={}),n[w][Number(g.numero)]=String((R=h.kart_numero)!=null?R:"")})}),n},[r]),z=N.useMemo(()=>((a==null?void 0:a.pilotos)||[]).slice().sort((n,g)=>n.orden-g.orden).map(n=>{const g=j[n.orden]||{},h=n.peso,w=Ee(h),R=b[Q(n.nombre)]||ve;let _="—",O="var(--text-muted)";h!=null&&w!==null&&(w===0?(_="0 kg",O="#22c55e"):(_="+"+String(w.toFixed(1)).replace(".",",")+" kg",O="#ffd400"));const q=$e(w);let I="—",B="var(--text-muted)";return q!==null&&(q===0?(I="0",B="#22c55e"):(I=String(q),B="#ffd400")),$(E({},n),{karts:g,foto:R,planchas:q,badge:{texto:_,color:O},planchasBadge:{texto:I,color:B}})}),[a==null?void 0:a.pilotos,j,b]),M=z.length,P=z.filter(n=>typeof n.peso=="number"&&n.peso>0).length,S=(n,g)=>{t(h=>(h||[]).map(w=>w.orden===n?$(E({},w),{peso:g}):w))},f=n=>{y(n),s("")},k=n=>{const g=l.trim();g&&(t(h=>(h||[]).map(w=>{if(w.orden!==n)return w;const R=w.sustituye_a?w.sustituye_a:w.nombre;return $(E({},w),{nombre:g,sustituye_a:R,peso:null})})),y(null),s(""))},A=n=>{t(g=>(g||[]).map(h=>h.orden!==n?h:$(E({},h),{nombre:h.sustituye_a||h.nombre,sustituye_a:null,peso:null})))},T=(n,g)=>{window.confirm(`¿Eliminar a ${g} de esta jornada? Sus posiciones y tiempos también se borrarán.`)&&(t(h=>(h||[]).filter(w=>w.orden!==n)),i(h=>({qualy:(h.qualy||[]).filter(w=>w.orden!==n),carrera1:(h.carrera1||[]).filter(w=>w.orden!==n),carrera2:(h.carrera2||[]).filter(w=>w.orden!==n)})),o(h=>(h||[]).filter(w=>w.orden!==n)))},D=(()=>{const n=new Set(((a==null?void 0:a.pilotos)||[]).map(g=>g.orden));for(let g=1;g<=10;g+=1)if(!n.has(g))return g;return null})(),F=()=>{const n=v.trim();if(!n||D===null)return;if(((a==null?void 0:a.pilotos)||[]).some(h=>Q(h.nombre)===Q(n))){window.alert(`${n} ya está en la lista.`);return}t(h=>[...h||[],{orden:D,nombre:n,sustituye_a:null,peso:null}]),m(!1),C("")};return e.jsxs("div",{className:"j27-pesaje",children:[e.jsxs("div",{className:"j27-resumen",children:[e.jsx("i",{className:"fa-solid fa-weight-scale"})," Pesados: ",P," de ",M]}),e.jsxs("div",{className:"j27-tabla",children:[e.jsxs("div",{className:"j27-fila j27-fila-header",children:[e.jsx("div",{className:"j27-cab j27-cab-piloto",children:"Piloto"}),e.jsx("div",{className:"j27-cab",children:"Peso"}),e.jsx("div",{className:"j27-cab",children:"Lastre"}),e.jsx("div",{className:"j27-cab",children:"Planchas"}),e.jsxs("div",{className:"j27-cab j27-cab-karts",children:[e.jsx("span",{children:"C1"}),e.jsx("span",{children:"C2"}),e.jsx("span",{children:"C3"})]}),e.jsx("div",{className:"j27-cab",children:"Reserva"}),e.jsx("div",{className:"j27-cab",children:"Eliminar"})]}),z.map((n,g)=>e.jsxs("div",{className:"j27-fila",children:[e.jsxs("div",{className:"j27-celda j27-celda-piloto",children:[e.jsx("span",{className:"j27-num",children:g+1}),e.jsx("img",{className:"j27-foto-img",src:n.foto,alt:n.nombre}),e.jsxs("div",{className:"j27-nombre",children:[e.jsx("div",{className:"j27-nombre-grande",children:n.nombre}),n.sustituye_a&&e.jsxs("div",{className:"j27-reserva",children:["Reserva de ",n.sustituye_a]})]})]}),e.jsx("div",{className:"j27-celda j27-celda-peso","data-label":"Peso",children:e.jsx(Oe,{peso:n.peso,onChange:h=>S(n.orden,h)},`${n.orden}-${n.nombre}-${n.sustituye_a||""}`)}),e.jsx("div",{className:"j27-celda j27-celda-lastre","data-label":"Lastre",children:e.jsx("span",{className:"j27-lastre",style:{color:n.badge.color},children:n.badge.texto})}),e.jsx("div",{className:"j27-celda j27-celda-planchas","data-label":"Planchas",children:e.jsxs("span",{className:"j27-planchas",style:{color:n.planchasBadge.color},children:[n.planchas>0&&e.jsx("i",{className:"fa-solid fa-layer-group"}),n.planchasBadge.texto]})}),e.jsx("div",{className:"j27-celda j27-celda-karts","data-label":"Karts C1 · C2 · C3",children:e.jsx("div",{className:"j27-karts",children:[1,2,3].map(h=>{const w=n.karts[h];return e.jsx("span",{className:"j27-kart",title:`Carrera ${h}`,children:w!=null&&w!==""?w:"—"},h)})})}),u===n.orden?e.jsxs("div",{className:"j27-celda j27-celda-editor",children:[e.jsx("input",{type:"text",list:"j27-reservas-list",className:"j27-editor-input",value:l,onChange:h=>s(h.target.value),placeholder:"Nombre de la reserva",autoFocus:!0}),e.jsxs("div",{className:"j27-editor-botones",children:[e.jsxs("button",{className:"j27-btn-mini j27-btn-confirmar",onClick:()=>k(n.orden),children:[e.jsx("i",{className:"fa-solid fa-check"})," Confirmar"]}),e.jsxs("button",{className:"j27-btn-mini j27-btn-cancelar",onClick:()=>y(null),children:[e.jsx("i",{className:"fa-solid fa-xmark"})," Cancelar"]})]})]}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"j27-celda j27-celda-boton j27-celda-sustituir",children:n.sustituye_a?e.jsxs("button",{className:"j27-btn j27-btn-deshacer",onClick:()=>A(n.orden),children:[e.jsx("i",{className:"fa-solid fa-rotate-left"}),e.jsx("span",{children:"Deshacer sustitución"})]}):e.jsxs("button",{className:"j27-btn j27-btn-sustituir",onClick:()=>f(n.orden),children:[e.jsx("i",{className:"fa-solid fa-user-plus"}),e.jsx("span",{children:"Sustituir por reserva"})]})}),e.jsx("div",{className:"j27-celda j27-celda-boton j27-celda-eliminar",children:e.jsxs("button",{className:"j27-btn j27-btn-eliminar",disabled:M<=1,onClick:()=>T(n.orden,n.nombre),children:[e.jsx("i",{className:"fa-solid fa-user-xmark"}),e.jsx("span",{children:"Eliminar"})]})})]})]},n.orden))]}),e.jsx("div",{className:"j27-anadir",children:c?e.jsxs("div",{className:"j27-anadir-form",children:[e.jsx("input",{type:"text",list:"j27-reservas-list",className:"j27-editor-input",value:v,onChange:n=>C(n.target.value),onKeyDown:n=>{n.key==="Enter"&&F()},placeholder:"Nombre del piloto nuevo",autoFocus:!0}),e.jsxs("button",{className:"j27-btn-mini j27-btn-confirmar",onClick:F,disabled:!v.trim(),children:[e.jsx("i",{className:"fa-solid fa-check"})," Añadir"]}),e.jsxs("button",{className:"j27-btn-mini j27-btn-cancelar",onClick:()=>{m(!1),C("")},children:[e.jsx("i",{className:"fa-solid fa-xmark"})," Cancelar"]})]}):e.jsxs("button",{className:"j27-btn-anadir",onClick:()=>m(!0),disabled:D===null,title:D===null?"Máximo 10 pilotos por jornada":"Añadir un piloto nuevo",children:[e.jsx("i",{className:"fa-solid fa-user-plus"}),D===null?"Lista completa (10 pilotos)":"Añadir piloto"]})}),e.jsx("datalist",{id:"j27-reservas-list",children:x.map(n=>e.jsx("option",{value:n},n))}),e.jsx("style",{children:`
        .j27-pesaje { display: flex; flex-direction: column; gap: 16px; }
        .j27-resumen {
          font-size: 1.1rem; font-weight: 700; color: var(--text-main);
          display: flex; align-items: center; gap: 8px;
        }
        .j27-tabla { display: flex; flex-direction: column; gap: 10px; }

        /* Misma rejilla para cabecera y filas: así las cabeceras quedan alineadas. */
        .j27-fila {
          display: grid;
          grid-template-columns: minmax(200px, 2.2fr) minmax(96px, 0.9fr) minmax(84px, 0.7fr) minmax(84px, 0.7fr) minmax(220px, 2fr) minmax(104px, 0.9fr) minmax(104px, 0.9fr);
          grid-template-areas: "piloto peso lastre planchas karts sustituir eliminar";
          gap: 8px;
          align-items: stretch;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 14px;
          padding: 8px;
        }
        .j27-fila-header {
          background: transparent;
          border: none;
          padding: 0 8px;
        }
        .j27-cab {
          color: var(--text-muted);
          text-transform: uppercase;
          font-size: 0.8rem;
          letter-spacing: 1px;
          font-weight: 700;
          text-align: center;
          align-self: end;
          padding-bottom: 2px;
        }
        .j27-cab-piloto { text-align: left; padding-left: 12px; }
        .j27-cab-karts {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          padding: 0 12px;
        }
        .j27-cab-karts span { text-align: center; }

        /* Cada columna es una celda separada. */
        .j27-celda {
          background: #0a0f1a;
          border-radius: 10px;
          min-height: 88px;
          padding: 8px 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }
        .j27-celda-piloto { grid-area: piloto; justify-content: flex-start; gap: 14px; }
        .j27-celda-peso { grid-area: peso; }
        .j27-celda-lastre { grid-area: lastre; }
        .j27-celda-planchas { grid-area: planchas; }
        .j27-celda-karts { grid-area: karts; }
        .j27-celda-sustituir { grid-area: sustituir; }
        .j27-celda-eliminar { grid-area: eliminar; }
        .j27-celda-editor {
          grid-column: sustituir / eliminar;
          grid-column-end: span 2;
          flex-direction: column;
          align-items: stretch;
          gap: 8px;
        }
        .j27-celda-boton { padding: 0; background: transparent; }

        .j27-foto-img {
          width: 56px; height: 56px; border-radius: 50%;
          object-fit: cover; object-position: top;
          display: block; flex-shrink: 0; background: #0e1524;
        }
        .j27-nombre { min-width: 0; }
        .j27-nombre-grande { font-size: 1.2rem; font-weight: 800; color: var(--text-main); line-height: 1.2; }
        .j27-reserva { font-size: 0.85rem; color: var(--text-muted); margin-top: 3px; }

        .j27-peso-input {
          width: 100%; min-height: 52px;
          background: #0e1524; border: 1px solid #1c2740; color: var(--text-main);
          border-radius: 8px; padding: 8px 10px;
          font-size: 1.15rem; font-family: inherit; text-align: center;
        }
        .j27-peso-input:focus { outline: none; border-color: var(--accent); }

        .j27-lastre { font-size: 1.2rem; font-weight: 800; white-space: nowrap; }
        .j27-planchas {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 1.3rem; font-weight: 800; white-space: nowrap;
        }

        .j27-karts {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          width: 100%;
        }
        .j27-kart {
          display: flex; align-items: center; justify-content: center;
          min-height: 64px;
          border: 2px solid var(--accent);
          border-radius: 4px;
          background: #0e1524;
          color: #ffffff;
          font-size: 2rem;
          font-weight: 800;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        /* Botones que llenan su celda, con el icono encima del texto. */
        .j27-btn {
          width: 100%; height: 100%; min-height: 88px; min-width: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 6px; padding: 6px;
          border-radius: 10px; border: 2px solid #1c2740;
          font-family: inherit; font-size: 0.88rem; font-weight: 800;
          line-height: 1.15; text-align: center; cursor: pointer;
        }
        .j27-btn i { font-size: 1.4rem; }
        .j27-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .j27-btn-sustituir { background: rgba(79, 141, 255, 0.18); border-color: var(--accent); color: #6fa4ff; }
        .j27-btn-deshacer { background: rgba(245, 158, 11, 0.16); border-color: #f59e0b; color: #fbbf24; }
        .j27-btn-eliminar { background: rgba(127, 29, 29, 0.55); border-color: #ef4444; color: #ef4444; }

        .j27-editor-input {
          width: 100%; min-height: 48px;
          background: #0e1524; border: 1px solid var(--accent); color: var(--text-main);
          border-radius: 8px; padding: 8px 12px; font-size: 1rem; font-family: inherit;
        }
        .j27-editor-input:focus { outline: none; }
        .j27-editor-botones { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .j27-btn-mini {
          min-height: 44px; border-radius: 8px; border: 1px solid #1c2740;
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          font-family: inherit; font-size: 0.95rem; font-weight: 700; cursor: pointer;
        }
        .j27-btn-confirmar { background: rgba(34, 197, 94, 0.2); border-color: #22c55e; color: #4ade80; }
        .j27-btn-cancelar { background: rgba(255, 255, 255, 0.06); color: var(--text-muted); }

        .j27-num {
          flex-shrink: 0;
          width: 34px; height: 34px;
          border-radius: 8px;
          background: #1c2740;
          color: var(--text-main);
          font-weight: 800; font-size: 1.05rem;
          display: flex; align-items: center; justify-content: center;
          font-variant-numeric: tabular-nums;
        }

        .j27-anadir { display: flex; }
        .j27-btn-anadir {
          width: 100%;
          min-height: 64px;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          background: rgba(34, 197, 94, 0.12);
          border: 2px dashed #22c55e;
          color: #4ade80;
          border-radius: 12px;
          font-family: inherit; font-size: 1.05rem; font-weight: 800;
          cursor: pointer;
        }
        .j27-btn-anadir i { font-size: 1.3rem; }
        .j27-btn-anadir:disabled {
          opacity: 0.5; cursor: not-allowed;
          border-color: #1c2740; color: var(--text-muted); background: transparent;
        }
        .j27-anadir-form {
          width: 100%;
          display: grid;
          grid-template-columns: 1fr 140px 140px;
          gap: 8px;
          align-items: stretch;
        }
        .j27-anadir-form .j27-btn-mini:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Tablet en vertical y pantallas estrechas: misma información en bloques. */
        @media (max-width: 1023px) {
          .j27-fila-header { display: none; }
          .j27-fila {
            grid-template-columns: repeat(6, 1fr);
            grid-template-areas:
              "piloto piloto piloto piloto piloto piloto"
              "peso peso lastre lastre planchas planchas"
              "karts karts karts karts karts karts"
              "sustituir sustituir sustituir eliminar eliminar eliminar";
          }
          .j27-celda-editor { grid-column: 1 / -1; }
          .j27-celda[data-label] { flex-direction: column; gap: 6px; }
          .j27-celda[data-label]::before {
            content: attr(data-label);
            color: var(--text-muted);
            text-transform: uppercase;
            font-size: 0.72rem;
            letter-spacing: 1px;
            font-weight: 700;
          }
          .j27-btn { min-height: 64px; flex-direction: row; }
          .j27-anadir-form { grid-template-columns: 1fr 1fr; }
          .j27-anadir-form .j27-editor-input { grid-column: 1 / -1; }
        }
      `})]})};function U({pilotos:r,entradas:a,onChange:t,kartsPorOrden:i={},conVueltaRapida:o=!1}){var S;const x=(Array.isArray(r)?r:[]).slice().sort((f,k)=>f.orden-k.orden),p=(Array.isArray(a)?a:[]).slice().sort((f,k)=>f.posicion-k.posicion),b=new Map(x.map(f=>[f.orden,f.nombre])),d=new Set(p.map(f=>f.orden)),u=x.filter(f=>!d.has(f.orden)),y=x.length,l=p.length,s=f=>{var k;return(k=b.get(f))!=null?k:`Piloto ${f}`},c=f=>{const k=i[f];return k==null?"":String(k)},m=f=>{const k=f.slice().sort((A,T)=>A.posicion-T.posicion).map((A,T)=>({orden:A.orden,posicion:T+1,vuelta_rapida:!!A.vuelta_rapida}));t(k)},v=f=>{m([...p,{orden:f,posicion:p.length+1,vuelta_rapida:!1}])},C=f=>{m(p.filter(k=>k.orden!==f))},j=(f,k)=>{const A=f+k;if(A<0||A>=p.length)return;const T=p.slice(),D=T[f];T[f]=T[A],T[A]=D,m(T.map((F,n)=>$(E({},F),{posicion:n+1})))},z=(S=p.find(f=>f.vuelta_rapida))==null?void 0:S.orden,M=f=>{const k=f===""?null:f;m(p.map(A=>$(E({},A),{vuelta_rapida:k!==null&&String(A.orden)===String(k)})))},P=()=>{window.confirm("¿Borrar todo el orden de esta fase?")&&t([])};return e.jsxs("div",{className:"j27p-orden",children:[e.jsxs("div",{className:`j27p-contador ${l===y?"j27p-contador-completo":""}`,children:["Colocados: ",l," de ",y,l===y&&e.jsx("i",{className:"fa-solid fa-check"})]}),e.jsxs("div",{className:"j27p-columnas",children:[e.jsxs("section",{className:"j27p-col",children:[e.jsxs("h3",{className:"j27p-col-titulo",children:[e.jsx("i",{className:"fa-solid fa-list-ol"})," Orden"]}),e.jsx("div",{className:"j27p-huecos",children:Array.from({length:y}).map((f,k)=>{const A=p[k];if(!A)return e.jsxs("div",{className:"j27p-hueco j27p-hueco-vacio",children:[e.jsx("span",{className:"j27p-pos j27p-pos-vacia",children:k+1}),e.jsx("span",{className:"j27p-vacio-texto",children:"—"})]},`hueco-${k}`);const T=c(A.orden);return e.jsxs("div",{className:"j27p-hueco",children:[e.jsx("span",{className:"j27p-pos",children:k+1}),e.jsxs("div",{className:"j27p-hueco-info",children:[e.jsx("span",{className:"j27p-hueco-nombre",children:s(A.orden)}),(A.vuelta_rapida||T!=="")&&e.jsxs("span",{className:"j27p-hueco-meta",children:[A.vuelta_rapida&&e.jsx("span",{className:"j27p-vr-marca",title:"Vuelta rápida",children:e.jsx("i",{className:"fa-solid fa-stopwatch"})}),T!==""&&e.jsxs("span",{className:"j27p-chip-kart",children:["#",T]})]})]}),e.jsxs("div",{className:"j27p-acciones",children:[e.jsx("button",{type:"button",className:"j27p-btn-icono",onClick:()=>j(k,-1),disabled:k===0,title:"Subir una posición","aria-label":`Subir a ${s(A.orden)}`,children:e.jsx("i",{className:"fa-solid fa-arrow-up"})}),e.jsx("button",{type:"button",className:"j27p-btn-icono",onClick:()=>j(k,1),disabled:k===p.length-1,title:"Bajar una posición","aria-label":`Bajar a ${s(A.orden)}`,children:e.jsx("i",{className:"fa-solid fa-arrow-down"})}),e.jsx("button",{type:"button",className:"j27p-btn-icono j27p-btn-quitar",onClick:()=>C(A.orden),title:"Quitar de la lista","aria-label":`Quitar a ${s(A.orden)}`,children:e.jsx("i",{className:"fa-solid fa-xmark"})})]})]},A.orden)})}),o&&e.jsxs("div",{className:"j27p-vr",children:[e.jsxs("label",{className:"j27p-vr-titulo",htmlFor:"j27p-vr-select",children:[e.jsx("i",{className:"fa-solid fa-stopwatch"})," Vuelta rápida (+1 punto)"]}),e.jsxs("select",{id:"j27p-vr-select",className:"j27p-vr-select",value:z==null?"":String(z),onChange:f=>M(f.target.value),children:[e.jsx("option",{value:"",children:"— Sin asignar —"}),p.map(f=>{const k=c(f.orden);return e.jsxs("option",{value:String(f.orden),children:[s(f.orden),k!==""?` · #${k}`:""]},f.orden)})]})]}),e.jsxs("button",{type:"button",className:"j27p-btn-borrar",onClick:P,children:[e.jsx("i",{className:"fa-solid fa-eraser"})," Borrar orden"]})]}),e.jsxs("section",{className:"j27p-col",children:[e.jsxs("h3",{className:"j27p-col-titulo",children:[e.jsx("i",{className:"fa-solid fa-users"})," Pilotos sin posición"]}),e.jsx("p",{className:"j27p-instruccion",children:"Toca a los pilotos en orden: el primero que toques será el 1.º."}),u.length>0?e.jsx("div",{className:"j27p-libres",children:u.map(f=>{const k=c(f.orden);return e.jsxs("button",{type:"button",className:"j27p-libre",onClick:()=>v(f.orden),title:`Colocar a ${f.nombre}`,children:[e.jsx("span",{className:"j27p-libre-nombre",children:f.nombre}),k!==""&&e.jsxs("span",{className:"j27p-chip-kart",children:["#",k]})]},f.orden)})}):e.jsxs("div",{className:"j27p-todos",children:[e.jsx("i",{className:"fa-solid fa-check"})," Todos colocados"]})]})]}),e.jsx("style",{children:`
        .j27p-orden { display: flex; flex-direction: column; gap: 16px; }
        .j27p-contador {
          display: flex; align-items: center; gap: 8px;
          font-size: 1.05rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-contador-completo { color: #22c55e; }

        .j27p-columnas {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 18px;
          align-items: start;
        }
        @media (min-width: 900px) {
          .j27p-columnas { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); }
        }
        .j27p-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
        .j27p-col-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 8px;
          font-size: 1.05rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-col-titulo i { color: var(--accent); }

        .j27p-huecos { display: flex; flex-direction: column; gap: 8px; }
        .j27p-hueco {
          display: flex; align-items: center; gap: 10px;
          min-height: 68px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 12px;
          padding: 8px;
          min-width: 0;
        }
        .j27p-pos {
          flex-shrink: 0;
          width: 48px; height: 48px;
          display: flex; align-items: center; justify-content: center;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          color: var(--text-main);
          font-size: 1.4rem; font-weight: 800; line-height: 1;
          font-variant-numeric: tabular-nums;
        }
        .j27p-hueco-info { min-width: 0; display: flex; flex-direction: column; gap: 5px; }
        .j27p-hueco-nombre {
          font-size: 1.1rem; font-weight: 800; color: var(--text-main);
          line-height: 1.2; overflow-wrap: anywhere;
        }
        .j27p-hueco-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

        .j27p-chip-kart {
          display: inline-flex; align-items: center;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(59, 130, 246, 0.18);
          border: 1px solid var(--accent);
          color: #7fb2ff;
          font-size: 0.85rem; font-weight: 800; line-height: 1.4;
          white-space: nowrap;
        }
        .j27p-vr-marca {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(168, 85, 247, 0.16);
          border: 1px solid #a855f7;
          color: #a855f7;
          font-size: 0.85rem; font-weight: 800; line-height: 1.4;
          white-space: nowrap;
        }

        .j27p-acciones { margin-left: auto; display: flex; gap: 6px; flex-shrink: 0; }
        .j27p-btn-icono {
          width: 48px; height: 48px;
          display: flex; align-items: center; justify-content: center;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          color: var(--text-main);
          font-size: 1.1rem;
          cursor: pointer;
        }
        .j27p-btn-icono:active { border-color: var(--accent); }
        .j27p-btn-icono:disabled { opacity: 0.3; cursor: not-allowed; }
        .j27p-btn-quitar {
          color: #ef4444;
          border-color: rgba(239, 68, 68, 0.45);
          background: rgba(127, 29, 29, 0.35);
        }

        .j27p-hueco-vacio { border-style: dashed; background: transparent; }
        .j27p-pos-vacia { background: transparent; border-style: dashed; color: var(--text-muted); }
        .j27p-vacio-texto { color: var(--text-muted); font-size: 1.3rem; font-weight: 700; }

        .j27p-vr {
          display: flex; flex-direction: column; gap: 8px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 12px;
          padding: 12px;
        }
        .j27p-vr-titulo {
          display: flex; align-items: center; gap: 8px;
          color: #a855f7;
          font-size: 1rem; font-weight: 800;
        }
        .j27p-vr-select {
          width: 100%; min-height: 56px;
          background: #0a0f1a;
          border: 2px solid #1c2740;
          border-radius: 10px;
          color: var(--text-main);
          padding: 10px 12px;
          font-size: 1.1rem; font-family: inherit; font-weight: 700;
        }
        .j27p-vr-select:focus { outline: none; border-color: #a855f7; }

        .j27p-btn-borrar {
          min-height: 52px;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid #1c2740;
          border-radius: 10px;
          color: var(--text-muted);
          font-size: 1rem; font-family: inherit; font-weight: 800;
          cursor: pointer;
        }
        .j27p-btn-borrar:active { color: var(--text-main); border-color: #ef4444; }

        .j27p-instruccion { margin: 0; color: var(--text-muted); font-size: 0.95rem; line-height: 1.35; }
        .j27p-libres {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        @media (max-width: 560px) {
          .j27p-libres { grid-template-columns: minmax(0, 1fr); }
        }
        .j27p-libre {
          min-height: 60px;
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          background: #0a0f1a;
          border: 2px solid #1c2740;
          border-radius: 12px;
          color: var(--text-main);
          padding: 10px 14px;
          font-size: 1.05rem; font-family: inherit; font-weight: 800;
          text-align: left; cursor: pointer;
          min-width: 0;
        }
        .j27p-libre:active { border-color: var(--accent); background: rgba(59, 130, 246, 0.12); }
        .j27p-libre-nombre { overflow-wrap: anywhere; }
        .j27p-todos {
          display: flex; align-items: center; gap: 8px;
          padding: 16px;
          border: 1px dashed #22c55e;
          border-radius: 12px;
          background: rgba(34, 197, 94, 0.08);
          color: #22c55e;
          font-size: 1.05rem; font-weight: 800;
        }
      `})]})}function Ie(r,a){const t={},i=((r==null?void 0:r.carreras)||[]).find(o=>Number(o.numero)===Number(a));return((i==null?void 0:i.asignaciones)||[]).forEach(o=>{t[Number(o.orden)]=o.kart_numero==null?"":String(o.kart_numero)}),t}function Be({sorteo:r,jornada:a,setPosiciones:t}){var p;const i=Array.isArray(a==null?void 0:a.pilotos)?a.pilotos:[],o=Array.isArray((p=a==null?void 0:a.posiciones)==null?void 0:p.qualy)?a.posiciones.qualy:[],x=Ie(r,1);return e.jsxs("div",{className:"j27p-paso",children:[e.jsxs("div",{className:"j27p-paso-head",children:[e.jsxs("h2",{className:"j27p-paso-titulo",children:[e.jsx("i",{className:"fa-solid fa-stopwatch"})," Clasificación"]}),e.jsx("p",{className:"j27p-paso-nota",children:"Puntos: 1.º 3, 2.º 2, 3.º 1"})]}),e.jsx(U,{pilotos:i,entradas:o,onChange:b=>t(d=>$(E({},d),{qualy:b})),kartsPorOrden:x}),e.jsx("style",{children:`
        .j27p-paso { display: flex; flex-direction: column; gap: 16px; }
        .j27p-paso-head { display: flex; flex-direction: column; gap: 4px; }
        .j27p-paso-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 1.35rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-paso-titulo i { color: var(--accent); }
        .j27p-paso-nota { margin: 0; color: var(--text-muted); font-size: 0.95rem; font-weight: 600; }
      `})]})}function Ve(r,a){const t={},i=((r==null?void 0:r.carreras)||[]).find(o=>Number(o.numero)===Number(a));return((i==null?void 0:i.asignaciones)||[]).forEach(o=>{t[Number(o.orden)]=o.kart_numero==null?"":String(o.kart_numero)}),t}function ce({sorteo:r,jornada:a,setPosiciones:t,numero:i}){const o="carrera"+i,x=Array.isArray(a==null?void 0:a.pilotos)?a.pilotos:[],p=(a==null?void 0:a.posiciones)||{},b=Ve(r,i),d=new Map(x.map(s=>[s.orden,s.nombre]));let u=null;if(i===1){const s=(Array.isArray(p.qualy)?p.qualy:[]).slice().sort((c,m)=>c.posicion-m.posicion);s.length>=x.length&&(u=s)}else{const s=Te(Array.isArray(p.carrera1)?p.carrera1:[]);s&&s.length>=x.length&&(u=s)}const y=i===1?"Completa la Clasificación para ver la parrilla de salida":"Completa la Carrera 1 para ver la parrilla de salida (invertida)",l=s=>{var c;return(c=d.get(s))!=null?c:`Piloto ${s}`};return e.jsxs("div",{className:"j27p-paso",children:[e.jsxs("div",{className:"j27p-parrilla-box",children:[e.jsxs("h3",{className:"j27p-parrilla-titulo",children:[e.jsx("i",{className:"fa-solid fa-flag-checkered"})," Parrilla de salida"]}),u?e.jsx("div",{className:"j27p-parrilla",children:u.map((s,c)=>{var C;const m=b[s.orden],v=(C=s.posicionSalida)!=null?C:c+1;return e.jsxs("span",{className:"j27p-parrilla-chip",children:[e.jsxs("span",{className:"j27p-parrilla-pos",children:[v,"."]}),e.jsx("span",{className:"j27p-parrilla-nombre",children:l(s.orden)}),m!=null&&m!==""&&e.jsxs("span",{className:"j27p-chip-kart",children:["#",m]})]},s.orden)})}):e.jsxs("p",{className:"j27p-aviso",children:[e.jsx("i",{className:"fa-solid fa-triangle-exclamation"})," ",y]})]}),e.jsxs("div",{className:"j27p-paso-head",children:[e.jsxs("h2",{className:"j27p-paso-titulo",children:[e.jsx("i",{className:"fa-solid fa-flag-checkered"})," Resultado Carrera ",i]}),e.jsx("p",{className:"j27p-paso-nota",children:"Puntos F1: 25-18-15-12-10-8-6-4-2-1 · +1 vuelta rápida"})]}),e.jsx(U,{pilotos:x,entradas:Array.isArray(p[o])?p[o]:[],onChange:s=>t(c=>$(E({},c),{[o]:s})),kartsPorOrden:b,conVueltaRapida:!0}),e.jsx("style",{children:`
        .j27p-paso { display: flex; flex-direction: column; gap: 16px; }
        .j27p-paso-head { display: flex; flex-direction: column; gap: 4px; }
        .j27p-paso-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 1.35rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-paso-titulo i { color: var(--accent); }
        .j27p-paso-nota { margin: 0; color: var(--text-muted); font-size: 0.95rem; font-weight: 600; }

        .j27p-parrilla-box {
          display: flex; flex-direction: column; gap: 12px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 14px;
          padding: 14px;
        }
        .j27p-parrilla-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 1.1rem; font-weight: 800; color: var(--text-main);
        }
        .j27p-parrilla-titulo i { color: var(--accent); }

        .j27p-parrilla { display: flex; flex-wrap: wrap; gap: 8px; }
        .j27p-parrilla-chip {
          display: inline-flex; align-items: center; gap: 8px;
          min-height: 48px;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          padding: 8px 12px;
          color: var(--text-main);
        }
        .j27p-parrilla-pos { font-weight: 800; color: var(--text-muted); font-variant-numeric: tabular-nums; }
        .j27p-parrilla-nombre { font-size: 1rem; font-weight: 800; overflow-wrap: anywhere; }

        .j27p-chip-kart {
          display: inline-flex; align-items: center;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(59, 130, 246, 0.18);
          border: 1px solid var(--accent);
          color: #7fb2ff;
          font-size: 0.85rem; font-weight: 800; line-height: 1.4;
          white-space: nowrap;
        }

        .j27p-aviso {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          min-height: 48px;
          padding: 10px 14px;
          border: 1px solid #f59e0b;
          border-radius: 10px;
          background: rgba(245, 158, 11, 0.12);
          color: #ffd400;
          font-size: 0.98rem; font-weight: 700;
        }
      `})]})}const Qe=[["qualy","Clasificación"],["carrera1","Carrera 1"],["carrera2","Carrera 2"]],de=["1.ª vuelta","2.ª vuelta","3.ª vuelta"];function Le({orden:r,nivel:a,ms:t,onGuardar:i}){const[o,x]=N.useState(()=>ae(t)),[p,b]=N.useState(!1),d=()=>{const u=o.trim();if(u===""){b(!1),x(""),(t!=null?t:null)!==null&&i(r,a,null);return}const y=De(u);if(y===null){b(!0);return}b(!1),x(ae(y)),i(r,a,y)};return e.jsxs("div",{className:"j27g-campo-tiempo",children:[e.jsx("span",{className:"j27g-tiempo-etiqueta",children:de[a-1]}),e.jsx("input",{type:"text",inputMode:"decimal",className:`j27g-tiempo-input ${p?"j27g-tiempo-input-error":""}`,value:o,placeholder:"1:02.345",onChange:u=>{x(u.target.value),p&&b(!1)},onBlur:d,onKeyDown:u=>{u.key==="Enter"&&(u.preventDefault(),d())}}),p&&e.jsx("span",{className:"j27g-tiempo-error",children:"Formato: 1:02.345"})]})}function Ge({sorteo:r,jornada:a,setDesempates:t}){const i=N.useMemo(()=>(a==null?void 0:a.pilotos)||[],[a]),o=N.useMemo(()=>{const c={};return i.forEach(m=>{c[m.orden]=m.nombre}),c},[i]),{parrilla:x,empatesPendientes:p,completa:b}=N.useMemo(()=>{const c={};return((a==null?void 0:a.desempates)||[]).forEach(m=>{var v,C,j;c[m.orden]=[(v=m.vuelta1_ms)!=null?v:null,(C=m.vuelta2_ms)!=null?C:null,(j=m.vuelta3_ms)!=null?j:null]}),Me((a==null?void 0:a.posiciones)||{},c,((a==null?void 0:a.pilotos)||[]).map(m=>m.orden))},[a]),d=N.useMemo(()=>{const c=[];return Qe.forEach(([m,v])=>{var j;(((j=a==null?void 0:a.posiciones)==null?void 0:j[m])||[]).length<i.length&&c.push(v)}),c},[a,i.length]),u=N.useMemo(()=>{const c=new Set;return p.forEach(m=>m.ordenes.forEach(v=>c.add(v))),c},[p]),y=N.useMemo(()=>{const c=new Map;x.forEach(v=>{c.has(v.total)||c.set(v.total,[]),c.get(v.total).push(v.orden)});const m=(a==null?void 0:a.desempates)||[];return[...c.entries()].filter(([,v])=>v.length>1).map(([v,C])=>{const j=p.filter(S=>S.ordenes.some(f=>C.includes(f))),z=j.find(S=>S.vueltaNecesaria===null),M=j.reduce((S,f)=>{var k;return Math.max(S,(k=f.vueltaNecesaria)!=null?k:0)},0);let P=0;return m.filter(S=>C.includes(Number(S.orden))).forEach(S=>{[1,2,3].forEach(f=>{S[`vuelta${f}_ms`]!=null&&(P=Math.max(P,f))})}),{total:v,ordenes:C,pendiente:j.length>0,sinResolver:!!z,vueltaNecesaria:M||null,niveles:z?3:Math.max(M,P,1)}})},[x,p,a]),l=(c,m,v)=>{t(C=>{const j=Array.isArray(C)?C.slice():[],z=j.findIndex(S=>Number(S.orden)===Number(c)),M=z===-1?{orden:c,vuelta1_ms:null,vuelta2_ms:null,vuelta3_ms:null}:j[z],P=$(E({},M),{[`vuelta${m}_ms`]:v});return z===-1?j.push(P):j[z]=P,j})},s=c=>{var C;const m=((r==null?void 0:r.carreras)||[]).find(j=>Number(j.numero)===3),v=((m==null?void 0:m.asignaciones)||[]).find(j=>Number(j.orden)===Number(c));return(C=v==null?void 0:v.kart_numero)!=null?C:""};return e.jsxs("div",{className:"j27g-page",children:[d.length>0&&e.jsxs("div",{className:"j27g-aviso",children:[e.jsx("i",{className:"fa-solid fa-triangle-exclamation"}),e.jsxs("span",{children:["Faltan resultados de: ",d.join(", "),". La parrilla es provisional."]})]}),y.length>0&&e.jsx("div",{className:"j27g-empates",children:y.map(c=>{const m=c.total,v=c.ordenes.map(j=>{var z;return(z=o[j])!=null?z:`Piloto ${j}`}),C=c.niveles;return e.jsxs("div",{className:`j27g-empate${c.pendiente?"":" j27g-empate-resuelto"}`,children:[e.jsxs("div",{className:"j27g-empate-titulo",children:["Empate a ",m," puntos: ",v.join(" · ")]}),c.sinResolver?e.jsx("div",{className:"j27g-empate-rojo",children:"Siguen empatados tras 3 vueltas. Decide el orden fuera de la app."}):c.pendiente?e.jsxs("div",{className:"j27g-empate-texto",children:["Introduce la ",de[c.vueltaNecesaria-1]," de cada piloto (juntando la Carrera 1 y la Carrera 2)"]}):e.jsxs("div",{className:"j27g-empate-ok",children:[e.jsx("i",{className:"fa-solid fa-check"})," Empate resuelto. Si te equivocaste en un tiempo, corrígelo aquí."]}),e.jsx("div",{className:"j27g-empate-filas",children:c.ordenes.map(j=>{var M;const z=((a==null?void 0:a.desempates)||[]).find(P=>Number(P.orden)===Number(j));return e.jsxs("div",{className:"j27g-empate-fila",children:[e.jsx("span",{className:"j27g-empate-nombre",children:(M=o[j])!=null?M:`Piloto ${j}`}),Array.from({length:C},(P,S)=>S+1).map(P=>{var f;const S=z&&(f=z[`vuelta${P}_ms`])!=null?f:null;return e.jsx(Le,{orden:j,nivel:P,ms:S,onGuardar:l},`${j}-${P}-${S!=null?S:""}`)})]},j)})})]},c.ordenes.join("-"))})}),e.jsxs("div",{className:"j27g-tabla",children:[e.jsxs("h3",{className:"j27g-tabla-titulo",children:[e.jsx("i",{className:"fa-solid fa-flag-checkered"})," Parrilla de salida · Carrera 3"]}),e.jsxs("div",{className:"j27g-grid j27g-header",children:[e.jsx("span",{children:"Pos."}),e.jsx("span",{className:"j27g-header-piloto",children:"Piloto"}),e.jsx("span",{children:"Kart C3"}),e.jsx("span",{className:"j27g-col-desglose",children:"Qualy"}),e.jsx("span",{className:"j27g-col-desglose",children:"C1"}),e.jsx("span",{className:"j27g-col-desglose",children:"C2"}),e.jsx("span",{className:"j27g-col-desglose",children:"VR"}),e.jsx("span",{children:"Total"})]}),x.map(c=>{var C;const m=c.desglose,v=u.has(c.orden);return e.jsxs("div",{className:`j27g-grid j27g-fila ${v?"j27g-fila-pendiente":""}`,children:[e.jsx("span",{className:"j27g-pos",children:c.posicionSalida}),e.jsxs("span",{className:"j27g-piloto",children:[e.jsx("span",{className:"j27g-nombre",children:(C=o[c.orden])!=null?C:`Piloto ${c.orden}`}),v&&e.jsx("span",{className:"j27g-pendiente-sub",children:"Empate pendiente"}),e.jsxs("span",{className:"j27g-desglose-mini",children:["Q ",m.puntosQualy," · C1 ",m.puntosCarrera1," · C2 ",m.puntosCarrera2," · VR ",m.puntosVueltaRapida]})]}),e.jsx("span",{className:"j27g-kart",children:s(c.orden)||"—"}),e.jsx("span",{className:"j27g-valor j27g-col-desglose",children:m.puntosQualy}),e.jsx("span",{className:"j27g-valor j27g-col-desglose",children:m.puntosCarrera1}),e.jsx("span",{className:"j27g-valor j27g-col-desglose",children:m.puntosCarrera2}),e.jsx("span",{className:"j27g-valor j27g-col-desglose",children:m.puntosVueltaRapida}),e.jsx("span",{className:"j27g-total",children:c.total})]},c.orden)})]}),b&&d.length===0&&e.jsxs("div",{className:"j27g-definitiva",children:[e.jsx("i",{className:"fa-solid fa-circle-check"})," Parrilla definitiva de la Carrera 3"]}),e.jsx("style",{children:`
        .j27g-page { display: flex; flex-direction: column; gap: 16px; }

        .j27g-aviso {
          display: flex; align-items: flex-start; gap: 10px;
          background: rgba(255, 212, 0, 0.1);
          border: 1px solid #ffd400;
          border-radius: 12px;
          padding: 14px 16px;
          color: #ffd400;
          font-weight: 700;
          font-size: 0.98rem;
        }
        .j27g-aviso i { font-size: 1.2rem; margin-top: 1px; }

        .j27g-empates { display: flex; flex-direction: column; gap: 14px; }
        .j27g-empate {
          display: flex; flex-direction: column; gap: 10px;
          background: #0e1524;
          border: 2px solid #ffd400;
          border-radius: 14px;
          padding: 14px;
        }
        .j27g-empate-titulo { color: #ffd400; font-weight: 800; font-size: 1.05rem; }
        .j27g-empate-texto { color: var(--text-muted); font-size: 0.95rem; }
        .j27g-empate-rojo { color: var(--danger); font-weight: 700; font-size: 0.95rem; }
        .j27g-empate-ok { color: #22c55e; font-weight: 600; font-size: 0.95rem; }
        .j27g-empate-resuelto { opacity: 0.85; border-color: rgba(34, 197, 94, 0.4) !important; }

        .j27g-empate-filas { display: flex; flex-direction: column; gap: 10px; }
        .j27g-empate-fila {
          display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          border-radius: 10px;
          padding: 10px 12px;
        }
        .j27g-empate-nombre {
          min-width: 150px;
          font-weight: 800;
          color: var(--text-main);
          padding-bottom: 12px;
        }

        .j27g-campo-tiempo { display: flex; flex-direction: column; gap: 4px; }
        .j27g-tiempo-etiqueta {
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 0.7rem;
          font-weight: 700;
        }
        .j27g-tiempo-input {
          width: 130px;
          min-height: 48px;
          background: #0e1524;
          border: 1px solid #1c2740;
          color: var(--text-main);
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 1.05rem;
          font-family: inherit;
          font-variant-numeric: tabular-nums;
        }
        .j27g-tiempo-input:focus { outline: none; border-color: var(--accent); }
        .j27g-tiempo-input-error { border-color: var(--danger); }
        .j27g-tiempo-error { color: var(--danger); font-size: 0.78rem; font-weight: 700; }

        .j27g-tabla { display: flex; flex-direction: column; gap: 8px; }
        .j27g-tabla-titulo {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--text-main);
          display: flex; align-items: center; gap: 8px;
        }

        /* Cabecera y filas comparten la misma rejilla para que queden alineadas. */
        .j27g-grid {
          display: grid;
          grid-template-columns: 70px minmax(180px, 2fr) 110px repeat(4, minmax(56px, 0.6fr)) 90px;
          gap: 8px;
          align-items: center;
        }
        .j27g-header {
          padding: 0 10px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 0.78rem;
          font-weight: 700;
        }
        .j27g-header span { text-align: center; }
        .j27g-header-piloto { text-align: left !important; }

        .j27g-fila {
          background: #0e1524;
          box-shadow: inset 0 0 0 1px #1c2740;
          border-radius: 12px;
          padding: 8px 10px;
        }
        .j27g-fila-pendiente {
          box-shadow: inset 4px 0 0 #ffd400, inset 0 0 0 1px #1c2740;
        }

        .j27g-pos {
          text-align: center;
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--accent);
          font-variant-numeric: tabular-nums;
        }
        .j27g-piloto { display: flex; flex-direction: column; min-width: 0; }
        .j27g-nombre {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-main);
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .j27g-pendiente-sub { color: #ffd400; font-size: 0.78rem; font-weight: 700; margin-top: 2px; }
        .j27g-desglose-mini {
          display: none;
          color: var(--text-muted);
          font-size: 0.8rem;
          margin-top: 3px;
        }

        .j27g-kart {
          justify-self: center;
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 64px; min-height: 60px;
          padding: 4px 10px;
          border: 2px solid var(--accent);
          border-radius: 4px;
          background: #0e1524;
          color: #ffffff;
          font-size: 2rem;
          font-weight: 800;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        .j27g-valor {
          text-align: center;
          color: var(--text-muted);
          font-size: 1.05rem;
          font-variant-numeric: tabular-nums;
        }
        .j27g-total {
          text-align: center;
          font-size: 1.3rem;
          font-weight: 800;
          color: var(--text-main);
          font-variant-numeric: tabular-nums;
        }

        .j27g-definitiva {
          display: flex; align-items: center; gap: 10px;
          background: rgba(34, 197, 94, 0.12);
          border: 1px solid #22c55e;
          border-radius: 12px;
          padding: 16px;
          color: #22c55e;
          font-weight: 800;
          font-size: 1.05rem;
        }
        .j27g-definitiva i { font-size: 1.3rem; }

        @media (max-width: 900px) {
          .j27g-grid {
            grid-template-columns: 56px minmax(120px, 1fr) 84px 64px;
          }
          .j27g-col-desglose { display: none; }
          .j27g-desglose-mini { display: block; }
          .j27g-kart { min-width: 56px; min-height: 52px; font-size: 1.7rem; }
          .j27g-empate-nombre { min-width: 100%; padding-bottom: 0; }
          .j27g-tiempo-input { width: 100%; }
          .j27g-campo-tiempo { flex: 1 1 110px; }
        }
      `})]})}function Je(r,a){const t={},i=((r==null?void 0:r.carreras)||[]).find(o=>Number(o.numero)===Number(a));return((i==null?void 0:i.asignaciones)||[]).forEach(o=>{t[Number(o.orden)]=o.kart_numero==null?"":String(o.kart_numero)}),t}function ne(r){if(!r)return[];try{const a=JSON.parse(localStorage.getItem(r));return Array.isArray(a)?a:[]}catch(a){return[]}}function Ue({sorteo:r,jornada:a}){const t=(r==null?void 0:r.id)!=null?"jornada2027_c3_"+r.id:null,[i,o]=N.useState(()=>ne(t));N.useEffect(()=>{o(ne(t))},[t]);const x=l=>{o(l);try{t&&localStorage.setItem(t,JSON.stringify(l))}catch(s){}},p=Array.isArray(a==null?void 0:a.pilotos)?a.pilotos:[],b=(a==null?void 0:a.posiciones)||{},d=new Map(p.map(l=>[l.orden,l.nombre])),u=qe({qualy:b.qualy,carrera1:b.carrera1,carrera2:b.carrera2,carrera3:i},p.map(l=>l.orden)),y=i.length>=p.length&&p.length>0;return e.jsxs("div",{className:"j27f-paso",children:[e.jsxs("div",{className:"j27f-paso-head",children:[e.jsxs("h2",{className:"j27f-paso-titulo",children:[e.jsx("i",{className:"fa-solid fa-flag-checkered"})," Resultado Carrera 3"]}),e.jsx("p",{className:"j27f-paso-nota",children:"Puntos F1: 25-18-15-12-10-8-6-4-2-1 · +1 vuelta rápida · Se guarda en este dispositivo"})]}),e.jsx(U,{pilotos:p,entradas:i,onChange:x,kartsPorOrden:Je(r,3),conVueltaRapida:!0}),e.jsxs("div",{className:"j27f-paso-head",children:[e.jsxs("h2",{className:"j27f-paso-titulo",children:[e.jsx("i",{className:"fa-solid fa-trophy"})," Resultado final de la jornada"]}),e.jsx("p",{className:"j27f-paso-nota",children:"Qualy + C1 + C2 + C3 + vueltas rápidas · Empate: decide la Carrera 3"})]}),!y&&e.jsxs("p",{className:"j27f-aviso",children:[e.jsx("i",{className:"fa-solid fa-triangle-exclamation"})," Faltan pilotos por colocar en la Carrera 3: la clasificación es provisional"]}),e.jsx("div",{className:"j27f-tabla-box",children:e.jsxs("table",{className:"j27f-tabla",children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Pos"}),e.jsx("th",{children:"Piloto"}),e.jsx("th",{children:"Qualy"}),e.jsx("th",{children:"C1"}),e.jsx("th",{children:"C2"}),e.jsx("th",{children:"C3"}),e.jsx("th",{children:"VR"}),e.jsx("th",{children:"Total"})]})}),e.jsx("tbody",{children:u.map(l=>{var s;return e.jsxs("tr",{className:l.posicion<=3?`j27f-podio j27f-podio-${l.posicion}`:"",children:[e.jsx("td",{className:"j27f-num",children:l.posicion}),e.jsx("td",{className:"j27f-piloto",children:(s=d.get(l.orden))!=null?s:`Piloto ${l.orden}`}),e.jsx("td",{className:"j27f-num",children:l.puntosQualy}),e.jsx("td",{className:"j27f-num",children:l.puntosCarrera1}),e.jsx("td",{className:"j27f-num",children:l.puntosCarrera2}),e.jsx("td",{className:"j27f-num",children:l.puntosCarrera3}),e.jsx("td",{className:"j27f-num",children:l.puntosVueltaRapida}),e.jsx("td",{className:"j27f-num j27f-total",children:e.jsx("strong",{children:l.total})})]},l.orden)})})]})}),e.jsx("style",{children:`
        .j27f-paso { display: flex; flex-direction: column; gap: 16px; }
        .j27f-paso-head { display: flex; flex-direction: column; gap: 4px; }
        .j27f-paso-titulo {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          font-size: 1.35rem; font-weight: 800; color: var(--text-main);
        }
        .j27f-paso-titulo i { color: var(--accent); }
        .j27f-paso-nota { margin: 0; color: var(--text-muted); font-size: 0.95rem; font-weight: 600; }

        .j27f-aviso {
          margin: 0;
          display: flex; align-items: center; gap: 10px;
          min-height: 48px;
          padding: 10px 14px;
          border: 1px solid #f59e0b;
          border-radius: 10px;
          background: rgba(245, 158, 11, 0.12);
          color: #ffd400;
          font-size: 0.98rem; font-weight: 700;
        }

        .j27f-tabla-box {
          overflow-x: auto;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 14px;
        }
        .j27f-tabla {
          width: 100%;
          border-collapse: collapse;
        }
        .j27f-tabla th,
        .j27f-tabla td {
          padding: 10px 12px;
          border-bottom: 1px solid #1c2740;
          text-align: left;
        }
        .j27f-tabla tbody tr:last-child td { border-bottom: none; }
        .j27f-tabla th {
          text-transform: uppercase;
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 800;
          letter-spacing: 0.5px;
        }
        .j27f-num {
          text-align: center;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .j27f-tabla th.j27f-num,
        .j27f-tabla th:nth-child(n+3) { text-align: center; }
        .j27f-piloto { font-weight: 700; overflow-wrap: anywhere; }
        .j27f-total { font-weight: 800; font-size: 1.1rem; color: var(--text-main); }
        .j27f-podio-1 { box-shadow: inset 4px 0 0 #ffd400; }
        .j27f-podio-2 { box-shadow: inset 4px 0 0 #cbd5e1; }
        .j27f-podio-3 { box-shadow: inset 4px 0 0 #d97706; }
      `})]})}const He=r=>e.jsx(ce,$(E({},r),{numero:1})),Ke=r=>e.jsx(ce,$(E({},r),{numero:2})),se=[{id:"pesaje",titulo:"Pesaje",componente:Fe,disponible:!0},{id:"qualy",titulo:"Clasificación",componente:Be,disponible:!0},{id:"carrera1",titulo:"Carrera 1",componente:He,disponible:!0},{id:"carrera2",titulo:"Carrera 2",componente:Ke,disponible:!0},{id:"parrilla3",titulo:"Parrilla C3",componente:Ge,disponible:!0},{id:"final",titulo:"Resultado final",componente:Ue,disponible:!0}];function Ye(r){if(!r)return"";const a=t=>String(t).padStart(2,"0");return`${a(r.getHours())}:${a(r.getMinutes())}`}const We=({guardado:r,onReintentar:a})=>r.estado==="guardado"?e.jsxs("span",{className:"j27-guardado j27-guardado-ok",children:[e.jsx("i",{className:"fa-solid fa-check"})," Guardado ",Ye(r.ultimoGuardado)]}):r.estado==="sin-conexion"?e.jsxs("span",{className:"j27-guardado j27-guardado-error",children:[e.jsx("i",{className:"fa-solid fa-triangle-exclamation"})," Sin conexión: los datos están a salvo en la tablet",e.jsxs("button",{className:"j27-btn j27-btn-reintentar",onClick:a,children:[e.jsx("i",{className:"fa-solid fa-rotate-right"})," Reintentar"]})]}):e.jsxs("span",{className:"j27-guardado j27-guardado-pendiente",children:[e.jsx("i",{className:"fa-solid fa-spinner fa-spin"})," Guardando…"]}),ea=()=>{const[r,a]=N.useState(1),[t,i]=N.useState("pesaje"),{estado:o,sorteo:x,jornada:p,setPilotos:b,setPosiciones:d,setDesempates:u,setFecha:y,guardado:l,recargar:s,reintentar:c}=ze(r),m=j=>{const z=parseInt(j.target.value,10);a(z),i("pesaje")},v=se.find(j=>j.id===t),C=v&&v.disponible?v.componente:null;return e.jsxs("div",{className:"j27-page",children:[e.jsxs("h1",{className:"j27-titulo",children:[e.jsx("i",{className:"fa-solid fa-flag-checkered"})," Jornada 2027 (prueba)"]}),e.jsxs("div",{className:"j27-cabecera",children:[e.jsxs("label",{className:"j27-campo",children:[e.jsx("span",{children:"División"}),e.jsxs("select",{value:r,onChange:m,children:[e.jsx("option",{value:"1",children:"1ª División"}),e.jsx("option",{value:"2",children:"2ª División"}),e.jsx("option",{value:"3",children:"3ª División"})]})]}),o==="listo"&&e.jsxs("label",{className:"j27-campo",children:[e.jsx("span",{children:"Fecha"}),e.jsx("input",{type:"date",value:(p==null?void 0:p.fecha)||"",onChange:j=>y(j.target.value?j.target.value:null)})]}),o==="listo"&&e.jsx("div",{className:"j27-guardado-wrapper",children:e.jsx(We,{guardado:l,onReintentar:c})})]}),o==="cargando"&&e.jsxs("div",{className:"j27-centro",children:[e.jsx("i",{className:"fa-solid fa-spinner fa-spin"})," Cargando…"]}),o==="sin-sorteo"&&e.jsxs("div",{className:"j27-centro j27-mensaje",children:[e.jsxs("p",{children:["No hay ningún sorteo guardado para la División ",r,". Hazlo primero desde el Sorteo en Directo."]}),e.jsxs(Ne,{to:"/sorteo-stream",className:"j27-link",children:[e.jsx("i",{className:"fa-solid fa-tower-broadcast"})," Ir al Sorteo en Directo"]})]}),o==="error"&&e.jsxs("div",{className:"j27-centro j27-mensaje",children:[e.jsx("p",{children:"Error al cargar los datos."}),e.jsxs("button",{className:"j27-btn j27-btn-reintentar",onClick:s,children:[e.jsx("i",{className:"fa-solid fa-rotate-right"})," Reintentar"]})]}),o==="listo"&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"j27-pasos",children:se.map(j=>e.jsxs("button",{className:`j27-paso ${t===j.id?"j27-paso-activo":""} ${j.disponible?"":"j27-paso-deshabilitado"}`,disabled:!j.disponible,onClick:()=>i(j.id),children:[e.jsx("div",{className:"j27-paso-titulo",children:j.titulo}),!j.disponible&&e.jsx("div",{className:"j27-paso-sub",children:"Próximamente"})]},j.id))}),C&&e.jsx(C,{sorteo:x,jornada:p,setPilotos:b,setPosiciones:d,setDesempates:u})]}),e.jsx("style",{children:`
        .j27-page {
          max-width: 1280px;
          margin: 0 auto;
          padding: 24px 16px 60px;
          color: var(--text-main);
        }
        .j27-titulo { font-size: 1.6rem; margin: 0 0 18px; font-weight: 800; }
        .j27-cabecera {
          display: flex;
          gap: 20px;
          align-items: flex-end;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .j27-campo { display: flex; flex-direction: column; gap: 6px; }
        .j27-campo span {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-muted);
          font-weight: 700;
        }
        .j27-campo select,
        .j27-campo input {
          min-height: 44px;
          background: #0a0f1a;
          border: 1px solid #1c2740;
          color: var(--text-main);
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 1rem;
          font-family: inherit;
        }
        .j27-campo select:focus,
        .j27-campo input:focus { outline: none; border-color: var(--accent); }
        .j27-guardado-wrapper { margin-left: auto; display: flex; align-items: center; }
        .j27-guardado {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          font-weight: 700;
          padding: 10px 14px;
          border-radius: 8px;
        }
        .j27-guardado-ok { color: #22c55e; background: rgba(34, 197, 94, 0.12); }
        .j27-guardado-pendiente { color: var(--text-muted); background: rgba(255, 255, 255, 0.06); }
        .j27-guardado-error { color: #ffd400; background: rgba(245, 158, 11, 0.12); flex-wrap: wrap; }
        .j27-btn-reintentar {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 40px;
          padding: 8px 12px;
          border-radius: 8px;
          background: rgba(245, 158, 11, 0.25);
          border: 1px solid #f59e0b;
          color: #ffd400;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          font-family: inherit;
        }
        .j27-centro {
          text-align: center;
          padding: 60px 20px;
          color: var(--text-muted);
          font-size: 1.1rem;
        }
        .j27-mensaje { display: flex; flex-direction: column; align-items: center; gap: 16px; }
        .j27-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 48px;
          padding: 12px 18px;
          border-radius: 8px;
          background: var(--accent);
          color: white;
          text-decoration: none;
          font-weight: 700;
        }
        .j27-pasos { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 22px; }
        .j27-paso {
          flex: 1;
          min-width: 150px;
          min-height: 64px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          background: #0e1524;
          border: 1px solid #1c2740;
          border-radius: 12px;
          color: var(--text-main);
          cursor: pointer;
          font-family: inherit;
          padding: 10px 12px;
        }
        .j27-paso-titulo { font-size: 1rem; font-weight: 700; }
        .j27-paso-sub { font-size: 0.75rem; color: var(--text-muted); }
        .j27-paso-activo { border-color: var(--accent); background: rgba(11, 92, 220, 0.15); }
        .j27-paso-deshabilitado { opacity: 0.5; cursor: not-allowed; }
        @media (max-width: 600px) {
          .j27-page { padding: 16px 10px 40px; }
          .j27-guardado-wrapper { margin-left: 0; width: 100%; }
          .j27-guardado { width: 100%; justify-content: flex-start; }
        }
      `})]})};export{ea as default};
