/*
 * UI do REP.
 *
 * O catálogo de exercícios vive em exercises.js e a persistência em
 * storage.js — os dois são carregados antes deste arquivo pelo index.html.
 * Aqui fica só o que desenha e reage a toque.
 */
const workoutPlan = self.REP_WORKOUT_PLAN;

const trainingPlans = [
  { id: "treino-a", code: "Treino A", letter: "A", label: "Peito + Tríceps", groups: ["peito", "triceps"] },
  { id: "treino-b", code: "Treino B", letter: "B", label: "Costas + Ombros + Bíceps", groups: ["costas", "ombros", "biceps"] },
  { id: "treino-c", code: "Treino C", letter: "C", label: "Inferiores", groups: ["pernas"] },
  { id: "treino-casa", code: "Treino Casa", letter: "⌂", label: "Sem aparelhos • corpo inteiro", groups: ["casa"] }
];

const selectionKey = "rep-workout-selections-v2";
const legacySelectionKey = "rep-exercise-selections-v1";
const activeWorkoutKey = "rep-active-workout-v1";

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

let todayKey = dateKey(new Date());
let state = RepDB.sessionExercises(todayKey);

/*
 * Quantas séries cada exercício tem hoje, quando o usuário mudou o padrão
 * com "+ adicionar" ou "− remover". Fica numa chave à parte porque o banco
 * só guarda as séries em si: sem isto não haveria como ficar abaixo do
 * número sugerido no catálogo. Vale só para o dia.
 */
const setCountsKey = "rep-set-counts-v1";
function loadSetCounts() {
  try {
    const saved = JSON.parse(localStorage.getItem(setCountsKey) || "null");
    return saved && saved.date === todayKey && saved.counts && typeof saved.counts === "object" ? saved.counts : {};
  } catch (error) {
    return {};
  }
}
let setCounts = loadSetCounts();
function saveSetCounts() {
  localStorage.setItem(setCountsKey, JSON.stringify({ date: todayKey, counts: setCounts }));
}
function setTotal(exercise) {
  const custom = setCounts[exercise.id];
  return Number.isInteger(custom) && custom > 0 ? custom : Math.max(exercise.sets, state[exercise.id]?.length || 0);
}

/*
 * Observações por exercício (altura do banco, pegada, ajuste da máquina).
 * Não dependem do dia: a nota escrita hoje continua lá no próximo treino.
 */
const notesKey = "rep-exercise-notes-v1";
let exerciseNotes = {};
try {
  const savedNotes = JSON.parse(localStorage.getItem(notesKey) || "{}");
  if (savedNotes && typeof savedNotes === "object") exerciseNotes = savedNotes;
} catch (error) {
  exerciseNotes = {};
}
let notesTimer;
function saveNotes(immediate) {
  clearTimeout(notesTimer);
  const write = () => localStorage.setItem(notesKey, JSON.stringify(exerciseNotes));
  if (immediate) write();
  else notesTimer = setTimeout(write, 300);
}

/* Aceita 12,5 ou 12.5; descarta letras e um segundo separador. */
function cleanWeight(value) {
  const clean = value.replace(/[^\d.,]/g, "");
  const match = clean.match(/^(\d*)([.,]?)(\d*)/);
  return match[1] + match[2] + match[3].replace(/[.,]/g, "");
}
let exerciseSelections = JSON.parse(localStorage.getItem(selectionKey) || "{}") || {};
const legacySelections = JSON.parse(localStorage.getItem(legacySelectionKey) || "{}") || {};

/* Exercício que saiu do catálogo vira o substituto na seleção e nas notas. */
(function migrateRetired() {
  const retired = self.REP_RETIRED || {};
  let changed = false;
  Object.keys(exerciseSelections).forEach(workoutId => {
    const ids = exerciseSelections[workoutId];
    if (!Array.isArray(ids) || !ids.some(id => retired[id])) return;
    exerciseSelections[workoutId] = [...new Set(ids.map(id => retired[id] ? retired[id].replacedBy : id))];
    changed = true;
  });
  if (changed) localStorage.setItem(selectionKey, JSON.stringify(exerciseSelections));
  let notesChanged = false;
  Object.keys(retired).forEach(id => {
    if (!exerciseNotes[id]) return;
    const target = retired[id].replacedBy;
    exerciseNotes[target] = exerciseNotes[target] ? `${exerciseNotes[target]}\n${exerciseNotes[id]}` : exerciseNotes[id];
    delete exerciseNotes[id];
    notesChanged = true;
  });
  if (notesChanged) saveNotes(true);
})();
const legacyActiveMuscle = localStorage.getItem("rep-active-muscle");
let activeWorkout = localStorage.getItem(activeWorkoutKey)
  || trainingPlans.find(plan => plan.groups.includes(legacyActiveMuscle))?.id
  || trainingPlans[0].id;
if (!trainingPlans.some(plan => plan.id === activeWorkout)) activeWorkout = trainingPlans[0].id;
localStorage.setItem(activeWorkoutKey, activeWorkout);

const tabsEl = document.querySelector("#trainingTabs");
const listEl = document.querySelector("#exerciseList");
const titleEl = document.querySelector("#workoutTitle");
const kickerEl = document.querySelector("#workoutKicker");
const subtitleEl = document.querySelector("#workoutSubtitle");
const countEl = document.querySelector("#exerciseCount");
const setCountEl = document.querySelector("#setCount");
const progressEl = document.querySelector("#progressRing");
const progressValueEl = document.querySelector("#progressValue");
const overviewCopyEl = document.querySelector("#overviewCopy");
const toastEl = document.querySelector("#toast");
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
}

const dayFormatter = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
const volumeFormatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

function formatSet(set) {
  const weight = String(set.weight).trim();
  const reps = String(set.reps).trim();
  if (weight && reps) return `${weight} kg × ${reps}`;
  if (weight) return `${weight} kg`;
  if (reps) return `${reps} reps`;
  return "concluída";
}

/*
 * Peso e repetições da última vez que o exercício foi feito (antes de hoje).
 * O peso volta preenchido na ficha; as repetições aparecem em cinza.
 */
function lastValues(exerciseId) {
  const found = RepDB.lastPerformance(exerciseId, todayKey);
  const sets = found ? found.sets : [];
  const pick = (index, field) => {
    if (sets[index] && String(sets[index][field]).trim()) return String(sets[index][field]).trim();
    for (let i = Math.min(index, sets.length) - 1; i >= 0; i--) if (String(sets[i][field]).trim()) return String(sets[i][field]).trim();
    return "";
  };
  const day = found ? dayFormatter.format(new Date(`${found.date}T12:00:00`)).replaceAll(".", "") : "";
  return {
    weight: index => pick(index, "weight"),
    reps: index => pick(index, "reps"),
    summary: found ? `${day}: ${sets.map(formatSet).join(" · ")}` : ""
  };
}

function getSet(exerciseId, index) {
  return state[exerciseId]?.[index] || RepDB.emptySet();
}

/*
 * Digitar carga dispara um evento por tecla; serializar o banco inteiro a
 * cada um delas é desperdício. Cliques (concluir série, adicionar série)
 * gravam na hora — são as ações que não podem se perder.
 */
let persistTimer;
function saveState(immediate) {
  clearTimeout(persistTimer);
  if (immediate) RepDB.save(todayKey);
  else persistTimer = setTimeout(() => RepDB.save(todayKey), 250);
  updateProgress();
}

function flushState() {
  clearTimeout(persistTimer);
  RepDB.save(todayKey);
  if (notesTimer) saveNotes(true);
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
}

function renderTabs() {
  tabsEl.innerHTML = trainingPlans.map(plan => `
    <button class="training-tab" type="button" role="tab" aria-selected="${plan.id === activeWorkout}" data-workout="${plan.id}">
      <span class="training-letter" aria-hidden="true">${plan.letter}</span>
      <span class="training-copy"><strong>${plan.code}</strong><small>${plan.label}</small></span>
      <span class="training-arrow" aria-hidden="true">›</span>
    </button>`).join("");
}

function groupsForWorkout(workout) {
  return workout.groups.map(groupId => workoutPlan.find(group => group.id === groupId)).filter(Boolean);
}

function exerciseCatalogForWorkout(workout) {
  return groupsForWorkout(workout).flatMap(group => group.exercises.map(exercise => ({
    ...exercise,
    groupId: group.id,
    groupLabel: group.label
  })));
}

function getSelectedExerciseIds(workout) {
  const catalog = exerciseCatalogForWorkout(workout);
  const saved = exerciseSelections[workout.id];
  const validIds = new Set(catalog.map(exercise => exercise.id));
  if (Array.isArray(saved)) return saved.filter(id => validIds.has(id));

  return groupsForWorkout(workout).flatMap(group => {
    const legacy = legacySelections[group.id];
    const groupIds = new Set(group.exercises.map(exercise => exercise.id));
    if (Array.isArray(legacy)) return legacy.filter(id => groupIds.has(id));
    return group.exercises.filter(exercise => !exercise.optional).map(exercise => exercise.id);
  });
}

/* Na ordem escolhida pelo usuário (a ordem do array salvo). */
function getSelectedExercises(workout) {
  const byId = new Map(exerciseCatalogForWorkout(workout).map(exercise => [exercise.id, exercise]));
  return getSelectedExerciseIds(workout).map(id => byId.get(id)).filter(Boolean);
}

function saveSelection(workout, ids) {
  exerciseSelections[workout.id] = ids;
  localStorage.setItem(selectionKey, JSON.stringify(exerciseSelections));
}

/* Modo "Mudar ordem": a lista vira só nomes com setas para subir e descer. */
let reordering = false;
function moveExercise(id, step) {
  const workout = trainingPlans.find(item => item.id === activeWorkout) || trainingPlans[0];
  const ids = getSelectedExerciseIds(workout);
  const from = ids.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  saveSelection(workout, ids);
  renderWorkout();
  const button = listEl.querySelector(`[data-move="${id}"][data-step="${step}"]`);
  if (button && !button.disabled) button.focus();
  else listEl.querySelector(`[data-move="${id}"]:not(:disabled)`)?.focus();
}

function reorderHtml(selectedExercises) {
  return `<div class="order-bar reordering"><p>Use as setas para mudar a ordem.</p><button class="order-toggle done" type="button" data-reorder>Pronto</button></div>`
    + `<ol class="order-list">${selectedExercises.map((exercise, index) => `<li class="order-item">
      <span class="exercise-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="order-name"><strong>${exercise.name}</strong><small>${exercise.groupLabel}</small></span>
      <button class="order-move" type="button" data-move="${exercise.id}" data-step="-1" ${index === 0 ? "disabled" : ""} aria-label="Subir ${exercise.name}">↑</button>
      <button class="order-move" type="button" data-move="${exercise.id}" data-step="1" ${index === selectedExercises.length - 1 ? "disabled" : ""} aria-label="Descer ${exercise.name}">↓</button>
    </li>`).join("")}</ol>`;
}

function renderWorkout() {
  const expanded = new Set([...listEl.querySelectorAll('.exercise-card.open')].map(card => card.dataset.exercise));
  const workout = trainingPlans.find(item => item.id === activeWorkout) || trainingPlans[0];
  const selectedExercises = getSelectedExercises(workout);
  titleEl.textContent = workout.code;
  subtitleEl.textContent = workout.label;
  kickerEl.textContent = "FICHA SELECIONADA";
  countEl.textContent = `${selectedExercises.length} ${selectedExercises.length === 1 ? "exercício" : "exercícios"}`;
  const totalSets = selectedExercises.reduce((sum, exercise) => sum + setTotal(exercise), 0);
  setCountEl.textContent = `${totalSets} séries`;
  if (!selectedExercises.length) {
    listEl.innerHTML = `<div class="empty-workout"><span aria-hidden="true">＋</span><h3>Nenhum exercício selecionado</h3><p>Escolha o que você quer treinar hoje.</p><button class="primary-button" type="button" data-open-picker>Escolher exercícios</button></div>`;
    updateProgress();
    return;
  }
  if (selectedExercises.length < 2) reordering = false;
  if (reordering) {
    listEl.innerHTML = reorderHtml(selectedExercises);
    updateProgress();
    return;
  }
  const orderBar = selectedExercises.length > 1 ? `<div class="order-bar"><button class="order-toggle" type="button" data-reorder><span aria-hidden="true">⇅</span> Mudar ordem</button></div>` : "";
  listEl.innerHTML = orderBar + suggestionsHtml(workout, selectedExercises.map(exercise => exercise.id)) + selectedExercises.map((exercise, exerciseIndex) => {
    const currentSets = setTotal(exercise);
    const last = lastValues(exercise.id);
    const rows = Array.from({ length: currentSets }, (_, index) => {
      const set = getSet(exercise.id, index);
      const carried = set.weight === "" ? last.weight(index) : "";
      const repsHint = last.reps(index);
      return `<div class="set-row" data-set="${index}">
        <span class="set-index">${index + 1}</span>
        <label class="input-wrap"><input inputmode="decimal" type="text" autocomplete="off" value="${escapeHtml(set.weight || carried)}"${carried ? ' data-carried="1"' : ""} aria-label="Peso da série ${index + 1}" data-field="weight"><span>kg</span></label>
        <label class="input-wrap"><input inputmode="numeric" type="number" min="0" step="1" value="${escapeHtml(set.reps)}"${repsHint ? ` placeholder="${escapeHtml(repsHint)}"` : ""} aria-label="Repetições da série ${index + 1}" data-field="reps"><span>reps</span></label>
        <button class="check-set ${set.done ? "done" : ""}" type="button" aria-label="${set.done ? "Desmarcar" : "Concluir"} série ${index + 1}" aria-pressed="${set.done}"></button>
      </div>`;
    }).join("");
    const isOpen = expanded.size ? expanded.has(exercise.id) : exerciseIndex === 0;
    return `<article class="exercise-card ${isOpen ? "open" : ""}" data-exercise="${exercise.id}">
      <div class="exercise-head">
        <div class="exercise-number">${String(exerciseIndex + 1).padStart(2, "0")}</div>
        <div class="exercise-info">
          <div><span class="exercise-group-tag">${exercise.groupLabel}</span><h3 class="exercise-name">${exercise.name}</h3><p class="exercise-detail">${exercise.detail}</p><p class="exercise-note-preview"${exerciseNotes[exercise.id] ? "" : " hidden"}>📝 ${escapeHtml(exerciseNotes[exercise.id] || "")}</p></div>
          <button class="muscle-map target-${exercise.target}" type="button" data-motion="${exercise.id}" aria-label="Abrir animação de ${exercise.name}. Foco principal: ${exercise.targetLabel}" title="Ver movimento e músculos trabalhados">
            <img src="./body-map.png" alt=""><span aria-hidden="true"></span><span aria-hidden="true"></span>
            <i aria-hidden="true">▶</i>
          </button>
        </div>
        <button class="expand-button" type="button" aria-label="Mostrar séries de ${exercise.name}" aria-controls="sets-${exercise.id}" aria-expanded="${isOpen}">+</button>
      </div>
      <div class="exercise-progress" aria-label="Progresso do exercício"></div>
      <div class="exercise-body" id="sets-${exercise.id}">
        ${last.summary ? `<p class="last-time">Última vez · ${escapeHtml(last.summary)}</p>` : ""}
        <div class="table-head"><span>SÉRIE</span><span>PESO</span><span>REPS</span><span>OK</span></div>
        <div class="set-list">${rows}</div>
        <label class="exercise-note">Observações<textarea rows="2" maxlength="500" data-note placeholder="Ex.: banco na altura 4, pegada aberta">${escapeHtml(exerciseNotes[exercise.id] || "")}</textarea></label>
        <div class="exercise-actions">
          <button class="motion-button" type="button" data-motion="${exercise.id}"><span aria-hidden="true">▶</span> Ver movimento</button>
          <div class="set-buttons">
            <button class="remove-set" type="button" ${currentSets <= 1 ? "disabled" : ""} aria-label="Remover a última série de ${exercise.name}">− remover</button>
            <button class="add-set" type="button">+ adicionar série</button>
          </div>
        </div>
      </div>
    </article>`;
  }).join("");
  updateProgress();
}

function updateProgress() {
  const currentWorkout = trainingPlans.find(workout => workout.id === activeWorkout) || trainingPlans[0];
  const currentExercises = getSelectedExercises(currentWorkout);
  const total = currentExercises.reduce((sum, exercise) => sum + setTotal(exercise), 0);
  const done = currentExercises.reduce((sum, exercise) => sum + (state[exercise.id] || []).filter(set => set?.done).length, 0);
  const percent = total ? Math.round((done / total) * 100) : 0;
  progressEl.style.setProperty("--progress", `${percent * 3.6}deg`);
  progressEl.setAttribute("aria-label", `${percent}% do treino concluído`);
  progressValueEl.textContent = `${percent}%`;
  document.querySelector('#sessionStatus').textContent = total && done === total ? 'Treino concluído. Mandou bem!' : `${done} de ${total} séries • Salvo neste aparelho`;
  const continueButton = document.querySelector('#continueWorkout');
  continueButton.textContent = !total ? 'Escolher exercícios →' : done === total ? 'Treino concluído ✓' : done ? 'Continuar treino →' : 'Começar treino →';
  continueButton.disabled = total > 0 && done === total;
  listEl.querySelectorAll('.exercise-card').forEach(card => {
    const rows = [...card.querySelectorAll('.set-row')];
    const finished = rows.filter(row => row.querySelector('.check-set').classList.contains('done')).length;
    card.classList.toggle('completed', finished === rows.length);
    const progress = card.querySelector('.exercise-progress');
    progress.textContent = `${finished}/${rows.length} séries${finished === rows.length ? ' · Concluído' : ''}`;
    progress.style.setProperty('--done', `${finished / rows.length * 100}%`);
    rows.forEach(row => row.classList.toggle('completed', row.querySelector('.check-set').classList.contains('done')));
  });
  overviewCopyEl.textContent = done
    ? `${currentWorkout.code}: ${done} de ${total} séries concluídas hoje.`
    : `${currentWorkout.code}: ${currentWorkout.label}. Registre cada série abaixo.`;
}

/*
 * O dia vira enquanto o app está aberto, e o PWA instalado no iOS não
 * recarrega ao voltar do segundo plano — ele restaura a sessão suspensa.
 * Sem este check, treinar de manhã gravaria na sessão da véspera.
 */
function refreshDay() {
  const currentKey = dateKey(new Date());
  if (currentKey === todayKey) return;
  flushState();
  todayKey = currentKey;
  state = RepDB.sessionExercises(todayKey);
  setCounts = loadSetCounts();
  renderDateChip();
  renderWorkout();
  showToast("Novo dia — sessão zerada");
}

function findExercise(id) {
  return workoutPlan.flatMap(group => group.exercises).find(exercise => exercise.id === id)
    || (self.REP_RETIRED && self.REP_RETIRED[id] ? { id, name: self.REP_RETIRED[id].name, retired: true } : undefined);
}

function updatePickerCount() {
  const checked = [...document.querySelectorAll('#exercisePickerList input[type="checkbox"]:checked')].map(input => input.value);
  const count = checked.length;
  document.querySelector("#pickerCount").textContent = `${count} ${count === 1 ? "selecionado" : "selecionados"}`;
  updatePickerWarnings(checked);
}

/*
 * Exercícios redundantes: dois ou mais do mesmo grupo de REP_PATTERNS na
 * mesma ficha. Só avisa; a escolha continua sendo de quem treina.
 */
function redundancies(ids) {
  const selected = new Set(ids);
  return (self.REP_PATTERNS || [])
    .map(pattern => ({ label: pattern.label, ids: pattern.ids.filter(id => selected.has(id)) }))
    .filter(group => group.ids.length > 1);
}

function exerciseName(id) {
  return findExercise(id)?.name || id;
}

function listNames(ids) {
  const names = ids.map(exerciseName);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}` : names[0];
}

function redundancyText(groups) {
  return groups.map(group => `${listNames(group.ids)} (${group.label})`).join("; ");
}

/*
 * Sugestões da ficha: troca para exercícios repetidos e músculos que a
 * ficha costuma cobrir mas ficaram de fora.
 *
 * "Costuma cobrir" = alvos dos exercícios padrão (não opcionais) dos grupos
 * da ficha. Assim o Treino C espera quadríceps, posteriores e panturrilha;
 * o Treino Casa, o corpo inteiro. As sugestões nunca propõem um exercício
 * que repetiria outro já escolhido, e preferem os padrão do catálogo.
 */
const targetNames = {
  chest: "peitoral", back: "costas", quads: "quadríceps", hamstrings: "posteriores e glúteos",
  calves: "panturrilhas", shoulders: "ombros", "rear-shoulders": "parte de trás do ombro",
  biceps: "bíceps", triceps: "tríceps", core: "abdômen", "lower-core": "abdômen inferior"
};
const hiddenSuggestionsKey = "rep-suggestions-hidden-v1";
let hiddenSuggestions = {};
try {
  hiddenSuggestions = JSON.parse(localStorage.getItem(hiddenSuggestionsKey) || "{}") || {};
} catch (error) {
  hiddenSuggestions = {};
}

function patternIndex(id) {
  return (self.REP_PATTERNS || []).findIndex(pattern => pattern.ids.includes(id));
}

function suggestionsFor(workout, selectedIds) {
  const catalog = exerciseCatalogForWorkout(workout);
  const order = new Map(catalog.map((exercise, index) => [exercise.id, index]));
  const byId = new Map(catalog.map(exercise => [exercise.id, exercise]));
  const taken = new Set(selectedIds);
  const usedPatterns = new Set(selectedIds.map(patternIndex).filter(index => index >= 0));
  const ranked = [...catalog].sort((a, b) => Number(Boolean(a.optional)) - Number(Boolean(b.optional)));
  const pick = test => {
    const found = ranked.find(exercise => !taken.has(exercise.id) && !usedPatterns.has(patternIndex(exercise.id)) && test(exercise));
    if (found) {
      taken.add(found.id);
      const index = patternIndex(found.id);
      if (index >= 0) usedPatterns.add(index);
    }
    return found;
  };
  const items = [];
  redundancies(selectedIds).forEach(group => {
    const ids = [...group.ids].sort((a, b) => order.get(a) - order.get(b));
    const drop = byId.get(ids[ids.length - 1]);
    // Só troca por algo do mesmo músculo; sem opção, sugere ficar com um só.
    const alt = pick(exercise => exercise.target === drop.target);
    items.push({ kind: "swap", ids, label: group.label, drop, alt });
  });
  const covered = new Set(selectedIds.map(id => byId.get(id)?.target));
  const expected = [...new Set(catalog.filter(exercise => !exercise.optional).map(exercise => exercise.target))];
  expected.filter(target => !covered.has(target)).forEach(target => {
    const alt = pick(exercise => exercise.target === target);
    if (alt) items.push({ kind: "add", target, alt });
  });
  return items;
}

function selectionSignature(ids) {
  return [...ids].sort().join(",");
}

function suggestionsHtml(workout, selectedIds) {
  const items = suggestionsFor(workout, selectedIds);
  if (!items.length || hiddenSuggestions[workout.id] === selectionSignature(selectedIds)) return "";
  const rows = items.map(item => {
    if (item.kind === "swap") {
      const action = item.alt
        ? ` Que tal trocar <b>${escapeHtml(item.drop.name)}</b> por <b>${escapeHtml(item.alt.name)}</b> (${escapeHtml(item.alt.targetLabel)})? <button class="text-button" type="button" data-suggest-swap="${item.drop.id}" data-suggest-with="${item.alt.id}">Trocar</button>`
        : ` Considere ficar com um só. <button class="text-button" type="button" data-open-picker>Ajustar</button>`;
      return `<li><span class="suggestion-tag">Repetido</span>${escapeHtml(listNames(item.ids))} fazem o mesmo movimento (${escapeHtml(item.label)}).${action}</li>`;
    }
    return `<li><span class="suggestion-tag missing">Faltando</span>Nenhum exercício de <b>${escapeHtml(targetNames[item.target] || item.target)}</b>. Sugestão: <b>${escapeHtml(item.alt.name)}</b>. <button class="text-button" type="button" data-suggest-add="${item.alt.id}">Adicionar</button></li>`;
  }).join("");
  return `<section class="redundancy-note suggestions" aria-label="Sugestões para esta ficha">
    <div class="suggestions-head"><strong>Sugestões para esta ficha</strong><button class="text-button" type="button" data-suggest-hide>Ocultar</button></div>
    <ul>${rows}</ul>
  </section>`;
}

function applySuggestion(button) {
  const workout = trainingPlans.find(item => item.id === activeWorkout) || trainingPlans[0];
  let ids = getSelectedExerciseIds(workout);
  let message;
  if (button.dataset.suggestSwap) {
    ids = ids.map(id => id === button.dataset.suggestSwap ? button.dataset.suggestWith : id);
    message = `Trocado por ${exerciseName(button.dataset.suggestWith)}`;
  } else if (button.dataset.suggestAdd) {
    ids = [...ids, button.dataset.suggestAdd];
    message = `${exerciseName(button.dataset.suggestAdd)} adicionado`;
  } else {
    hiddenSuggestions[workout.id] = selectionSignature(ids);
    localStorage.setItem(hiddenSuggestionsKey, JSON.stringify(hiddenSuggestions));
    renderWorkout();
    showToast("Sugestões ocultas até você mudar a ficha");
    return;
  }
  exerciseSelections[workout.id] = ids;
  localStorage.setItem(selectionKey, JSON.stringify(exerciseSelections));
  renderWorkout();
  showToast(message);
}

function updatePickerWarnings(checked) {
  const groups = redundancies(checked);
  const byId = new Map();
  groups.forEach(group => group.ids.forEach(id => byId.set(id, group.ids.filter(other => other !== id))));
  document.querySelectorAll("#exercisePickerList .picker-card").forEach(card => {
    const id = card.querySelector("input").value;
    const warn = card.querySelector(".picker-warn");
    const others = byId.get(id);
    warn.hidden = !others;
    warn.textContent = others ? `Mesmo movimento que ${listNames(others)}` : "";
    card.classList.toggle("redundant", Boolean(others));
  });
  const workout = trainingPlans.find(item => item.id === activeWorkout) || trainingPlans[0];
  const missing = checked.length
    ? suggestionsFor(workout, checked).filter(item => item.kind === "add").map(item => targetNames[item.target] || item.target)
    : [];
  const parts = [];
  if (groups.length) parts.push(`<strong>Exercícios repetidos.</strong> ${escapeHtml(redundancyText(groups))}. Trabalham o mesmo músculo do mesmo jeito; normalmente um de cada basta.`);
  if (missing.length) parts.push(`<strong>Faltando:</strong> ${escapeHtml(missing.join(", "))}.`);
  const note = document.querySelector("#pickerWarning");
  note.hidden = !parts.length;
  note.innerHTML = parts.join(" ");
}

function openExercisePicker() {
  document.querySelector('#exerciseSearch').value = '';
  document.querySelector('#pickerEmpty').hidden = true;
  const workout = trainingPlans.find(item => item.id === activeWorkout) || trainingPlans[0];
  const selected = new Set(getSelectedExerciseIds(workout));
  document.querySelector("#pickerTitle").textContent = `Exercícios do ${workout.code}`;
  document.querySelector("#pickerCopy").textContent = `${workout.label}: marque apenas o que você pretende fazer nesta ficha.`;
  document.querySelector("#exercisePickerList").innerHTML = groupsForWorkout(workout).map(group => `
    <section class="picker-group" aria-labelledby="picker-${group.id}">
      <h3 id="picker-${group.id}">${group.label}</h3>
      <div class="picker-group-grid">
        ${group.exercises.map(exercise => `
          <label class="picker-card">
            <input type="checkbox" value="${exercise.id}" aria-label="${exercise.name}" ${selected.has(exercise.id) ? "checked" : ""}>
            <button class="picker-thumb" type="button" data-picker-motion="${exercise.id}" aria-label="Ver movimento de ${exercise.name}">${exercise.noVisual ? (RepFigures.has(exercise.id) ? `<div class="picker-noimg picker-figure">${RepFigures.staticSvg(exercise.id, "", 1)}</div>` : `<div class="picker-noimg"></div>`) : `<img src="./exercises/${exercise.visualId || exercise.id}-0.jpg" alt="">`}<i aria-hidden="true">▶</i></button>
            <span><strong>${exercise.name}</strong><small>${exercise.detail}</small><em class="picker-warn" hidden></em></span>
            <i aria-hidden="true">✓</i>
          </label>`).join("")}
      </div>
    </section>`).join("");
  updatePickerCount();
  document.querySelector("#exercisePickerDialog").showModal();
}

tabsEl.addEventListener("click", event => {
  const tab = event.target.closest("[data-workout]");
  if (!tab) return;
  activeWorkout = tab.dataset.workout;
  reordering = false;
  localStorage.setItem(activeWorkoutKey, activeWorkout);
  renderTabs();
  renderWorkout();
});

listEl.addEventListener("click", event => {
  const suggestion = event.target.closest("[data-suggest-swap], [data-suggest-add], [data-suggest-hide]");
  if (suggestion) {
    applySuggestion(suggestion);
    return;
  }
  if (event.target.closest("[data-open-picker]")) {
    openExercisePicker();
    return;
  }
  if (event.target.closest("[data-reorder]")) {
    reordering = !reordering;
    renderWorkout();
    listEl.querySelector("[data-reorder]")?.focus();
    if (!reordering) showToast("Ordem salva");
    return;
  }
  const move = event.target.closest("[data-move]");
  if (move) {
    moveExercise(move.dataset.move, Number(move.dataset.step));
    return;
  }
  const card = event.target.closest(".exercise-card");
  if (!card) return;
  const motionButton = event.target.closest("[data-motion]");
  if (motionButton) {
    openMotion(motionButton.dataset.motion);
    return;
  }
  if (event.target.closest(".exercise-head")) {
    card.classList.toggle("open");
    card.querySelector(".expand-button").setAttribute("aria-expanded", card.classList.contains("open"));
    return;
  }
  const row = event.target.closest(".set-row");
  if (event.target.closest(".check-set") && row) {
    const index = Number(row.dataset.set);
    state[card.dataset.exercise] ||= [];
    state[card.dataset.exercise][index] ||= RepDB.emptySet();
    const current = state[card.dataset.exercise][index];
    if (!current.done) {
      // Concluir com o peso que veio da última vez grava esse peso (e as reps sugeridas, se ficaram vazias).
      const weightInput = row.querySelector('[data-field="weight"]');
      const repsInput = row.querySelector('[data-field="reps"]');
      if (current.weight === "" && weightInput.value) { current.weight = weightInput.value; delete weightInput.dataset.carried; }
      if (current.reps === "" && !repsInput.value && repsInput.placeholder) { current.reps = repsInput.placeholder; repsInput.value = repsInput.placeholder; }
    }
    current.done = !current.done;
    event.target.classList.toggle("done", state[card.dataset.exercise][index].done);
    event.target.setAttribute("aria-pressed", state[card.dataset.exercise][index].done);
    event.target.setAttribute('aria-label', `${state[card.dataset.exercise][index].done ? 'Desmarcar' : 'Concluir'} série ${index + 1}`);
    saveState(true);
    if (state[card.dataset.exercise][index].done) showToast("Série concluída — boa!");
    return;
  }
  if (event.target.closest(".remove-set")) {
    const exercise = findExercise(card.dataset.exercise);
    const total = setTotal(exercise);
    if (total <= 1) return;
    const last = state[exercise.id]?.[total - 1];
    if (last && (last.done || String(last.weight).trim() || String(last.reps).trim())
      && !confirm(`Remover a série ${total}? O que foi anotado nela será apagado.`)) return;
    if (state[exercise.id]) state[exercise.id].splice(total - 1);
    setCounts[exercise.id] = total - 1;
    saveSetCounts();
    saveState(true);
    renderWorkout();
    const updatedCard = document.querySelector(`[data-exercise="${exercise.id}"]`);
    updatedCard.classList.add("open");
    updatedCard.querySelector('.expand-button').setAttribute('aria-expanded', 'true');
    showToast("Série removida");
    return;
  }
  if (event.target.closest(".add-set")) {
    const exercise = findExercise(card.dataset.exercise);
    const total = setTotal(exercise) + 1;
    state[exercise.id] ||= [];
    while (state[exercise.id].length < total) state[exercise.id].push(RepDB.emptySet());
    setCounts[exercise.id] = total;
    saveSetCounts();
    saveState(true);
    renderWorkout();
    const updatedCard = document.querySelector(`[data-exercise="${exercise.id}"]`);
    updatedCard.classList.add("open");
    updatedCard.querySelector('.expand-button').setAttribute('aria-expanded', 'true');
    showToast("Nova série adicionada");
    return;
  }
});

listEl.addEventListener("input", event => {
  const note = event.target.closest("textarea[data-note]");
  if (note) {
    const card = note.closest(".exercise-card");
    const text = note.value.trim();
    if (text) exerciseNotes[card.dataset.exercise] = note.value;
    else delete exerciseNotes[card.dataset.exercise];
    const preview = card.querySelector(".exercise-note-preview");
    preview.hidden = !text;
    preview.textContent = text ? `📝 ${text}` : "";
    saveNotes();
    return;
  }
  const input = event.target.closest("input[data-field]");
  if (!input) return;
  const card = input.closest(".exercise-card");
  const index = Number(input.closest(".set-row").dataset.set);
  state[card.dataset.exercise] ||= [];
  state[card.dataset.exercise][index] ||= RepDB.emptySet();
  if (input.dataset.field === "weight") {
    const cleaned = cleanWeight(input.value);
    if (cleaned !== input.value) input.value = cleaned;
  }
  delete input.dataset.carried;
  state[card.dataset.exercise][index][input.dataset.field] = input.value;
  saveState();
});

function openMotion(exerciseId) {
  const exercise = findExercise(exerciseId);
  const mediaId = exercise.visualId || exercise.id;
  const visualNote = exercise.visualId && !exercise.noVisual
    ? `<p class="visual-note">Referência do padrão de movimento. A pegada ou o equipamento pode variar neste exercício.</p>`
    : "";
  document.querySelector("#motionTitle").textContent = exercise.name;
  document.querySelector("#motionStage").innerHTML = `
    <div class="exercise-animation" id="exerciseAnimation">
      ${exercise.noVisual && RepFigures.has(exercise.id) ? `<div class="frame-stack figure-stage" role="img" aria-label="Ilustração animada de ${exercise.name}">${RepFigures.staticSvg(exercise.id)}<span class="motion-badge"><b></b> MOVIMENTO${RepFigures.view(exercise.id) === "frente" ? " · VISTA DE FRENTE" : ""}</span></div><p class="visual-note">Ilustração do movimento. Em verde, a parte do corpo que mais trabalha.</p>` : exercise.noVisual ? `<p class="visual-note">Ainda não temos uma foto fiel deste exercício. Siga os passos abaixo e o músculo destacado.</p>` : `<div class="frame-stack" role="img" aria-label="Animação demonstrando a posição inicial e final de ${exercise.name}">
        <img class="exercise-frame frame-start" src="./exercises/${mediaId}-0.jpg" alt="Posição inicial de ${exercise.name}">
        <img class="exercise-frame frame-end" src="./exercises/${mediaId}-1.jpg" alt="Posição final de ${exercise.name}">
        <span class="motion-badge"><b></b> MOVIMENTO</span>
      </div>`}
      ${visualNote}
      <div class="focus-panel">
        <div class="muscle-map muscle-map-large target-${exercise.target}" role="img" aria-label="Região destacada: ${exercise.targetLabel}">
          <img src="./body-map.png" alt=""><span aria-hidden="true"></span><span aria-hidden="true"></span>
        </div>
        <div><span>FOCO PRINCIPAL</span><strong>${exercise.targetLabel}</strong><small>${exercise.detail}</small></div>
      </div>
      ${exercise.noVisual && !RepFigures.has(exercise.id) ? "" : `<button class="animation-toggle" type="button" aria-pressed="false"><span aria-hidden="true">Ⅱ</span> Pausar animação</button>`}
    </div>`;
  document.querySelector("#motionSteps").innerHTML = exercise.tips.map(tip => `<li>${tip}</li>`).join("");
  const figureStage = document.querySelector("#motionStage .figure-stage");
  if (figureStage) RepFigures.animate(figureStage, exercise.id);
  document.querySelector("#motionDialog").showModal();
}

document.querySelector("#motionStage").addEventListener("click", event => {
  const toggle = event.target.closest(".animation-toggle");
  if (!toggle) return;
  const animation = toggle.closest(".exercise-animation");
  const paused = animation.classList.toggle("paused");
  toggle.setAttribute("aria-pressed", paused);
  toggle.innerHTML = paused ? '<span aria-hidden="true">▶</span> Continuar animação' : '<span aria-hidden="true">Ⅱ</span> Pausar animação';
});

document.querySelectorAll("[data-close-dialog]").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
}));

function renderHistoryItem(item) {
  const label = dayFormatter.format(new Date(`${item.date}T12:00:00`)).replaceAll(".", "");
  const volume = item.volume
    ? `${volumeFormatter.format(item.volume)} kg de volume`
    : "sem carga registrada";

  /* Sessões vindas da v1 só guardaram a contagem — não há detalhe a mostrar. */
  const detail = item.detailed
    ? item.exercises.map(entry => {
      const exercise = findExercise(entry.id);
      const series = entry.sets.map(formatSet).join(" · ");
      return `<li><span>${escapeHtml(exercise ? exercise.name : entry.id)}</span><small>${escapeHtml(series)}</small></li>`;
    }).join("")
    : `<li class="history-legacy"><span>Registro antigo</span><small>só a contagem de séries foi preservada</small></li>`;

  return `<details class="history-item">
    <summary>
      <p><strong>${escapeHtml(label)}</strong><br><span>${escapeHtml(volume)}</span></p>
      <strong>${item.doneSets} ${item.doneSets === 1 ? "série" : "séries"}</strong>
    </summary>
    <ul class="history-detail">${detail}</ul>
  </details>`;
}

document.querySelector("#historyButton").addEventListener("click", () => {
  flushState();
  const history = RepDB.history(20);
  document.querySelector("#historyList").innerHTML = history.length
    ? history.map(renderHistoryItem).join("")
    : `<p class="empty-history">Seu histórico aparecerá aqui depois que você concluir a primeira série.</p>`;
  document.querySelector("#historyDialog").showModal();
});

document.querySelector("#helpButton").addEventListener("click", () => document.querySelector("#helpDialog").showModal());
document.querySelector("#chooseExercises").addEventListener("click", openExercisePicker);
document.querySelector('#exerciseSearch').addEventListener('input', event => {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const query = normalize(event.target.value.trim());
  let visible = 0;
  document.querySelectorAll('.picker-group').forEach(group => {
    let groupVisible = 0;
    group.querySelectorAll('.picker-card').forEach(card => {
      card.hidden = !normalize(card.textContent).includes(query);
      if (!card.hidden) groupVisible++;
    });
    group.hidden = groupVisible === 0;
    visible += groupVisible;
  });
  document.querySelector('#pickerEmpty').hidden = visible > 0;
});
document.querySelector('#continueWorkout').addEventListener('click', () => {
  if (reordering) { reordering = false; renderWorkout(); }
  const pending = listEl.querySelector('.check-set:not(.done)');
  if (!pending) { openExercisePicker(); return; }
  const card = pending.closest('.exercise-card');
  card.classList.add('open');
  card.querySelector('.expand-button').setAttribute('aria-expanded', 'true');
  card.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  pending.closest('.set-row').querySelector('input').focus({ preventScroll: true });
});
document.querySelector("#exercisePickerList").addEventListener("change", updatePickerCount);
/* A miniatura abre o "Ver movimento" sem marcar o exercício. */
document.querySelector("#exercisePickerList").addEventListener("click", event => {
  const thumb = event.target.closest("[data-picker-motion]");
  if (!thumb) return;
  event.preventDefault();
  openMotion(thumb.dataset.pickerMotion);
});
document.querySelector("#pickerAll").addEventListener("click", () => {
  document.querySelectorAll('#exercisePickerList input[type="checkbox"]').forEach(input => { input.checked = true; });
  updatePickerCount();
});
document.querySelector("#pickerClear").addEventListener("click", () => {
  document.querySelectorAll('#exercisePickerList input[type="checkbox"]').forEach(input => { input.checked = false; });
  updatePickerCount();
});
document.querySelector("#saveExerciseSelection").addEventListener("click", () => {
  // Mantém a ordem que o usuário já tinha; os novos entram no fim.
  const workout = trainingPlans.find(item => item.id === activeWorkout) || trainingPlans[0];
  const checked = [...document.querySelectorAll('#exercisePickerList input[type="checkbox"]:checked')].map(input => input.value);
  const previous = getSelectedExerciseIds(workout).filter(id => checked.includes(id));
  saveSelection(workout, [...previous, ...checked.filter(id => !previous.includes(id))]);
  document.querySelector("#exercisePickerDialog").close();
  renderWorkout();
  showToast("Seleção de exercícios salva");
});
document.querySelector("#resetDay").addEventListener("click", () => {
  if (!confirm("Limpar todos os pesos, repetições e séries concluídas de hoje?")) return;
  clearTimeout(persistTimer);
  RepDB.clearSession(todayKey);
  state = RepDB.sessionExercises(todayKey);
  setCounts = {};
  saveSetCounts();
  renderWorkout();
  showToast("Sessão de hoje limpa");
});

function renderDateChip() {
  document.querySelector("#dateChip").textContent = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" })
    .format(new Date(`${todayKey}T12:00:00`)).replaceAll(".", "").toUpperCase();
}

/* Grava antes de sair de cena e confere a data ao voltar. */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") refreshDay();
  else flushState();
});
window.addEventListener("pagehide", flushState);

renderDateChip();
renderTabs();
renderWorkout();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
