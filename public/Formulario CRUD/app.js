document.addEventListener('DOMContentLoaded', () => {
  // ===== API =====
  const API_URL = 'https://fi.jcaguilar.dev/v1/escuela/persona';
  const AUTH_TOKEN = ''; // si tu API requiere auth: 'Bearer ...'

  // ===== DOM =====
  const tableBody = document.getElementById('table-body');
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modal-title');
  const alumnoForm = document.getElementById('alumno-form');
  const formError = document.getElementById('form-error');

  const btnAddNew = document.getElementById('btn-add-new');
  const btnCancel = document.getElementById('btn-cancel');

  const confirmModal = document.getElementById('confirm-modal');
  const confirmMessage = document.getElementById('confirm-message');
  const btnConfirmDelete = document.getElementById('btn-confirm-delete');
  const btnCancelDelete = document.getElementById('btn-cancel-delete');

  const loadingOverlay = document.getElementById('loading-overlay');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');

  const inputId = document.getElementById('alumno-id');
  const inputNombre = document.getElementById('nombre');
  const inputApellido = document.getElementById('apellido');
  const inputSexo = document.getElementById('sexo');
  const inputFhNac = document.getElementById('fh_nac');
  const inputIdRol = document.getElementById('id_rol');

  let deleteIdCache = null;

  // ===== helper fetch JSON estricto =====
  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(AUTH_TOKEN ? { Authorization: AUTH_TOKEN } : {}),
        ...(options.headers || {})
      }
    });
    const ct = res.headers.get('content-type') || '';
    const txt = await res.text();

    if (!res.ok) throw new Error(`HTTP ${res.status} – ${txt.slice(0, 300)}`);
    if (!ct.includes('application/json')) throw new Error(`Respuesta no JSON: ${txt.slice(0, 120)}`);
    try { return JSON.parse(txt); } catch (e) { throw new Error(`JSON inválido: ${e.message}`); }
  }

  // ===== CRUD =====
  async function fetchPersonas() {
    showLoading(true);
    try {
      const data = await apiFetch(API_URL); // GET lista (array directo)
      const personas = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : []);
      renderTable(personas);
    } catch (err) {
      console.error('Error al cargar personas:', err);
      showError('No se pudieron cargar los datos.');
      tableBody.innerHTML = `<tr><td colspan="6" class="py-6 px-4 text-center text-red-500">Error al cargar datos.</td></tr>`;
    } finally {
      showLoading(false);
    }
  }

  function renderTable(personas) {
    tableBody.innerHTML = '';
    if (!personas.length) {
      tableBody.innerHTML = `<tr><td colspan="6" class="py-6 px-4 text-center text-gray-500">No hay personas registradas.</td></tr>`;
      return;
    }
    personas.forEach(p => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-gray-50';
      tr.innerHTML = `
        <td class="py-4 px-4">${p.nombre ?? ''}</td>
        <td class="py-4 px-4">${p.apellido ?? ''}</td>
        <td class="py-4 px-4 uppercase">${p.sexo ?? ''}</td>
        <td class="py-4 px-4">${p.fh_nac ?? ''}</td>
        <td class="py-4 px-4 text-center">${p.id_rol ?? ''}</td>
        <td class="py-4 px-4">
          <button class="btn-edit bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-bold py-1 px-3 rounded-md mr-2"
                  data-id="${p.id ?? p.id_persona}"
                  data-nombre="${p.nombre ?? ''}"
                  data-apellido="${p.apellido ?? ''}"
                  data-sexo="${p.sexo ?? ''}"
                  data-fh_nac="${p.fh_nac ?? ''}"
                  data-id_rol="${p.id_rol ?? ''}">
            Editar
          </button>
          <button class="btn-delete bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-1 px-3 rounded-md"
                  data-id="${p.id ?? p.id_persona}"
                  data-nombre="${p.nombre ?? ''} ${p.apellido ?? ''}">
            Eliminar
          </button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    showLoading(true);
    const id = inputId.value.trim();
    const isUpdating = !!id;

    const base = {
      nombre: inputNombre.value.trim(),
      apellido: inputApellido.value.trim(),
      sexo: inputSexo.value,      // 'h' | 'm'
      fh_nac: inputFhNac.value,   // 'YYYY-MM-DD'
      id_rol: Number(inputIdRol.value)
    };

    // POST sin id, PATCH con { id, id_persona } por compatibilidad
    const payload = isUpdating
      ? { id: Number(id), id_persona: Number(id), ...base }
      : base;

    try {
      if (isUpdating) {
        await apiFetch(API_URL, { method: 'PATCH', body: JSON.stringify(payload) });
        showToast('Persona actualizada');
      } else {
        await apiFetch(API_URL, { method: 'POST', body: JSON.stringify(payload) });
        showToast('Persona creada');
      }
      closeModal();
      fetchPersonas();
    } catch (err) {
      console.error('Error al guardar:', err);
      showError(`Error al guardar: ${err.message}`);
    } finally {
      showLoading(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteIdCache) {
      showError('No se encontró el id del registro.');
      return;
    }

    const idNum = Number.parseInt(deleteIdCache, 10);
    if (!Number.isFinite(idNum)) {
      showError(`ID inválido: ${deleteIdCache}`);
      return;
    }

    showLoading(true);
    closeConfirmModal();
    try {
      const payload = { id: idNum, id_persona: idNum }; // enviamos ambos
      await apiFetch(API_URL, {
        method: 'DELETE',
        body: JSON.stringify(payload)
      });
      showToast('Persona eliminada');
      fetchPersonas();
    } catch (err) {
      console.error('Error al eliminar:', err);
      showError(err.message);
    } finally {
      deleteIdCache = null;
      showLoading(false);
    }
  }

  // ===== Validación & UI =====
  function validateForm() {
    let ok = true;
    formError.classList.add('hidden');
    document.querySelectorAll('.validation-error').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('#alumno-form [required]').forEach(input => {
      input.classList.remove('border-red-500', 'focus:ring-red-500');
      input.classList.add('border-gray-300', 'focus:ring-blue-500');
    });

    if (!inputNombre.value.trim()) { ok = false; showInputError(inputNombre, 'El nombre es obligatorio.'); }
    if (!inputApellido.value.trim()) { ok = false; showInputError(inputApellido, 'El apellido es obligatorio.'); }
    if (!inputSexo.value) { ok = false; showInputError(inputSexo, 'Selecciona sexo (h/m).'); }
    if (!inputFhNac.value) { ok = false; showInputError(inputFhNac, 'La fecha de nacimiento es obligatoria.'); }
    if (!inputIdRol.value || Number(inputIdRol.value) < 1) { ok = false; showInputError(inputIdRol, 'Ingresa un rol válido (>=1).'); }

    if (!ok) {
      formError.textContent = 'Por favor, corrige los errores del formulario.';
      formError.classList.remove('hidden');
    }
    return ok;
  }

  function showInputError(input, msg) {
    input.classList.add('border-red-500', 'focus:ring-red-500');
    input.classList.remove('border-gray-300', 'focus:ring-blue-500');
    const err = input.nextElementSibling;
    if (err && err.classList.contains('validation-error')) {
      err.textContent = msg;
      err.classList.remove('hidden');
    }
  }

  function resetForm() {
    alumnoForm.reset();
    inputId.value = '';
    formError.classList.add('hidden');
    document.querySelectorAll('.validation-error').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('#alumno-form [required]').forEach(input => {
      input.classList.remove('border-red-500', 'focus:ring-red-500');
      input.classList.add('border-gray-300', 'focus:ring-blue-500');
    });
  }

  function openModal() {
    modal.classList.remove('hidden');
    setTimeout(() => {
      modal.classList.remove('opacity-0');
      modal.querySelector('.modal-content').classList.remove('-translate-y-10');
    }, 10);
  }
  function closeModal() {
    modal.classList.add('opacity-0');
    modal.querySelector('.modal-content').classList.add('-translate-y-10');
    setTimeout(() => { modal.classList.add('hidden'); resetForm(); }, 250);
  }
  function openConfirmModal() {
    confirmModal.classList.remove('hidden');
    setTimeout(() => confirmModal.classList.remove('opacity-0'), 10);
  }
  function closeConfirmModal() {
    confirmModal.classList.add('opacity-0');
    setTimeout(() => confirmModal.classList.add('hidden'), 250);
  }

  // usa .active (asegúrate del CSS)
  function showLoading(isLoading) {
    loadingOverlay.classList.toggle('active', isLoading);
  }

  function showToast(msg) {
    toastMessage.textContent = msg;
    toast.classList.add('show', 'bg-green-600');
    toast.classList.remove('bg-red-600');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
  function showError(msg) {
    toastMessage.textContent = msg;
    toast.classList.add('show', 'bg-red-600');
    toast.classList.remove('bg-green-600');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ===== Eventos =====
  btnAddNew.addEventListener('click', () => {
    resetForm();
    modalTitle.textContent = 'Agregar Persona';
    openModal();
  });
  btnCancel.addEventListener('click', closeModal);
  alumnoForm.addEventListener('submit', handleFormSubmit);

  tableBody.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit');
    const delBtn  = e.target.closest('.btn-delete');

    if (editBtn) {
      const d = editBtn.dataset;
      modalTitle.textContent = 'Editar Persona';
      inputId.value = d.id;
      inputNombre.value = d.nombre || '';
      inputApellido.value = d.apellido || '';
      inputSexo.value = d.sexo || '';
      inputFhNac.value = d.fh_nac || '';
      inputIdRol.value = d.id_rol || '';
      openModal();
    }

    if (delBtn) {
      const d = delBtn.dataset;
      deleteIdCache = d.id;
      confirmMessage.textContent = `¿Eliminar a ${d.nombre}?`;
      openConfirmModal();
    }
  });

  btnConfirmDelete.addEventListener('click', handleConfirmDelete);
  btnCancelDelete.addEventListener('click', closeConfirmModal);

  // ===== Init =====
  fetchPersonas();
});
