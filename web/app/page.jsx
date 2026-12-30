'use client';
import {useEffect} from 'react';
import {installLearningWorkspace} from './learning-workspace';
export default function Home(){
 useEffect(()=>{
  if(!window.CertHubWorkspace)installLearningWorkspace();
  const load=src=>new Promise((resolve,reject)=>{let node=document.createElement('script');node.src=src;node.onload=resolve;node.onerror=()=>reject(Error('Không thể tải '+src));document.body.appendChild(node)});
  // Strict Mode may run an effect twice; the existing app is initialized only once.
  if(!window.__certHubLoading){window.__certHubLoading=(async()=>{for(const src of ['/studio.js','/cli.js','/missions.js','/bootstrap.js'])await load(src)})();window.__certHubLoading.catch(e=>{const el=document.getElementById('app');if(el)el.textContent=e.message})}
  return undefined;
 },[]);
 return <div id="app"><div className="boot-loading">Đang kết nối CertHub…</div></div>
}
