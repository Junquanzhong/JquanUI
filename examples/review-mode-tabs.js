const summaryText = '本周交付首页和组件清单。';
const projectSummary = `<p data-jq-review-key="project-summary" class="text-slate-600">${summaryText}</p>`;
document.getElementById('tab-a').insertAdjacentHTML('beforeend', projectSummary);
document.getElementById('tab-b').append(document.getElementById('delivery-template').content.cloneNode(true));
document.getElementById('start-review').addEventListener('click', async event => {
  const button = event.currentTarget; button.disabled = true;
  try {
    const tabs = await JquanUI.import('tabs');
    if (!tabs.getHandle('#sample-tabs')) tabs.mount('#sample-tabs', { autoplay: false, interval: 3200, loop: true, duration: 0 });
    const review = await JquanUI.import('reviewMode');
    if (!review.state().enabled) review.configure({ enabled: true, root: '#preview', allowURL: false });
    review.open(); review.select('#sample-tabs');
  } catch (_) { document.getElementById('load-status').textContent = '加载失败，请再次点击重试。'; }
  finally { button.disabled = false; }
});
addEventListener('pagehide', () => {
  window.JquanUIComponents?.reviewModeApi?.destroy();
  window.JquanUIComponents?.tabsApi?.getHandle('#sample-tabs')?.destroy();
});
