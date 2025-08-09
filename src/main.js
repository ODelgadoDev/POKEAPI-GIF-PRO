const GIPHY_KEY = '4vpP09HWoyl72saZpMpQhsveOdEyg7Yd';
const $input = document.getElementById('pokeInput');
const $btn = document.getElementById('searchBtn');
const $pokemon = document.getElementById('pokemon');
const $gifs = document.getElementById('gifs');
const $error = document.getElementById('error');

$btn.addEventListener('click', () => buscar($input.value.trim()));
$input.addEventListener('keydown', e => { if (e.key === 'Enter') buscar($input.value.trim()); });

async function buscar(name) {
  hideError();
  $pokemon.innerHTML = '';
  $gifs.innerHTML = '';
  if (!name) return showError('Escribe el nombre de un Pokémon.');

  try {
    const data = await fetchPoke(name.toLowerCase());
    renderPokemon(data);
    const gifs = await fetchGifs(name.toLowerCase());
    renderGifs(gifs);
  } catch (e) {
    console.error(e);
    showError('No se encontró el Pokémon o hubo un problema con las APIs.');
  }
}

async function fetchPoke(name) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error('poke not found');
  return res.json();
}

async function fetchGifs(query) {
  if (!GIPHY_KEY || GIPHY_KEY.startsWith('PON_')) return [];
  const url = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_KEY}&q=${encodeURIComponent(query)}&limit=3&rating=g`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  return json.data || [];
}

function renderPokemon(p) {
  const types = p.types.map(t => t.type.name);
  const abilities = p.abilities.map(a => a.ability.name);

  const sprite =
    p.sprites.other?.['official-artwork']?.front_default ||
    p.sprites.front_default ||
    '';

  $pokemon.innerHTML = `
    <img class="sprite" src="${sprite}" alt="${p.name}" />
    <div class="meta">
      <h2 style="margin:0;text-transform:capitalize">${p.name} <span class="muted">#${p.id}</span></h2>
      <div class="badges">
        ${types.map(t => `<span class="badge">${t}</span>`).join('')}
      </div>
      <div class="muted">Altura: ${p.height/10} m · Peso: ${p.weight/10} kg</div>
      <div class="muted">Habilidades: ${abilities.join(', ')}</div>
      <div class="muted">Base EXP: ${p.base_experience}</div>
    </div>
  `;
}

function renderGifs(gifs) {
  if (!gifs.length) {
    $gifs.innerHTML = `<div class="muted">Sin GIFs (¿pusiste tu API key de Giphy?).</div>`;
    return;
  }
  $gifs.innerHTML = gifs.map(g => `
    <a class="gif" href="${g.url}" target="_blank" rel="noopener">
      <img src="${g.images?.downsized_medium?.url || g.images?.original?.url}" alt="${g.title}">
    </a>
  `).join('');
}

function showError(msg){ $error.style.display='block'; $error.textContent = msg; }
function hideError(){ $error.style.display='none'; $error.textContent = ''; }