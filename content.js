function injectSecureBanner(message) {
  if (document.getElementById('phishing-shield-root')) return;
  const host = document.createElement('div');
  host.id = 'phishing-shield-root';
  host.style.cssText = "position: fixed; top: 0; left: 0; width: 100%; z-index: 2147483647; pointer-events: none;";
  
  const shadow = host.attachShadow({ mode: 'closed' });
  const banner = document.createElement('div');
  
  banner.style.cssText = "background: linear-gradient(to bottom, #d32f2f, #b71c1c); color: white; padding: 20px; font-family: system-ui, sans-serif; text-align: center; box-shadow: 0 6px 20px rgba(0,0,0,0.6); transform: translateY(-100%); transition: transform 0.5s ease-out; pointer-events: auto;";
  
  banner.innerHTML = `
    <h2 style="margin: 0 0 10px 0; font-size: 24px; font-weight: bold;">⚠️ Critical Security Warning</h2>
    <p style="margin: 0 0 15px 0; font-size: 16px;">${message}</p>
    <div style="display: flex; justify-content: center; gap: 10px;">
      <button id="close-btn" style="padding: 10px 20px; background: white; color: #b71c1c; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">Close Warning</button>
      <button id="whitelist-btn" style="padding: 10px 20px; background: #ffebee; color: #b71c1c; border: 1px solid white; border-radius: 6px; cursor: pointer; font-weight: bold;">Trust This Site</button>
    </div>
  `;
  
  shadow.appendChild(banner);
  document.body.prepend(host);

  setTimeout(() => { banner.style.transform = "translateY(0)"; }, 50);

  shadow.getElementById('close-btn').addEventListener('click', () => {
    banner.style.transform = "translateY(-100%)";
    setTimeout(() => host.remove(), 500);
  });

  shadow.getElementById('whitelist-btn').addEventListener('click', () => {
    const currentDomain = window.location.hostname.replace('www.', '');
    chrome.runtime.sendMessage({ action: "whitelist_domain", domain: currentDomain });
    banner.style.transform = "translateY(-100%)";
    setTimeout(() => host.remove(), 500);
    alert(`Added ${currentDomain} to your trusted whitelist.`);
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "show_shadow_banner") {
    injectSecureBanner(request.reason);
  }
});

function inspectForms() {
  const currentDomain = window.location.hostname;
  document.querySelectorAll('form').forEach(form => {
    const actionUrl = form.getAttribute('action');
    if (!actionUrl) return;
    try {
      const resolvedAction = new URL(actionUrl, window.location.href);
      if (resolvedAction.hostname !== currentDomain && !resolvedAction.hostname.endsWith(currentDomain)) {
        chrome.runtime.sendMessage({
          action: "flag_form_phishing",
          reason: `Suspicious form destination detected. Your password data is being sent to: ${resolvedAction.hostname}`
        });
      }
    } catch (e) {}
  });
}

inspectForms();