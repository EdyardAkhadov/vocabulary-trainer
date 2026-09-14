import type {AnimalArt} from './api';
/** Small vector illustrations, crisp on mobile and independent of external image services. */
export function AnimalIllustration({art,resting=false}:{art:AnimalArt;resting?:boolean}){
 const elephant=art==='elephant', penguin=art==='penguin', panda=art==='panda', fox=art==='fox';
 const orange=art==='tiger'||art==='red-panda';const fur=elephant?'#9fb7d0':penguin?'#244760':panda||fox?'#fff7e8':art==='tiger'?'#efb45d':'#c97450';
 return <svg viewBox="0 0 320 210" className={`w-full ${resting?'opacity-70':''}`} aria-hidden="true">
  <rect width="320" height="210" rx="22" fill={fox||penguin?'#e5f2fc':'#edf5e6'}/><circle cx="265" cy="40" r="24" fill="#ffe9a3"/>
  <path d="M0 143Q70 90 143 143T320 130V210H0Z" fill={fox||penguin?'#c9e0ef':'#cfdfbe'}/><path d="M0 172Q90 140 180 167T320 160V210H0Z" fill={fox||penguin?'#f7fbff':'#e1ead5'}/>
  <path d="M30 172V75M30 101L12 80M30 124L48 95" stroke="#85ac80" strokeWidth="7" strokeLinecap="round"/>
  <path d="M265 180L267 142M267 161L284 149" stroke="#7fa476" strokeWidth="5" strokeLinecap="round"/>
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
  {resting?<g stroke="#344653" strokeWidth="4" strokeLinecap="round"><path d="M129 89Q136 96 143 89M177 89Q184 96 191 89" fill="none"/></g>:<><circle cx="137" cy="88" r="5" fill="#253f4b"/><circle cx="183" cy="88" r="5" fill="#253f4b"/><circle cx="138" cy="86" r="1.5" fill="white"/><circle cx="184" cy="86" r="1.5" fill="white"/></>}
  {elephant?<path d="M160 102V136Q160 156 181 149" fill="none" stroke="#8ca7c3" strokeWidth="20" strokeLinecap="round"/>:penguin?<path d="M150 104L171 104L160 116Z" fill="#e7ad53"/>:<><ellipse cx="160" cy="109" rx="10" ry="7" fill="#344653"/><path d="M160 115Q153 129 143 120M160 115Q167 129 177 120" fill="none" stroke="#344653" strokeWidth="2.5" strokeLinecap="round"/></>}
  {!elephant&&<><ellipse cx="118" cy="109" rx="8" ry="4" fill="#e9a997" opacity=".55"/><ellipse cx="202" cy="109" rx="8" ry="4" fill="#e9a997" opacity=".55"/></>}
 </svg>;
}
