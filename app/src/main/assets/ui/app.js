(function () {
  'use strict';

  const Cleo = window.CleoEngine;

  const TEMPLATES = [
    {
      id: 'tpl_spawn_car',
      title: 'Generador de vehículos',
      format: 'csa',
      fileName: 'spawn_infernus.csa',
      description: 'Carga cualquier modelo de auto o moto y lo coloca frente a CJ.',
      preview: `0247: load_model #INFERNUS\n00A5: $CAR = create_car #INFERNUS at ...`,
      code: `{$CLEO .csa}\n0000: NOP\n03A4: thread 'INFERN'\n\n:SPAWN_CAR\n0001: wait 250 ms\n0247: load_model #INFERNUS\n038B: load_requested_models\n00A5: $CAR = create_car #INFERNUS at 2491.0 -1668.0 13.3\n01C3: remove_references_to_car $CAR\n0A93: end_custom_thread`
    },
    {
      id: 'tpl_tp_menu',
      title: 'Teletransporte por menú',
      format: 'csi',
      fileName: 'tp_grove.csi',
      description: 'Script invocable desde el menú táctil para mover a CJ a coordenadas fijas.',
      preview: `00A1: put_actor $PLAYER_ACTOR at 2495.0 -1688.0 13.5\n0A93: end_custom_thread`,
      code: `{$CLEO .csi}\n0000: NOP\n03A4: thread 'TPGROV'\n00A1: put_actor $PLAYER_ACTOR at 2495.0 -1688.0 13.5\n0ACD: show_text_highpriority "Teletransportado a Grove Street" time 2000\n0A93: end_custom_thread`
    },
    {
      id: 'tpl_godmode',
      title: 'Inmunidad total de CJ',
      format: 'csa',
      fileName: 'godmode_cj.csa',
      description: 'Activa protección contra balas, fuego, explosiones y caídas al cargar partida.',
      preview: `02AB: set_actor $PLAYER_ACTOR immunities BP 1 FP 1 EP 1 CP 1 MP 1\n0223: set_actor $PLAYER_ACTOR health_to 1000`,
      code: `{$CLEO .csa}\n0000: NOP\n03A4: thread 'GODCJ'\n\n:LOOP_GOD\n0001: wait 100 ms\n00D6: if\n0256: player $PLAYER_CHAR defined\n004D: jump_if_false @LOOP_GOD\n02AB: set_actor $PLAYER_ACTOR immunities BP 1 FP 1 EP 1 CP 1 MP 1\n0223: set_actor $PLAYER_ACTOR health_to 1000\n0002: jump @LOOP_GOD`
    },
    {
      id: 'tpl_nitro',
      title: 'Nitro infinito en vehículos',
      format: 'csa',
      fileName: 'nitro_infinito.csa',
      description: 'Detecta cuando CJ conduce y recarga nitro automáticamente además de reparar el coche.',
      preview: `03C0: $CAR = actor $PLAYER_ACTOR car\n09E9: give_car $CAR nitro 2`,
      code: `{$CLEO .csa}\n0000: NOP\n03A4: thread 'NITRO'\n\n:NITRO_LOOP\n0001: wait 150 ms\n00D6: if\n00DF: actor $PLAYER_ACTOR driving\n004D: jump_if_false @NITRO_LOOP\n03C0: $CAR = actor $PLAYER_ACTOR car\n09E9: give_car $CAR nitro 2\n0A30: repair_car $CAR\n0002: jump @NITRO_LOOP`
    },
    {
      id: 'tpl_weapons',
      title: 'Pack de armas y vida',
      format: 'csi',
      fileName: 'armas_pack.csi',
      description: 'Script .csi para el menú táctil que equipa armas, armadura y salud completa.',
      preview: `01B2: give_actor $PLAYER_ACTOR weapon 24 ammo 250\n035F: actor $PLAYER_ACTOR armour += 100`,
      code: `{$CLEO .csi}\n0000: NOP\n03A4: thread 'ARMAS'\n0247: load_model #DESERT_EAGLE\n0247: load_model #M4\n038B: load_requested_models\n01B2: give_actor $PLAYER_ACTOR weapon 24 ammo 250\n01B2: give_actor $PLAYER_ACTOR weapon 31 ammo 500\n0223: set_actor $PLAYER_ACTOR health_to 150\n035F: actor $PLAYER_ACTOR armour += 100\n0249: release_model #DESERT_EAGLE\n0249: release_model #M4\n0ACD: show_text_highpriority "Armas y armadura equipadas" time 2000\n0A93: end_custom_thread`
    }
  ];

  const QUICK_OPCODES = [
    { label: '{$CLEO .csa}', insert: '{$CLEO .csa}\n0000: NOP\n' },
    { label: '{$CLEO .csi}', insert: '{$CLEO .csi}\n0000: NOP\n' },
    { label: '0001: wait', insert: '0001: wait 250 ms' },
    { label: '03A4: thread', insert: "03A4: thread 'MYMOD'" },
    { label: '$PLAYER_ACTOR', insert: '$PLAYER_ACTOR' },
    { label: '0247: load_model', insert: '0247: load_model #INFERNUS' },
    { label: '038B: load_requested_models', insert: '038B: load_requested_models' },
    { label: '00A5: create_car', insert: '00A5: $CAR = create_car #INFERNUS at 2491.0 -1668.0 13.3' },
    { label: '00A1: put_actor', insert: '00A1: put_actor $PLAYER_ACTOR at 2495.0 -1688.0 13.5' },
    { label: '02AB: immunities', insert: '02AB: set_actor $PLAYER_ACTOR immunities BP 1 FP 1 EP 1 CP 1 MP 1' },
    { label: 'if ... then', insert: 'if 0@ == 1\nthen\n  0001: wait 100 ms\nend' },
    { label: 'while', insert: 'while true\n  wait 100\nend' },
    { label: 'for', insert: 'for 0@ = 1 to 10\n  wait 50\nend' },
    { label: 'function', insert: 'function MiFunc(a: Int)\n  a += 1\n  ret a\nend' },
    { label: 'jf @LOOP', insert: 'jf @LOOP' },
    { label: 'jump @LOOP', insert: 'jump @LOOP' },
    { label: '0A93: end_custom_thread', insert: '0A93: end_custom_thread' }
  ];

  const SANNY_KEYWORDS = new Set([
    'nop', 'wait', 'jump', 'goto', 'jf', 'else_jump', 'jump_if_false', 'gosub',
    'return', 'if', 'then', 'else', 'end', 'while', 'repeat', 'until', 'for',
    'to', 'downto', 'step', 'break', 'continue', 'const', 'var', 'hex',
    'function', 'ret',
    'not', 'and', 'or', 'xor', 'true', 'false', 'int', 'float', 'string', 'str',
    'thread', 'script_name', 'load_model', 'request_model', 'release_model',
    'load_requested_models', 'create_car', 'create_actor_pedtype', 'destroy_car',
    'destroy_actor', 'put_actor', 'put_actor_in_car', 'set_actor', 'set_car',
    'set_player', 'give_actor', 'give_car', 'repair_car', 'freeze_actor',
    'freeze_car', 'clear_actor', 'store_actor', 'store_coords_to', 'play_sound',
    'set_gamespeed', 'force_weather', 'force_weather_now', 'set_time_of_day',
    'fade', 'set_wasted_busted_check', 'enable_text_draw', 'end_custom_thread',
    'create_custom_thread', 'terminate_this_script', 'show_text_highpriority',
    'show_text_box', 'show_formatted_text_box', 'show_formatted_styled_text',
    'show_formatted_text_lowpriority', 'show_formatted_text_highpriority',
    'string_format', 'print_help_string', 'test_cheat', 'key_pressed',
    'cleo_call', 'cleo_return', 'cleo_shared_var', 'allocate_memory',
    'free_memory', 'read_memory', 'write_memory', 'call_function',
    'touch_point', 'widget', 'pressed', 'released', 'player', 'actor', 'car',
    'model', 'defined', 'driving', 'wrecked', 'available', 'immunities',
    'health', 'health_to', 'armour', 'money', 'wanted_level', 'wanted_level_to',
    'min_wanted_level_to', 'z_angle', 'z_angle_to', 'max_speed_to',
    'forward_speed', 'speed', 'can_move', 'ground_z_at',
    'random_int_in_ranges', 'random_float_in_ranges', 'remove_references_to_car',
    'remove_references_to_actor', 'label', 'offset', 'size', 'virtual_protect',
    'format', 'at', 'ms', 'time', 'switch', 'case', 'default', 'inc', 'dec',
    'return_true', 'return_false'
  ]);
  let DYNAMIC_SANNY_KEYWORDS = new Set(SANNY_KEYWORDS);

  const state = {
    theme: 'light',
    hasApiKey: false,
    isAiFixing: false,
    isSblSyncing: false,
    pendingAiFixAfterKey: false,
    activeTab: 'editor',
    editorSubMode: 'code',
    projects: [],
    openTabs: [],
    activeTabId: null,
    filesFilter: 'all',
    selectedFileId: null
  };

  const dom = {
    html: document.documentElement,
    btnSblGithub: document.getElementById('btn-sbl-github'),
    sblSyncDot: document.getElementById('sbl-sync-dot'),
    btnApiKey: document.getElementById('btn-api-key'),
    apiKeyDot: document.getElementById('api-key-dot'),
    themeToggle: document.getElementById('btn-theme-toggle'),
    navItems: Array.from(document.querySelectorAll('.nav-item')),
    views: {
      editor: document.getElementById('view-editor'),
      files: document.getElementById('view-files'),
      templates: document.getElementById('view-templates')
    },
    editorEmptyGate: document.getElementById('editor-empty-gate'),
    editorActiveShell: document.getElementById('editor-active-shell'),
    btnEditorGateNew: document.getElementById('btn-editor-gate-new'),
    btnEditorGateOpen: document.getElementById('btn-editor-gate-open'),
    btnEditorGateTpl: document.getElementById('btn-editor-gate-tpl'),
    btnEditorNewTab: document.getElementById('btn-editor-new-tab'),
    segCode: document.getElementById('seg-code'),
    segInspect: document.getElementById('seg-inspect'),
    editorCodePane: document.getElementById('editor-code-pane'),
    editorInspectPane: document.getElementById('editor-inspect-pane'),
    openTabsStrip: document.getElementById('open-tabs-strip'),
    activeFormatBadge: document.getElementById('active-format-badge'),
    editorModeLabel: document.getElementById('editor-mode-label'),
    editorLineCount: document.getElementById('editor-line-count'),
    lineNumbers: document.getElementById('line-numbers'),
    codeHighlight: document.getElementById('code-highlight'),
    codeHighlightInner: document.getElementById('code-highlight-inner'),
    codeTextarea: document.getElementById('code-textarea'),
    opcodesChips: document.getElementById('opcodes-chips'),
    btnCompile: document.getElementById('btn-compile'),
    consoleStatusIcon: document.getElementById('console-status-icon'),
    consoleErrorPill: document.getElementById('console-error-pill'),
    consoleBody: document.getElementById('console-body'),
    inspectorFilename: document.getElementById('inspector-filename'),
    inspectorStats: document.getElementById('inspector-stats'),
    inspectorHexRows: document.getElementById('inspector-hex-rows'),
    btnInspectorExport: document.getElementById('btn-inspector-export'),
    btnImportDevice: document.getElementById('btn-import-device'),
    btnNewFile: document.getElementById('btn-new-file'),
    filesFilterBar: document.getElementById('files-filter-bar'),
    filesEmptyCard: document.getElementById('files-empty-card'),
    btnEmptyImport: document.getElementById('btn-empty-import'),
    btnEmptyNew: document.getElementById('btn-empty-new'),
    filesList: document.getElementById('files-list'),
    filesPreviewCard: document.getElementById('files-preview-card'),
    filesPreviewTitle: document.getElementById('files-preview-title'),
    filesPreviewBadge: document.getElementById('files-preview-badge'),
    filesPreviewCode: document.getElementById('files-preview-code'),
    btnFilesEdit: document.getElementById('btn-files-edit'),
    btnFilesExport: document.getElementById('btn-files-export'),
    btnFilesDelete: document.getElementById('btn-files-delete'),
    templatesList: document.getElementById('templates-list'),
    modalNewFile: document.getElementById('modal-new-file'),
    newFileName: document.getElementById('new-file-name'),
    newFileDesc: document.getElementById('new-file-desc'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    btnModalCreate: document.getElementById('btn-modal-create'),
    modalApiKey: document.getElementById('modal-api-key'),
    apiKeyInput: document.getElementById('api-key-input'),
    apiKeyErrorBanner: document.getElementById('api-key-error-banner'),
    btnToggleKeyVis: document.getElementById('btn-toggle-key-vis'),
    btnKeyClear: document.getElementById('btn-key-clear'),
    btnKeyCancel: document.getElementById('btn-key-cancel'),
    btnKeySave: document.getElementById('btn-key-save'),
    modalSblGithub: document.getElementById('modal-sbl-github'),
    sblErrorBanner: document.getElementById('sbl-error-banner'),
    sblStatusSummary: document.getElementById('sbl-status-summary'),
    sblSyncDate: document.getElementById('sbl-sync-date'),
    btnSblClear: document.getElementById('btn-sbl-clear'),
    btnSblCancel: document.getElementById('btn-sbl-cancel'),
    btnSblSync: document.getElementById('btn-sbl-sync'),
    toastBanner: document.getElementById('toast-banner')
  };

  let toastTimer = null;

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function bytesToBase64(uint8) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < uint8.length; i += chunk) {
      bin += String.fromCharCode.apply(null, uint8.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  function highlightCleoLine(line) {
    if (!line) return '';
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith(';')) {
      return '<span class="tok-comment">' + escapeHtml(line) + '</span>';
    }
    if (/^\s*\{\$/.test(line)) {
      return '<span class="tok-dir">' + escapeHtml(line) + '</span>';
    }
    if (/^\s*:[A-Za-z0-9_]+\s*$/.test(line)) {
      return '<span class="tok-label">' + escapeHtml(line) + '</span>';
    }

    const tokenRegex = /('[^']*'|"[^"]*"|\{(?!\$)[^}]*\}|\b(?:not\s+)?[0-9A-Fa-f]{4}:|#[A-Za-z0-9_]+|@[A-Za-z0-9_]+|[svSV]?\$[A-Za-z0-9_]+(?:\([^)]+\))?|\b\d+@[svSV]?(?:\([^)]+\))?|\b-?0x[0-9A-Fa-f]+\b|\b-?\d+\.\d+\b|\b-?\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z0-9_]+\b|\b[A-Za-z_][A-Za-z0-9_]*\b|\/\/.*$|;.*$)/g;
    let out = '';
    let lastIdx = 0;
    let match;
    while ((match = tokenRegex.exec(line)) !== null) {
      if (match.index > lastIdx) {
        out += escapeHtml(line.slice(lastIdx, match.index));
      }
      const tok = match[0];
      let cls = '';
      if (tok.startsWith('//') || tok.startsWith(';') || (tok.startsWith('{') && !tok.startsWith('{$'))) cls = 'tok-comment';
      else if (tok.startsWith("'") || tok.startsWith('"')) cls = 'tok-str';
      else if (tok.endsWith(':')) cls = 'tok-opcode';
      else if (tok.startsWith('#')) cls = 'tok-model';
      else if (tok.startsWith('@')) cls = 'tok-label';
      else if (tok.startsWith('$') || /^[svSV]\$/i.test(tok) || /^\d+@/.test(tok)) cls = 'tok-var';
      else if (/^-?(?:0x|\d)/i.test(tok)) cls = 'tok-num';
      else if (tok.includes('.') || DYNAMIC_SANNY_KEYWORDS.has(tok.toLowerCase())) cls = 'tok-sanny';

      if (cls) {
        out += '<span class="' + cls + '">' + escapeHtml(tok) + '</span>';
      } else {
        out += escapeHtml(tok);
      }
      lastIdx = tokenRegex.lastIndex;
    }
    if (lastIdx < line.length) {
      out += escapeHtml(line.slice(lastIdx));
    }
    return out;
  }

  function highlightCleoSource(code) {
    const lines = code.split('\n');
    let inSlashStar = false;
    let inCurly = false;
    return lines
      .map((line) => {
        if (inSlashStar) {
          const endIdx = line.indexOf('*/');
          if (endIdx === -1) {
            return '<span class="tok-comment">' + escapeHtml(line) + '</span>';
          }
          inSlashStar = false;
          const head = line.slice(0, endIdx + 2);
          const rest = line.slice(endIdx + 2);
          return '<span class="tok-comment">' + escapeHtml(head) + '</span>' + highlightCleoLine(rest);
        }
        if (inCurly) {
          const endIdx = line.indexOf('}');
          if (endIdx === -1) {
            return '<span class="tok-comment">' + escapeHtml(line) + '</span>';
          }
          inCurly = false;
          const head = line.slice(0, endIdx + 1);
          const rest = line.slice(endIdx + 1);
          return '<span class="tok-comment">' + escapeHtml(head) + '</span>' + highlightCleoLine(rest);
        }
        const trimmed = line.trim();
        if (trimmed.startsWith('/*') && !trimmed.includes('*/')) {
          inSlashStar = true;
          return '<span class="tok-comment">' + escapeHtml(line) + '</span>';
        }
        if (trimmed.startsWith('{') && !trimmed.startsWith('{$') && !trimmed.includes('}')) {
          inCurly = true;
          return '<span class="tok-comment">' + escapeHtml(line) + '</span>';
        }
        return highlightCleoLine(line);
      })
      .join('\n');
  }

  function detectFormatFromCode(code, fallbackFormat) {
    const defaultFmt = fallbackFormat === 'csi' ? 'csi' : fallbackFormat === 'txt' ? 'txt' : 'csa';
    if (!code) return defaultFmt;
    const cleaned = code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\{(?!\$)[\s\S]*?\}/g, '')
      .replace(/(?:\/\/|;).*$/gm, '');
    const m = /\{\$CLEO(?:\s+\.(csa|csi|cs))?\}/i.exec(cleaned);
    if (m) {
      if (m[1] && m[1].toLowerCase() === 'csi') return 'csi';
      return 'csa';
    }
    return defaultFmt;
  }

  function syncTabFormatFromSource(tab) {
    if (!tab) return;
    const fallback = tab.wasCompiled ? (tab.format === 'csi' ? 'csi' : 'csa') : 'txt';
    const detected = detectFormatFromCode(tab.sourceCode, fallback);
    if (tab.format !== detected) {
      tab.format = detected;
      tab.fileName = tab.fileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + detected;
    }
  }

  function getActiveTab() {
    return state.openTabs.find((t) => t.id === state.activeTabId) || state.openTabs[0] || null;
  }

  function computeRealProjectMetrics(project) {
    const isTxt = project.format === 'txt' || /\.txt$/i.test(project.fileName || '');
    const detectedFormat = detectFormatFromCode(project.sourceCode, isTxt ? 'txt' : project.format);
    const compileFallback = detectedFormat === 'csi' ? 'csi' : 'csa';
    if (project.byteSize > 0 && project.compiledBase64 && project.format === detectedFormat) {
      return project;
    }
    if (detectedFormat === 'txt' && !project.sourceCode.trim()) {
      return project;
    }
    const res = Cleo.compileCleoScript(project.sourceCode, compileFallback);
    if (res.success) {
      const normalizedFileName = project.fileName
        ? project.fileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + res.format
        : `mod.${res.format}`;
      return {
        ...project,
        format: res.format,
        fileName: normalizedFileName,
        compiledBase64: bytesToBase64(res.bytes),
        byteSize: res.byteLength
      };
    }
    const normalizedFileName = project.fileName
      ? project.fileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + detectedFormat
      : `mod.${detectedFormat}`;
    return { ...project, format: detectedFormat, fileName: normalizedFileName };
  }

  function updateApiKeyIndicator() {
    dom.apiKeyDot.classList.toggle('configured', state.hasApiKey);
  }

  function rebuildDynamicKeywords() {
    const merged = new Set(SANNY_KEYWORDS);
    if (Cleo.getCatalogKeywords) {
      const extra = Cleo.getCatalogKeywords();
      for (let i = 0; i < extra.length; i++) {
        merged.add(extra[i]);
      }
    }
    DYNAMIC_SANNY_KEYWORDS = merged;
  }

  function updateCatalogStatusUi() {
    if (!Cleo.getCatalogStats) return;
    const stats = Cleo.getCatalogStats();
    dom.sblSyncDot.classList.toggle('configured', Boolean(stats.synced));
    dom.editorModeLabel.textContent = stats.synced
      ? `Sanny Library · ${stats.commandCount} opcodes`
      : `Motor CLEO · ${stats.commandCount} opcodes`;

    if (dom.sblStatusSummary) {
      dom.sblStatusSummary.textContent = stats.synced
        ? `GitHub activo (${stats.commandCount} opcodes)`
        : `Motor integrado (${stats.commandCount} opcodes)`;
    }
    if (dom.sblSyncDate) {
      dom.sblSyncDate.textContent = stats.synced && stats.syncedAt
        ? new Date(stats.syncedAt).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })
        : 'Nunca';
    }
    if (dom.btnSblClear) {
      dom.btnSblClear.classList.toggle('hidden', !stats.synced);
    }
    if (dom.btnSblSync) {
      dom.btnSblSync.disabled = state.isSblSyncing;
      dom.btnSblSync.textContent = state.isSblSyncing ? 'Sincronizando...' : 'Sincronizar GitHub';
    }
  }

  function applyTheme(theme, persist) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    dom.html.setAttribute('data-theme', state.theme);
    if (persist && window.AndroidBridge && window.AndroidBridge.setTheme) {
      window.AndroidBridge.setTheme(state.theme);
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    dom.navItems.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    Object.keys(dom.views).forEach((key) => {
      dom.views[key].classList.toggle('active', key === tabName);
    });
    if (tabName === 'files') {
      renderFilesView();
    } else if (tabName === 'templates') {
      renderTemplates();
    } else if (tabName === 'editor') {
      syncEditorToActiveTab();
    }
  }

  function setEditorSubMode(mode) {
    state.editorSubMode = mode;
    dom.segCode.classList.toggle('active', mode === 'code');
    dom.segInspect.classList.toggle('active', mode === 'inspect');
    dom.segCode.setAttribute('aria-selected', mode === 'code' ? 'true' : 'false');
    dom.segInspect.setAttribute('aria-selected', mode === 'inspect' ? 'true' : 'false');
    dom.editorCodePane.classList.toggle('hidden', mode !== 'code');
    dom.editorInspectPane.classList.toggle('hidden', mode !== 'inspect');
    if (mode === 'inspect') {
      renderBinaryInspector();
    }
  }

  function renderOpenTabs() {
    dom.openTabsStrip.innerHTML = '';
    state.openTabs.forEach((tab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'file-tab-pill' + (tab.id === state.activeTabId ? ' active' : '');
      const label = document.createElement('span');
      label.textContent = tab.fileName + (tab.dirty ? ' •' : '');
      btn.appendChild(label);

      const closeSpan = document.createElement('span');
      closeSpan.className = 'file-tab-close';
      closeSpan.textContent = '×';
      closeSpan.title = 'Cerrar pestaña';
      closeSpan.addEventListener('click', (e) => {
        e.stopPropagation();
        closeOpenTab(tab.id);
      });
      btn.appendChild(closeSpan);

      btn.addEventListener('click', () => {
        state.activeTabId = tab.id;
        syncEditorToActiveTab();
      });
      dom.openTabsStrip.appendChild(btn);
    });

    const active = getActiveTab();
    if (active) {
      dom.activeFormatBadge.textContent = '.' + active.format.toUpperCase();
    }
  }

  function closeOpenTab(tabId) {
    const idx = state.openTabs.findIndex((t) => t.id === tabId);
    if (idx === -1) return;
    state.openTabs.splice(idx, 1);
    if (state.openTabs.length === 0) {
      state.activeTabId = null;
      state.editorSubMode = 'code';
    } else if (state.activeTabId === tabId) {
      const next = state.openTabs[Math.max(0, idx - 1)];
      state.activeTabId = next ? next.id : null;
    }
    syncEditorToActiveTab();
  }

  function openProjectInEditor(project, autoCompile) {
    const existing = state.openTabs.find((t) => t.id === project.id);
    if (existing) {
      state.activeTabId = existing.id;
    } else {
      state.openTabs.push({
        id: project.id,
        fileName: project.fileName,
        format: project.format,
        description: project.description || '',
        sourceCode: project.sourceCode,
        wasCompiled: project.format === 'csa' || project.format === 'csi',
        dirty: false,
        lastCompileResult: null
      });
      state.activeTabId = project.id;
    }
    if (autoCompile) {
      runCompile(true);
    }
    switchTab('editor');
    setEditorSubMode('code');
  }

  function updateCodeVisuals(code) {
    const lines = code.split('\n');
    const count = lines.length;
    dom.editorLineCount.textContent = count + (count === 1 ? ' línea' : ' líneas');

    let nums = '';
    for (let i = 1; i <= count; i++) {
      nums += (i < 10 ? '0' + i : String(i)) + (i < count ? '\n' : '');
    }
    dom.lineNumbers.textContent = nums;
    dom.codeHighlightInner.innerHTML = code ? highlightCleoSource(code) + (code.endsWith('\n') ? ' ' : '') : '';
  }

  function syncEditorToActiveTab() {
    const hasOpenTabs = state.openTabs.length > 0;
    dom.editorEmptyGate.classList.toggle('hidden', hasOpenTabs);
    dom.editorActiveShell.classList.toggle('hidden', !hasOpenTabs);

    renderOpenTabs();
    if (!hasOpenTabs) {
      state.activeTabId = null;
      state.editorSubMode = 'code';
      dom.codeTextarea.value = '';
      updateCodeVisuals('');
      return;
    }

    const active = getActiveTab();
    if (!active) return;

    syncTabFormatFromSource(active);
    renderOpenTabs();

    if (dom.codeTextarea.value !== active.sourceCode) {
      dom.codeTextarea.value = active.sourceCode;
    }
    updateCodeVisuals(active.sourceCode);

    if (!active.lastCompileResult && active.sourceCode.trim()) {
      const initialFallback = active.format === 'csi' ? 'csi' : 'csa';
      active.lastCompileResult = Cleo.compileCleoScript(active.sourceCode, initialFallback);
    }
    renderConsole(active.lastCompileResult, active);
    if (state.editorSubMode === 'inspect') {
      renderBinaryInspector();
    }
  }

  function persistCompiledProject(active, res) {
    const existing = state.projects.find((p) => p.id === active.id);
    const projectToSave = {
      id: active.id,
      fileName: active.fileName,
      format: res.format,
      description: (existing && existing.description) || active.description || `Script .${res.format.toUpperCase()} compilado en CLEO Studio`,
      sourceCode: active.sourceCode,
      compiledBase64: bytesToBase64(res.bytes),
      byteSize: res.byteLength,
      updatedAt: Date.now()
    };

    const idx = state.projects.findIndex((p) => p.id === active.id);
    if (idx >= 0) {
      state.projects[idx] = projectToSave;
    } else {
      state.projects.unshift(projectToSave);
    }
    if (window.AndroidBridge && window.AndroidBridge.saveProject) {
      window.AndroidBridge.saveProject(JSON.stringify(projectToSave));
    }
  }

  function runCompile(silent) {
    const active = getActiveTab();
    if (!active) return;
    active.sourceCode = dom.codeTextarea.value;
    if (!active.sourceCode.trim()) {
      if (!silent) {
        window.showToast('Escribe código CLEO antes de compilar.', true);
      }
      return;
    }
    const detectedFmt = detectFormatFromCode(active.sourceCode, active.wasCompiled ? active.format : 'txt');
    const compileFallback = detectedFmt === 'csi' ? 'csi' : 'csa';
    const res = Cleo.compileCleoScript(active.sourceCode, compileFallback);
    active.lastCompileResult = res;
    if (res.success) {
      active.wasCompiled = true;
      active.format = res.format;
      active.fileName = active.fileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + res.format;
      active.dirty = false;
      persistCompiledProject(active, res);
      renderOpenTabs();
      if (!silent) {
        window.showToast(`Compilado como .${res.format} y guardado: ${Cleo.formatBytesSize(res.byteLength)} (${res.compileTimeMs} ms)`, false);
      }
    } else {
      syncTabFormatFromSource(active);
      renderOpenTabs();
      if (!silent) {
        window.showToast(`Error de compilación (${res.errors.length}) · No guardado`, true);
      }
    }
    renderConsole(res, active);
    if (state.editorSubMode === 'inspect') {
      renderBinaryInspector();
    }
  }

  function renderConsole(res, activeTab) {
    if (!res) {
      dom.consoleStatusIcon.className = 'console-icon ok';
      dom.consoleStatusIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="9 12.5 11.2 14.7 15.5 9.8"></polyline></svg>`;
      dom.consoleErrorPill.className = 'status-pill ok';
      dom.consoleErrorPill.textContent = 'Listo';
      const isTxt = activeTab && activeTab.format === 'txt';
      dom.consoleBody.innerHTML = isTxt
        ? `<div>&gt; Archivo .txt listo. Escribe o pega tu código CLEO: detectará .csa/.csi automáticamente y se guardará al compilar sin errores.</div>`
        : `<div>&gt; Editor listo. Escribe código CLEO (XXXX: o Sanny Builder) y pulsa Compilar mod.</div>`;
      return;
    }

    if (res.success) {
      dom.consoleStatusIcon.className = 'console-icon ok';
      dom.consoleStatusIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="9 12.5 11.2 14.7 15.5 9.8"></polyline></svg>`;
      dom.consoleErrorPill.className = 'status-pill ok';
      dom.consoleErrorPill.textContent = '0 errores';

      const sizeText = Cleo.formatBytesSize(res.byteLength);
      dom.consoleBody.innerHTML = `
        <div>&gt; Compilador CLEO v3.2 Android · ${sizeText} · ${res.compileTimeMs} ms</div>
        <div class="console-success-line">Salida: ${escapeHtml(activeTab.fileName)} (${res.instructionCount} instrucciones, ${res.byteLength} bytes SCM)</div>
        ${res.warnings.length ? `<div style="margin-top:4px;opacity:0.85;">Aviso: ${escapeHtml(res.warnings[0])}</div>` : ''}
        <div class="console-actions">
          <button id="btn-console-export" class="btn-soft-sm" type="button">Descargar .${res.format}</button>
          <button id="btn-console-inspect" class="btn-outline-sm" type="button">Inspeccionar bytes</button>
        </div>
      `;
      document.getElementById('btn-console-export').addEventListener('click', () => {
        exportCompiledBytes(activeTab.fileName, res.bytes);
      });
      document.getElementById('btn-console-inspect').addEventListener('click', () => {
        setEditorSubMode('inspect');
      });
    } else {
      dom.consoleStatusIcon.className = 'console-icon err';
      dom.consoleStatusIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
      dom.consoleErrorPill.className = 'status-pill err';
      dom.consoleErrorPill.textContent = `${res.errors.length} ${res.errors.length === 1 ? 'error' : 'errores'}`;

      dom.consoleBody.innerHTML = `<div>&gt; Compilación detenida (${res.compileTimeMs} ms):</div>`;
      res.errors.forEach((err) => {
        const div = document.createElement('div');
        div.className = 'console-error-item';
        div.textContent = `Línea ${err.line}: ${err.message}`;
        div.addEventListener('click', () => focusLineInEditor(err.line));
        dom.consoleBody.appendChild(div);
      });

      const actionsRow = document.createElement('div');
      actionsRow.className = 'console-actions';
      const aiBtn = document.createElement('button');
      aiBtn.id = 'btn-ai-fix';
      aiBtn.type = 'button';
      aiBtn.className = 'btn-ai-fix';
      aiBtn.disabled = state.isAiFixing;
      aiBtn.innerHTML = state.isAiFixing
        ? `<span>Corrigiendo con IA...</span>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.7L18.5 9l-4.6 1.3L12 15l-1.9-4.7L5.5 9l4.6-1.3L12 3z"></path><path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9L5 17z"></path></svg><span>Arreglar con IA</span>`;
      aiBtn.addEventListener('click', triggerAiFix);
      actionsRow.appendChild(aiBtn);
      dom.consoleBody.appendChild(actionsRow);
    }
  }

  function triggerAiFix() {
    if (state.isAiFixing) return;
    const active = getActiveTab();
    if (!active || !active.lastCompileResult || active.lastCompileResult.success) return;

    if (!window.AndroidBridge || !window.AndroidBridge.fixScriptWithAi) {
      window.showToast('La función de IA requiere la app Android.', true);
      return;
    }

    const hasKey = state.hasApiKey || (window.AndroidBridge.hasApiKey && window.AndroidBridge.hasApiKey());
    if (!hasKey) {
      state.pendingAiFixAfterKey = true;
      openApiKeyModal('');
      return;
    }

    executeAiFixRequest(active);
  }

  function executeAiFixRequest(active) {
    state.isAiFixing = true;
    renderConsole(active.lastCompileResult, active);

    const errorsSummary = active.lastCompileResult.errors
      .map((e) => `Línea ${e.line}: ${e.message}${e.codeLine ? ` [${e.codeLine}]` : ''}`)
      .join('\n');

    window.AndroidBridge.fixScriptWithAi(
      dom.codeTextarea.value,
      errorsSummary,
      active.format === 'csi' ? 'csi' : 'csa'
    );
  }

  function focusLineInEditor(lineNumber) {
    const lines = dom.codeTextarea.value.split('\n');
    const targetIdx = Math.max(0, Math.min(lines.length - 1, lineNumber - 1));
    let charPos = 0;
    for (let i = 0; i < targetIdx; i++) {
      charPos += lines[i].length + 1;
    }
    dom.codeTextarea.focus();
    dom.codeTextarea.setSelectionRange(charPos, charPos + lines[targetIdx].length);
  }

  function renderBinaryInspector() {
    const active = getActiveTab();
    if (!active) return;
    if (!active.sourceCode.trim()) {
      dom.inspectorFilename.textContent = active.fileName;
      dom.inspectorStats.textContent = 'Escribe o carga un script CLEO para ver sus bytes SCM.';
      dom.inspectorHexRows.innerHTML = `<div style="padding:14px;color:var(--text-secondary);">El editor está vacío.</div>`;
      dom.btnInspectorExport.disabled = true;
      return;
    }

    const fallbackFmt = active.format === 'csi' ? 'csi' : 'csa';
    const res = active.lastCompileResult || Cleo.compileCleoScript(active.sourceCode, fallbackFmt);
    active.lastCompileResult = res;
    dom.inspectorFilename.textContent = active.fileName;

    if (!res.success || res.byteLength === 0) {
      dom.inspectorStats.textContent = 'Compila el script sin errores para inspeccionar sus bytes SCM.';
      dom.inspectorHexRows.innerHTML = `<div style="padding:14px;color:var(--text-secondary);">Hay ${res.errors.length} error(es) de compilación pendientes.</div>`;
      dom.btnInspectorExport.disabled = true;
      return;
    }

    dom.btnInspectorExport.disabled = false;
    const dis = Cleo.disassembleCleoBinary(res.bytes, res.format);
    dom.inspectorStats.textContent = `.${res.format.toUpperCase()} · ${res.byteLength} bytes (${Cleo.formatBytesSize(res.byteLength)}) · ${dis.instructionCount} instrucciones SCM`;

    dom.inspectorHexRows.innerHTML = '';
    dis.hexLines.forEach((row) => {
      const el = document.createElement('div');
      el.className = 'hex-row';
      el.innerHTML = `
        <span class="hex-off">${escapeHtml(row.offset)}</span>
        <span class="hex-bytes">${escapeHtml(row.hex)}</span>
        <span class="hex-inst">${escapeHtml(row.instruction)}</span>
      `;
      dom.inspectorHexRows.appendChild(el);
    });
  }

  function renderFilesView() {
    const allCount = state.projects.length;
    const csaCount = state.projects.filter((p) => p.format === 'csa').length;
    const csiCount = state.projects.filter((p) => p.format === 'csi').length;

    const filterButtons = dom.filesFilterBar.querySelectorAll('.seg-btn');
    filterButtons.forEach((btn) => {
      const f = btn.dataset.filter;
      btn.classList.toggle('active', f === state.filesFilter);
      if (f === 'all') btn.textContent = `Todos (${allCount})`;
      if (f === 'csa') btn.textContent = `.CSA (${csaCount})`;
      if (f === 'csi') btn.textContent = `.CSI (${csiCount})`;
    });

    const filtered = state.projects.filter((p) =>
      state.filesFilter === 'all' ? true : p.format === state.filesFilter
    );

    if (!filtered.some((p) => p.id === state.selectedFileId)) {
      state.selectedFileId = filtered[0] ? filtered[0].id : null;
    }

    dom.filesList.innerHTML = '';

    if (allCount === 0) {
      dom.filesEmptyCard.classList.remove('hidden');
      dom.filesPreviewCard.classList.add('hidden');
      return;
    }

    dom.filesEmptyCard.classList.add('hidden');

    if (filtered.length === 0) {
      const emptyFilter = document.createElement('div');
      emptyFilter.className = 'file-card';
      emptyFilter.innerHTML = `<p class="file-card-desc" style="margin:0;">No hay archivos .${state.filesFilter.toUpperCase()} guardados todavía.</p>`;
      dom.filesList.appendChild(emptyFilter);
      dom.filesPreviewCard.classList.add('hidden');
      return;
    }

    filtered.forEach((proj) => {
      const card = document.createElement('div');
      card.className = 'file-card' + (proj.id === state.selectedFileId ? ' selected' : '');
      const sizeStr = proj.byteSize > 0 ? Cleo.formatBytesSize(proj.byteSize) : 'Sin compilar';
      card.innerHTML = `
        <div class="file-card-top">
          <div class="file-card-name-group">
            <span class="ext-badge">.${escapeHtml(proj.format.toUpperCase())}</span>
            <span class="file-card-name">${escapeHtml(proj.fileName)}</span>
          </div>
          <span class="file-card-size">${escapeHtml(sizeStr)}</span>
        </div>
        <p class="file-card-desc">${escapeHtml(proj.description || 'Script CLEO Android.')}</p>
      `;
      card.addEventListener('click', () => {
        state.selectedFileId = proj.id;
        renderFilesView();
      });
      dom.filesList.appendChild(card);
    });

    const selected = filtered.find((p) => p.id === state.selectedFileId) || null;
    if (selected) {
      dom.filesPreviewCard.classList.remove('hidden');
      dom.filesPreviewTitle.textContent = `Código: ${selected.fileName}`;
      dom.filesPreviewBadge.textContent = selected.isDisassembled ? 'Desensamblado' : 'Código CLEO';
      dom.filesPreviewCode.innerHTML = highlightCleoSource(selected.sourceCode);
    } else {
      dom.filesPreviewCard.classList.add('hidden');
    }
  }

  function renderTemplates() {
    if (dom.templatesList.childElementCount > 0) return;
    TEMPLATES.forEach((tpl) => {
      const card = document.createElement('div');
      card.className = 'template-card';
      card.innerHTML = `
        <div class="template-top">
          <h3 class="template-title">${escapeHtml(tpl.title)}</h3>
          <span class="ext-badge">.${escapeHtml(tpl.format.toUpperCase())}</span>
        </div>
        <p class="template-desc">${escapeHtml(tpl.description)}</p>
        <pre class="template-snippet">${highlightCleoSource(tpl.preview)}</pre>
        <div class="template-footer">
          <button class="btn-primary-sm" type="button">Usar plantilla</button>
        </div>
      `;
      card.querySelector('button').addEventListener('click', () => {
        const newProj = {
          id: 'tpl_' + tpl.id + '_' + Date.now(),
          fileName: tpl.fileName,
          format: tpl.format,
          description: tpl.description,
          sourceCode: tpl.code,
          compiledBase64: '',
          byteSize: 0,
          updatedAt: Date.now()
        };
        const withMetrics = computeRealProjectMetrics(newProj);
        state.projects.unshift(withMetrics);
        openProjectInEditor(withMetrics, true);
        if (window.AndroidBridge && window.AndroidBridge.saveProject) {
          window.AndroidBridge.saveProject(JSON.stringify(withMetrics));
        }
        window.showToast(`Plantilla cargada: ${tpl.fileName}`, false);
      });
      dom.templatesList.appendChild(card);
    });
  }

  function renderQuickOpcodes() {
    dom.opcodesChips.innerHTML = '';
    QUICK_OPCODES.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opcode-chip';
      btn.textContent = item.label;
      btn.addEventListener('click', () => insertAtCursor(item.insert));
      dom.opcodesChips.appendChild(btn);
    });
  }

  function insertAtCursor(snippet) {
    const ta = dom.codeTextarea;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    const needsNewlineBefore = before.length > 0 && !before.endsWith('\n') && (snippet.includes(':') || snippet.startsWith('if') || snippet.startsWith('jf') || snippet.startsWith('jump'));
    const insertion = (needsNewlineBefore ? '\n' : '') + snippet;
    ta.value = before + insertion + after;
    const newPos = start + insertion.length;
    ta.focus();
    ta.setSelectionRange(newPos, newPos);

    const active = getActiveTab();
    if (active) {
      active.sourceCode = ta.value;
      active.dirty = true;
      syncTabFormatFromSource(active);
      renderOpenTabs();
    }
    updateCodeVisuals(ta.value);
  }

  function exportCompiledBytes(fileName, uint8) {
    if (!uint8 || uint8.length === 0) {
      window.showToast('Compila el script primero para exportar el binario.', true);
      return;
    }
    const b64 = bytesToBase64(uint8);
    if (window.AndroidBridge && window.AndroidBridge.exportBinaryFile) {
      window.AndroidBridge.exportBinaryFile(fileName, b64);
    } else {
      const blob = new Blob([uint8], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  // Modal: New File
  function openNewFileModal() {
    dom.newFileName.value = '';
    dom.newFileDesc.value = '';
    dom.modalNewFile.classList.remove('hidden');
    setTimeout(() => dom.newFileName.focus(), 50);
  }

  function closeNewFileModal() {
    dom.modalNewFile.classList.add('hidden');
  }

  function createNewFileFromModal() {
    let rawName = dom.newFileName.value.trim() || 'nuevo_mod';
    rawName = rawName.replace(/\.(txt|csa|csi)$/i, '').replace(/[^a-zA-Z0-9_\-]/g, '_') || 'nuevo_mod';
    const fileName = `${rawName}.txt`;
    const desc = dom.newFileDesc.value.trim() || `Script CLEO creado en CLEO Studio.`;

    const newTab = {
      id: 'proj_' + Date.now(),
      fileName,
      format: 'txt',
      description: desc,
      sourceCode: '',
      wasCompiled: false,
      dirty: false,
      lastCompileResult: null
    };

    state.openTabs.push(newTab);
    state.activeTabId = newTab.id;
    closeNewFileModal();
    switchTab('editor');
    setEditorSubMode('code');
    setTimeout(() => dom.codeTextarea.focus(), 60);
    window.showToast(`Creado ${fileName} (se convertirá a .csa/.csi al detectar código)`, false);
  }

  // Modal: Google AI Studio API Key
  function openApiKeyModal(errorMessage) {
    dom.apiKeyInput.value = '';
    dom.apiKeyInput.type = 'password';
    if (errorMessage) {
      dom.apiKeyErrorBanner.textContent = errorMessage;
      dom.apiKeyErrorBanner.classList.remove('hidden');
    } else {
      dom.apiKeyErrorBanner.classList.add('hidden');
    }
    dom.btnKeyClear.classList.toggle('hidden', !state.hasApiKey);
    dom.btnKeySave.textContent = state.pendingAiFixAfterKey ? 'Guardar y arreglar' : 'Guardar clave';
    dom.modalApiKey.classList.remove('hidden');
    setTimeout(() => dom.apiKeyInput.focus(), 60);
  }

  function closeApiKeyModal() {
    dom.modalApiKey.classList.add('hidden');
    state.pendingAiFixAfterKey = false;
  }

  function submitApiKey() {
    const key = dom.apiKeyInput.value.trim();
    if (!key) {
      dom.apiKeyErrorBanner.textContent = 'Pega tu API Key de Google AI Studio antes de continuar.';
      dom.apiKeyErrorBanner.classList.remove('hidden');
      return;
    }

    const shouldFixAfter = state.pendingAiFixAfterKey;
    state.pendingAiFixAfterKey = false;
    state.hasApiKey = true;
    updateApiKeyIndicator();
    dom.modalApiKey.classList.add('hidden');

    if (window.AndroidBridge && window.AndroidBridge.saveApiKey) {
      window.AndroidBridge.saveApiKey(key);
    }

    if (shouldFixAfter) {
      const active = getActiveTab();
      if (active && active.lastCompileResult && !active.lastCompileResult.success) {
        setTimeout(() => executeAiFixRequest(active), 120);
      }
    }
  }

  // Modal: GitHub Sanny Builder Library
  function openSblModal() {
    dom.sblErrorBanner.classList.add('hidden');
    updateCatalogStatusUi();
    dom.modalSblGithub.classList.remove('hidden');
  }

  function closeSblModal() {
    dom.modalSblGithub.classList.add('hidden');
  }

  function triggerSblSync() {
    if (state.isSblSyncing) return;
    if (!window.AndroidBridge || !window.AndroidBridge.syncSannyLibrary) {
      window.showToast('La sincronización con GitHub requiere la app Android.', true);
      return;
    }
    state.isSblSyncing = true;
    dom.sblErrorBanner.classList.add('hidden');
    updateCatalogStatusUi();
    window.AndroidBridge.syncSannyLibrary();
  }

  function bindEvents() {
    dom.themeToggle.addEventListener('click', () => {
      applyTheme(state.theme === 'light' ? 'dark' : 'light', true);
    });

    dom.btnSblGithub.addEventListener('click', openSblModal);
    dom.btnSblCancel.addEventListener('click', closeSblModal);
    dom.btnSblSync.addEventListener('click', triggerSblSync);
    dom.btnSblClear.addEventListener('click', () => {
      if (window.AndroidBridge && window.AndroidBridge.clearSannyLibraryCache) {
        window.AndroidBridge.clearSannyLibraryCache();
      } else {
        window.onSannyLibraryCleared();
      }
      closeSblModal();
    });
    dom.modalSblGithub.addEventListener('click', (e) => {
      if (e.target === dom.modalSblGithub) closeSblModal();
    });

    dom.btnApiKey.addEventListener('click', () => {
      state.pendingAiFixAfterKey = false;
      openApiKeyModal('');
    });

    dom.btnToggleKeyVis.addEventListener('click', () => {
      dom.apiKeyInput.type = dom.apiKeyInput.type === 'password' ? 'text' : 'password';
    });

    dom.btnKeyCancel.addEventListener('click', closeApiKeyModal);
    dom.btnKeySave.addEventListener('click', submitApiKey);
    dom.btnKeyClear.addEventListener('click', () => {
      state.hasApiKey = false;
      updateApiKeyIndicator();
      if (window.AndroidBridge && window.AndroidBridge.clearApiKey) {
        window.AndroidBridge.clearApiKey();
      }
      closeApiKeyModal();
    });
    dom.modalApiKey.addEventListener('click', (e) => {
      if (e.target === dom.modalApiKey) closeApiKeyModal();
    });

    dom.navItems.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    dom.segCode.addEventListener('click', () => setEditorSubMode('code'));
    dom.segInspect.addEventListener('click', () => setEditorSubMode('inspect'));

    dom.codeTextarea.addEventListener('input', () => {
      const active = getActiveTab();
      if (active) {
        active.sourceCode = dom.codeTextarea.value;
        active.dirty = true;
        syncTabFormatFromSource(active);
        renderOpenTabs();
      }
      updateCodeVisuals(dom.codeTextarea.value);
    });

    dom.codeTextarea.addEventListener('scroll', () => {
      dom.codeHighlight.scrollTop = dom.codeTextarea.scrollTop;
      dom.codeHighlight.scrollLeft = dom.codeTextarea.scrollLeft;
      dom.lineNumbers.scrollTop = dom.codeTextarea.scrollTop;
    });

    dom.btnCompile.addEventListener('click', () => runCompile(false));

    dom.btnInspectorExport.addEventListener('click', () => {
      const active = getActiveTab();
      if (!active || !active.lastCompileResult || !active.lastCompileResult.success) return;
      exportCompiledBytes(active.fileName, active.lastCompileResult.bytes);
    });

    const triggerPickFile = () => {
      if (window.AndroidBridge && window.AndroidBridge.pickBinaryFile) {
        window.AndroidBridge.pickBinaryFile();
      } else {
        window.showToast('Selector de archivos disponible en Android.', true);
      }
    };

    dom.btnImportDevice.addEventListener('click', triggerPickFile);
    dom.btnEmptyImport.addEventListener('click', triggerPickFile);
    dom.btnEditorGateOpen.addEventListener('click', triggerPickFile);
    dom.btnNewFile.addEventListener('click', openNewFileModal);
    dom.btnEmptyNew.addEventListener('click', openNewFileModal);
    dom.btnEditorGateNew.addEventListener('click', openNewFileModal);
    dom.btnEditorNewTab.addEventListener('click', openNewFileModal);
    dom.btnEditorGateTpl.addEventListener('click', () => switchTab('templates'));

    dom.btnModalCancel.addEventListener('click', closeNewFileModal);
    dom.btnModalCreate.addEventListener('click', createNewFileFromModal);
    dom.modalNewFile.addEventListener('click', (e) => {
      if (e.target === dom.modalNewFile) closeNewFileModal();
    });

    dom.filesFilterBar.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filesFilter = btn.dataset.filter;
        renderFilesView();
      });
    });

    dom.btnFilesEdit.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.selectedFileId);
      if (proj) openProjectInEditor(proj, true);
    });

    dom.btnFilesExport.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.selectedFileId);
      if (!proj) return;
      const fallbackFmt = proj.format === 'csi' ? 'csi' : 'csa';
      const res = Cleo.compileCleoScript(proj.sourceCode, fallbackFmt);
      if (res.success) {
        const exportName = proj.fileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + res.format;
        exportCompiledBytes(exportName, res.bytes);
      } else if (proj.compiledBase64) {
        exportCompiledBytes(proj.fileName, base64ToBytes(proj.compiledBase64));
      } else {
        window.showToast('El archivo tiene errores de sintaxis; corrígelo en el editor primero.', true);
      }
    });

    dom.btnFilesDelete.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.selectedFileId);
      if (!proj) return;
      state.projects = state.projects.filter((p) => p.id !== proj.id);
      state.openTabs = state.openTabs.filter((t) => t.id !== proj.id);
      if (!getActiveTab()) {
        state.activeTabId = state.openTabs.length > 0 ? state.openTabs[0].id : null;
      }
      if (window.AndroidBridge && window.AndroidBridge.deleteProject) {
        window.AndroidBridge.deleteProject(proj.id);
      }
      syncEditorToActiveTab();
      renderFilesView();
      window.showToast(`Eliminado ${proj.fileName}`, false);
    });
  }

  // Global Native Bridge Callbacks
  window.showToast = function (message, isError) {
    dom.toastBanner.textContent = message;
    dom.toastBanner.classList.toggle('error', Boolean(isError));
    dom.toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toastBanner.classList.add('hidden');
    }, 2700);
  };

  window.onApiKeyStatusChanged = function (hasKey) {
    state.hasApiKey = Boolean(hasKey);
    updateApiKeyIndicator();
  };

  window.onAiKeyRequired = function () {
    state.isAiFixing = false;
    state.hasApiKey = false;
    updateApiKeyIndicator();
    const active = getActiveTab();
    if (active) renderConsole(active.lastCompileResult, active);
    state.pendingAiFixAfterKey = true;
    openApiKeyModal('');
  };

  window.onAiFixResult = function (payloadJson) {
    state.isAiFixing = false;
    const active = getActiveTab();
    try {
      const res = JSON.parse(payloadJson);
      if (res.success && res.fixedCode) {
        if (active) {
          active.sourceCode = res.fixedCode;
          active.dirty = true;
          dom.codeTextarea.value = res.fixedCode;
          updateCodeVisuals(res.fixedCode);
          renderOpenTabs();
          runCompile(true);
          if (active.lastCompileResult && active.lastCompileResult.success) {
            window.showToast(`Corregido con IA, compilado y guardado (${Cleo.formatBytesSize(active.lastCompileResult.byteLength)})`, false);
          } else {
            window.showToast('Código actualizado por IA; revisa los detalles restantes.', true);
          }
        }
      } else {
        if (active) renderConsole(active.lastCompileResult, active);
        if (res.invalidKey) {
          state.pendingAiFixAfterKey = true;
          openApiKeyModal(res.error || 'Tu API Key no es válida o expiró.');
        } else {
          window.showToast(res.error || 'No se pudo corregir el código con IA.', true);
        }
      }
    } catch (_) {
      if (active) renderConsole(active.lastCompileResult, active);
      window.showToast('Respuesta inválida de la IA.', true);
    }
  };

  window.onInitialStateLoaded = function (payloadJson) {
    try {
      const payload = JSON.parse(payloadJson);
      if (payload.theme) {
        applyTheme(payload.theme, false);
      }
      state.hasApiKey = Boolean(payload.hasApiKey);
      updateApiKeyIndicator();

      const list = (payload.projects || []).map(computeRealProjectMetrics);
      state.projects = list;
      syncEditorToActiveTab();
      renderFilesView();
    } catch (e) {
      window.showToast('Error al inicializar CLEO Studio', true);
    }
  };

  window.onProjectsUpdated = function (arrayJson) {
    try {
      const list = JSON.parse(arrayJson).map(computeRealProjectMetrics);
      state.projects = list;
      if (state.activeTab === 'files') {
        renderFilesView();
      }
    } catch (_) {}
  };

  window.onFileImported = function (payloadJson) {
    try {
      const payload = JSON.parse(payloadJson);
      const fileName = payload.fileName || 'imported.csa';
      const bytes = base64ToBytes(payload.base64Bytes || '');
      const lower = fileName.toLowerCase();
      let fmt = lower.endsWith('.csi') ? 'csi' : 'csa';

      let sourceCode = '';
      let isDisassembled = false;
      let description = 'Archivo binario cargado desde el dispositivo.';

      if (lower.endsWith('.txt') || lower.endsWith('.scm')) {
        sourceCode = new TextDecoder('utf-8').decode(bytes);
        fmt = detectFormatFromCode(sourceCode, 'txt');
        description = 'Script de texto importado desde el dispositivo.';
      } else {
        const dis = Cleo.disassembleCleoBinary(bytes, fmt);
        if (dis.success) {
          sourceCode = dis.source;
          isDisassembled = true;
          description = `Desensamblado desde binario real (${bytes.length} bytes, ${dis.instructionCount} opcodes).`;
        } else {
          sourceCode =
            `// Aviso de desensamblado: ${dis.errors.join(' | ')}\n` +
            (dis.source || `{$CLEO .${fmt}}\n0000: NOP\n0A93: end_custom_thread`);
          isDisassembled = true;
          description = `Binario importado (${bytes.length} bytes).`;
        }
      }

      const normalizedImportName = (lower.endsWith('.txt') || lower.endsWith('.scm'))
        ? fileName.replace(/\.(txt|scm)$/i, '') + '.' + fmt
        : fileName;

      const importedProj = {
        id: 'imp_' + Date.now(),
        fileName: normalizedImportName,
        format: fmt,
        description,
        sourceCode,
        compiledBase64: (lower.endsWith('.txt') || lower.endsWith('.scm')) ? '' : (payload.base64Bytes || ''),
        byteSize: (lower.endsWith('.txt') || lower.endsWith('.scm')) ? 0 : bytes.length,
        updatedAt: Date.now(),
        isDisassembled
      };

      state.projects.unshift(importedProj);
      state.selectedFileId = importedProj.id;
      if (window.AndroidBridge && window.AndroidBridge.saveProject) {
        window.AndroidBridge.saveProject(JSON.stringify(importedProj));
      }
      switchTab('files');
      renderFilesView();
      window.showToast(
        (lower.endsWith('.txt') || lower.endsWith('.scm'))
          ? `Importado: ${normalizedImportName}`
          : `Desensamblado: ${fileName} (${Cleo.formatBytesSize(bytes.length)})`,
        false
      );
    } catch (e) {
      window.showToast('Error al procesar el archivo importado', true);
    }
  };

  function applySblCatalogPayload(catalogJson) {
    const parsed = typeof catalogJson === 'string' ? JSON.parse(catalogJson) : catalogJson;
    const stats = Cleo.loadExternalCatalog(parsed);
    rebuildDynamicKeywords();
    updateCatalogStatusUi();
    const active = getActiveTab();
    if (active) {
      updateCodeVisuals(dom.codeTextarea.value);
      if (active.sourceCode.trim() && active.lastCompileResult && !active.lastCompileResult.success) {
        runCompile(true);
      }
    }
    return stats;
  }

  window.onSannyLibraryLoaded = function (catalogJson) {
    try {
      applySblCatalogPayload(catalogJson);
    } catch (_) {}
  };

  window.onSannyLibrarySyncResult = function (payloadJson) {
    state.isSblSyncing = false;
    try {
      const res = JSON.parse(payloadJson);
      if (res.success && res.catalogJson) {
        const stats = applySblCatalogPayload(res.catalogJson);
        dom.sblErrorBanner.classList.add('hidden');
        window.showToast(`GitHub sincronizado: ${stats.commandCount} opcodes listos offline`, false);
      } else {
        updateCatalogStatusUi();
        dom.sblErrorBanner.textContent = res.error || 'No se pudo descargar desde GitHub.';
        dom.sblErrorBanner.classList.remove('hidden');
        window.showToast(res.error || 'Error al sincronizar GitHub', true);
      }
    } catch (_) {
      updateCatalogStatusUi();
      window.showToast('Error al procesar el catálogo de GitHub', true);
    }
  };

  window.onSannyLibraryCleared = function () {
    Cleo.clearExternalCatalog();
    rebuildDynamicKeywords();
    updateCatalogStatusUi();
    updateCodeVisuals(dom.codeTextarea.value);
  };

  window.handleSystemBack = function () {
    if (!dom.modalSblGithub.classList.contains('hidden')) {
      closeSblModal();
      return true;
    }
    if (!dom.modalApiKey.classList.contains('hidden')) {
      closeApiKeyModal();
      return true;
    }
    if (!dom.modalNewFile.classList.contains('hidden')) {
      closeNewFileModal();
      return true;
    }
    if (state.activeTab === 'editor' && state.editorSubMode === 'inspect') {
      setEditorSubMode('code');
      return true;
    }
    if (state.activeTab !== 'editor') {
      switchTab('editor');
      return true;
    }
    return false;
  };

  // Boot: load built-in 3,102-command Sanny Builder library offline
  if (window.__SBL_BUILTIN__ && Cleo.loadBuiltinCatalog) {
    Cleo.loadBuiltinCatalog(window.__SBL_BUILTIN__);
  }
  rebuildDynamicKeywords();
  renderQuickOpcodes();
  updateCatalogStatusUi();
  bindEvents();

  if (window.AndroidBridge && window.AndroidBridge.getInitialState) {
    window.AndroidBridge.getInitialState();
  } else {
    window.onInitialStateLoaded(JSON.stringify({ theme: 'light', hasApiKey: false, projects: [] }));
  }
})();
