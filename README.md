# Phishing Shield - Real-Time Browser Security

Phishing Shield is a browser extension that protects users from phishing, fake websites, and stolen passwords in real-time. It uses a combination of local browser scanning and live threat databases to block dangerous sites before you enter sensitive information.

---

## Key Features

1. Live Threat Database
Uses the Google Safe Browsing API to instantly check websites against a globally updated list of known malware and phishing sites.

2. Fake Website Detection
Uses the Levenshtein Distance mathematical formula to catch misspelled, lookalike domains (like `paypa1.com` instead of `paypal.com`) before they are reported to global databases.

3. Stolen Password Protection
Scans webpage code to ensure login forms are not secretly programmed to send your passwords to an unauthorized third-party server.

4. Unblockable Warnings
Uses isolated web elements (Shadow DOM) for security alerts. This ensures that if a website is hacked, the attacker cannot use their own code to hide or break your warning banner.

5. Hidden Redirect Tracking
Monitors background network traffic to catch attackers who bounce your browser through hidden links to mask their true destination.

6. Custom Allowlist
Lets users save safe internal sites to a trusted list, stopping unnecessary alerts without lowering overall security.

---

## Technical Stack
* **Languages:** JavaScript, HTML5, CSS3
* **Framework:** Chrome Extension Manifest V3
* **APIs:** Google Safe Browsing API, Chrome WebNavigation API, Chrome Storage API

---

## Developer Installation

To run this extension locally or test the code, follow these steps. 

**Note:** The Google API Key is securely managed via a hidden configuration file to prevent credential leaks on public repositories.

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Ash-win26/Phishing-Shield-Extension.git](https://github.com/Ash-win26/Phishing-Shield-Extension.git)
   cd Phishing-Shield-Extension
