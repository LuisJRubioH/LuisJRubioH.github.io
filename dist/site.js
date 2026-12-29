(() => {
  const button = document.querySelector('[data-theme-toggle]');
  const apply = theme => { const root=document.documentElement; root.classList.add('theme-changing'); root.dataset.theme = theme; if(button) { button.textContent = theme === 'dark' ? 'Modo claro' : 'Modo oscuro'; button.setAttribute('aria-pressed', String(theme === 'dark')); button.setAttribute('aria-label', button.textContent); } requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('theme-changing'))); };
  let saved; try { saved = localStorage.getItem('portfolio-theme'); } catch {}
  apply(saved === 'dark' ? 'dark' : 'light');
  button?.addEventListener('click', () => { const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; apply(theme); try { localStorage.setItem('portfolio-theme', theme); } catch {} });
})();
