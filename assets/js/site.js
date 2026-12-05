(() => {
  const doc = document.documentElement;
  const body = document.body;

  document.querySelectorAll('[data-year]').forEach(node => { node.textContent = String(new Date().getFullYear()); });

  const header = document.querySelector('.site-header');
  const syncHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  const menuButton = document.querySelector('.menu-button');
  const navLinks = document.querySelector('.nav-links');
  const closeMenu = () => {
    navLinks?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  };
  menuButton?.addEventListener('click', () => {
    const open = navLinks?.classList.toggle('open') ?? false;
    menuButton.setAttribute('aria-expanded', String(open));
  });
  navLinks?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => {
    if (!navLinks?.classList.contains('open')) return;
    if (event.target instanceof Node && !navLinks.contains(event.target) && !menuButton?.contains(event.target)) closeMenu();
  });

  const themeToggle = document.querySelector('.theme-toggle');
  const themeIcon = themeToggle?.querySelector('.theme-toggle__icon');
  const updateThemeControl = () => {
    const light = doc.dataset.colorScheme === 'light';
    if (themeIcon) themeIcon.textContent = light ? '☾' : '☀';
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', light ? 'Включить тёмную тему' : 'Включить светлую тему');
      themeToggle.setAttribute('title', light ? 'Включить тёмную тему' : 'Включить светлую тему');
    }
  };
  updateThemeControl();
  themeToggle?.addEventListener('click', () => {
    const next = doc.dataset.colorScheme === 'light' ? 'dark' : 'light';
    doc.dataset.colorScheme = next;
    try { localStorage.setItem('lobiol-color-scheme', next); } catch (_) {}
    updateThemeControl();
  });

  const revealNodes = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealNodes.forEach(node => observer.observe(node));
  } else {
    revealNodes.forEach(node => node.classList.add('visible'));
  }

  const projectDialog = document.querySelector('#project-dialog');
  const dialogTitle = projectDialog?.querySelector('[data-dialog-title]');
  const dialogType = projectDialog?.querySelector('[data-dialog-type]');
  const dialogText = projectDialog?.querySelector('[data-dialog-text]');
  document.querySelectorAll('[data-project]').forEach(card => {
    const open = () => {
      if (!projectDialog) return;
      if (dialogTitle) dialogTitle.textContent = card.dataset.title || '';
      if (dialogType) dialogType.textContent = card.dataset.type || '';
      if (dialogText) dialogText.textContent = card.dataset.description || '';
      projectDialog.showModal();
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
    });
  });
  projectDialog?.querySelector('.dialog-close')?.addEventListener('click', () => projectDialog.close());
  projectDialog?.addEventListener('click', event => { if (event.target === projectDialog) projectDialog.close(); });

  const landscapeDialog = document.querySelector('#landscape-project-dialog');
  const dataNode = document.querySelector('#landscape-projects-data');
  let landscapeProjects = {};
  try { landscapeProjects = dataNode ? JSON.parse(dataNode.textContent || '{}') : {}; }
  catch (error) { console.error('Не удалось загрузить данные проектов.', error); }

  let activeProjectId = null;
  let activeDrawing = 0;
  const lpTitle = landscapeDialog?.querySelector('[data-landscape-title]');
  const lpMeta = landscapeDialog?.querySelector('[data-landscape-meta]');
  const lpDescription = landscapeDialog?.querySelector('[data-landscape-description]');
  const lpImage = landscapeDialog?.querySelector('[data-landscape-image]');
  const lpDrawingTitle = landscapeDialog?.querySelector('[data-landscape-drawing-title]');
  const lpDrawingScale = landscapeDialog?.querySelector('[data-landscape-drawing-scale]');
  const lpCounter = landscapeDialog?.querySelector('[data-landscape-counter]');
  const lpOpen = landscapeDialog?.querySelector('[data-landscape-open]');
  const lpDownload = landscapeDialog?.querySelector('[data-landscape-download]');
  const lpTabs = landscapeDialog?.querySelector('[data-landscape-tabs]');

  const zoomDialog = document.querySelector('#landscape-zoom-dialog');
  const zoomImage = zoomDialog?.querySelector('[data-zoom-image]');
  const zoomTitle = zoomDialog?.querySelector('[data-zoom-title]');
  const zoomValue = zoomDialog?.querySelector('[data-zoom-value]');
  const zoomStage = zoomDialog?.querySelector('[data-zoom-stage]');
  let zoomScale = 1;

  const currentProject = () => landscapeProjects[activeProjectId];
  const currentDrawing = () => currentProject()?.drawings?.[activeDrawing];

  function setZoom(scale) {
    zoomScale = Math.min(4, Math.max(1, scale));
    if (zoomImage) zoomImage.style.width = `${zoomScale * 100}%`;
    if (zoomValue) zoomValue.textContent = `${Math.round(zoomScale * 100)}%`;
  }

  function renderDrawing(index) {
    const project = currentProject();
    if (!project?.drawings?.length) return;
    activeDrawing = (index + project.drawings.length) % project.drawings.length;
    const drawing = project.drawings[activeDrawing];
    if (lpImage) { lpImage.src = drawing.src; lpImage.alt = `${project.title} — ${drawing.title}`; }
    if (lpDrawingTitle) lpDrawingTitle.textContent = drawing.title;
    if (lpDrawingScale) lpDrawingScale.textContent = drawing.scale || '';
    if (lpCounter) lpCounter.textContent = `${activeDrawing + 1} / ${project.drawings.length}`;
    const original = drawing.pdf || drawing.src;
    if (lpOpen) lpOpen.href = original;
    if (lpDownload) { lpDownload.href = original; lpDownload.setAttribute('download', ''); }
    lpTabs?.querySelectorAll('.drawing-tab').forEach((tab, tabIndex) => {
      const active = tabIndex === activeDrawing;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-current', active ? 'true' : 'false');
      if (active) tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    if (zoomDialog?.open && zoomImage) {
      zoomImage.src = drawing.src;
      zoomImage.alt = `${project.title} — ${drawing.title}`;
      if (zoomTitle) zoomTitle.textContent = drawing.title;
      setZoom(1);
      if (zoomStage) { zoomStage.scrollTop = 0; zoomStage.scrollLeft = 0; }
    }
  }

  function openLandscapeProject(projectId) {
    const project = landscapeProjects[projectId];
    if (!landscapeDialog || !project) return;
    activeProjectId = projectId;
    activeDrawing = 0;
    if (lpTitle) lpTitle.textContent = project.title;
    if (lpMeta) lpMeta.textContent = project.meta;
    if (lpDescription) lpDescription.textContent = project.description;
    if (lpTabs) {
      lpTabs.innerHTML = '';
      project.drawings.forEach((drawing, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'drawing-tab';
        const strong = document.createElement('strong');
        strong.textContent = drawing.title;
        const span = document.createElement('span');
        span.textContent = drawing.scale || `Материал ${index + 1}`;
        button.append(strong, span);
        button.addEventListener('click', () => renderDrawing(index));
        lpTabs.appendChild(button);
      });
    }
    renderDrawing(0);
    landscapeDialog.showModal();
  }

  function openZoom() {
    const project = currentProject();
    const drawing = currentDrawing();
    if (!zoomDialog || !project || !drawing) return;
    if (zoomImage) { zoomImage.src = drawing.src; zoomImage.alt = `${project.title} — ${drawing.title}`; }
    if (zoomTitle) zoomTitle.textContent = drawing.title;
    setZoom(1);
    if (zoomStage) { zoomStage.scrollTop = 0; zoomStage.scrollLeft = 0; }
    zoomDialog.showModal();
  }

  document.querySelectorAll('[data-landscape-project]').forEach(card => {
    const open = () => openLandscapeProject(card.dataset.landscapeProject || '');
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
    });
  });
  landscapeDialog?.querySelector('.dialog-close')?.addEventListener('click', () => landscapeDialog.close());
  landscapeDialog?.querySelector('.gallery-nav--prev')?.addEventListener('click', () => renderDrawing(activeDrawing - 1));
  landscapeDialog?.querySelector('.gallery-nav--next')?.addEventListener('click', () => renderDrawing(activeDrawing + 1));
  landscapeDialog?.querySelector('[data-landscape-zoom]')?.addEventListener('click', openZoom);
  lpImage?.addEventListener('click', openZoom);
  landscapeDialog?.addEventListener('click', event => { if (event.target === landscapeDialog) landscapeDialog.close(); });

  zoomDialog?.querySelector('.zoom-close')?.addEventListener('click', () => zoomDialog.close());
  zoomDialog?.querySelector('[data-zoom-in]')?.addEventListener('click', () => setZoom(zoomScale + .5));
  zoomDialog?.querySelector('[data-zoom-out]')?.addEventListener('click', () => setZoom(zoomScale - .5));
  zoomDialog?.querySelector('[data-zoom-reset]')?.addEventListener('click', () => setZoom(1));
  zoomDialog?.querySelector('[data-zoom-prev]')?.addEventListener('click', () => renderDrawing(activeDrawing - 1));
  zoomDialog?.querySelector('[data-zoom-next]')?.addEventListener('click', () => renderDrawing(activeDrawing + 1));
  zoomDialog?.addEventListener('click', event => { if (event.target === zoomDialog) zoomDialog.close(); });
  zoomStage?.addEventListener('wheel', event => {
    if (!event.ctrlKey && Math.abs(event.deltaY) < 5) return;
    event.preventDefault();
    setZoom(zoomScale + (event.deltaY < 0 ? .25 : -.25));
  }, { passive: false });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
    if (zoomDialog?.open) {
      if (event.key === 'ArrowLeft') renderDrawing(activeDrawing - 1);
      if (event.key === 'ArrowRight') renderDrawing(activeDrawing + 1);
      if (event.key === '+' || event.key === '=') setZoom(zoomScale + .5);
      if (event.key === '-') setZoom(zoomScale - .5);
      if (event.key === '0') setZoom(1);
      return;
    }
    if (landscapeDialog?.open) {
      if (event.key === 'ArrowLeft') renderDrawing(activeDrawing - 1);
      if (event.key === 'ArrowRight') renderDrawing(activeDrawing + 1);
    }
  });

  // Atlas links open the matching case directly, with the existing card as fallback.
  const linkedProject = new URLSearchParams(location.search).get('project');
  if (linkedProject) {
    const linkedCard = document.getElementById(linkedProject);
    if (linkedCard?.matches('[data-project], [data-landscape-project]')) {
      requestAnimationFrame(() => linkedCard.click());
    }
  }

  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    try { await navigator.clipboard.writeText(button.dataset.copy); if(status) status.textContent = 'Discord ID скопирован'; }
    catch (_) { if(status) status.textContent = 'Discord: lobiol — скопируйте вручную'; }
  }));
})();
