import type {AnimalArt,Furnishing,Pet} from './api';
/** Small vector illustrations, crisp on mobile and independent of external image services. */
export function AnimalIllustration({art,status='happy',furnishings=[],portrait=false}:{portrait?:boolean;art:AnimalArt;status?:Pet['status'];furnishings?:Furnishing[]}){
 const resting=status==='shelter',hungry=status==='hungry';
 const elephant=art==='elephant', penguin=art==='penguin', panda=art==='panda', fox=art==='fox';
 const orange=art==='tiger'||art==='red-panda';const fur=elephant?'#9fb7d0':penguin?'#244760':panda||fox?'#fff7e8':art==='tiger'?'#efb45d':'#c97450';
 return <svg viewBox={portrait ? "78 12 164 164" : "0 0 320 210"} className={`w-full ${resting?'opacity-70':''}`} aria-hidden="true">
  <Habitat art={art}/>
  {furnishings.includes('house')&&<g><path d={fox||penguin?'M12 142A35 35 0 0 1 82 142Z':'M12 107H80V149H12Z'} fill={fox||penguin?'#f8fcff':'#b88b5b'} stroke="#65827a" strokeWidth="2"/>{!fox&&!penguin&&<path d="M5 108L45 76L88 108Z" fill={elephant?'#b4a65a':'#498273'}/>}<path d="M34 149V130A12 12 0 0 1 58 130V149" fill="#405d5c"/></g>}
  <g transform={resting?'translate(32 48) scale(.8)':hungry?'translate(0 12) scale(1 .93)':undefined}>
  <ellipse cx="164" cy="185" rx="69" ry="11" fill="#3d5c62" opacity=".12"/>
  {(orange||fox)&&<path d="M208 170C291 188 285 107 244 139" fill="none" stroke={fur} strokeWidth="26" strokeLinecap="round"/>}
  {art==='red-panda'&&<path d="M235 177L243 158M256 168L263 148" stroke="#754b40" strokeWidth="9"/>}
  <ellipse cx="160" cy="143" rx={elephant?61:49} ry="43" fill={fur}/>
  <ellipse cx="160" cy="149" rx="29" ry="30" fill={panda||penguin?'#fff6e6':elephant?'#b6cbdb':'#ffe5c3'}/>
  <ellipse cx="125" cy="177" rx="19" ry="10" fill={panda?'#344653':fur}/><ellipse cx="197" cy="177" rx="19" ry="10" fill={panda?'#344653':fur}/>
  {elephant?<><ellipse cx="103" cy="91" rx="34" ry="42" fill="#8ca7c3"/><ellipse cx="217" cy="91" rx="34" ry="42" fill="#8ca7c3"/><ellipse cx="102" cy="93" rx="21" ry="29" fill="#c2cddd"/><ellipse cx="218" cy="93" rx="21" ry="29" fill="#c2cddd"/></>:!penguin?<>{fox||art==='red-panda'?<><path d="M112 80L103 29L148 59M175 59L217 29L212 85" fill={fur} stroke={fur} strokeWidth="9" strokeLinejoin="round"/><path d="M112 58L110 39L131 56M193 56L209 39L209 62" fill="#e6bdb0"/></>:<><circle cx="118" cy="52" r="20" fill={panda?'#344653':fur}/><circle cx="202" cy="52" r="20" fill={panda?'#344653':fur}/><circle cx="118" cy="52" r="11" fill="#d9a68b"/><circle cx="202" cy="52" r="11" fill="#d9a68b"/></>}</>:null}
  <ellipse cx="160" cy="91" rx="57" ry="51" fill={fur}/>
  {penguin&&<><ellipse cx="143" cy="89" rx="24" ry="32" fill="#fff7e8"/><ellipse cx="177" cy="89" rx="24" ry="32" fill="#fff7e8"/></>}
  {panda&&<><ellipse cx="137" cy="88" rx="16" ry="21" transform="rotate(25 137 88)" fill="#344653"/><ellipse cx="183" cy="88" rx="16" ry="21" transform="rotate(-25 183 88)" fill="#344653"/></>}
  {(fox||art==='red-panda')&&<path d="M109 90Q121 140 160 139Q202 138 212 89L183 107L160 101L136 107Z" fill="#fff5de"/>}
  {art==='tiger'&&<g stroke="#765443" strokeWidth="7" strokeLinecap="round"><path d="M146 45L151 63M174 45L169 63M110 84L124 90M209 84L196 90M112 104L124 106M208 104L196 106"/></g>}
  {resting||hungry?<g stroke="#344653" strokeWidth="4" strokeLinecap="round"><path d="M129 91Q136 86 143 91M177 91Q184 86 191 91" fill="none"/></g>:<><circle cx="137" cy="88" r="5" fill="#253f4b"/><circle cx="183" cy="88" r="5" fill="#253f4b"/><circle cx="138" cy="86" r="1.5" fill="white"/><circle cx="184" cy="86" r="1.5" fill="white"/></>}
  {elephant?<path d="M160 102V136Q160 156 181 149" fill="none" stroke="#8ca7c3" strokeWidth="20" strokeLinecap="round"/>:penguin?<path d="M150 104L171 104L160 116Z" fill="#e7ad53"/>:<><ellipse cx="160" cy="109" rx="10" ry="7" fill="#344653"/><path d={hungry||resting?'M149 126Q160 116 171 126':'M160 115Q153 129 143 120M160 115Q167 129 177 120'} fill="none" stroke="#344653" strokeWidth="2.5" strokeLinecap="round"/></>}
  {!elephant&&<><ellipse cx="118" cy="109" rx="8" ry="4" fill="#e9a997" opacity=".55"/><ellipse cx="202" cy="109" rx="8" ry="4" fill="#e9a997" opacity=".55"/></>}
  </g>
  {resting&&<g><path d="M110 171Q160 149 212 172L220 191H102Z" fill="#7fa6c0"/><path d="M143 171H167M155 159V183" stroke="#eff8ff" strokeWidth="5" strokeLinecap="round"/></g>}
  {furnishings.includes('feeder')&&<g><path d="M16 177H77L68 198H25Z" fill="#c68e56" stroke="#8d643d" strokeWidth="2"/><ellipse cx="46" cy="178" rx="29" ry="7" fill="#624b3f"/>{status==='happy'&&<path d="M26 177L36 169L46 176L58 168L66 178Z" fill={panda||elephant?'#72ad61':'#efc16e'}/>}</g>}
  {furnishings.includes('toy')&&<g><circle cx="278" cy="184" r="17" fill="#70b9ee"/><path d="M263 180Q278 193 291 173M279 168Q268 185 285 199" stroke="#fff4c7" strokeWidth="4" fill="none"/></g>}
  {hungry&&<g><path d="M247 44H289Q298 44 298 54V74Q298 84 286 84H266L250 94L253 84H247Q238 84 238 74V54Q238 44 247 44" fill="white"/><path d="M252 64H284L278 75H258Z" fill="#c68e56"/><path d="M264 53V58M274 53V58" stroke="#d39655" strokeWidth="2"/></g>}
 </svg>;
}

function Habitat({art}:{art:AnimalArt}){
 const snow=art==='fox'||art==='penguin';const savanna=art==='elephant';
 return <>
 <rect width="320" height="210" rx="22" fill={snow?'#dceef8':savanna?'#fff0c7':art==='tiger'?'#d9eee2':'#e7f1df'}/>
 <circle cx="263" cy="38" r="23" fill={snow?'#f7fbff':'#ffda84'}/>
 {art==='red-panda'&&<path d="M0 135L66 29L134 133L207 21L320 144Z" fill="#9db7aa"/>}
 {art==='penguin'&&<><path d="M0 98H320V210H0Z" fill="#86c5d9"/><path d="M18 110L41 48L67 106M219 108L248 61L289 115Z" fill="#f5fcff"/></>}
 <path d="M0 151Q75 115 155 149T320 138V210H0Z" fill={snow?'#f3faff':savanna?'#e8d298':'#b8d3b0'}/>
 <path d="M0 186Q103 163 190 182T320 175V210H0Z" fill={snow?'#d3e8f0':savanna?'#dcc287':'#cfdfb9'}/>
 {art==='panda'&&<g stroke="#63965d" strokeWidth="6" strokeLinecap="round"><path d="M21 164V25M42 167V18M65 157V39M299 160V36"/><path d="M21 67L9 53M42 88L56 74M65 64L79 51M299 83L281 63"/><path d="M15 100H27M36 51H48M59 117H71M293 123H305" stroke="#aed08c" strokeWidth="3"/></g>}
 {art==='tiger'&&<g><path d="M25 164L34 25M294 157L282 25" stroke="#799779" strokeWidth="9"/><path d="M0 20Q55 0 77 69Q29 61 0 20M320 12Q263 4 241 66Q292 55 320 12" fill="#579776"/><path d="M2 145Q32 90 68 132Q45 129 35 155M320 150Q277 100 252 137Q283 135 298 164" fill="#78ad79"/></g>}
 {savanna&&<g><path d="M43 151L49 76M49 97L27 74M49 86L74 65" stroke="#957949" strokeWidth="7"/><path d="M1 72Q16 45 44 52Q82 35 101 69Q53 81 1 72" fill="#8fa36a"/><ellipse cx="273" cy="161" rx="32" ry="9" fill="#91c5c1"/></g>}
 {art==='red-panda'&&<g fill="#568a73"><path d="M17 157V60L-5 108H9L-8 137H41L26 111H39Z"/><path d="M289 161V45L261 99H276L254 134H319L301 105H317Z"/></g>}
 {art==='fox'&&<g fill="#aec7d5"><path d="M0 140L39 82L79 143Z"/><path d="M245 143L279 94L320 144Z"/><path d="M39 82L24 104L44 99L54 105Z" fill="white"/></g>}
 </>;
}
