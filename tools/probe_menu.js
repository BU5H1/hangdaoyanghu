(() => {
  const g = [...document.querySelectorAll('.menu-group')].find(x => (x.querySelector('.menu-group-head')?.textContent || '').includes('基础数据管理'));
  if (!g) return 'no-group';
  const sub = g.querySelector('.submenu');
  if (sub && getComputedStyle(sub).display === 'none') g.querySelector('.menu-group-head').click();
  return [...g.querySelectorAll('.menu-item')].map(i => i.textContent.trim()).join(' > ');
})()