(async () => {
  const m = await import('/src/config/menu.js?x=' + Date.now());
  const g = m.menuGroups.find(x => x.title === '基础数据管理');
  const dom = [...document.querySelectorAll('.menu-group')].find(x => (x.querySelector('.menu-group-head')?.textContent||'').includes('基础数据管理'));
  return 'MOD:' + g.children.map(c=>c.path).join(',') + ' | DOM:' + [...dom.querySelectorAll('.menu-item')].map(i=>i.textContent.trim()).join('>');
})()