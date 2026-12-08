const sections = Array.from(document.querySelectorAll('article section[id]'));
const links = Array.from(document.querySelectorAll('aside a[href^="#"], aside a[data-section]'));
function highlight() {
  const section = sections.filter(item => item.getBoundingClientRect().top <= 120).pop() || sections[0];
  links.forEach(link => {
    if ((link.dataset.section || link.hash.slice(1)) === section.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlight, {passive:true});
highlight();
const dialog = document.querySelector('dialog');
const content = dialog.querySelector('div');
document.querySelectorAll('[data-preview], .document').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  const isImage = link.pathname.endsWith('.png');
  const media = document.createElement(isImage ? 'img' : 'iframe');
  media.title = link.textContent.trim() || link.querySelector('img')?.alt || '预览';
  media.src = link.href;
  content.replaceChildren(media);
  dialog.showModal();
}));
dialog.querySelector('button').onclick = () => dialog.close();
dialog.onclose = () => content.replaceChildren();
