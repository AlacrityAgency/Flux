'use strict';
(() => {
  let currentStep = 1;
  const tabs = [...document.querySelectorAll('.step-tab[data-step]')];
  const contents = [...document.querySelectorAll('.step-content')];
  const indicator = document.getElementById('step-indicator');
  const backBtn = document.getElementById('btn-back');
  const nextBtn = document.getElementById('btn-next');
  const launchBox = document.getElementById('launch-code');

  const SNIPPETS = {
    standalone: [
      ['comment', '# Windows 1-Click Installer'],
      ['cmd', '.\\Install-Flux.bat'],
      ['comment', '# Or run compiled desktop binary directly:'],
      ['cmd', '.\\dist\\Flux.exe'],
    ],
    unix: [
      ['comment', '# Linux & macOS 1-Click Universal Installer'],
      ['cmd', 'chmod +x install.sh && ./install.sh'],
      ['comment', '# Then launch directly from terminal anywhere:'],
      ['cmd', 'flux serve --port 8000'],
    ],
    source: [
      ['comment', '# Install editable dependencies'],
      ['cmd', 'python -m pip install -e ".[agentic,dev]"'],
      ['comment', '# Run workspace'],
      ['cmd', 'python -m flux serve --port 8000'],
    ],
    daemon: [
      ['comment', '# Headless Daemon (TCP / UDS)'],
      ['cmd', 'flux daemon --host 127.0.0.1 --port 8040 --max-parallel 3'],
    ],
  };

  function renderSnippet(mode) {
    if (!launchBox) return;
    const lines = SNIPPETS[mode] || SNIPPETS.standalone;
    launchBox.replaceChildren();
    lines.forEach(([cls, text], idx) => {
      if (idx > 0 && cls === 'comment') launchBox.append(document.createElement('br'));
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = text;
      launchBox.append(span, document.createElement('br'));
    });
  }

  function showStep(step) {
    currentStep = step;
    tabs.forEach(tab => {
      const active = Number(tab.dataset.step) === step;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    contents.forEach(content => {
      content.classList.toggle('active', content.id === `step-${step}`);
    });
    if (indicator) indicator.textContent = `Step ${step} of 4`;
    if (backBtn) backBtn.classList.toggle('is-hidden', step === 1);
    if (nextBtn) nextBtn.textContent = step === 4 ? 'Finish & Open Flux' : 'Continue →';
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => showStep(Number(tab.dataset.step)));
  });

  document.querySelectorAll('.option-card[data-group]').forEach(card => {
    card.addEventListener('click', () => {
      const group = card.dataset.group;
      document.querySelectorAll(`.option-card[data-group="${group}"]`).forEach(c => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
      card.classList.add('selected');
      card.setAttribute('aria-pressed', 'true');
      if (card.dataset.install) renderSnippet(card.dataset.install);
    });
  });

  backBtn?.addEventListener('click', () => {
    if (currentStep > 1) showStep(currentStep - 1);
  });

  nextBtn?.addEventListener('click', () => {
    if (currentStep < 4) {
      showStep(currentStep + 1);
    } else {
      window.location.href = '/';
    }
  });

  renderSnippet('standalone');
  showStep(1);
})();
