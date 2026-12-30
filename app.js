/**
 * TikTok Insight Editor APK - Core Client Logic
 * Seamless download management, screen-locked modals & responsive interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  initLiveBarAnimations();
  initNavScrollEffect();
  initModalListeners();
});

// Toast Notification Engine
let toastTimeout = null;
function showToast(message) {
  const toast = document.getElementById('toastBox');
  const msgElem = document.getElementById('toastMessage');
  if (!toast || !msgElem) return;

  msgElem.textContent = message;
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

// Copy SHA-256 Hash to Clipboard
function copyHash() {
  const hashText = document.getElementById('shaHashText')?.textContent?.trim();
  if (!hashText) return;

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(hashText).then(() => {
      showToast('SHA-256 Checksum copied to clipboard!');
    }).catch(() => {
      fallbackCopyText(hashText);
    });
  } else {
    fallbackCopyText(hashText);
  }
}

function fallbackCopyText(text) {
  const tempInput = document.createElement('textarea');
  tempInput.value = text;
  tempInput.style.position = 'fixed';
  tempInput.style.left = '-9999px';
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand('copy');
    showToast('SHA-256 Checksum copied to clipboard!');
  } catch (err) {
    showToast('Failed to copy. Please manually select the hash.');
  }
  document.body.removeChild(tempInput);
}

// ==========================================================================
// SEAMLESS IN-PAGE APK DOWNLOAD ENGINE
// Stays on screen without external browser navigation or page leaves
// ==========================================================================
const OFFICIAL_APK_DOWNLOAD_URL = 'https://github.com/rupesh-raj-9142/tiktok-insight-editor/releases/download/download/tiktok.insight.editor.apk';

/**
 * Initiates the APK binary download in the background via hidden iframe & anchor
 * Keeps user strictly on the website screen without tab jumps or navigation away.
 */
function directDownloadApk() {
  showToast('Starting direct download: tiktok.insight.editor.apk (49.5 MB)...');

  // Method 1: Invisible download iframe (industry standard for in-page binary downloads)
  let iframe = document.getElementById('apkDownloadIframe');
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'apkDownloadIframe';
    iframe.style.display = 'none';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
  }
  iframe.src = OFFICIAL_APK_DOWNLOAD_URL;

  // Method 2: Programmatic anchor download fallback
  try {
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = OFFICIAL_APK_DOWNLOAD_URL;
    downloadAnchor.setAttribute('download', 'tiktok.insight.editor.apk');
    downloadAnchor.style.display = 'none';
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    setTimeout(() => {
      if (downloadAnchor.parentNode) {
        document.body.removeChild(downloadAnchor);
      }
    }, 1000);
  } catch (e) {
    console.warn('Direct anchor fallback:', e);
  }
}

/**
 * Universal click handler for all download buttons across the site.
 * Cancels default URL navigation so the user NEVER leaves the page.
 */
function handleDownloadClick(event, version = 'v4.2.1') {
  if (event) {
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
  }
  openDownloadFlow(event, version);
  return false;
}

// Download Flow Controller
let currentVersionTarget = 'v4.2.1';

function openDownloadFlow(eventOrVersion, versionTarget) {
  if (eventOrVersion && typeof eventOrVersion.preventDefault === 'function') {
    eventOrVersion.preventDefault();
  }
  if (typeof versionTarget === 'string') {
    currentVersionTarget = versionTarget;
  } else if (typeof eventOrVersion === 'string') {
    currentVersionTarget = eventOrVersion;
  }

  // Trigger seamless background download
  directDownloadApk();

  const modal = document.getElementById('downloadModal');
  if (!modal) return;

  const filenameElem = document.getElementById('modalFilename');
  if (filenameElem) {
    filenameElem.textContent = 'tiktok.insight.editor.apk';
  }

  // Open modal centered cleanly inside the screen viewport
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeDownloadFlow() {
  const modal = document.getElementById('downloadModal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('modal-open');
}

function retryDownloadFromModal() {
  directDownloadApk();
  showToast('Re-downloading package from GitHub CDN...');
}

function handleBackdropClick(e) {
  if (e.target && e.target.classList.contains('modal-backdrop')) {
    closeDownloadFlow();
    closeInfoModal();
  }
}

// Info Modals (Privacy, Terms, Integrity)
function openInfoModal(title, htmlContent) {
  const modal = document.getElementById('infoModal');
  const body = document.getElementById('infoModalBody');
  if (!modal || !body) return;

  body.innerHTML = `
    <div class="modal-text-content">
      <h3 class="modal-title">${title}</h3>
      ${htmlContent}
    </div>
  `;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeInfoModal() {
  const modal = document.getElementById('infoModal');
  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('modal-open');
}

function openVirusModal() {
  openInfoModal('Package Integrity & SHA-256 Verification', `
    <p><strong>Package Name:</strong> <code>com.tiktok.insight.editor.android</code></p>
    <p><strong>File Size:</strong> <code>49.5 MB (51,925,044 bytes)</code></p>
    <p><strong>SHA-256:</strong> <code style="word-break:break-all;">ceb4f9bbb4899a5e91afd662cd66a47bf9aff7d92ad90138a8c02e5f6fd86649</code></p>
    <p>The package needs no root access. Check the SHA-256 hash above against the file you downloaded.</p>
    <p>Always verify the SHA-256 checksum on your device after downloading to confirm package authenticity.</p>
  `);
}

function openPrivacyModal() {
  openInfoModal('Privacy Policy', `
    <p>We respect your privacy. The <strong>TikTok Insight Editor APK</strong> portal does not collect, sell, or rent your personal data to third parties.</p>
    <ul>
      <li><strong>No Account Required:</strong> You do not need an account or email to download APK files.</li>
      <li><strong>Local Processing:</strong> All video edits, frame trims, and cached analytics stay localized on your Android storage.</li>
      <li><strong>Encrypted Connections:</strong> All downloads are delivered through SSL/TLS 1.3 encrypted endpoints.</li>
    </ul>
  `);
}

function openTermsModal() {
  openInfoModal('Terms of Service', `
    <p>By downloading or utilizing <strong>TikTok Insight Editor APK</strong>, you agree to use the utility strictly for legitimate content creation and video analytics purposes in adherence to all applicable laws.</p>
    <p>This software is provided "as is" without warranties of any kind. You are responsible for complying with the community guidelines of platforms where you publish your created content.</p>
  `);
}

// Modal Listeners
function initModalListeners() {
  // ESC key closes modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDownloadFlow();
      closeInfoModal();
    }
  });

  // Backdrop click listener
  const downloadModal = document.getElementById('downloadModal');
  const infoModal = document.getElementById('infoModal');

  if (downloadModal) {
    downloadModal.addEventListener('click', (e) => {
      if (e.target === downloadModal) closeDownloadFlow();
    });
  }
  if (infoModal) {
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) closeInfoModal();
    });
  }
}

// Interactive Live Charts
function initLiveBarAnimations() {
  const bars = document.querySelectorAll('.chart-bar-group .c-bar');
  bars.forEach(bar => {
    bar.addEventListener('mouseenter', () => {
      const tip = bar.getAttribute('data-tip');
      if (tip) showToast(`Point: ${tip}`);
    });
  });
}

// Nav backdrop effect on scroll
function initNavScrollEffect() {
  const navbar = document.querySelector('.navbar-wrapper');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar?.style.setProperty('box-shadow', '0 4px 20px -2px rgba(15, 23, 42, 0.08)');
    } else {
      navbar?.style.setProperty('box-shadow', 'none');
    }
  });
}

// Smooth scroll helper
function scrollToElement(id) {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
}

// Fast Copy Telegram Handle
function copyTelegramHandle() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText('@JARVIS75').then(() => {
      showToast('Copied @JARVIS75 to clipboard!');
    }).catch(() => {
      showToast('Telegram handle: @JARVIS75');
    });
  } else {
    showToast('Telegram handle: @JARVIS75');
  }
}


// ==========================================================================
// INTERACTIVE CREATOR SUITE ENGINE (100% Client-Side, Evergreen)
// ==========================================================================

function switchCreatorTab(tabId) {
  document.querySelectorAll('.creator-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });
  document.querySelectorAll('.creator-tool-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === tabId);
  });
}

// Tool 1: 3-Second Viral Hook Analyzer
const POWER_WORDS = ['secret', 'stop', 'never', 'how', 'warning', 'exposed', 'mistake', 'insane', 'hidden', 'cheat', 'hack', 'banned', 'algorithm', 'nobody', 'truth', 'free', 'crazy', 'worst', 'best', 'shocking', 'before', 'why'];

function analyzeHookScript() {
  const input = document.getElementById('hookInputText')?.value?.trim();
  const archetype = document.getElementById('hookArchetypeSelect')?.value || 'curiosity';
  const resultCard = document.getElementById('hookResultCard');
  if (!input || !resultCard) {
    showToast('Please type an opening hook script first.');
    return;
  }

  const words = input.toLowerCase().split(/\s+/);
  const wordCount = words.length;

  let score = 50;
  let matches = [];

  words.forEach(w => {
    const cleanWord = w.replace(/[^a-z]/g, '');
    if (POWER_WORDS.includes(cleanWord) && !matches.includes(cleanWord)) {
      matches.push(cleanWord);
      score += 10;
    }
  });

  // Archetype bonuses
  if (archetype === 'curiosity' && (input.includes('?') || input.includes('...'))) score += 8;
  if (archetype === 'stakes' && (input.includes("don't") || input.includes('never') || input.includes('stop'))) score += 12;
  if (archetype === 'hack' && (input.includes('this') || input.includes('how to'))) score += 10;

  // Word count pacing penalty/bonus (ideal 3-second hook is 6 to 14 words)
  if (wordCount >= 6 && wordCount <= 14) {
    score += 15;
  } else if (wordCount > 18) {
    score -= 12; // Too long for 3 seconds
  } else if (wordCount < 4) {
    score -= 8;
  }

  score = Math.min(99, Math.max(34, score));

  // Determine drop-off risk
  let risk = 'Moderate Drop-Off Risk';
  let riskColor = 'text-warning';
  let tier = 'Cohort Testing Tier (1K - 10K Views)';
  if (score >= 82) {
    risk = 'Ultra-Low 3s Drop-Off (High Retention Cliff Retention)';
    riskColor = 'text-success';
    tier = 'High Viral Velocity (>100K+ FYP Potential)';
  } else if (score < 60) {
    risk = 'High Swipe-Away Cliff Risk (Over 65% drop-off)';
    riskColor = 'text-danger';
    tier = '500-View Algorithmic Jail Risk';
  }

  document.getElementById('hookScoreNumber').textContent = score + ' / 100';
  document.getElementById('hookRiskText').textContent = risk;
  document.getElementById('hookRiskText').className = 'tool-metric-val ' + riskColor;
  document.getElementById('hookTierText').textContent = tier;
  document.getElementById('hookKeywordsFound').textContent = matches.length > 0 ? matches.join(', ') : 'None detected (Add triggers like: "Stop", "Secret", "Never")';
  
  resultCard.classList.remove('hidden');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  showToast(`Hook Analyzed: Score ${score}/100!`);
}

// Tool 2: Safe Zone Mockup Simulator
function updateSafeZoneText() {
  const customText = document.getElementById('safeZoneCustomInput')?.value || 'Test Your Caption Safe Margin Here';
  const textElem = document.getElementById('mockupCaptionPreview');
  if (textElem) {
    textElem.textContent = customText;
  }
}

function toggleSafeZoneOverlay(type) {
  const canvas = document.getElementById('safeZoneCanvas');
  if (!canvas) return;
  canvas.classList.toggle('hide-' + type);
}

// Tool 3: Retention & FYP Tier Calculator
function calculateRetentionTier() {
  const duration = parseFloat(document.getElementById('calcDuration')?.value) || 30;
  const watchTime = parseFloat(document.getElementById('calcWatchTime')?.value) || 18;
  const completion = parseFloat(document.getElementById('calcCompletion')?.value) || 60;
  const resultCard = document.getElementById('calcResultCard');

  if (!resultCard) return;

  const retentionRatio = Math.min(100, (watchTime / duration) * 100);
  
  let fypTier = 'Tier 1: Basic 500-View Testing Pool';
  let fypBadgeClass = 'pill-gray';
  let recommendation = 'Your completion rate is below 40%. The algorithm drops testing after the first 300-500 impressions. Shorten the intro or ramp video pacing.';

  if (completion >= 68 || (duration >= 45 && retentionRatio >= 60)) {
    fypTier = 'Tier 3: Viral Mainstream FYP Push (100K - 1M+ Views)';
    fypBadgeClass = 'pill-green';
    recommendation = 'Top 1% viral metrics! Pacing and completion are high enough to trigger cross-regional recommendation waves.';
  } else if (completion >= 45 || retentionRatio >= 50) {
    fypTier = 'Tier 2: Active Momentum Push (10K - 50K Views)';
    fypBadgeClass = 'pill-cyan';
    recommendation = 'Solid performance. Boost comment replies and saves in the first 2 hours to push this into Tier 3 viral distribution.';
  }

  document.getElementById('resRetentionRatio').textContent = retentionRatio.toFixed(1) + '%';
  document.getElementById('resCompletionRate').textContent = completion + '%';
  document.getElementById('resFypTier').textContent = fypTier;
  document.getElementById('resFypTier').className = 'feature-tag-pill ' + fypBadgeClass;
  document.getElementById('resRecommendation').textContent = recommendation;

  resultCard.classList.remove('hidden');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  showToast('Retention & Algorithm Velocity Calculated!');
}

// Tool 4: Creator Search Insights Content-Gap Opportunity Scorer
function analyzeSearchGap() {
  const keyword = document.getElementById('csiKeywordInput')?.value?.trim();
  const volume = parseFloat(document.getElementById('csiSearchVolume')?.value) || 45;
  const supply = parseFloat(document.getElementById('csiVideoSupply')?.value) || 20;
  const resultCard = document.getElementById('csiResultCard');

  if (!keyword || !resultCard) {
    showToast('Enter a topic or keyword query first.');
    return;
  }

  const gapIndex = Math.min(99, Math.max(8, Math.round((volume * 1.15) - (supply * 0.65) + 25)));
  let verdict = 'Moderate Competition — Pair with Strong 3s Hook';
  let badgeClass = 'pill-cyan';
  let hookAngle = `Open with: "Stop searching for ${keyword}—here is what actually works..."`;

  if (gapIndex >= 72) {
    verdict = 'High Content Gap Opportunity (Low Supply / High Demand)';
    badgeClass = 'pill-green';
    hookAngle = `Open with the exact search phrase "${keyword}" in the first 2 seconds and place it in on-screen text inside the 9:16 safe zone.`;
  } else if (gapIndex < 45) {
    verdict = 'Saturated Topic — Needs Specific Sub-Niche Angle';
    badgeClass = 'pill-red';
    hookAngle = `Narrow "${keyword}" into a specific problem or comparison (e.g. "${keyword} mistakes" or "${keyword} step-by-step").`;
  }

  document.getElementById('csiGapScore').textContent = gapIndex + ' / 100';
  document.getElementById('csiVerdict').textContent = verdict;
  document.getElementById('csiVerdict').className = 'feature-tag-pill ' + badgeClass;
  document.getElementById('csiRecommendedAngle').textContent = hookAngle;

  resultCard.classList.remove('hidden');
  showToast(`Content-Gap Index: ${gapIndex}/100`);
}


// ==========================================================================
// EXPANDED EVERGREEN CREATOR UTILITIES (Search Insights, Hook Gen, PNG Export)
// ==========================================================================

const EVERGREEN_INSIGHT_TOPICS = [
  { niche: 'editing', topic: '9:16 safe zone caption placement', demand: 88, supply: 26, hook: 'Stop letting TikTok buttons cover your subtitles—use this exact margin.' },
  { niche: 'editing', topic: '3-second retention cut pacing', demand: 92, supply: 34, hook: 'If viewers swipe in 3 seconds, your intro is missing this one cut.' },
  { niche: 'editing', topic: '4K 60FPS export bitrate settings', demand: 84, supply: 31, hook: 'Why your 4K uploads look blurry—and the export settings that fix it.' },
  { niche: 'ai-tech', topic: 'free browser AI workflow automation', demand: 94, supply: 38, hook: 'Nobody talks about this free browser workflow that saves 4 hours a day.' },
  { niche: 'ai-tech', topic: 'local offline video editing tools', demand: 81, supply: 22, hook: 'Stop paying monthly subscriptions when this free tool runs locally.' },
  { niche: 'finance', topic: 'zero-based budget sheet walkthrough', demand: 86, supply: 29, hook: 'Never track expenses manually again—copy this 3-column layout.' },
  { niche: 'finance', topic: 'creator affiliate clipping payouts', demand: 89, supply: 33, hook: 'Here is how clipping teams keep 70% retention past the 5-second mark.' },
  { niche: 'fitness', topic: 'desk posture 5-minute mobility reset', demand: 85, supply: 27, hook: 'Warning: if you sit 8 hours a day, do this 60-second reset now.' },
  { niche: 'fitness', topic: 'beginner home strength split without gear', demand: 82, supply: 35, hook: 'Stop skipping workouts—this 15-minute routine needs zero equipment.' },
  { niche: 'education', topic: 'active recall study sprint timer', demand: 87, supply: 24, hook: 'How to retain twice as much in half the study time using active recall.' },
  { niche: 'education', topic: 'spreadsheet formula shortcuts guide', demand: 80, supply: 21, hook: 'Stop typing formulas manually—these 3 shortcuts finish sheets fast.' },
  { niche: 'gaming', topic: 'low-latency recording OBS settings', demand: 83, supply: 28, hook: 'Fix choppy gameplay clips in 30 seconds with these encoder settings.' }
];

function filterSearchInsights() {
  const niche = document.getElementById('csiNicheFilter')?.value || 'all';
  const query = (document.getElementById('csiTableFilterInput')?.value || '').toLowerCase().trim();
  const tbody = document.getElementById('csiTopicsTableBody');
  if (!tbody) return;

  const filtered = EVERGREEN_INSIGHT_TOPICS.filter(item => {
    const nicheMatch = niche === 'all' || item.niche === niche;
    const textMatch = !query || item.topic.toLowerCase().includes(query) || item.hook.toLowerCase().includes(query);
    return nicheMatch && textMatch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:24px;">No matching insight topics. Try clearing the filter or score a custom topic below.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(item => {
    const gap = Math.min(99, Math.max(10, Math.round((item.demand * 1.15) - (item.supply * 0.65) + 25)));
    const badgeClass = gap >= 72 ? 'pill-green' : 'pill-cyan';
    const safeTopic = item.topic.replace(/'/g, "\\'");
    return `<tr>
      <td data-label="Topic"><strong>${item.topic}</strong><span class="cell-meta-note">${item.hook}</span></td>
      <td data-label="Search demand">${item.demand} / 100</td>
      <td data-label="Content gap"><span class="feature-tag-pill ${badgeClass}">Gap ${gap}/100</span></td>
      <td data-label="Action"><button type="button" class="copy-btn" onclick="loadTopicIntoGapScorer('${safeTopic}', ${item.demand}, ${item.supply})">Analyze Gap</button></td>
    </tr>`;
  }).join('');
}

function loadTopicIntoGapScorer(topic, demand, supply) {
  const kw = document.getElementById('csiKeywordInput');
  const vol = document.getElementById('csiSearchVolume');
  const sup = document.getElementById('csiVideoSupply');
  if (kw) kw.value = topic;
  if (vol) vol.value = demand;
  if (sup) sup.value = supply;
  analyzeSearchGap();
  document.getElementById('csi-tool')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const HOOK_TEMPLATES = {
  curiosity: [
    'Nobody talks about this hidden {topic} detail—watch what happens at 3 seconds.',
    'Why 90% of creators miss this simple {topic} trick before posting.',
    'The truth about {topic} that completely changes your watch-time curve.'
  ],
  stakes: [
    'Stop scrolling if you are making this {topic} mistake on every upload.',
    'Never publish another {topic} clip until you check this one setting first.',
    'Warning: this {topic} habit kills your first 500-view test cohort.'
  ],
  hack: [
    'Here is the exact free {topic} workflow to double 3-second retention.',
    'How to fix your {topic} pacing in under 30 seconds without paid software.',
    'Try this secret {topic} layout on your next vertical 9:16 video.'
  ],
  transformation: [
    'How switching one {topic} setting took clips from 300 views to viral FYP.',
    'Before vs. after fixing {topic} margins—see the retention difference.',
    'What changed when we tested this {topic} opening hook across 10 clips.'
  ]
};

function generateHooksByNiche() {
  const topic = (document.getElementById('hookTopicInput')?.value || 'short-form video').trim();
  const archetype = document.getElementById('hookArchetypeSelect')?.value || 'curiosity';
  const listEl = document.getElementById('generatedHooksList');
  if (!listEl) return;

  const templates = HOOK_TEMPLATES[archetype] || HOOK_TEMPLATES.curiosity;
  listEl.innerHTML = templates.map(tpl => {
    const line = tpl.replace(/\{topic\}/g, topic);
    const escaped = line.replace(/'/g, "\\'");
    return `<div class="generated-hook-row">
      <span>${line}</span>
      <button type="button" class="copy-btn" onclick="applyGeneratedHook('${escaped}')">Use &amp; Score</button>
    </div>`;
  }).join('');
  showToast('Generated 3 opening hooks — tap "Use & Score" to test any line!');
}

function applyGeneratedHook(text) {
  const box = document.getElementById('hookInputText');
  if (box) {
    box.value = text;
    analyzeHookScript();
  }
}

function downloadSafeZonePng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
  ctx.fillRect(0, 0, 1080, 130);
  ctx.fillRect(910, 130, 170, 1370);
  ctx.fillRect(0, 1500, 1080, 420);

  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 6;
  ctx.setLineDash([18, 12]);
  ctx.strokeRect(60, 130, 850, 1370);

  ctx.setLineDash([]);
  ctx.fillStyle = '#10B981';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAFE ZONE: 850 x 1370 px (Keep Captions Inside)', 485, 200);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('TOP UI HEADER HAZARD (130 px)', 540, 78);
  ctx.fillText('BOTTOM CAPTIONS & AUDIO HAZARD (420 px)', 540, 1710);

  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tiktok-safe-zone-1080x1920.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Downloaded 1080x1920 transparent Safe Zone PNG!');
  }, 'image/png');
}

document.addEventListener('DOMContentLoaded', () => {
  filterSearchInsights();
});
