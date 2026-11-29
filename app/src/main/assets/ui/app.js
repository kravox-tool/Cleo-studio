(function () {
  'use strict';

  const Cleo = window.CleoEngine;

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

  const LARGE_CODE_CHAR_LIMIT = 10000;
  const LARGE_CODE_LINE_LIMIT = 260;

  const EYE_CLOSED_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
  const EYE_OPEN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;

  const state = {
    theme: 'light',
    hasApiKey: false,
    isAiFixing: false,
    isRetryingOnline: false,
    pendingAiFixAfterKey: false,
    hasGitHubToken: false,
    isGitHubTokenSaving: false,
    isRepoResetting: false,
    githubOwner: '',
    githubRepo: 'cleo-studio-sanny-builder',
    isGitHubCompiling: false,
    lastGitHubResult: null,
    lastGitHubSource: '',
    pendingDeleteId: null,
    activeViewerProjId: null,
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
    btnSettings: document.getElementById('btn-settings'),
    navItems: Array.from(document.querySelectorAll('.nav-item')),
    views: {
      editor: document.getElementById('view-editor'),
      files: document.getElementById('view-files'),
      github: document.getElementById('view-github')
    },
    editorEmptyGate: document.getElementById('editor-empty-gate'),
    editorActiveShell: document.getElementById('editor-active-shell'),
    btnEditorGateNew: document.getElementById('btn-editor-gate-new'),
    btnEditorGateOpen: document.getElementById('btn-editor-gate-open'),
    btnEditorGateGithub: document.getElementById('btn-editor-gate-github'),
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
    codeOverlayWrap: document.getElementById('code-overlay-wrap'),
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
    filesActionCard: document.getElementById('files-action-card'),
    filesSelectedTitle: document.getElementById('files-selected-title'),
    filesSelectedMeta: document.getElementById('files-selected-meta'),
    btnFilesViewCode: document.getElementById('btn-files-view-code'),
    btnFilesEdit: document.getElementById('btn-files-edit'),
    btnFilesExport: document.getElementById('btn-files-export'),
    btnFilesDelete: document.getElementById('btn-files-delete'),
    ghConnBadge: document.getElementById('gh-conn-badge'),
    ghTokenCard: document.getElementById('gh-token-card'),
    ghRepoLabel: document.getElementById('gh-repo-label'),
    ghTokenError: document.getElementById('gh-token-error'),
    ghTokenInput: document.getElementById('gh-token-input'),
    btnGhToggleToken: document.getElementById('btn-gh-toggle-token'),
    btnGhSaveToken: document.getElementById('btn-gh-save-token'),
    btnGhClearToken: document.getElementById('btn-gh-clear-token'),
    ghStatusCard: document.getElementById('gh-status-card'),
    ghStatusTitle: document.getElementById('gh-status-title'),
    ghStatusDetail: document.getElementById('gh-status-detail'),
    ghProgressFill: document.getElementById('gh-progress-fill'),
    btnGhCancel: document.getElementById('btn-gh-cancel'),
    ghResultCard: document.getElementById('gh-result-card'),
    ghResultOkBox: document.getElementById('gh-result-ok-box'),
    ghResultErrBox: document.getElementById('gh-result-err-box'),
    ghResultExt: document.getElementById('gh-result-ext'),
    ghResultFilename: document.getElementById('gh-result-filename'),
    ghResultSize: document.getElementById('gh-result-size'),
    ghResultMeta: document.getElementById('gh-result-meta'),
    btnGhDownload: document.getElementById('btn-gh-download'),
    btnGhOpenEditor: document.getElementById('btn-gh-open-editor'),
    ghErrorTitle: document.getElementById('gh-error-title'),
    ghErrorLog: document.getElementById('gh-error-log'),
    btnGhPullEditor: document.getElementById('btn-gh-pull-editor'),
    ghFilenameInput: document.getElementById('gh-filename-input'),
    ghFormatBadge: document.getElementById('gh-format-badge'),
    ghCodeTextarea: document.getElementById('gh-code-textarea'),
    btnGhCompile: document.getElementById('btn-gh-compile'),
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
    modalGithubKey: document.getElementById('modal-github-key'),
    modalGhStatusBox: document.getElementById('modal-gh-status-box'),
    modalGhAccount: document.getElementById('modal-gh-account'),
    modalGhRepo: document.getElementById('modal-gh-repo'),
    modalGhError: document.getElementById('modal-gh-error'),
    modalGhTokenInput: document.getElementById('modal-gh-token-input'),
    btnModalGhToggle: document.getElementById('btn-modal-gh-toggle'),
    btnModalGhClear: document.getElementById('btn-modal-gh-clear'),
    btnModalGhCancel: document.getElementById('btn-modal-gh-cancel'),
    btnModalGhSave: document.getElementById('btn-modal-gh-save'),
    modalCodeViewer: document.getElementById('modal-code-viewer'),
    codeViewerBadge: document.getElementById('code-viewer-badge'),
    codeViewerTitle: document.getElementById('code-viewer-title'),
    codeViewerBody: document.getElementById('code-viewer-body'),
    btnViewerClose: document.getElementById('btn-viewer-close'),
    btnViewerEdit: document.getElementById('btn-viewer-edit'),
    modalConfirmDelete: document.getElementById('modal-confirm-delete'),
    confirmDeleteMsg: document.getElementById('confirm-delete-msg'),
    btnConfirmDeleteCancel: document.getElementById('btn-confirm-delete-cancel'),
    btnConfirmDeleteOk: document.getElementById('btn-confirm-delete-ok'),
    modalSettings: document.getElementById('modal-settings'),
    btnSetThemeLight: document.getElementById('btn-set-theme-light'),
    btnSetThemeDark: document.getElementById('btn-set-theme-dark'),
    settingsAiStatus: document.getElementById('settings-ai-status'),
    btnSettingsAiKey: document.getElementById('btn-settings-ai-key'),
    settingsGhStatus: document.getElementById('settings-gh-status'),
    btnSettingsGhKey: document.getElementById('btn-settings-gh-key'),
    settingsRepoName: document.getElementById('settings-repo-name'),
    settingsRepoError: document.getElementById('settings-repo-error'),
    btnSettingsResetRepo: document.getElementById('btn-settings-reset-repo'),
    btnSettingsClose: document.getElementById('btn-settings-close'),
    modalConfirmResetRepo: document.getElementById('modal-confirm-reset-repo'),
    confirmResetRepoMsg: document.getElementById('confirm-reset-repo-msg'),
    btnResetRepoCancel: document.getElementById('btn-reset-repo-cancel'),
    btnResetRepoOk: document.getElementById('btn-reset-repo-ok'),
    toastBanner: document.getElementById('toast-banner')
  };

  let toastTimer = null;
  let draftSaveTimer = null;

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
    const normalizedFileName = project.fileName
      ? project.fileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + detectedFormat
      : `mod.${detectedFormat}`;
    if (project.byteSize > 0 && project.compiledBase64 && project.format === detectedFormat) {
      return { ...project, fileName: normalizedFileName };
    }
    if (!project.sourceCode || !project.sourceCode.trim() || project.sourceCode.length > LARGE_CODE_CHAR_LIMIT) {
      return { ...project, format: detectedFormat, fileName: normalizedFileName };
    }
    if (project.byteSize > 0 && !project.compiledBase64) {
      const compileFallback = detectedFormat === 'csi' ? 'csi' : 'csa';
      const res = Cleo.compileCleoScript(project.sourceCode, compileFallback);
      if (res.success) {
        return {
          ...project,
          format: res.format,
          fileName: normalizedFileName.replace(/\.(txt|csa|csi)$/i, '') + '.' + res.format,
          compiledBase64: bytesToBase64(res.bytes),
          byteSize: res.byteLength
        };
      }
    }
    return { ...project, format: detectedFormat, fileName: normalizedFileName };
  }

  function saveDraftProject(tab) {
    if (!tab) return;
    const existing = state.projects.find((p) => p.id === tab.id);
    const keepCompiled = Boolean(existing && tab.wasCompiled && !tab.dirty && existing.compiledBase64);
    const projectToSave = {
      id: tab.id,
      fileName: tab.fileName,
      format: tab.format,
      description: (existing && existing.description) || tab.description || 'Script CLEO en edición.',
      sourceCode: tab.sourceCode,
      compiledBase64: keepCompiled ? existing.compiledBase64 : '',
      byteSize: keepCompiled ? existing.byteSize : 0,
      updatedAt: Date.now()
    };

    const idx = state.projects.findIndex((p) => p.id === tab.id);
    if (idx >= 0) {
      state.projects[idx] = projectToSave;
    } else {
      state.projects.unshift(projectToSave);
    }
    if (window.AndroidBridge && window.AndroidBridge.saveProject) {
      window.AndroidBridge.saveProject(JSON.stringify(projectToSave));
    }
  }

  function scheduleDraftSave(tab, delayMs) {
    clearTimeout(draftSaveTimer);
    draftSaveTimer = setTimeout(() => {
      draftSaveTimer = null;
      if (tab) saveDraftProject(tab);
    }, typeof delayMs === 'number' ? delayMs : 450);
  }

  function flushDraftSave(tab) {
    if (draftSaveTimer) {
      clearTimeout(draftSaveTimer);
      draftSaveTimer = null;
      saveDraftProject(tab || getActiveTab());
    }
  }

  function syncEyeButtonState(inputEl, btnEl) {
    if (!inputEl || !btnEl) return;
    const isHidden = inputEl.type === 'password';
    btnEl.innerHTML = isHidden ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
    btnEl.setAttribute('aria-label', isHidden ? 'Mostrar clave' : 'Ocultar clave');
  }

  function updateSettingsModalUi() {
    if (!dom.modalSettings) return;
    if (dom.btnSetThemeLight) dom.btnSetThemeLight.classList.toggle('active', state.theme === 'light');
    if (dom.btnSetThemeDark) dom.btnSetThemeDark.classList.toggle('active', state.theme === 'dark');

    if (dom.settingsAiStatus) {
      dom.settingsAiStatus.textContent = state.hasApiKey ? 'Configurada' : 'Sin configurar';
      dom.settingsAiStatus.className = 'settings-row-sub' + (state.hasApiKey ? ' ok' : '');
    }
    if (dom.btnSettingsAiKey) {
      dom.btnSettingsAiKey.textContent = state.hasApiKey ? 'Editar' : 'Configurar';
    }

    if (dom.settingsGhStatus) {
      dom.settingsGhStatus.textContent = state.hasGitHubToken
        ? (state.githubOwner ? '@' + state.githubOwner : 'Conectado')
        : 'Sin conectar';
      dom.settingsGhStatus.className = 'settings-row-sub' + (state.hasGitHubToken ? ' ok' : '');
    }
    if (dom.btnSettingsGhKey) {
      dom.btnSettingsGhKey.textContent = state.hasGitHubToken ? 'Reemplazar' : 'Configurar';
    }

    if (dom.settingsRepoName) {
      dom.settingsRepoName.textContent = state.githubOwner
        ? `${state.githubOwner}/${state.githubRepo}`
        : state.githubRepo;
    }
    if (dom.btnSettingsResetRepo) {
      dom.btnSettingsResetRepo.disabled = state.isRepoResetting || !state.hasGitHubToken;
      dom.btnSettingsResetRepo.textContent = state.isRepoResetting
        ? 'Eliminando y creando repo...'
        : 'Eliminar y crear repo nuevo';
    }
  }

  function updateApiKeyIndicator() {
    updateSettingsModalUi();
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
    dom.editorModeLabel.textContent = stats.synced
      ? `Sanny Library · ${stats.commandCount} opcodes`
      : `Motor CLEO · ${stats.commandCount} opcodes`;
  }

  function applyTheme(theme, persist) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    dom.html.setAttribute('data-theme', state.theme);
    updateSettingsModalUi();
    if (persist && window.AndroidBridge && window.AndroidBridge.setTheme) {
      window.AndroidBridge.setTheme(state.theme);
    }
  }

  function switchTab(tabName) {
    flushDraftSave();
    state.activeTab = tabName;
    dom.navItems.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    Object.keys(dom.views).forEach((key) => {
      dom.views[key].classList.toggle('active', key === tabName);
    });
    if (tabName === 'files') {
      renderFilesView();
    } else if (tabName === 'github') {
      updateGitHubUi();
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
    flushDraftSave();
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
    flushDraftSave();
    const existing = state.openTabs.find((t) => t.id === project.id);
    if (existing) {
      state.activeTabId = existing.id;
    } else {
      state.openTabs.push({
        id: project.id,
        fileName: project.fileName,
        format: project.format,
        description: project.description || '',
        sourceCode: project.sourceCode || '',
        wasCompiled: project.format === 'csa' || project.format === 'csi',
        dirty: false,
        lastCompileResult: null
      });
      state.activeTabId = project.id;
    }
    if (autoCompile && (!project.sourceCode || project.sourceCode.length <= LARGE_CODE_CHAR_LIMIT)) {
      runCompile(true);
    }
    switchTab('editor');
    setEditorSubMode('code');
  }

  function updateCodeVisuals(code) {
    const lines = code.split('\n');
    const count = lines.length;
    const isPlain = code.length > LARGE_CODE_CHAR_LIMIT || count > LARGE_CODE_LINE_LIMIT;
    dom.editorLineCount.textContent = count + (count === 1 ? ' línea' : ' líneas') + (isPlain ? ' · Modo rápido' : '');

    const numParts = new Array(count);
    for (let i = 0; i < count; i++) {
      const n = i + 1;
      numParts[i] = n < 10 ? '0' + n : String(n);
    }
    dom.lineNumbers.textContent = numParts.join('\n');

    if (dom.codeOverlayWrap) {
      dom.codeOverlayWrap.classList.toggle('plain-mode', isPlain);
    }
    if (isPlain) {
      dom.codeHighlightInner.textContent = '';
    } else {
      dom.codeHighlightInner.innerHTML = code ? highlightCleoSource(code) + (code.endsWith('\n') ? ' ' : '') : '';
    }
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

    if (!active.lastCompileResult && active.sourceCode.trim() && active.sourceCode.length <= LARGE_CODE_CHAR_LIMIT) {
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
    clearTimeout(draftSaveTimer);
    draftSaveTimer = null;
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
      aiBtn.disabled = state.isAiFixing || state.isRetryingOnline;
      aiBtn.innerHTML = state.isAiFixing
        ? `<span>Corrigiendo con IA...</span>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.7L18.5 9l-4.6 1.3L12 15l-1.9-4.7L5.5 9l4.6-1.3L12 3z"></path><path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9L5 17z"></path></svg><span>Arreglar con IA</span>`;
      aiBtn.addEventListener('click', triggerAiFix);
      actionsRow.appendChild(aiBtn);

      const retryBtn = document.createElement('button');
      retryBtn.id = 'btn-retry-online';
      retryBtn.type = 'button';
      retryBtn.className = 'btn-retry-online';
      retryBtn.disabled = state.isRetryingOnline || state.isAiFixing;
      retryBtn.innerHTML = state.isRetryingOnline
        ? `<span>Buscando en internet...</span>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg><span>Intentar de nuevo</span>`;
      retryBtn.addEventListener('click', triggerOnlineRetry);
      actionsRow.appendChild(retryBtn);

      dom.consoleBody.appendChild(actionsRow);
    }
  }

  function triggerOnlineRetry() {
    if (state.isRetryingOnline || state.isAiFixing) return;
    const active = getActiveTab();
    if (!active) return;

    if (!window.AndroidBridge || !window.AndroidBridge.retryOnlineLookup) {
      window.showToast('Buscar definiciones en internet requiere la app Android.', true);
      return;
    }

    state.isRetryingOnline = true;
    renderConsole(active.lastCompileResult, active);
    window.AndroidBridge.retryOnlineLookup();
  }

  function triggerAiFix() {
    if (state.isAiFixing || state.isRetryingOnline) return;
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
      dom.filesActionCard.classList.add('hidden');
      return;
    }

    dom.filesEmptyCard.classList.add('hidden');

    if (filtered.length === 0) {
      const emptyFilter = document.createElement('div');
      emptyFilter.className = 'file-card';
      emptyFilter.innerHTML = `<p class="file-card-desc" style="margin:0;">No hay archivos .${state.filesFilter.toUpperCase()} guardados todavía.</p>`;
      dom.filesList.appendChild(emptyFilter);
      dom.filesActionCard.classList.add('hidden');
      return;
    }

    filtered.forEach((proj) => {
      const card = document.createElement('div');
      card.className = 'file-card' + (proj.id === state.selectedFileId ? ' selected' : '');
      const sizeStr = proj.byteSize > 0 ? Cleo.formatBytesSize(proj.byteSize) : 'Borrador';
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
      dom.filesActionCard.classList.remove('hidden');
      dom.filesSelectedTitle.textContent = selected.fileName;
      dom.filesSelectedMeta.textContent = selected.byteSize > 0
        ? Cleo.formatBytesSize(selected.byteSize)
        : 'Borrador · Sin compilar';
    } else {
      dom.filesActionCard.classList.add('hidden');
    }
  }

  function updateGitHubUi() {
    updateSettingsModalUi();
    if (!dom.ghConnBadge) return;
    if (dom.ghTokenCard) {
      dom.ghTokenCard.classList.toggle('hidden', state.hasGitHubToken);
    }
    if (state.hasGitHubToken) {
      dom.ghConnBadge.className = 'status-pill ok gh-badge-btn';
      dom.ghConnBadge.textContent = state.githubOwner ? '@' + state.githubOwner : 'Conectado';
      dom.ghRepoLabel.textContent = state.githubOwner
        ? `${state.githubOwner}/${state.githubRepo}`
        : state.githubRepo;
      dom.ghRepoLabel.classList.remove('hidden');
      dom.btnGhClearToken.classList.remove('hidden');
      dom.btnGhSaveToken.textContent = state.isGitHubTokenSaving ? 'Validando...' : 'Actualizar token';
      dom.ghTokenInput.placeholder = 'Token guardado (pega otro para reemplazar)';
    } else {
      dom.ghConnBadge.className = 'status-pill gh-pill-off gh-badge-btn';
      dom.ghConnBadge.textContent = 'Sin conectar';
      dom.ghRepoLabel.classList.add('hidden');
      dom.btnGhClearToken.classList.add('hidden');
      dom.btnGhSaveToken.textContent = state.isGitHubTokenSaving ? 'Conectando...' : 'Conectar GitHub';
      dom.ghTokenInput.placeholder = 'ghp_... o github_pat_...';
    }
    dom.btnGhSaveToken.disabled = state.isGitHubTokenSaving;
    dom.btnGhCompile.disabled = state.isGitHubCompiling;
    dom.btnGhCompile.querySelector('span').textContent = state.isGitHubCompiling
      ? 'Compilando en GitHub Actions...'
      : 'Compilar con Sanny Builder (GitHub)';
    updateGitHubFormatBadge();
  }

  function updateGitHubFormatBadge() {
    if (!dom.ghFormatBadge || !dom.ghCodeTextarea) return 'txt';
    const rawName = (dom.ghFilenameInput.value || '').trim().toLowerCase();
    const fallback = rawName.endsWith('.csi') ? 'csi' : (rawName.endsWith('.csa') ? 'csa' : 'txt');
    const detected = detectFormatFromCode(dom.ghCodeTextarea.value, fallback);
    dom.ghFormatBadge.textContent = '.' + detected.toUpperCase();
    return detected;
  }

  function pullFromEditorToGitHub() {
    const active = getActiveTab();
    if (!active || !active.sourceCode.trim()) {
      window.showToast('No hay código abierto en el Editor todavía.', true);
      return;
    }
    dom.ghCodeTextarea.value = active.sourceCode;
    const baseName = active.fileName.replace(/\.(txt|csa|csi)$/i, '') || 'cleo_mod';
    dom.ghFilenameInput.value = baseName;
    updateGitHubFormatBadge();
    window.showToast(`Código traído desde ${active.fileName}`, false);
  }

  function triggerGitHubCompile() {
    if (state.isGitHubCompiling) return;
    if (!window.AndroidBridge || !window.AndroidBridge.compileWithGitHubActions) {
      window.showToast('La compilación con GitHub Actions requiere la app Android.', true);
      return;
    }
    if (!state.hasGitHubToken) {
      dom.ghTokenError.textContent = 'Primero pega y guarda tu Personal Access Token de GitHub.';
      dom.ghTokenError.classList.remove('hidden');
      dom.ghTokenInput.focus();
      return;
    }
    const source = dom.ghCodeTextarea.value;
    if (!source.trim()) {
      window.showToast('Pega código CLEO o pulsa "Traer del Editor".', true);
      dom.ghCodeTextarea.focus();
      return;
    }
    const detectedFmt = updateGitHubFormatBadge();
    const fmt = detectedFmt === 'csi' ? 'csi' : 'csa';
    const fileName = (dom.ghFilenameInput.value || '').trim() || 'cleo_mod';

    state.isGitHubCompiling = true;
    state.lastGitHubSource = source;
    state.lastGitHubResult = null;
    dom.ghTokenError.classList.add('hidden');
    dom.ghResultCard.classList.add('hidden');
    dom.ghStatusCard.classList.remove('hidden');
    dom.ghStatusTitle.textContent = 'Iniciando compilación...';
    dom.ghStatusDetail.textContent = 'Conectando con GitHub Actions...';
    dom.ghProgressFill.style.width = '10%';
    updateGitHubUi();

    window.AndroidBridge.compileWithGitHubActions(source, fileName, fmt);
  }

  function renderGitHubResultCard(res) {
    dom.ghResultCard.classList.remove('hidden');
    if (res.success) {
      dom.ghResultOkBox.classList.remove('hidden');
      dom.ghResultErrBox.classList.add('hidden');
      dom.ghResultExt.textContent = '.' + (res.format || 'csa').toUpperCase();
      dom.ghResultFilename.textContent = res.fileName;
      dom.ghResultSize.textContent = Cleo.formatBytesSize(res.byteSize || 0);
      dom.ghResultMeta.textContent = `Compilado con Sanny Builder en ${res.owner}/${res.repo} y guardado en Archivos.`;
    } else {
      dom.ghResultOkBox.classList.add('hidden');
      dom.ghResultErrBox.classList.remove('hidden');
      dom.ghErrorTitle.textContent = res.error || 'Error al compilar en GitHub Actions';
      dom.ghErrorLog.textContent = res.logText || res.error || 'Sin registro de errores.';
    }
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
      scheduleDraftSave(active, 300);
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
    saveDraftProject(newTab);
    closeNewFileModal();
    switchTab('editor');
    setEditorSubMode('code');
    setTimeout(() => dom.codeTextarea.focus(), 60);
    window.showToast(`Creado y guardado ${fileName}`, false);
  }

  // Modal: Google AI Studio API Key
  function openApiKeyModal(errorMessage) {
    dom.apiKeyInput.value = '';
    dom.apiKeyInput.type = 'password';
    syncEyeButtonState(dom.apiKeyInput, dom.btnToggleKeyVis);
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

  // Modal: GitHub API Key / Token
  function openGitHubKeyModal(errorMessage) {
    dom.modalGhTokenInput.value = '';
    dom.modalGhTokenInput.type = 'password';
    syncEyeButtonState(dom.modalGhTokenInput, dom.btnModalGhToggle);
    if (errorMessage) {
      dom.modalGhError.textContent = errorMessage;
      dom.modalGhError.classList.remove('hidden');
    } else {
      dom.modalGhError.classList.add('hidden');
    }
    if (state.hasGitHubToken) {
      dom.modalGhStatusBox.classList.remove('hidden');
      dom.modalGhAccount.textContent = state.githubOwner ? '@' + state.githubOwner : 'Conectado';
      dom.modalGhRepo.textContent = state.githubOwner ? `${state.githubOwner}/${state.githubRepo}` : state.githubRepo;
      dom.btnModalGhClear.classList.remove('hidden');
      dom.btnModalGhSave.textContent = state.isGitHubTokenSaving ? 'Validando...' : 'Reemplazar token';
    } else {
      dom.modalGhStatusBox.classList.add('hidden');
      dom.btnModalGhClear.classList.add('hidden');
      dom.btnModalGhSave.textContent = state.isGitHubTokenSaving ? 'Conectando...' : 'Guardar token';
    }
    dom.btnModalGhSave.disabled = state.isGitHubTokenSaving;
    dom.modalGithubKey.classList.remove('hidden');
    setTimeout(() => dom.modalGhTokenInput.focus(), 60);
  }

  function closeGitHubKeyModal() {
    dom.modalGithubKey.classList.add('hidden');
  }

  function openSettingsModal() {
    if (dom.settingsRepoError) dom.settingsRepoError.classList.add('hidden');
    updateSettingsModalUi();
    dom.modalSettings.classList.remove('hidden');
  }

  function closeSettingsModal() {
    dom.modalSettings.classList.add('hidden');
  }

  function openConfirmResetRepoModal() {
    const repoFull = state.githubOwner ? `${state.githubOwner}/${state.githubRepo}` : state.githubRepo;
    dom.confirmResetRepoMsg.textContent = `Se eliminará "${repoFull}" en GitHub y se creará un repositorio nuevo vacío con el mismo nombre y Sanny Builder configurado.`;
    dom.modalConfirmResetRepo.classList.remove('hidden');
  }

  function closeConfirmResetRepoModal() {
    dom.modalConfirmResetRepo.classList.add('hidden');
  }

  // Modal: Archivos Code Viewer
  function openCodeViewerModal(proj) {
    if (!proj) return;
    state.activeViewerProjId = proj.id;
    dom.codeViewerBadge.textContent = '.' + (proj.format || 'txt').toUpperCase();
    dom.codeViewerTitle.textContent = proj.fileName;
    dom.codeViewerBody.textContent = proj.sourceCode && proj.sourceCode.length > 0
      ? proj.sourceCode
      : '// Este archivo está vacío.';
    dom.modalCodeViewer.classList.remove('hidden');
  }

  function closeCodeViewerModal() {
    dom.modalCodeViewer.classList.add('hidden');
    state.activeViewerProjId = null;
  }

  // Modal: Confirm File Deletion
  function openConfirmDeleteModal(proj) {
    if (!proj) return;
    state.pendingDeleteId = proj.id;
    dom.confirmDeleteMsg.textContent = `¿Seguro que quieres eliminar "${proj.fileName}"? Esta acción no se puede deshacer.`;
    dom.modalConfirmDelete.classList.remove('hidden');
  }

  function closeConfirmDeleteModal() {
    dom.modalConfirmDelete.classList.add('hidden');
    state.pendingDeleteId = null;
  }

  function bindEvents() {
    syncEyeButtonState(dom.ghTokenInput, dom.btnGhToggleToken);
    syncEyeButtonState(dom.apiKeyInput, dom.btnToggleKeyVis);
    syncEyeButtonState(dom.modalGhTokenInput, dom.btnModalGhToggle);

    dom.btnSettings.addEventListener('click', openSettingsModal);
    dom.btnSettingsClose.addEventListener('click', closeSettingsModal);
    dom.modalSettings.addEventListener('click', (e) => {
      if (e.target === dom.modalSettings) closeSettingsModal();
    });

    dom.btnSetThemeLight.addEventListener('click', () => applyTheme('light', true));
    dom.btnSetThemeDark.addEventListener('click', () => applyTheme('dark', true));

    dom.btnSettingsAiKey.addEventListener('click', () => {
      closeSettingsModal();
      state.pendingAiFixAfterKey = false;
      openApiKeyModal('');
    });

    dom.btnSettingsGhKey.addEventListener('click', () => {
      closeSettingsModal();
      openGitHubKeyModal('');
    });

    dom.btnSettingsResetRepo.addEventListener('click', () => {
      if (state.isRepoResetting) return;
      if (!state.hasGitHubToken) {
        dom.settingsRepoError.textContent = 'Primero configura tu API Key de GitHub.';
        dom.settingsRepoError.classList.remove('hidden');
        return;
      }
      dom.settingsRepoError.classList.add('hidden');
      openConfirmResetRepoModal();
    });

    dom.btnResetRepoCancel.addEventListener('click', closeConfirmResetRepoModal);
    dom.modalConfirmResetRepo.addEventListener('click', (e) => {
      if (e.target === dom.modalConfirmResetRepo) closeConfirmResetRepoModal();
    });
    dom.btnResetRepoOk.addEventListener('click', () => {
      closeConfirmResetRepoModal();
      if (state.isRepoResetting) return;
      if (!window.AndroidBridge || !window.AndroidBridge.recreateGitHubRepo) {
        window.showToast('Reiniciar repositorio requiere la app Android.', true);
        return;
      }
      state.isRepoResetting = true;
      dom.settingsRepoError.classList.add('hidden');
      updateSettingsModalUi();
      window.AndroidBridge.recreateGitHubRepo();
    });

    dom.ghConnBadge.addEventListener('click', () => openGitHubKeyModal(''));
    dom.btnModalGhToggle.addEventListener('click', () => {
      dom.modalGhTokenInput.type = dom.modalGhTokenInput.type === 'password' ? 'text' : 'password';
      syncEyeButtonState(dom.modalGhTokenInput, dom.btnModalGhToggle);
    });
    dom.btnModalGhCancel.addEventListener('click', closeGitHubKeyModal);
    dom.btnModalGhSave.addEventListener('click', () => {
      const token = dom.modalGhTokenInput.value.trim();
      if (!token) {
        dom.modalGhError.textContent = 'Pega tu Personal Access Token de GitHub antes de guardar.';
        dom.modalGhError.classList.remove('hidden');
        return;
      }
      dom.modalGhError.classList.add('hidden');
      if (window.AndroidBridge && window.AndroidBridge.saveGitHubToken) {
        state.isGitHubTokenSaving = true;
        dom.btnModalGhSave.disabled = true;
        dom.btnModalGhSave.textContent = 'Validando...';
        updateGitHubUi();
        window.AndroidBridge.saveGitHubToken(token);
      }
    });
    dom.btnModalGhClear.addEventListener('click', () => {
      if (window.AndroidBridge && window.AndroidBridge.clearGitHubToken) {
        window.AndroidBridge.clearGitHubToken();
      }
      closeGitHubKeyModal();
    });
    dom.modalGithubKey.addEventListener('click', (e) => {
      if (e.target === dom.modalGithubKey) closeGitHubKeyModal();
    });

    dom.btnToggleKeyVis.addEventListener('click', () => {
      dom.apiKeyInput.type = dom.apiKeyInput.type === 'password' ? 'text' : 'password';
      syncEyeButtonState(dom.apiKeyInput, dom.btnToggleKeyVis);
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
        scheduleDraftSave(active, 450);
      }
      updateCodeVisuals(dom.codeTextarea.value);
    });

    dom.codeTextarea.addEventListener('paste', () => {
      setTimeout(() => {
        const active = getActiveTab();
        if (active) {
          active.sourceCode = dom.codeTextarea.value;
          active.dirty = true;
          syncTabFormatFromSource(active);
          renderOpenTabs();
          updateCodeVisuals(dom.codeTextarea.value);
          saveDraftProject(active);
        }
      }, 30);
    });

    dom.codeTextarea.addEventListener('scroll', () => {
      if (dom.codeOverlayWrap && !dom.codeOverlayWrap.classList.contains('plain-mode')) {
        dom.codeHighlight.scrollTop = dom.codeTextarea.scrollTop;
        dom.codeHighlight.scrollLeft = dom.codeTextarea.scrollLeft;
      }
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
    dom.btnEditorGateGithub.addEventListener('click', () => switchTab('github'));

    // GitHub Actions Compiler Tab Events
    dom.btnGhToggleToken.addEventListener('click', () => {
      dom.ghTokenInput.type = dom.ghTokenInput.type === 'password' ? 'text' : 'password';
      syncEyeButtonState(dom.ghTokenInput, dom.btnGhToggleToken);
    });
    dom.btnGhSaveToken.addEventListener('click', () => {
      const token = dom.ghTokenInput.value.trim();
      if (!token) {
        dom.ghTokenError.textContent = 'Pega tu Personal Access Token de GitHub antes de guardar.';
        dom.ghTokenError.classList.remove('hidden');
        return;
      }
      dom.ghTokenError.classList.add('hidden');
      if (window.AndroidBridge && window.AndroidBridge.saveGitHubToken) {
        state.isGitHubTokenSaving = true;
        updateGitHubUi();
        window.AndroidBridge.saveGitHubToken(token);
      }
    });
    dom.btnGhClearToken.addEventListener('click', () => {
      if (window.AndroidBridge && window.AndroidBridge.clearGitHubToken) {
        window.AndroidBridge.clearGitHubToken();
      }
    });
    dom.btnGhPullEditor.addEventListener('click', pullFromEditorToGitHub);
    dom.ghCodeTextarea.addEventListener('input', updateGitHubFormatBadge);
    dom.ghFilenameInput.addEventListener('input', updateGitHubFormatBadge);
    dom.btnGhCompile.addEventListener('click', triggerGitHubCompile);
    dom.btnGhCancel.addEventListener('click', () => {
      if (window.AndroidBridge && window.AndroidBridge.cancelGitHubCompile) {
        window.AndroidBridge.cancelGitHubCompile();
      }
      state.isGitHubCompiling = false;
      dom.ghStatusCard.classList.add('hidden');
      updateGitHubUi();
    });
    dom.btnGhDownload.addEventListener('click', () => {
      const res = state.lastGitHubResult;
      if (!res || !res.success || !res.base64Bytes) return;
      exportCompiledBytes(res.fileName, base64ToBytes(res.base64Bytes));
    });
    dom.btnGhOpenEditor.addEventListener('click', () => {
      const res = state.lastGitHubResult;
      if (!res || !res.success) return;
      const savedProj = state.projects.find((p) => p.fileName === res.fileName && p.compiledBase64 === res.base64Bytes);
      if (savedProj) {
        openProjectInEditor(savedProj, false);
        setEditorSubMode('inspect');
      }
    });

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

    dom.btnFilesViewCode.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.selectedFileId);
      if (proj) openCodeViewerModal(proj);
    });

    dom.btnViewerClose.addEventListener('click', closeCodeViewerModal);
    dom.btnViewerEdit.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.activeViewerProjId);
      closeCodeViewerModal();
      if (proj) openProjectInEditor(proj, false);
    });
    dom.modalCodeViewer.addEventListener('click', (e) => {
      if (e.target === dom.modalCodeViewer) closeCodeViewerModal();
    });

    dom.btnFilesEdit.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.selectedFileId);
      if (proj) openProjectInEditor(proj, false);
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
      if (proj) openConfirmDeleteModal(proj);
    });

    dom.btnConfirmDeleteCancel.addEventListener('click', closeConfirmDeleteModal);
    dom.modalConfirmDelete.addEventListener('click', (e) => {
      if (e.target === dom.modalConfirmDelete) closeConfirmDeleteModal();
    });
    dom.btnConfirmDeleteOk.addEventListener('click', () => {
      const id = state.pendingDeleteId;
      closeConfirmDeleteModal();
      if (!id) return;
      const proj = state.projects.find((p) => p.id === id);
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

      state.hasGitHubToken = Boolean(payload.hasGitHubToken);
      state.githubOwner = payload.githubOwner || '';
      state.githubRepo = payload.githubRepo || 'cleo-studio-sanny-builder';
      updateGitHubUi();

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
      state.projects = JSON.parse(arrayJson);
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
    try {
      const res = JSON.parse(payloadJson);
      if (res.success && res.catalogJson) {
        const stats = applySblCatalogPayload(res.catalogJson);
        window.showToast(`Biblioteca Sanny Builder lista: ${stats.commandCount} opcodes offline`, false);
      } else {
        updateCatalogStatusUi();
        window.showToast(res.error || 'No se pudo actualizar la biblioteca Sanny Builder.', true);
      }
    } catch (_) {
      updateCatalogStatusUi();
      window.showToast('Error al procesar la biblioteca Sanny Builder', true);
    }
  };

  window.onSannyLibraryCleared = function () {
    Cleo.clearExternalCatalog();
    rebuildDynamicKeywords();
    updateCatalogStatusUi();
    updateCodeVisuals(dom.codeTextarea.value);
  };

  window.onOnlineRetryResult = function (payloadJson) {
    state.isRetryingOnline = false;
    const active = getActiveTab();
    try {
      const res = JSON.parse(payloadJson);
      if (res.success && res.catalogJson) {
        const stats = applySblCatalogPayload(res.catalogJson);
        if (active) {
          runCompile(true);
          if (active.lastCompileResult && active.lastCompileResult.success) {
            window.showToast(`Definiciones actualizadas (${stats.commandCount} opcodes): compilado sin errores`, false);
          } else {
            window.showToast(`Catálogo actualizado (${stats.commandCount} opcodes). Revisa el detalle o usa Arreglar con IA.`, true);
          }
        }
      } else {
        if (active) renderConsole(active.lastCompileResult, active);
        window.showToast(res.error || 'No se pudieron actualizar las definiciones desde internet.', true);
      }
    } catch (_) {
      if (active) renderConsole(active.lastCompileResult, active);
      window.showToast('Error al procesar las definiciones de internet.', true);
    }
  };

  window.onGitHubTokenStatus = function (payloadJson) {
    state.isGitHubTokenSaving = false;
    try {
      const res = JSON.parse(payloadJson);
      state.hasGitHubToken = Boolean(res.connected);
      state.githubOwner = res.owner || '';
      state.githubRepo = res.repo || 'cleo-studio-sanny-builder';
      const modalOpen = !dom.modalGithubKey.classList.contains('hidden');
      if (res.error) {
        if (modalOpen) {
          dom.modalGhError.textContent = res.error;
          dom.modalGhError.classList.remove('hidden');
        } else {
          dom.ghTokenError.textContent = res.error;
          dom.ghTokenError.classList.remove('hidden');
        }
      } else {
        dom.ghTokenError.classList.add('hidden');
        dom.modalGhError.classList.add('hidden');
        if (state.hasGitHubToken) {
          dom.ghTokenInput.value = '';
          dom.modalGhTokenInput.value = '';
          if (modalOpen) {
            closeGitHubKeyModal();
          }
        }
      }
    } catch (_) {}
    if (!dom.modalGithubKey.classList.contains('hidden')) {
      dom.btnModalGhSave.disabled = false;
      dom.btnModalGhSave.textContent = state.hasGitHubToken ? 'Reemplazar token' : 'Guardar token';
    }
    updateGitHubUi();
  };

  window.onGitHubBuildProgress = function (payloadJson) {
    try {
      const prog = JSON.parse(payloadJson);
      dom.ghStatusCard.classList.remove('hidden');
      dom.ghStatusTitle.textContent = prog.title || 'Compilando en GitHub Actions...';
      dom.ghStatusDetail.textContent = prog.detail || '';
      const pct = Math.max(8, Math.min(98, Number(prog.percent) || 20));
      dom.ghProgressFill.style.width = pct + '%';
    } catch (_) {}
  };

  window.onGitHubBuildResult = function (payloadJson) {
    state.isGitHubCompiling = false;
    dom.ghStatusCard.classList.add('hidden');
    updateGitHubUi();

    try {
      const res = JSON.parse(payloadJson);
      if (res.cancelled) {
        window.showToast('Compilación en GitHub cancelada.', false);
        return;
      }
      state.lastGitHubResult = res;

      if (res.success && res.base64Bytes) {
        const newProj = {
          id: 'gh_' + Date.now(),
          fileName: res.fileName,
          format: res.format === 'csi' ? 'csi' : 'csa',
          description: `Compilado con Sanny Builder oficial en GitHub Actions (${res.owner}/${res.repo}).`,
          sourceCode: state.lastGitHubSource || dom.ghCodeTextarea.value,
          compiledBase64: res.base64Bytes,
          byteSize: res.byteSize || 0,
          updatedAt: Date.now()
        };
        state.projects.unshift(newProj);
        state.selectedFileId = newProj.id;
        if (window.AndroidBridge && window.AndroidBridge.saveProject) {
          window.AndroidBridge.saveProject(JSON.stringify(newProj));
        }
        renderGitHubResultCard(res);
        window.showToast(`Listo: ${res.fileName} (${Cleo.formatBytesSize(res.byteSize)})`, false);
      } else {
        renderGitHubResultCard(res);
        window.showToast(res.error || 'Sanny Builder reportó errores.', true);
      }
    } catch (_) {
      window.showToast('Error al leer la respuesta de GitHub Actions.', true);
    }
  };

  window.onGitHubRepoResetResult = function (payloadJson) {
    state.isRepoResetting = false;
    try {
      const res = JSON.parse(payloadJson);
      if (res.success) {
        state.githubOwner = res.owner || state.githubOwner;
        state.githubRepo = res.repo || state.githubRepo;
        if (dom.settingsRepoError) dom.settingsRepoError.classList.add('hidden');
      } else if (dom.settingsRepoError) {
        dom.settingsRepoError.textContent = res.error || 'No se pudo recrear el repositorio.';
        dom.settingsRepoError.classList.remove('hidden');
      }
    } catch (_) {
      if (dom.settingsRepoError) {
        dom.settingsRepoError.textContent = 'Error inesperado al reiniciar el repositorio.';
        dom.settingsRepoError.classList.remove('hidden');
      }
    }
    updateGitHubUi();
    updateSettingsModalUi();
  };

  window.handleSystemBack = function () {
    if (!dom.modalConfirmResetRepo.classList.contains('hidden')) {
      closeConfirmResetRepoModal();
      return true;
    }
    if (!dom.modalConfirmDelete.classList.contains('hidden')) {
      closeConfirmDeleteModal();
      return true;
    }
    if (!dom.modalCodeViewer.classList.contains('hidden')) {
      closeCodeViewerModal();
      return true;
    }
    if (!dom.modalGithubKey.classList.contains('hidden')) {
      closeGitHubKeyModal();
      return true;
    }
    if (!dom.modalApiKey.classList.contains('hidden')) {
      closeApiKeyModal();
      return true;
    }
    if (!dom.modalSettings.classList.contains('hidden')) {
      closeSettingsModal();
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
