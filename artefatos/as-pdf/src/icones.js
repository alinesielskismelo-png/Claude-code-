/* ícones da interface: 24x24, traço de 1,8 */
const IC = {
  mao: '<path d="M5 3l5.500 16 2.700-6.300L19.500 10z"/>',
  marca: '<path d="M9 15l-3 3v2h4l2-2M8.500 14.500l4 4L21 10l-4-7z M4 22h16"/>',
  sub: '<path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14"/>',
  risca: '<path d="M17 7c-.6-2-2.400-3-5-3-3 0-5 1.400-5 3.700 0 4.500 10.500 3 10.500 8 0 2.600-2.300 4.300-5.500 4.300-3 0-5-1.300-5.500-3.700M3 12h18"/>',
  texto: '<path d="M4 7V4h16v3M12 4v16M8.500 20h7"/>',
  traco: '<path d="M4 20L20 4M11 4h9v9"/>',
  fig: '<rect x="3" y="3" width="11" height="11" rx="1"/><circle cx="15.500" cy="15.500" r="5.500"/>',
  adesivo: '<path d="M4 4h16v10l-6 6H4zM20 14h-6v6"/><path d="M8 9h8M8 13h3"/>',
  nota: '<path d="M4 4h16v12h-8l-5 4v-4H4zM8 8.500h8M8 12h5"/>',
  volta: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', refaz: '<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  esq: '<path d="M15 5l-7 7 7 7"/>', dir: '<path d="M9 5l7 7-7 7"/>', painel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>', painelD: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  inicio: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>', coracao: '<path d="M12 20.500C6 16 3 12.700 3 8.900 3 6 5.200 4 7.700 4c1.800 0 3.400 1 4.300 2.700C12.900 5 14.500 4 16.300 4 18.800 4 21 6 21 8.900c0 3.800-3 7.100-9 11.600z"/>', etiqueta: '<path d="M3.500 4.500v7l9 9 8-8-9-9z"/><circle cx="8" cy="9" r="1.300" fill="currentColor"/>', mover: '<path d="M3 19V5h6l2 3h10v11zM8.500 13.500h6.500M12.500 11l2.500 2.500-2.500 2.500"/>', pontos: '<circle cx="5.500" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="18.500" cy="12" r="1.200" fill="currentColor"/>', baixo: '<path d="M6 9.500l6 6 6-6"/>', sobe: '<path d="M12 16V5M7.500 9.500L12 5l4.500 4.500M5 15v5h14v-5"/>', baixa: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 16v4h14v-4"/>', restaura: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/>', abre: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', ordem: '<path d="M7 5v14M4 16l3 3 3-3M13 7h8M13 12h6M13 17h4"/>', cor: '<path d="M12 3.500c3.500 4 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 2-6 5.500-10z"/>',
 lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', copia: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  lapis: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', visto: '<path d="M5 12.500l4.500 4.500L19 7"/>', larg: '<path d="M3 5v14M21 5v14M7 12h10M9.500 9L7 12l2.500 3M14.500 9l2.500 3-2.500 3"/>', pag: '<path d="M6 3h12v18H6zM12 7v10M9.500 9.500L12 7l2.500 2.500M9.500 14.500L12 17l2.500-2.500"/>',
  ae: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', ac: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', ad: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>', aj: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>',
  frente: '<rect x="8" y="8" width="12" height="12" rx="1.500" fill="currentColor" fill-opacity=".25"/><path d="M8 14H4V4h10v4"/>', tras: '<path d="M14 8h6v12H8v-6"/><rect x="4" y="4" width="10" height="10" rx="1.500" fill="currentColor" fill-opacity=".25"/>',
 estrela: '<path d="M12 3.200l2.700 5.600 6.100.8-4.500 4.200 1.200 6.100L12 16.900l-5.500 3 1.200-6.100-4.500-4.200 6.100-.8z"/>', paginas: '<path d="M8 3h11v14H8zM5 7v14h11"/>', sumario: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1"/>',
  pasta: '<path d="M3 19V5h6l2 3h10v11z"/>', gira: '<path d="M20 11a8 8 0 1 0-1.500 5.500M20 4v7h-7"/>', vert: '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>', hori: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'
};
const ic = (k, t = 22) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
