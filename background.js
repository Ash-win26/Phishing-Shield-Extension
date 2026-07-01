// Import the hidden config file
importScripts('config.js');
const GOOGLE_SAFE_BROWSING_API_KEY = CONFIG.SAFE_BROWSING_API_KEY; 

const TRUSTED_BRANDS = ["paypal.com", "google.com", "apple.com", "amazon.com", "netflix.com"];
const tabRedirects = {};

// Helper: Save threat data, update icon, and trigger visual banner
function triggerAlert(tabId, warningMessage) {
  chrome.storage.local.set({ [tabId.toString()]: warningMessage });
  chrome.action.setBadgeBackgroundColor({ color: '#FF0000', tabId: tabId });
  chrome.action.setBadgeText({ text: '!', tabId: tabId });
  
  chrome.tabs.sendMessage(tabId, { action: "show_shadow_banner", reason: warningMessage })
    .catch((err) => console.log("Tab not fully loaded yet:", err));
}

// Helper: Detect Typosquatting
function getLevenshteinDistance(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) matrix[i][j] = matrix[i - 1][j - 1];
      else matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
    }
  }
  return matrix[b.length][a.length];
}

// Check Google API
async function checkSafeBrowsingAPI(url, tabId) {
  if (!GOOGLE_SAFE_BROWSING_API_KEY || GOOGLE_SAFE_BROWSING_API_KEY === "YOUR_API_KEY_HERE") return;
  const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${GOOGLE_SAFE_BROWSING_API_KEY}`;
  const payload = {
    client: { clientId: "phishing-shield", clientVersion: "1.0" },
    threatInfo: {
      threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: [{ url: url }]
    }
  };
  try {
    const response = await fetch(endpoint, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
    const data = await response.json();
    if (data.matches && data.matches.length > 0) triggerAlert(tabId, "Confirmed threat detected by Google Safe Browsing!");
  } catch (e) { console.error("API Error:", e); }
}

// Check Redirect Chains
chrome.webNavigation.onCommitted.addListener((details) => {
  if (details.frameId === 0 && details.transitionQualifiers) {
    const isRedirect = details.transitionQualifiers.includes("server_redirect") || details.transitionQualifiers.includes("client_redirect");
    tabRedirects[details.tabId] = isRedirect ? (tabRedirects[details.tabId] || 0) + 1 : 0;
  }
});

// Master Evaluator
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    chrome.storage.local.remove(tabId.toString());
    chrome.action.setBadgeText({ text: '', tabId: tabId });
  }
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith("http")) {
    const urlObj = new URL(tab.url);
    const domain = urlObj.hostname.replace('www.', '');
    
    // Check Whitelist First
    const storage = await chrome.storage.local.get(['whitelist']);
    if ((storage.whitelist || []).includes(domain)) return;
    
    checkSafeBrowsingAPI(tab.url, tabId);
    
    if (tabRedirects[tabId] >= 2) triggerAlert(tabId, "Unintentional redirects detected! You were bounced through hidden pages.");
    
    if (!TRUSTED_BRANDS.includes(domain)) {
      for (const brand of TRUSTED_BRANDS) {
        if (getLevenshteinDistance(domain, brand) <= 2) {
          triggerAlert(tabId, `Lookalike domain detected: ${domain} resembles ${brand}`);
          break;
        }
      }
    }
  }
});

// Listen for messages from content.js (Forms & Whitelist)
chrome.runtime.onMessage.addListener((request, sender) => {
  if (request.action === "whitelist_domain") {
    chrome.storage.local.get(['whitelist'], (res) => {
      const list = res.whitelist || [];
      if (!list.includes(request.domain)) {
        list.push(request.domain);
        chrome.storage.local.set({ whitelist: list });
      }
    });
  }
  if (request.action === "flag_form_phishing" && sender.tab) {
    triggerAlert(sender.tab.id, request.reason);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabRedirects[tabId];
  chrome.storage.local.remove(tabId.toString());
});