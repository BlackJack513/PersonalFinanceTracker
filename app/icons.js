const paths = {
  book: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 8h7M9 12h5M4 17h16"/>',
  gear: '<path d="M10 2h4l.65 2.32 2.08 1.2 2.36-.58 2.03 3.52-1.7 1.73v3.6l1.7 1.73-2.03 3.52-2.36-.58-2.08 1.2L14 22h-4l-.65-2.34-2.08-1.2-2.36.58-2.03-3.52 1.7-1.73v-3.6L2.88 8.46l2.03-3.52 2.36.58 2.08-1.2Z"/><circle cx="12" cy="12" r="3.7"/>',
  eye: '<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hidden: '<path d="m3 3 18 18M9 5.5Q16 4 22 12l-2 3m-3 3Q9 22 2 12l3-4m4 2q-2 6 5 5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h2"/>',
  pen:'<path d="M20 14v4q0 3-3 3H6q-3 0-3-3V7q0-3 3-3h4m-1 9 9.5-9.5q2.5-2.5 4 1L12 16l-4 1z"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  left:'<path d="m15 5-7 7 7 7"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  x:'<path d="M6 6l12 12M6 18 18 6"/>',
  erase:'<path d="M9 4h11q2 0 2 2v12q0 2-2 2H9a2 2 0 0 1-1.6-.8L2 12l5.4-7.2A2 2 0 0 1 9 4Z"/><path d="m11 9 6 6m-6 0 6-6"/>',
  日常:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.6" height="8.6" rx="2.5"/><rect x="13.4" y="2" width="8.6" height="8.6" rx="2.5"/><rect x="2" y="13.4" width="8.6" height="8.6" rx="2.5"/><rect x="13.4" y="13.4" width="8.6" height="8.6" rx="2.5"/></g>',
  餐饮:'<path stroke-width="2.2" d="M3 3v5q0 4 4 4t4-4V3M7 3v18M20 3v18M20 3q-5 2-5 11h5"/>',
  交通:'<path d="m4 10 2-5q.4-1 2-1h8q1.6 0 2 1l2 5M3 9l2 1h14l2-1M4 18v2m16-2v2"/><rect x="2.5" y="10" width="19" height="8" rx="2.5"/><path d="M6 14h2m8 0h2"/>',
  购物:'<path d="M6 7h12q1.5 0 1.7 2l1 9q.3 3-3 3H6.3Q3 21 3.3 18l1-9Q4.5 7 6 7Zm2 3V7q0-5 4-5t4 5v3"/>',
  娱乐:'<path d="M8 6h8q4 0 5 5l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-5 5-5Z"/><path d="M6 11h4M8 9v4m7-1h.1m2.9-2h.1"/>',
  更多:'<path stroke-width="3.6" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  居家:'<path d="m2 11 10-9 10 9m-17-2v12h5v-7h4v7h5V9"/>',
  医疗:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7 12h10m-5-5v10"/>',
  学习:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14"/>',
  饮品:'<path d="M3 8h14v5a7 7 0 0 1-14 0Zm14 1q5-1 5 2.5T17 15M6 3v1m4-1v1m4-1v1"/>',
  旅行:'<path d="m3 9 7 2L18 3q5-2 3 3l-8 8 2 7-2 1-4-6-4 2-2-2 3-4z"/>',
  工资:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 4 20 0M12 12v4"/>',
  奖金:'<path d="M6 3h12v5a6 6 0 0 1-12 0zm0 2H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v6m-5 1h10"/>',
  红包:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M4 7q8 7 16 0"/><circle cx="12" cy="11" r="2.3"/>',
  理财:'<path d="m2 17 7-7 4 4 8-9m-6 0h6v6M3 21h18"/>',
  兼职:'<path d="M3 4h18v13H3zm-1 16h20"/>',
  退款:'<path d="m9 4-7 7 7 7m-7-7h12q8 0 7 9"/>',
  其他:'<circle cx="12" cy="12" r="9"/><path d="M8 12h8m-4-4v8"/>',
  export:'<path d="M12 15V2M7 7l5-5 5 5M5 10H3v11h18V10h-2"/>',
  import:'<path d="M12 2v13m-5-5 5 5 5-5M5 10H3v11h18V10h-2"/>'
}
export function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
}

export const categories = {
  out: ['日常','餐饮','交通','购物','娱乐','饮品','居家','医疗','学习','旅行','其他'],
  in: ['工资','奖金','红包','理财','兼职','退款','其他']
}
const palette = [
  ['#127cfa','#e6f2ff'],['#f98a1c','#fff1df'],['#0eb780','#def9f0'],
  ['#f15d89','#ffe8f0'],['#8962ee','#f0eaff'],['#96603f','#f8ede6'],
  ['#68788e','#eff3f8']
]
export function bubble(name) {
  const index = Math.max(categories.out.indexOf(name),categories.in.indexOf(name))
  const [fg,bg] = palette[name==='更多'||name==='其他'?6:index%6]
  return '<span class="bubble" style="--fg:'+fg+';--bg:'+bg+'">'+icon(name)+'</span>'
}
