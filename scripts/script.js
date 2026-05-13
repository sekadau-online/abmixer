// ============================================
// MAIN APPLICATION LOGIC (CONTROLLER)
// AUTO MODE DETECTION + MANUAL OVERRIDE
// ============================================

// State Management
let currentGramValues = new Array(7).fill(0);
let currentVolume = 1;
let currentFase = "semai";
let dynamicPresets = { ...PRESET_BAWAAN };
let currentDisplayMode = "auto"; // 'auto', 'manual-desktop', 'manual-mobile'
let autoModeEnabled = true;
let currentBreakpoint = 768; // breakpoint in pixels

// DOM Elements
let elements = {};

// ============================================
// UTILITY FUNCTIONS
// ============================================
function hitungTotalNutrisi(gramArr, volLiter) {
  let total = { n: 0, p: 0, k: 0, s: 0, mg: 0, ca: 0, gramTotal: 0 };
  for (let i = 0; i < BAHAN.length; i++) {
    const g = gramArr[i] || 0;
    const b = BAHAN[i];
    total.n += b.n * g / 100;
    total.p += b.p * g / 100;
    total.k += b.k * g / 100;
    total.s += b.s * g / 100;
    total.mg += b.mg * g / 100;
    total.ca += b.ca * g / 100;
    total.gramTotal += g;
  }
  const ppmFactor = 1000 / (volLiter || 1);
  return {
    n_ppm: total.n * ppmFactor,
    p_ppm: total.p * ppmFactor,
    k_ppm: total.k * ppmFactor,
    s_ppm: total.s * ppmFactor,
    mg_ppm: total.mg * ppmFactor,
    ca_ppm: total.ca * ppmFactor,
    gramTotal: total.gramTotal,
    n_gram: total.n,
    p_gram: total.p,
    k_gram: total.k,
    ecEst: (total.gramTotal / (volLiter || 1)) * 0.65,
    tdsEst: ((total.gramTotal / (volLiter || 1)) * 0.65) * 640
  };
}

function getStatusClass(value, min, max) {
  if (value < min) return "status-low";
  if (value > max) return "status-high";
  return "status-ideal";
}

function getStatusText(value, min, max) {
  if (value < min) return "RENDAH";
  if (value > max) return "TINGGI";
  return "IDEAL";
}

// ============================================
// AUTO MODE DETECTION & SWITCHER
// ============================================
function detectAndApplyMode() {
  if (!autoModeEnabled) return; // Manual mode active, skip auto detection
  
  const width = window.innerWidth;
  const isMobile = width <= currentBreakpoint;
  
  // Remove any manual mode classes
  document.body.classList.remove('manual-desktop', 'manual-mobile');
  
  if (isMobile) {
    // Mobile mode (auto from CSS)
    updateModeIndicator('mobile', true);
  } else {
    // Desktop mode (auto from CSS)
    updateModeIndicator('desktop', true);
  }
}

function updateModeIndicator(mode, isAuto) {
  const modeIcon = document.querySelector('#modeIndicator i');
  const modeTextSpan = document.querySelector('#modeText');
  const autoStatusSpan = document.querySelector('#autoModeStatus');
  
  if (modeIcon) {
    modeIcon.className = mode === 'desktop' ? 'fas fa-desktop' : 'fas fa-mobile-alt';
  }
  
  if (modeTextSpan) {
    modeTextSpan.textContent = mode === 'desktop' ? 'Desktop Mode' : 'Mobile Mode';
  }
  
  if (autoStatusSpan) {
    autoStatusSpan.textContent = autoModeEnabled ? 'Active' : 'Manual Override';
    autoStatusSpan.style.animation = autoModeEnabled ? 'pulse 2s infinite' : 'none';
  }
  
  const modeToggleBtn = document.querySelector('#modeToggleBtn');
  if (modeToggleBtn) {
    modeToggleBtn.style.opacity = autoModeEnabled ? '1' : '0.7';
    modeToggleBtn.title = autoModeEnabled ? 'Switch to Manual Mode' : 'Switch to Auto Mode';
  }
}

function toggleMode() {
  if (autoModeEnabled) {
    // Switch to MANUAL mode - lock current view
    autoModeEnabled = false;
    const width = window.innerWidth;
    const isCurrentlyMobile = width <= currentBreakpoint;
    
    // Lock to current mode
    if (isCurrentlyMobile) {
      document.body.classList.add('manual-mobile');
      document.body.classList.remove('manual-desktop');
      updateModeIndicator('mobile', false);
    } else {
      document.body.classList.add('manual-desktop');
      document.body.classList.remove('manual-mobile');
      updateModeIndicator('desktop', false);
    }
  } else {
    // Switch back to AUTO mode
    autoModeEnabled = true;
    document.body.classList.remove('manual-desktop', 'manual-mobile');
    detectAndApplyMode();
  }
  
  // Save preference
  localStorage.setItem('abmix_auto_mode', autoModeEnabled);
}

// ============================================
// RENDER FUNCTIONS (VIEW)
// ============================================
function renderTables() {
  const tbodyA = document.getElementById("tbodyA");
  const tbodyB = document.getElementById("tbodyB");
  if (!tbodyA || !tbodyB) return;
  
  tbodyA.innerHTML = "";
  tbodyB.innerHTML = "";
  
  BAHAN.forEach((b, idx) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${b.nama}</strong><br><small style="font-size:0.7rem;">${b.deskripsi || ""}</small></td>
      <td>${b.n}</td><td>${b.p}</td><td>${b.k}</td><td>${b.s}</td><td>${b.mg}</td><td>${b.ca}</td>
      <td><input type="number" step="0.5" value="${currentGramValues[idx]}" class="gram-input" data-idx="${idx}" style="width:80px;"></td>
    `;
    if (b.bagian === "A") {
      tbodyA.appendChild(row);
    } else {
      tbodyB.appendChild(row);
    }
  });
  
  // Attach event listeners to gram inputs
  document.querySelectorAll('.gram-input').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.idx);
      currentGramValues[idx] = parseFloat(e.target.value) || 0;
      document.getElementById("presetSelect").value = "custom";
      renderResult();
    });
  });
}

function renderFaseOptions() {
  const select = document.getElementById("faseSelect");
  if (!select) return;
  select.innerHTML = "";
  DAFTAR_FASE.forEach(fase => {
    const opt = document.createElement("option");
    opt.value = fase;
    opt.textContent = REKOMENDASI_FASE[fase].label;
    if (fase === currentFase) opt.selected = true;
    select.appendChild(opt);
  });
}

function renderPresetOptions() {
  const presetSelect = document.getElementById("presetSelect");
  if (!presetSelect) return;
  presetSelect.innerHTML = '<option value="custom">⚙️ Kustom (Atur Manual)</option>';
  
  const groups = { "🌾 Formula Umum": [], "🍈 Melon & Buah": [], "🥬 Sayuran": [] };
  for (let key in dynamicPresets) {
    if (key.startsWith("melon")) groups["🍈 Melon & Buah"].push(key);
    else if (key.startsWith("sayuran")) groups["🥬 Sayuran"].push(key);
    else groups["🌾 Formula Umum"].push(key);
  }
  
  for (let groupName in groups) {
    if (groups[groupName].length > 0) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = groupName;
      groups[groupName].forEach(key => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = key.replace(/_/g, ' ').replace(/(semai|akar|daun|bunga|buah|manis)/gi, match => match.toUpperCase());
        optgroup.appendChild(option);
      });
      presetSelect.appendChild(optgroup);
    }
  }
}

function renderResult() {
  const vol = parseFloat(document.getElementById("volumeInput")?.value) || 1;
  currentVolume = vol;
  const fase = currentFase;
  const rekom = REKOMENDASI_FASE[fase];
  const hasil = hitungTotalNutrisi(currentGramValues, vol);
  
  const n_ppm = hasil.n_ppm, p_ppm = hasil.p_ppm, k_ppm = hasil.k_ppm;
  const nStat = getStatusClass(n_ppm, rekom.n[0], rekom.n[1]);
  const pStat = getStatusClass(p_ppm, rekom.p[0], rekom.p[1]);
  const kStat = getStatusClass(k_ppm, rekom.k[0], rekom.k[1]);
  const nText = getStatusText(n_ppm, rekom.n[0], rekom.n[1]);
  const pText = getStatusText(p_ppm, rekom.p[0], rekom.p[1]);
  const kText = getStatusText(k_ppm, rekom.k[0], rekom.k[1]);
  
  const ecValue = hasil.ecEst;
  let ecStatusClass = "status-ideal", ecMsg = `EC ideal (${rekom.ec[0]}-${rekom.ec[1]} mS/cm)`;
  if (ecValue < rekom.ec[0]) { ecStatusClass = "status-low"; ecMsg = `EC terlalu rendah, ideal ${rekom.ec[0]}-${rekom.ec[1]} mS/cm`; }
  else if (ecValue > rekom.ec[1]) { ecStatusClass = "status-high"; ecMsg = `EC terlalu tinggi, ideal ${rekom.ec[0]}-${rekom.ec[1]} mS/cm`; }
  
  const resultHTML = `
    <div class="result-box-animate">
      <div class="nutrient-grid">
        <div class="nutri-card">
          <div class="nutri-name"><i class="fas fa-leaf"></i> Nitrogen (N)</div>
          <div class="nutri-value">${Math.round(n_ppm)} ppm</div>
          <div>${hasil.n_gram.toFixed(2)} g</div>
          <span class="status-badge ${nStat}">${nText}</span>
        </div>
        <div class="nutri-card">
          <div class="nutri-name"><i class="fas fa-root"></i> Fosfor (P₂O₅)</div>
          <div class="nutri-value">${Math.round(p_ppm)} ppm</div>
          <div>${hasil.p_gram.toFixed(2)} g</div>
          <span class="status-badge ${pStat}">${pText}</span>
        </div>
        <div class="nutri-card">
          <div class="nutri-name"><i class="fas fa-apple-alt"></i> Kalium (K₂O)</div>
          <div class="nutri-value">${Math.round(k_ppm)} ppm</div>
          <div>${hasil.k_gram.toFixed(2)} g</div>
          <span class="status-badge ${kStat}">${kText}</span>
        </div>
        <div class="nutri-card">
          <div class="nutri-name"><i class="fas fa-weight-hanging"></i> Total Pupuk</div>
          <div class="nutri-value">${hasil.gramTotal.toFixed(1)} g</div>
          <div>${(hasil.gramTotal/vol).toFixed(2)} g/L</div>
        </div>
      </div>
      
      <div class="ec-panel">
        <div style="font-size:2rem; font-weight:800;">${ecValue.toFixed(2)} mS/cm</div>
        <div>Target fase ${rekom.label}: ${rekom.ec[0]}–${rekom.ec[1]} mS/cm</div>
        <span class="status-badge ${ecStatusClass}" style="margin-top:8px; display:inline-block;">${ecMsg}</span>
        <div style="margin-top:12px;"><strong>TDS Estimasi:</strong> ${hasil.tdsEst.toFixed(0)} ppm</div>
      </div>
      
      <div style="background:#f5f9f5; border-radius:16px; padding:12px; margin-top:16px;">
        <strong><i class="fas fa-microscope"></i> Unsur Sekunder:</strong><br>
        Sulfur (S): ${Math.round(hasil.s_ppm)} ppm | Magnesium (MgO): ${Math.round(hasil.mg_ppm)} ppm | Kalsium (CaO): ${Math.round(hasil.ca_ppm)} ppm
      </div>
      
      <div class="info-banner" style="margin-top:16px;">
        <i class="fas fa-chart-line"></i> <strong>Target PPM Ideal:</strong> N ${rekom.n[0]}-${rekom.n[1]} | P ${rekom.p[0]}-${rekom.p[1]} | K ${rekom.k[0]}-${rekom.k[1]}
      </div>
    </div>
  `;
  
  const resultContainer = document.getElementById("resultContainer");
  if (resultContainer) resultContainer.innerHTML = resultHTML;
  
  // Update JSON export data
  window._currentExportData = {
    volumeAir: vol,
    faseTanaman: fase,
    preset: document.getElementById("presetSelect")?.value || "custom",
    bahan: BAHAN.map((b, i) => ({ nama: b.nama, gram: currentGramValues[i] })),
    hasilPerhitungan: { n_ppm: Math.round(n_ppm), p_ppm: Math.round(p_ppm), k_ppm: Math.round(k_ppm), ec: ecValue, tds: hasil.tdsEst, totalGram: hasil.gramTotal }
  };
  
  const jsonArea = document.getElementById("jsonViewArea");
  if (jsonArea) jsonArea.value = JSON.stringify(window._currentExportData, null, 2);
}

function applyPreset(presetKey) {
  const preset = dynamicPresets[presetKey];
  if (preset && preset.values) {
    currentGramValues = [...preset.values];
    document.querySelectorAll('.gram-input').forEach(inp => {
      const idx = parseInt(inp.dataset.idx);
      inp.value = currentGramValues[idx];
    });
    const descPanel = document.getElementById("presetDescPanel");
    if (descPanel) {
      descPanel.innerHTML = `<i class="fas fa-check-circle"></i> ✅ ${preset.description}`;
      setTimeout(() => {
        if (descPanel) descPanel.innerHTML = `<i class="fas fa-lightbulb"></i> Pilih preset untuk memuat formula dari pakar`;
      }, 3000);
    }
    renderResult();
  }
}

function resetForm() {
  currentGramValues = new Array(7).fill(0);
  currentVolume = 1;
  currentFase = "semai";
  document.querySelectorAll('.gram-input').forEach(inp => inp.value = 0);
  const volumeInput = document.getElementById("volumeInput");
  if (volumeInput) volumeInput.value = 1;
  const faseSelect = document.getElementById("faseSelect");
  if (faseSelect) faseSelect.value = "semai";
  const presetSelect = document.getElementById("presetSelect");
  if (presetSelect) presetSelect.value = "custom";
  renderResult();
}

// ============================================
// IMPORT / EXPORT FUNCTIONS
// ============================================
function exportPresets() {
  const dataStr = JSON.stringify(dynamicPresets, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'abmix_presets.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importPresets(file) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const imported = JSON.parse(ev.target.result);
      for (let key in imported) {
        if (imported[key] && imported[key].values && Array.isArray(imported[key].values)) {
          dynamicPresets[key] = imported[key];
        }
      }
      renderPresetOptions();
      alert("Preset berhasil diimpor!");
    } catch (err) {
      alert("Gagal mengimpor preset: format JSON tidak valid");
    }
  };
  reader.readAsText(file);
}

function exportResult() {
  if (!window._currentExportData) {
    alert("Silakan hitung terlebih dahulu");
    return;
  }
  const dataStr = JSON.stringify(window._currentExportData, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'abmix_result.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importResult(file) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (data.bahan && Array.isArray(data.bahan)) {
        data.bahan.forEach((b, idx) => {
          if (idx < BAHAN.length && typeof b.gram === 'number') {
            currentGramValues[idx] = b.gram;
            const inp = document.querySelector(`.gram-input[data-idx="${idx}"]`);
            if (inp) inp.value = b.gram;
          }
        });
        if (data.volumeAir) {
          currentVolume = data.volumeAir;
          const volInput = document.getElementById("volumeInput");
          if (volInput) volInput.value = data.volumeAir;
        }
        if (data.faseTanaman) {
          currentFase = data.faseTanaman;
          const faseSelect = document.getElementById("faseSelect");
          if (faseSelect) faseSelect.value = data.faseTanaman;
        }
        renderResult();
        alert("Data hasil berhasil diimpor!");
      } else {
        alert("Format file tidak sesuai");
      }
    } catch (err) {
      alert("Gagal membaca file");
    }
  };
  reader.readAsText(file);
}

function copyJSON() {
  const textarea = document.getElementById("jsonViewArea");
  if (textarea) {
    textarea.select();
    document.execCommand("copy");
    alert("JSON disalin ke clipboard!");
  }
}

// ============================================
// EVENT LISTENERS
// ============================================
function bindEvents() {
  const volumeInput = document.getElementById("volumeInput");
  if (volumeInput) volumeInput.addEventListener("input", () => renderResult());
  
  const faseSelect = document.getElementById("faseSelect");
  if (faseSelect) {
    faseSelect.addEventListener("change", (e) => {
      currentFase = e.target.value;
      renderResult();
    });
  }
  
  const presetSelect = document.getElementById("presetSelect");
  if (presetSelect) {
    presetSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val !== "custom") applyPreset(val);
    });
  }
  
  const btnHitung = document.getElementById("btnHitung");
  if (btnHitung) btnHitung.addEventListener("click", () => renderResult());
  
  const btnReset = document.getElementById("btnReset");
  if (btnReset) btnReset.addEventListener("click", resetForm);
  
  const exportPresetBtn = document.getElementById("exportPresetBtn");
  if (exportPresetBtn) exportPresetBtn.addEventListener("click", exportPresets);
  
  const importPresetTrigger = document.getElementById("importPresetTrigger");
  const importPresetFile = document.getElementById("importPresetFile");
  if (importPresetTrigger && importPresetFile) {
    importPresetTrigger.addEventListener("click", () => importPresetFile.click());
    importPresetFile.addEventListener("change", (e) => {
      if (e.target.files[0]) importPresets(e.target.files[0]);
      e.target.value = "";
    });
  }
  
  const exportResultBtn = document.getElementById("exportResultBtn");
  if (exportResultBtn) exportResultBtn.addEventListener("click", exportResult);
  
  const importResultTrigger = document.getElementById("importResultTrigger");
  const importResultFile = document.getElementById("importResultFile");
  if (importResultTrigger && importResultFile) {
    importResultTrigger.addEventListener("click", () => importResultFile.click());
    importResultFile.addEventListener("change", (e) => {
      if (e.target.files[0]) importResult(e.target.files[0]);
      e.target.value = "";
    });
  }
  
  const copyJsonBtn = document.getElementById("copyJsonBtn");
  if (copyJsonBtn) copyJsonBtn.addEventListener("click", copyJSON);
  
  // Mode toggle button
  const modeToggleBtn = document.getElementById("modeToggleBtn");
  if (modeToggleBtn) {
    modeToggleBtn.addEventListener("click", toggleMode);
  }
  
  // Window resize listener for auto mode
  window.addEventListener('resize', () => {
    if (autoModeEnabled) {
      detectAndApplyMode();
    }
  });
}

// ============================================
// INITIALIZATION
// ============================================
function init() {
  // Load saved preference
  const savedAutoMode = localStorage.getItem('abmix_auto_mode');
  if (savedAutoMode !== null) {
    autoModeEnabled = savedAutoMode === 'true';
  }
  
  renderTables();
  renderFaseOptions();
  renderPresetOptions();
  bindEvents();
  
  // Initial mode detection
  if (autoModeEnabled) {
    detectAndApplyMode();
  } else {
    // Manual mode - restore last manual setting or default to desktop
    const width = window.innerWidth;
    const isMobile = width <= currentBreakpoint;
    if (isMobile) {
      document.body.classList.add('manual-mobile');
      updateModeIndicator('mobile', false);
    } else {
      document.body.classList.add('manual-desktop');
      updateModeIndicator('desktop', false);
    }
  }
  
  renderResult();
}

// Start the application
document.addEventListener("DOMContentLoaded", init);