/*
 * Raciocínio Puro — lógica da aplicação.
 * - Renderiza exercícios e navegação.
 * - Executa o código do usuário em um Web Worker (com timeout de 3s).
 * - Salva código e progresso no localStorage e Supabase (se logado).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "raciocinio-puro-v1";
  const TIMEOUT_MS = 3000;

  // Configurações Supabase
  const SUPABASE_URL = "https://wxihlegbsunywyidobnk.supabase.co";
  const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4aWhsZWdic3VueXd5aWRvYm5rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NjIyMDQsImV4cCI6MjExMTQzODIwNH0.ylNfk4nWF2qM-jECraFopjGm968toXC5TJdf1Zye8IY";
  
  let supabase = null;
  if (window.supabase) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }

  const els = {
    nav: document.getElementById("exercise-nav"),
    progressText: document.getElementById("progress-text"),
    progressPct: document.getElementById("progress-pct"),
    progressBar: document.getElementById("progress-bar"),
    progressFill: document.getElementById("progress-fill"),
    number: document.getElementById("ex-number"),
    level: document.getElementById("ex-level"),
    title: document.getElementById("ex-title"),
    statement: document.getElementById("ex-statement"),
    examples: document.getElementById("ex-examples"),
    editorName: document.getElementById("editor-name"),
    code: document.getElementById("code"),
    runBtn: document.getElementById("run-btn"),
    solutionBtn: document.getElementById("solution-btn"),
    resetBtn: document.getElementById("reset-btn"),
    results: document.getElementById("results"),
    solutionPanel: document.getElementById("solution-panel"),
    prevBtn: document.getElementById("prev-btn"),
    nextBtn: document.getElementById("next-btn"),
    pagerText: document.getElementById("pager-text"),
    // Auth
    loginBtn: document.getElementById("login-btn"),
    logoutBtn: document.getElementById("logout-btn"),
    emailInput: document.getElementById("email-input"),
    userInfo: document.getElementById("user-info"),
    loginForm: document.getElementById("login-form"),
    userEmail: document.getElementById("user-email"),
    syncStatus: document.getElementById("sync-status")
  };

  /* ---------------- Estado ---------------- */

  function loadLocalState() {
    const base = { codes: {}, done: [], current: 0 };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;

      const codes = {};
      if (parsed.codes && typeof parsed.codes === "object") {
        Object.keys(parsed.codes).forEach((key) => {
          if (typeof parsed.codes[key] === "string") codes[key] = parsed.codes[key];
        });
      }

      const done = Array.isArray(parsed.done)
        ? parsed.done.filter((id) => Number.isInteger(id))
        : [];

      return {
        codes,
        done: Array.from(new Set(done)),
        current: Number.isInteger(parsed.current) ? parsed.current : 0,
      };
    } catch (err) {
      return base;
    }
  }

  let state = loadLocalState();
  let user = null;
  let runId = 0;
  let saveTimer = null;

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {}
  }

  /* ---------------- Supabase Sync ---------------- */

  async function syncFromSupabase() {
    if (!supabase || !user) return;

    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('exercise_id, code, completed');

      if (error) throw error;

      if (data) {
        data.forEach(item => {
          const exId = parseInt(item.exercise_id);
          if (item.code) state.codes[exId] = item.code;
          if (item.completed && !state.done.includes(exId)) {
            state.done.push(exId);
          }
        });
        saveLocalState();
        openExercise(state.current, false);
      }
    } catch (err) {
      console.error("Erro ao sincronizar do Supabase:", err);
    }
  }

  async function syncToSupabase(exerciseId) {
    if (!supabase || !user) return;

    const code = state.codes[exerciseId] || "";
    const completed = state.done.includes(exerciseId);

    try {
      const { error } = await supabase
        .from('user_progress')
        .upsert({
          user_id: user.id,
          exercise_id: exerciseId.toString(),
          code: code,
          completed: completed,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id, exercise_id' });

      if (error) throw error;
    } catch (err) {
      console.error("Erro ao salvar no Supabase:", err);
    }
  }

  /* ---------------- Auth ---------------- */

  async function handleLogin() {
    const email = els.emailInput.value.trim();
    if (!email) return alert("Por favor, digite seu e-mail.");

    els.loginBtn.disabled = true;
    els.loginBtn.textContent = "Enviando...";

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.href
      }
    });

    if (error) {
      alert("Erro ao enviar link mágico: " + error.message);
      els.loginBtn.disabled = false;
      els.loginBtn.textContent = "Entrar";
    } else {
      alert("Link mágico enviado! Verifique seu e-mail para entrar.");
      els.emailInput.value = "";
      els.loginBtn.disabled = false;
      els.loginBtn.textContent = "Entrar";
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  if (supabase) {
    // Tenta recuperar sessão atual imediatamente
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        user = session.user;
        updateUIForUser();
      }
    });

    supabase.auth.onAuthStateChange((event, session) => {
      user = session?.user || null;
      updateUIForUser();
    });
  }

  function updateUIForUser() {
    if (user) {
      els.userEmail.textContent = user.email;
      els.syncStatus.classList.add('online');
      els.userInfo.style.display = "flex";
      els.loginForm.style.display = "none";
      syncFromSupabase();
    } else {
      els.syncStatus?.classList.remove('online');
      els.userInfo.style.display = "none";
      els.loginForm.style.display = "block";
      state = loadLocalState();
      openExercise(state.current, false);
    }
  }

  /* ---------------- Verificação de código ---------------- */

  function runChecks(payload) {
    const data = payload || {};
    const code = String(data.code || "");
    const tests = Array.isArray(data.tests) ? data.tests : [];
    const fnName = String(data.fnName || "solucao");

    const fmt = (value) => {
      if (typeof value === "string") return JSON.stringify(value);
      if (Array.isArray(value)) return "[" + value.map(fmt).join(", ") + "]";
      if (value === undefined) return "undefined";
      if (typeof value === "function") return "função";
      if (typeof value === "object" && value !== null) {
        try {
          return JSON.stringify(value);
        } catch (err) {
          return String(value);
        }
      }
      return String(value);
    };

    const clone = (value) => {
      try {
        return structuredClone(value);
      } catch (err) {
        return value;
      }
    };

    let fn;
    try {
      const factory = new Function(
        code + "\nreturn typeof " + fnName + " === 'function' ? " + fnName + " : undefined;"
      );
      fn = factory();
    } catch (err) {
      return {
        type: "fatal",
        message: "Erro no seu código: " + (err && err.message ? err.message : String(err)),
      };
    }

    if (typeof fn !== "function") {
      return {
        type: "fatal",
        message: "Não encontrei a função " + fnName + "(). Confira se o nome está correto.",
      };
    }

    const results = tests.map((test) => {
      const args = Array.isArray(test.args) ? test.args : [];
      const call = fnName + "(" + args.map(fmt).join(", ") + ")";

      try {
        const received = fn.apply(null, args.map(clone));
        let ok;
        try {
          ok = JSON.stringify(received) === JSON.stringify(test.expected);
        } catch (err) {
          ok = received === test.expected;
        }
        return {
          ok,
          call,
          expected: fmt(test.expected),
          received: fmt(received),
        };
      } catch (err) {
        return {
          ok: false,
          call,
          expected: fmt(test.expected),
          error: err && err.name ? err.name + ": " + err.message : String(err),
        };
      }
    });

    return { type: "results", results };
  }

  let workerUrl = null;
  try {
    const workerSource =
      "self.onmessage = function (event) { self.postMessage((" +
      runChecks.toString() +
      ")(event.data)); };";
    workerUrl = URL.createObjectURL(
      new Blob([workerSource], { type: "application/javascript" })
    );
  } catch (err) {
    workerUrl = null;
  }

  /* ---------------- Interface ---------------- */

  function updateProgress() {
    const total = EXERCISES.length;
    const done = state.done.filter((id) => EXERCISES.some((ex) => ex.id === id)).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    els.progressText.textContent = done + " de " + total + " concluídos";
    els.progressPct.textContent = pct + "%";
    els.progressFill.style.width = pct + "%";
    els.progressBar.setAttribute("aria-valuenow", String(pct));
  }

  function renderNav() {
    els.nav.innerHTML = "";
    EXERCISES.forEach((exercise, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-chip";
      btn.textContent = String(exercise.id);
      btn.title = exercise.title;
      btn.setAttribute(
        "aria-label",
        "Exercício " + exercise.id + ": " + exercise.title
      );
      if (state.done.includes(exercise.id)) btn.classList.add("done");
      if (index === state.current) {
        btn.classList.add("active");
        btn.setAttribute("aria-current", "step");
      }
      btn.addEventListener("click", () => openExercise(index, true));
      els.nav.appendChild(btn);
    });
  }

  function openExercise(index, shouldScroll) {
    if (index < 0 || index >= EXERCISES.length) return;

    state.current = index;
    saveLocalState();

    const exercise = EXERCISES[state.current];

    els.number.textContent = "Exercício " + exercise.id;
    els.level.textContent = exercise.level;
    els.level.className = "level " + exercise.levelClass;
    els.title.textContent = exercise.title;
    els.statement.innerHTML = exercise.statement;
    els.examples.innerHTML = exercise.examples
      .map(
        (example) =>
          '<div class="example"><code>' +
          escapeHtml(example.call) +
          '</code><span class="arrow" aria-hidden="true">→</span><code>' +
          escapeHtml(example.result) +
          "</code></div>"
      )
      .join("");

    els.editorName.textContent = "exercicio-" + exercise.id + ".js";
    els.code.value =
      typeof state.codes[exercise.id] === "string"
        ? state.codes[exercise.id]
        : exercise.starter;
    els.code.setAttribute("aria-label", "Editor de código do exercício " + exercise.id);

    els.results.hidden = true;
    els.results.innerHTML = "";
    els.solutionPanel.hidden = true;
    els.solutionPanel.innerHTML = "";
    els.solutionBtn.textContent = "Ver solução";
    els.solutionBtn.setAttribute("aria-expanded", "false");

    els.pagerText.textContent = state.current + 1 + " / " + EXERCISES.length;
    els.prevBtn.disabled = state.current === 0;
    els.nextBtn.disabled = state.current === EXERCISES.length - 1;

    renderNav();
    updateProgress();

    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showError(message) {
    els.results.hidden = false;
    els.results.innerHTML =
      '<div class="error-box"><strong>Não foi possível executar</strong><pre>' +
      escapeHtml(message) +
      "</pre></div>";
    els.results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderResults(results, allOk) {
    const passed = results.filter((result) => result.ok).length;

    let html =
      '<div class="results-head"><span>Resultados</span><span class="results-summary' +
      (allOk ? " ok" : "") +
      '">' +
      passed +
      " de " +
      results.length +
      " testes passaram</span></div>";

    html += '<ul class="results-list">';
    results.forEach((result) => {
      if (result.ok) {
        html +=
          '<li class="result ok"><span class="icon" aria-hidden="true">✓</span><code>' +
          escapeHtml(result.call) +
          '</code><span class="value">→ ' +
          escapeHtml(result.received) +
          "</span></li>";
      } else if (result.error) {
        html +=
          '<li class="result fail"><span class="icon" aria-hidden="true">✗</span><code>' +
          escapeHtml(result.call) +
          '</code><span class="value">erro: ' +
          escapeHtml(result.error) +
          "</span></li>";
      } else {
        html +=
          '<li class="result fail"><span class="icon" aria-hidden="true">✗</span><code>' +
          escapeHtml(result.call) +
          '</code><span class="value">esperado <b>' +
          escapeHtml(result.expected) +
          "</b>, recebido <b>" +
          escapeHtml(result.received) +
          "</b></span></li>";
      }
    });
    html += "</ul>";

    if (allOk) {
      const isLast = state.current === EXERCISES.length - 1;
      const allDone = EXERCISES.every((exercise) => state.done.includes(exercise.id));
      html +=
        '<div class="success-banner"><span>' +
        (allDone ? "🏆 Você concluiu todos os exercícios!" : "🎉 Exercício concluído!") +
        "</span>";
      if (!isLast) {
        html +=
          '<button type="button" class="btn" id="next-success">Próximo exercício →</button>';
      }
      html += "</div>";
    }

    els.results.innerHTML = html;
    els.results.hidden = false;

    const nextSuccess = document.getElementById("next-success");
    if (nextSuccess) {
      nextSuccess.addEventListener("click", () =>
        openExercise(state.current + 1, true)
      );
    }

    els.results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function markDone(id) {
    if (!state.done.includes(id)) {
      state.done.push(id);
      saveLocalState();
      syncToSupabase(id);
      updateProgress();
      renderNav();
    }
  }

  function setRunning(running) {
    els.runBtn.disabled = running;
    els.runBtn.textContent = running ? "Executando…" : "▶ Executar testes";
  }

  /* ---------------- Execução ---------------- */

  function runTests() {
    const exercise = EXERCISES[state.current];
    const code = els.code.value;

    state.codes[exercise.id] = code;
    saveLocalState();
    // Salva código intermediário se logado
    if (user) {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => syncToSupabase(exercise.id), 1000);
    }

    if (!code.trim()) {
      showError("Escreva seu código antes de executar os testes.");
      return;
    }

    const token = ++runId;
    setRunning(true);
    els.results.hidden = true;
    els.results.innerHTML = "";

    const finish = () => {
      if (token === runId) setRunning(false);
    };

    const handleOutcome = (outcome) => {
      if (token !== runId) return;
      if (!outcome || outcome.type === "fatal") {
        showError(
          outcome && outcome.message
            ? outcome.message
            : "Não foi possível executar o código."
        );
        return;
      }
      const results = Array.isArray(outcome.results) ? outcome.results : [];
      const allOk = results.length > 0 && results.every((result) => result.ok);
      if (allOk) markDone(exercise.id);
      renderResults(results, allOk);
    };

    const runFallback = () => {
      try {
        handleOutcome(
          runChecks({ code, tests: exercise.tests, fnName: exercise.fnName })
        );
      } catch (err) {
        handleOutcome({
          type: "fatal",
          message: String(err && err.message ? err.message : err),
        });
      }
      finish();
    };

    if (!workerUrl) {
      runFallback();
      return;
    }

    let worker;
    try {
      worker = new Worker(workerUrl);
    } catch (err) {
      runFallback();
      return;
    }

    let settled = false;
    let timer = null;

    const stop = () => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      worker.terminate();
    };

    timer = setTimeout(() => {
      if (settled) return;
      stop();
      if (token === runId) {
        showError(
          "Tempo esgotado (3 segundos). Seu código pode ter um loop infinito."
        );
        finish();
      }
    }, TIMEOUT_MS);

    worker.onmessage = (event) => {
      if (settled) return;
      stop();
      handleOutcome(event.data);
      finish();
    };

    worker.onerror = () => {
      if (settled) return;
      stop();
      if (token !== runId) return;
      runFallback();
    };

    worker.postMessage({
      code,
      tests: exercise.tests,
      fnName: exercise.fnName,
    });
  }

  /* ---------------- Eventos ---------------- */

  els.runBtn.addEventListener("click", runTests);

  els.prevBtn.addEventListener("click", () => openExercise(state.current - 1, true));
  els.nextBtn.addEventListener("click", () => openExercise(state.current + 1, true));

  els.loginBtn.addEventListener("click", handleLogin);
  els.logoutBtn.addEventListener("click", handleLogout);

  els.code.addEventListener("input", () => {
    const exId = EXERCISES[state.current].id;
    state.codes[exId] = els.code.value;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveLocalState();
      if (user) syncToSupabase(exId);
    }, 500);
  });

  els.code.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const start = els.code.selectionStart;
      const end = els.code.selectionEnd;
      els.code.setRangeText("  ", start, end, "end");
      state.codes[EXERCISES[state.current].id] = els.code.value;
    }

    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      runTests();
    }
  });

  els.solutionBtn.addEventListener("click", () => {
    const exercise = EXERCISES[state.current];

    if (!els.solutionPanel.hidden) {
      els.solutionPanel.hidden = true;
      els.solutionBtn.textContent = "Ver solução";
      els.solutionBtn.setAttribute("aria-expanded", "false");
      return;
    }

    els.solutionPanel.innerHTML =
      '<p class="note">Tente resolver sozinho antes de conferir — é assim que se aprende.</p>' +
      "<pre><code>" +
      escapeHtml(exercise.solution) +
      "</code></pre>";
    els.solutionPanel.hidden = false;
    els.solutionBtn.textContent = "Ocultar solução";
    els.solutionBtn.setAttribute("aria-expanded", "true");
  });

  els.resetBtn.addEventListener("click", () => {
    const exercise = EXERCISES[state.current];
    els.code.value = exercise.starter;
    state.codes[exercise.id] = exercise.starter;
    saveLocalState();
    if (user) syncToSupabase(exercise.id);
    els.results.hidden = true;
    els.results.innerHTML = "";
    els.solutionPanel.hidden = true;
    els.solutionBtn.textContent = "Ver solução";
    els.solutionBtn.setAttribute("aria-expanded", "false");
    els.code.focus();
  });

  /* ---------------- Início ---------------- */

  state.current = Math.min(Math.max(0, state.current), EXERCISES.length - 1);
  openExercise(state.current, false);
})();