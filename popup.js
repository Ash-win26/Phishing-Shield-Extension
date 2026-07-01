chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
  const currentTabId = tabs[0].id;
  const currentUrl = new URL(tabs[0].url);
  const currentDomain = currentUrl.hostname.replace('www.', '');
  
  chrome.storage.local.get([currentTabId.toString(), 'whitelist'], function (result) {
    const warningMessage = result[currentTabId.toString()];
    const whitelist = result.whitelist || [];
    const statusArea = document.getElementById('status-area');
    
    if (whitelist.includes(currentDomain)) {
      statusArea.innerHTML = `
        <div class="safe-box" style="border-color: #2196F3; background: #e3f2fd; color: #0d47a1; border-left-color: #1976D2;">
          <strong>Trusted Website</strong><br><br>
          You have added ${currentDomain} to your personal whitelist. Security checks are disabled here.
        </div>
      `;
      return;
    }

    if (warningMessage) {
      statusArea.innerHTML = `
        <div class="alert-box">
          <strong>Security Threat Blocked</strong><br><br>
          ${warningMessage}
        </div>
      `;
    } else {
      statusArea.innerHTML = `
        <div class="safe-box">
          <strong>Page Secure</strong><br><br>
          No lookalike domains, suspicious forms, or hidden redirects detected.
        </div>
      `;
    }
  });
});