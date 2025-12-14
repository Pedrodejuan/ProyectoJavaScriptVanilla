const submit = document.getElementById('submit');
const form = document.getElementById('questionary');
const tbody = document.querySelector('table tbody');
const backLink = document.getElementById('backLink');

const loadingQuestions = document.getElementById('loadingQuestions');
const questionsTable = document.getElementById('questionsTable');

const currentUser = sessionStorage.getItem('currentUser');
if (!currentUser) window.location.href = 'index.html';

// -------------------
// UI: bloquear/desbloquear "Atrás"
// -------------------
let pendingSaves = 0;

function disableBack() {
  backLink.classList.add('is-disabled');
  backLink.style.pointerEvents = 'none';
  backLink.setAttribute('aria-disabled', 'true');
}

function enableBack() {
  backLink.classList.remove('is-disabled');
  backLink.style.pointerEvents = 'auto';
  backLink.removeAttribute('aria-disabled');
}

backLink.addEventListener('click', (e) => {
  if (pendingSaves > 0) e.preventDefault();
});

// -------------------
// Render tabla
// -------------------
function addRowToTable(q, statusText = 'OK') {
  const tr = document.createElement('tr');

  const tdQuestion = document.createElement('td');
  tdQuestion.textContent = q.question;

  const tdResponse = document.createElement('td');
  tdResponse.textContent = q.response ? 'Verdadero' : 'Falso';

  const tdGrade = document.createElement('td');
  tdGrade.textContent = String(q.grade);

  const tdStatus = document.createElement('td');
  tdStatus.textContent = statusText;

  tr.append(tdQuestion, tdResponse, tdGrade, tdStatus);
  tbody.appendChild(tr);

  return tdStatus; // por si quieres actualizar estado luego
}

async function loadUserQuestions() {
  tbody.innerHTML = '';
  const cookie = await cookieStore.get(currentUser);
  const data = cookie ? JSON.parse(cookie.value) : {};
  const questions = Array.isArray(data.questions) ? data.questions : [];

  questions.forEach((q) => addRowToTable(q, 'OK'));
}

window.addEventListener('DOMContentLoaded', () => {
  // 1) mostrar "Cargando..." centrado, tabla oculta
  loadingQuestions.classList.remove('hidden');
  questionsTable.classList.add('hidden');

  // 2) simular carga de servidor 5 segundos
  setTimeout(async () => {
    await loadUserQuestions(); // pinta todas las preguntas en tbody

    // 3) ocultar texto y mostrar tabla
    loadingQuestions.classList.add('hidden');
    questionsTable.classList.remove('hidden');

    enableBack();
  }, 5000);
});

// -------------------
// Cola de escritura (para no pisar cookies)
// -------------------
let saveQueue = Promise.resolve();

function saveQuestionAsync(questionObj, statusCell) {
  pendingSaves++;
  disableBack();

  setTimeout(() => {
    saveQueue = saveQueue
      .then(async () => {
        const cookie = await cookieStore.get(currentUser);
        const data = cookie ? JSON.parse(cookie.value) : {};

        if (!Array.isArray(data.questions)) data.questions = [];
        data.questions.push(questionObj);

        await cookieStore.set({
          name: currentUser,
          value: JSON.stringify(data),
        });

        statusCell.textContent = 'OK';
      })
      .catch(() => {
        statusCell.textContent = 'ERROR';
      })
      .finally(() => {
        pendingSaves--;
        if (pendingSaves === 0) enableBack();
      });
  }, 5000);
}

// -------------------
// Validación del formulario
// -------------------
form.addEventListener('input', () => {
  submit.disabled = !form.checkValidity();
});

// -------------------
// Submit
// -------------------
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const question = form.elements.question.value.trim();
  const response = form.elements.response.value === 'true';
  const grade = Number(form.elements.grade.value);

  const questionObj = {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now(),
    question,
    response,
    grade,
    createdAt: new Date().toISOString(),
  };

  // fila inmediata en "Guardando..."
  const statusCell = addRowToTable(questionObj, 'Guardando...');

  // reset inmediato
  form.reset();
  submit.disabled = true;

  // guardado async con setTimeout(5000)
  saveQuestionAsync(questionObj, statusCell);
});
