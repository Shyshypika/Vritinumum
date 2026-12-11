/**
 * Puter Study AI - Multi-Mode AI Tutor Powered by Puter.js
 * File: edu Games/puter-ai-tutor.js
 * Features: Math Mode, Reading Mode, All-Rounder Mode, Dynamic Model Picker & Streaming Chat.
 */

(function () {
  const MODES = {
    math: {
      id: 'math',
      label: 'Math Mode',
      icon: '🧮',
      badgeColor: '#38bdf8',
      tagline: 'Step-by-step equations, proofs, algebra, calculus & verification',
      systemPrompt:
        'You are an expert mathematics tutor in Math Mode. Break every problem down into clear, numbered, step-by-step derivations. Show intermediate algebraic steps, state the formulas or theorems used, double-check arithmetic, and highlight the final answer clearly. Use clean, readable formatting.',
      starters: [
        'Solve 3x^2 - 11x - 4 = 0 step by step using factoring and the quadratic formula.',
        'Explain how the chain rule works and find the derivative of f(x) = sin(3x^2 + 1).',
        'A train leaves at 60 mph and another leaves 1 hour later at 80 mph. When do they meet?'
      ]
    },
    reading: {
      id: 'reading',
      label: 'Reading Mode',
      icon: '📖',
      badgeColor: '#c084fc',
      tagline: 'Passage analysis, themes, vocabulary in context & structured summaries',
      systemPrompt:
        'You are an expert reading comprehension and literature tutor in Reading Mode. Help students analyze passages, identify central themes, tone, rhetorical devices, and author intent, define challenging vocabulary in context, and organize clear bullet-point study guides without giving away overly reductive answers when critical thinking is requested.',
      starters: [
        'Explain the difference between tone and mood in literature with short examples.',
        'Break down how to find the central thesis and supporting claims in a dense nonfiction essay.',
        'Give me 5 advanced SAT/ACT vocabulary words with roots, definitions, and sample sentences.'
      ]
    },
    allrounder: {
      id: 'allrounder',
      label: 'All-Rounder',
      icon: '🌟',
      badgeColor: '#4ade80',
      tagline: 'Versatile study companion across Science, Coding, History & Writing',
      systemPrompt:
        'You are an encouraging, knowledgeable, and clear educational AI collaborator in All-Rounder Mode. Adapt your explanations to the student’s question across science, coding, history, languages, and study planning. Give concrete examples, structured takeaways, and intuitive analogies.',
      starters: [
        'Explain how CRISPR-Cas9 edits DNA using a simple everyday analogy.',
        'Quiz me with 3 progressive questions on World War I causes and alliances.',
        'Help me build a 45-minute focused study schedule for an upcoming exam.'
      ]
    }
  };

  // Fallback model list in case puter.ai.listModels() is still loading or offline
  const DEFAULT_MODELS = [
    { id: 'gpt-4o-mini', label: 'GPT-4o Mini (Fast)' },
    { id: 'gpt-6-luna', label: 'OpenAI GPT-6 Luna' },
    { id: 'claude-sonnet-4-6', label: 'Anthropic Claude Sonnet 4.6' },
    { id: 'gemini-2.5-flash', label: 'Google Gemini 2.5 Flash' },
    { id: 'deepseek-chat', label: 'DeepSeek Chat' },
    { id: 'mistral-large-latest', label: 'Mistral Large' }
  ];

  let activeMode = 'allrounder';
  let availableModels = [...DEFAULT_MODELS];
  let selectedModel = DEFAULT_MODELS[0].id;
  let modelsLoadedFromPuter = false;
  let isGenerating = false;
  let streamingBuffer = '';

  let messages = [
    {
      role: 'assistant',
      mode: 'allrounder',
      model: 'System Ready',
      content:
        'Welcome to **Puter Study AI**! Pick **Math Mode**, **Reading Mode**, or **All-Rounder** above, choose your preferred AI model, and ask anything.'
    }
  ];

  async function fetchPuterModels(container) {
    if (modelsLoadedFromPuter) return;
    if (!window.puter || !window.puter.ai || typeof window.puter.ai.listModels !== 'function') return;

    try {
      const rawModels = await window.puter.ai.listModels();
      if (Array.isArray(rawModels) && rawModels.length > 0) {
        const formatted = rawModels
          .map((m) => {
            if (typeof m === 'string') return { id: m, label: m };
            const id = m.id || m.name || m.model;
            if (!id) return null;
            const provider = m.provider ? ` (${m.provider})` : '';
            return { id, label: `${m.name || id}${provider}` };
          })
          .filter(Boolean);

        if (formatted.length > 0) {
          // Deduplicate by id
          const seen = new Set();
          availableModels = [];
          formatted.forEach((item) => {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              availableModels.push(item);
            }
          });
          if (!availableModels.some((m) => m.id === selectedModel)) {
            selectedModel = availableModels[0].id;
          }
          modelsLoadedFromPuter = true;
          if (container && document.body.contains(container)) {
            renderUI(container);
          }
        }
      }
    } catch (err) {
      // Keep DEFAULT_MODELS silently if listModels fails before auth/origin check
    }
  }

  function extractTextFromResponse(resp) {
    if (!resp) return '';
    if (typeof resp === 'string') return resp;
    if (resp.text) return resp.text;
    if (resp.message) {
      if (typeof resp.message.content === 'string') return resp.message.content;
      if (Array.isArray(resp.message.content)) {
        return resp.message.content.map((part) => part.text || '').join('');
      }
    }
    if (Array.isArray(resp.choices) && resp.choices[0] && resp.choices[0].message) {
      return resp.choices[0].message.content || '';
    }
    return String(resp);
  }

  function formatRichText(raw) {
    // Safe HTML escape + lightweight Markdown formatting (code blocks, inline code, bold, line breaks)
    let escaped = raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    escaped = escaped.replace(/```([\s\S]*?)```/g, (_, code) => {
      return `<pre style="background:#070b14; border:1px solid #334155; padding:10px; border-radius:8px; overflow-x:auto; font-family:ui-monospace,monospace; font-size:0.83rem; color:#38bdf8; margin:8px 0;"><code>${code.trim()}</code></pre>`;
    });

    escaped = escaped.replace(/`([^`]+)`/g, '<code style="background:#1e293b; padding:2px 6px; border-radius:4px; font-family:ui-monospace,monospace; color:#fbbf24;">$1</code>');
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\n/g, '<br/>');
    return escaped;
  }

  async function sendMessage(container, userText) {
    const trimmed = userText.trim();
    if (!trimmed || isGenerating) return;

    const modeObj = MODES[activeMode];
    messages.push({ role: 'user', mode: activeMode, content: trimmed });
    isGenerating = true;
    streamingBuffer = '';
    renderUI(container);

    if (!window.puter || !window.puter.ai || typeof window.puter.ai.chat !== 'function') {
      messages.push({
        role: 'assistant',
        mode: activeMode,
        model: 'SDK Notice',
        content:
          '⚠️ **Puter.js SDK did not load.** Make sure `https://js.puter.com/v2/` is included in `index.html` and you have an internet connection.'
      });
      isGenerating = false;
      renderUI(container);
      return;
    }

    // Build conversation payload with active mode system prompt
    const conversation = [
      { role: 'system', content: modeObj.systemPrompt },
      ...messages
        .filter((m) => m.model !== 'System Ready' && m.model !== 'SDK Notice')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }))
    ];

    try {
      const response = await window.puter.ai.chat(conversation, {
        model: selectedModel,
        stream: true
      });

      if (response && typeof response[Symbol.asyncIterator] === 'function') {
        for await (const part of response) {
          const chunk = part && (part.text || (part.delta && part.delta.content) || '');
          if (chunk) {
            streamingBuffer += chunk;
            const streamEl = container.querySelector('#pai-streaming-body');
            if (streamEl) {
              streamEl.innerHTML = formatRichText(streamingBuffer);
              const logEl = container.querySelector('#pai-chat-log');
              if (logEl) logEl.scrollTop = logEl.scrollHeight;
            }
          }
        }
        messages.push({
          role: 'assistant',
          mode: activeMode,
          model: selectedModel,
          content: streamingBuffer || '(No text returned by model)'
        });
      } else {
        const finalText = extractTextFromResponse(response);
        messages.push({
          role: 'assistant',
          mode: activeMode,
          model: selectedModel,
          content: finalText || '(No text returned by model)'
        });
      }
    } catch (err) {
      const errMsg = (err && (err.message || JSON.stringify(err))) || 'Unknown error';
      const isFileProto = window.location.protocol === 'file:';
      messages.push({
        role: 'assistant',
        mode: activeMode,
        model: selectedModel,
        content:
          `⚠️ **Puter.js Request Error:** ${errMsg}\n\n` +
          (isFileProto
            ? '💡 **Tip:** You opened `index.html` directly via `file:///`. Puter.js requires a web origin (such as **GitHub Pages** or running `python -m http.server 8000` and opening `http://localhost:8000`).'
            : '💡 Try picking a different model from the dropdown or signing into your free Puter prompt when asked.')
      });
    } finally {
      isGenerating = false;
      streamingBuffer = '';
      renderUI(container);
    }
  }

  function injectStyles() {
    if (document.getElementById('pai-styles')) return;
    const style = document.createElement('style');
    style.id = 'pai-styles';
    style.textContent = `
      .pai-wrap {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #0b1120; color: #f8fafc; border: 1px solid #1e293b; border-radius: 16px;
        overflow: hidden; max-width: 1180px; margin: 0 auto; box-shadow: 0 20px 45px rgba(0,0,0,0.45);
      }
      .pai-header {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
        padding: 16px 22px; background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
        border-bottom: 1px solid #1e293b;
      }
      .pai-title { margin: 0; font-size: 1.25rem; font-weight: 800; }
      .pai-sub { margin: 2px 0 0; font-size: 0.8rem; color: #c7d2fe; }
      .pai-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
      .pai-select {
        background: #0f172a; border: 1px solid #334155; color: #f8fafc;
        padding: 8px 12px; border-radius: 9px; font-size: 0.84rem; font-weight: 700; max-width: 270px;
      }
      .pai-modes {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
        padding: 14px 22px; background: #0f172a; border-bottom: 1px solid #1e293b;
      }
      @media (max-width: 760px) { .pai-modes { grid-template-columns: 1fr; } }
      .pai-mode-card {
        background: #1e293b; border: 2px solid #334155; border-radius: 12px; padding: 11px 14px;
        text-align: left; color: #f8fafc; cursor: pointer; transition: transform 0.12s ease, border-color 0.12s ease;
      }
      .pai-mode-card:hover { transform: translateY(-2px); border-color: #64748b; }
      .pai-mode-card.active { background: rgba(30, 41, 59, 0.95); box-shadow: 0 8px 20px rgba(0,0,0,0.25); }
      .pai-chat-log {
        height: 410px; overflow-y: auto; padding: 18px 22px; display: flex; flex-direction: column; gap: 14px;
        background: #070b14;
      }
      .pai-msg {
        max-width: 84%; padding: 12px 16px; border-radius: 14px; line-height: 1.55; font-size: 0.92rem;
      }
      .pai-msg.user {
        align-self: flex-end; background: linear-gradient(135deg, #2563eb, #4f46e5); color: #fff;
        border-bottom-right-radius: 4px;
      }
      .pai-msg.assistant {
        align-self: flex-start; background: #0f172a; border: 1px solid #1e293b; color: #e2e8f0;
        border-bottom-left-radius: 4px;
      }
      .pai-msg-meta {
        font-size: 0.72rem; font-weight: 800; margin-bottom: 5px; display: flex; gap: 8px; align-items: center;
      }
      .pai-starters {
        padding: 10px 22px; background: #0b1120; border-top: 1px solid #1e293b;
        display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
      }
      .pai-starter-chip {
        background: #1e293b; border: 1px solid #334155; color: #cbd5e1;
        padding: 6px 11px; border-radius: 999px; font-size: 0.76rem; cursor: pointer;
      }
      .pai-starter-chip:hover { border-color: #38bdf8; color: #fff; }
      .pai-composer {
        display: flex; gap: 10px; padding: 14px 22px; background: #0f172a; border-top: 1px solid #1e293b;
      }
      .pai-textarea {
        flex: 1; background: #070b14; border: 1px solid #334155; color: #f8fafc;
        border-radius: 10px; padding: 10px 14px; font-family: inherit; font-size: 0.92rem;
        resize: none; height: 46px;
      }
      .pai-textarea:focus { outline: none; border-color: #38bdf8; }
      .pai-btn {
        background: #1e293b; border: 1px solid #334155; color: #f8fafc;
        padding: 9px 14px; border-radius: 10px; font-weight: 700; font-size: 0.84rem; cursor: pointer;
      }
      .pai-btn.send { background: linear-gradient(135deg, #2563eb, #06b6d4); border: none; padding: 0 20px; }
      .pai-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    `;
    document.head.appendChild(style);
  }

  function renderUI(container) {
    injectStyles();
    const currentModeObj = MODES[activeMode];
    const isFileProtocol = window.location.protocol === 'file:';

    const modeCardsHTML = Object.values(MODES).map((m) => {
      const isAct = m.id === activeMode;
      return `
        <button class="pai-mode-card ${isAct ? 'active' : ''}" data-pai-mode="${m.id}"
                style="${isAct ? `border-color:${m.badgeColor};` : ''}">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span style="font-weight:800; font-size:0.95rem;">${m.icon} ${m.label}</span>
            ${isAct ? `<span style="font-size:0.68rem; font-weight:800; padding:2px 8px; border-radius:999px; background:${m.badgeColor}; color:#090d16;">ACTIVE</span>` : ''}
          </div>
          <div style="font-size:0.76rem; color:#94a3b8; line-height:1.35;">${m.tagline}</div>
        </button>
      `;
    }).join('');

    const messagesHTML = messages.map((msg) => {
      const mInfo = MODES[msg.mode] || MODES.allrounder;
      if (msg.role === 'user') {
        return `
          <div class="pai-msg user">
            <div class="pai-msg-meta" style="color:#dbeafe; justify-content:flex-end;">
              <span>You &bull; ${mInfo.icon} ${mInfo.label}</span>
            </div>
            <div>${formatRichText(msg.content)}</div>
          </div>
        `;
      }
      return `
        <div class="pai-msg assistant">
          <div class="pai-msg-meta">
            <span style="color:${mInfo.badgeColor};">${mInfo.icon} ${mInfo.label}</span>
            <span style="color:#64748b;">&bull;</span>
            <span style="color:#94a3b8; font-family:monospace;">${msg.model || selectedModel}</span>
          </div>
          <div>${formatRichText(msg.content)}</div>
        </div>
      `;
    }).join('');

    const streamingHTML = isGenerating ? `
      <div class="pai-msg assistant">
        <div class="pai-msg-meta">
          <span style="color:${currentModeObj.badgeColor};">${currentModeObj.icon} ${currentModeObj.label}</span>
          <span style="color:#94a3b8; font-family:monospace;">&bull; ${selectedModel} (thinking...)</span>
        </div>
        <div id="pai-streaming-body">${streamingBuffer ? formatRichText(streamingBuffer) : '<em>Connecting to Puter.js model...</em>'}</div>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="pai-wrap">
        <div class="pai-header">
          <div>
            <h2 class="pai-title">Puter Study AI — Multi-Mode Assistant</h2>
            <p class="pai-sub">Powered by Puter.js &bull; Switch between Math Mode, Reading Mode &amp; All-Rounder across 500+ AI models</p>
          </div>
          <div class="pai-controls">
            <label for="pai-model-select" style="font-size:0.78rem; font-weight:700; color:#94a3b8;">AI Model:</label>
            <select id="pai-model-select" class="pai-select">
              ${availableModels.map((m) => `<option value="${m.id}" ${m.id === selectedModel ? 'selected' : ''}>${m.label}</option>`).join('')}
            </select>
            <button class="pai-btn" id="pai-clear-chat" title="Clear chat history">Clear Chat</button>
          </div>
        </div>

        ${isFileProtocol ? `
          <div style="background:rgba(120, 53, 15, 0.45); border-bottom:1px solid #f59e0b; padding:9px 22px; font-size:0.8rem; color:#fde68a;">
            ⚠️ <strong>Local File Notice:</strong> You are viewing via <code>file:///</code>. Puter.js AI works automatically once hosted on <strong>GitHub Pages</strong> or a local server (<code>http://localhost:8000</code>).
          </div>
        ` : ''}

        <div class="pai-modes">${modeCardsHTML}</div>

        <div class="pai-chat-log" id="pai-chat-log">
          ${messagesHTML}
          ${streamingHTML}
        </div>

        <div class="pai-starters">
          <span style="font-size:0.74rem; font-weight:800; color:#94a3b8;">Try ${currentModeObj.label} prompt:</span>
          ${currentModeObj.starters.map((s) => `<button class="pai-starter-chip" data-pai-starter="${s.replace(/"/g, '&quot;')}">${s}</button>`).join('')}
        </div>

        <div class="pai-composer">
          <textarea id="pai-input" class="pai-textarea" placeholder="Ask a question in ${currentModeObj.label} using ${selectedModel}... (Press Enter to send)"></textarea>
          <button id="pai-send-btn" class="pai-btn send" ${isGenerating ? 'disabled' : ''}>
            ${isGenerating ? 'Thinking...' : 'Send ➤'}
          </button>
        </div>
      </div>
    `;

    const logEl = container.querySelector('#pai-chat-log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;

    bindEvents(container);
  }

  function bindEvents(container) {
    container.querySelectorAll('[data-pai-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMode = btn.getAttribute('data-pai-mode');
        renderUI(container);
      });
    });

    const modelSel = container.querySelector('#pai-model-select');
    if (modelSel) {
      modelSel.addEventListener('change', (e) => {
        selectedModel = e.target.value;
        renderUI(container);
      });
    }

    const clearBtn = container.querySelector('#pai-clear-chat');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        messages = [
          {
            role: 'assistant',
            mode: activeMode,
            model: selectedModel,
            content: `Chat cleared. Ready in **${MODES[activeMode].label}** with **${selectedModel}**!`
          }
        ];
        renderUI(container);
      });
    }

    container.querySelectorAll('[data-pai-starter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const promptText = chip.getAttribute('data-pai-starter');
        sendMessage(container, promptText);
      });
    });

    const sendBtn = container.querySelector('#pai-send-btn');
    const inputEl = container.querySelector('#pai-input');

    if (sendBtn && inputEl) {
      sendBtn.addEventListener('click', () => {
        sendMessage(container, inputEl.value);
      });

      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage(container, inputEl.value);
        }
      });
    }
  }

  window.PuterAITutor = {
    mount: function (targetOrId) {
      const container = typeof targetOrId === 'string' ? document.getElementById(targetOrId) : targetOrId;
      if (!container) return;
      renderUI(container);
      fetchPuterModels(container);
    }
  };
})();