/* Desenhos do fundo da tela de entrada (faixa marinho do topo e céu do rodapé).
   Gerados no navegador a partir do tamanho real da área, com sorteio fixo (sempre o mesmo desenho). */

/* As 5 cores pastel do Painel (pontinhos abaixo do nome e no rodapé). */
export const PONTOS = ["#9DB8EE", "#F29BC0", "#8FD3CB", "#F5A99E", "#BFA8F0"];

export type Caixa = { l: number; r: number; t: number; b: number };

export function fundoTopo(W: number, H: number): string {
    const mob=W<600, yb=H*(mob?.44:.5), dip=mob?26:56;
    let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    const star=(x: number,y: number,sz: number,c: string)=>`<path transform="translate(${x-sz/2} ${y-sz/2}) scale(${sz/24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>`;
    const band=`M0 0H${W}V${yb-dip/2}Q${W/2} ${yb+dip*1.5} 0 ${yb-dip/2}Z`;
    const curva=`M0 ${yb-dip/2}Q${W/2} ${yb+dip*1.5} ${W} ${yb-dip/2}`;
    // estrelinhas
    let st='';const n=mob?50:120;
    for(let i=0;i<n;i++){const x=rnd()*W,y=rnd()*yb*0.95,r=rnd()<.85?0.9+rnd()*0.6:1.6+rnd()*0.6,o=(0.18+rnd()*0.5).toFixed(2);st+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o}"/>`}
    // arcos
    const cxA=W*(mob?.9:.84), cyA=mob?-30:-60;
    let ar='';for(let k=0;k<(mob?6:8);k++)ar+=`<circle cx="${cxA}" cy="${cyA}" r="${(mob?80:130)+k*(mob?44:64)}" fill="none" stroke="rgba(255,255,255,${k%2?.07:.13})" stroke-width="1.2"${k==3?' stroke-dasharray="2 8"':''}/>`;
    const cxB=W*(mob?.05:.09), cyB=yb;
    let ar2='';for(let k=0;k<5;k++)ar2+=`<circle cx="${cxB}" cy="${cyB}" r="${(mob?60:90)+k*(mob?38:58)}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1.1"/>`;
    // órbita rosa
    const ox=W/2, oy=yb*(mob?.62:.55), orx=W*(mob?.62:.4), ory=yb*(mob?.5:.62);
    const orb=`<ellipse cx="${ox}" cy="${oy}" rx="${orx}" ry="${ory}" fill="none" stroke="url(#go)" stroke-width="1.3" opacity=".75"/>`;
    const ang=mob?-2.05:-2.5, px=ox+orx*Math.cos(ang), py=oy+ory*Math.sin(ang);
    const ang2=-0.55, qx=ox+orx*Math.cos(ang2), qy=oy+ory*Math.sin(ang2);
    // pontilhado creme
    const pont=`<rect x="0" y="${yb-dip/2}" width="${W}" height="${H-yb+dip}" fill="url(#pd)" mask="url(#mp)"/>`;
    const brilhos = mob
      ? `${star(W*0.2,yb*0.3,18,'#F7A8C8')}${star(W*0.8,yb*0.78,13,'#C9CFEA')}${star(W*0.55,yb*0.14,10,'#fff')}`
      : `${star(W*0.17,yb*0.3,24,'#F7A8C8')}${star(W*0.87,yb*0.74,17,'#C9CFEA')}${star(W*0.63,yb*0.16,12,'#fff')}${star(W*0.3,yb*0.78,11,'#BFA8F0')}${star(W*0.74,yb*0.36,9,'#F7A8C8')}`;
    const baixo = mob
      ? `${star(W*0.16,yb+(H-yb)*0.72,15,'#E98BB5')}${star(W*0.86,yb+(H-yb)*0.5,12,'#9DB2EA')}`
      : `${star(W*0.2,yb+(H-yb)*0.58,18,'#E98BB5')}${star(W*0.81,yb+(H-yb)*0.42,14,'#9DB2EA')}<circle cx="${W*0.27}" cy="${yb+(H-yb)*0.3}" r="5" fill="#BFA8F0"/><circle cx="${W*0.74}" cy="${yb+(H-yb)*0.74}" r="6" fill="#F29BC0"/><circle cx="${W*0.12}" cy="${yb+(H-yb)*0.36}" r="4" fill="#8FD3CB"/><circle cx="${W*0.9}" cy="${yb+(H-yb)*0.8}" r="4.5" fill="#F5A99E"/>`;
    return `<svg viewBox="0 0 ${W} ${H}"><defs>
      <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121A4C"/><stop offset="1" stop-color="#1B2869"/></linearGradient>
      <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#E6006F"/><stop offset=".5" stop-color="#C86BD0"/><stop offset="1" stop-color="#7E9BE6"/></linearGradient>
      <linearGradient id="go" x1="0" x2="1"><stop offset="0" stop-color="#F7A8C8" stop-opacity=".1"/><stop offset=".35" stop-color="#F7A8C8"/><stop offset=".7" stop-color="#C9B6F0"/><stop offset="1" stop-color="#9DB8EE" stop-opacity=".15"/></linearGradient>
      <radialGradient id="gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2A3A8C" stop-opacity=".55"/><stop offset="1" stop-color="#2A3A8C" stop-opacity="0"/></radialGradient>
      <pattern id="pd" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.15" fill="#EDB3CB"/></pattern>
      <linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></linearGradient>
      <mask id="mp"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#gm)"/></mask>
      <clipPath id="cb"><path d="${band}"/></clipPath></defs>
      ${pont}
      <path d="${band}" fill="url(#gb)"/>
      <g clip-path="url(#cb)"><ellipse cx="${W/2}" cy="${yb*0.62}" rx="${W*0.36}" ry="${yb*0.55}" fill="url(#gw)"/>${ar}${ar2}${st}${orb}<circle cx="${px}" cy="${py}" r="${mob?4:5}" fill="#F29BC0"/><circle cx="${qx}" cy="${qy}" r="${mob?3:4}" fill="#BFA8F0"/>${brilhos}</g>
      <path d="${curva}" fill="none" stroke="url(#gl)" stroke-width="3"/>
      ${baixo}</svg>`;
  }

export function ceuRodape(W: number, H: number, ev: Caixa[] = []): string {const livre=(x: number,y: number)=>!ev.some(r=>x>r.l-8&&x<r.r+8&&y>r.t-8&&y<r.b+8);
  const mob=W<600; let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const star=(x: number,y: number,sz: number,c: string,o?: number)=>`<path opacity="${o||1}" transform="translate(${x-sz/2} ${y-sz/2}) scale(${sz/24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>`;
  let st='';const n=mob?45:110;
  for(let i=0;i<n;i++){const x=rnd()*W,y=rnd()*H,r=rnd()<.85?0.8+rnd()*0.5:1.4+rnd()*0.4,o=(0.10+rnd()*0.28).toFixed(2);if(!livre(x,y))continue;st+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o}"/>`}
  let ar='';const cx=mob?W*1.02:W*0.97, cy=H+(mob?40:60);
  for(let k=0;k<(mob?5:7);k++)ar+=`<circle cx="${cx}" cy="${cy}" r="${(mob?90:150)+k*(mob?46:70)}" fill="none" stroke="rgba(255,255,255,${k%2?.04:.07})" stroke-width="1.1"${k==2?' stroke-dasharray="2 8"':''}/>`;
  let ar2='';const bx=mob?-30:W*0.02, by=mob?-20:-40;
  for(let k=0;k<4;k++)ar2+=`<circle cx="${bx}" cy="${by}" r="${(mob?70:110)+k*(mob?40:60)}" fill="none" stroke="rgba(255,255,255,.045)" stroke-width="1"/>`;
  const brilhos = mob ? `${star(W*0.88,H*0.05,11,'#F7A8C8',.75)}${star(W*0.08,H*0.6,9,'#C9CFEA',.6)}`
   : `${star(W*0.47,H*0.12,13,'#F7A8C8',.7)}${star(W*0.93,H*0.2,10,'#C9CFEA',.6)}${star(W*0.035,H*0.62,9,'#BFA8F0',.6)}${star(W*0.62,H*0.9,8,'#fff',.45)}`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${ar2}${ar}${st}${brilhos}</svg>`;
}
