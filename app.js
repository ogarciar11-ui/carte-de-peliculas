const API_URL = 'http://52.171.58.51:8080/api/cartelera';

const contenedor = document.getElementById('contenedorPeliculas');
const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
const modal = document.getElementById('modal');

let moviesData = [];

function showStatus(msg, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.style.color = isError ? 'crimson' : '';
}

function escapeHtml(s) {
    if (!s) return '';
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function createCard(movie) {
    const title = movie.Title || movie.Title || movie.titulo || movie.Title;
    const poster = movie.Poster || movie.poster || movie.imagen || '';
    const desc = movie.description || movie.Description || movie.descripcion || '';
    const meta = `${movie.Year || ''} ${movie.Type ? '• ' + movie.Type : ''} ${movie.Ubication ? '• ' + movie.Ubication : ''}`;

    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
        <div class="card-thumb"><img loading="lazy" src="${escapeHtml(poster || 'https://via.placeholder.com/300x450?text=No+Image')}" alt="${escapeHtml(title)}"/></div>
        <div class="card-body">
            <h3>${escapeHtml(title)}</h3>
            <p class="meta">${escapeHtml(meta)}</p>
            <p class="desc">${escapeHtml(desc).slice(0,250)}${desc.length>250? '...': ''}</p>
        </div>
    `;

    card.addEventListener('click', () => openModal(movie));
    return card;
}

function renderMovies(list) {
    contenedor.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
        contenedor.innerHTML = '<p>No se encontraron películas.</p>';
        return;
    }
    const frag = document.createDocumentFragment();
    list.forEach(m => frag.appendChild(createCard(m)));
    contenedor.appendChild(frag);
}

function openModal(movie) {
    const title = movie.Title || movie.titulo || 'Sin título';
    const poster = movie.Poster || movie.poster || movie.imagen || '';
    const desc = movie.description || movie.descripcion || '';
    const meta = `${movie.Year || ''} ${movie.Type ? '• ' + movie.Type : ''} ${movie.Ubication ? '• ' + movie.Ubication : ''}`;

    document.getElementById('modal-img').src = poster || 'https://via.placeholder.com/400x600?text=No+Image';
    document.getElementById('modal-img').alt = title;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-meta').textContent = meta;
    document.getElementById('modal-desc').textContent = desc;

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden','false');
}

function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden','true');
}

// close handlers
document.addEventListener('click', e => {
    if (e.target.matches('[data-close]') || e.target.closest('.modal-close')) closeModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function applyFilter(q) {
    if (!q) return renderMovies(moviesData);
    q = q.toLowerCase();
    const filtered = moviesData.filter(m => {
        const title = (m.Title||m.titulo||'').toString().toLowerCase();
        const type = (m.Type||'').toString().toLowerCase();
        const ubic = (m.Ubication||m.Ubicacion||'').toString().toLowerCase();
        return title.includes(q) || type.includes(q) || ubic.includes(q);
    });
    renderMovies(filtered);
}

searchEl && searchEl.addEventListener('input', e => applyFilter(e.target.value));

async function cargarPeliculas() {
    showStatus('Cargando cartelera...');
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Status ' + res.status);
        const data = await res.json();
        moviesData = Array.isArray(data) ? data : [];
        renderMovies(moviesData);
        showStatus(`Mostrando ${moviesData.length} películas.`);
    } catch (err) {
        console.error('Error cargando:', err);
        showStatus('Error al cargar la cartelera. Comprueba conexión.', true);
        contenedor.innerHTML = '<h2>Error al cargar películas</h2>';
    }
}

cargarPeliculas();