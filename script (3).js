let pokemonData = [];

// Pokémon type color scheme mapping
const typeColors = {
    normal: '#94a3b8', fire: '#f97316', water: '#3b82f6', grass: '#22c55e',
    electric: '#eab308', ice: '#06b6d4', fighting: '#ef4444', poison: '#a855f7',
    ground: '#ca8a04', flying: '#6366f1', psychic: '#ec4899', bug: '#84cc16',
    rock: '#78716c', ghost: '#8b5cf6', dragon: '#4f46e5', dark: '#334155',
    steel: '#64748b', fairy: '#f43f5e'
};

// Load CSV data using PapaParse
Papa.parse('pokemon.csv', {
    download: true,
    header: true,
    dynamicTyping: true,
    complete: function(results) {
        pokemonData = results.data;
        const datalist = document.getElementById('pokemonList');
        pokemonData.forEach(p => {
            if (p.pokemon) {
                const option = document.createElement('option');
                option.value = p.pokemon;
                datalist.appendChild(option);
            }
        });
    }
});

document.getElementById('analyzeBtn').addEventListener('click', runAnalysis);
document.getElementById('pokemonSearch').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') runAnalysis();
});

function runAnalysis() {
    const query = document.getElementById('pokemonSearch').value.toLowerCase().trim();
    const current = pokemonData.find(p => p.pokemon && p.pokemon.toLowerCase() === query);

    if (!current) {
        alert('Pokémon not found! Please check the spelling.');
        return;
    }

    const evolution = pokemonData.find(p => p.evolves_from_species_id === current.species_id);
    displayResults(current, evolution);
}

function getPokeImage(p) {
    if (!p) return '';
    const pokeId = p.id || p.species_id;
    if (pokeId) {
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokeId}.png`;
    }
    return '';
}

function displayResults(curr, evo) {
    const resultContainer = document.getElementById('resultContainer');
    resultContainer.classList.remove('hidden');

    // Current Pokémon details
    const currImg = document.getElementById('currImg');
    currImg.src = getPokeImage(curr);
    currImg.alt = curr.pokemon;
    document.getElementById('currName').textContent = curr.pokemon;
    
    setTypeBadge('currTypeBadge', curr.type_1);
    document.getElementById('currStats').innerHTML = renderStats(curr);

    const evoBox = document.getElementById('evolutionCard');
    const verdictBox = document.getElementById('verdictBox');
    const verdictTitle = document.getElementById('verdictTitle');
    const verdictText = document.getElementById('verdictText');

    if (!evo) {
        evoBox.style.opacity = '0.5';
        document.getElementById('evoImg').src = '';
        document.getElementById('evoName').textContent = 'Max Stage';
        document.getElementById('evoTypeBadge').style.display = 'none';
        document.getElementById('evoStats').innerHTML = '<p style="text-align:center; color:#94a3b8; margin-top:50px; font-weight:600;">No further evolution available.</p>';
        
        verdictBox.style.borderLeftColor = '#f59e0b';
        verdictTitle.style.color = '#d97706';
        verdictTitle.textContent = 'Final Evolution Reached 🏆';
        verdictText.innerHTML = `<strong>${capitalize(curr.pokemon)}</strong> is already fully evolved! No further evolution exists in this database.`;
        return;
    }

    evoBox.style.opacity = '1';
    document.getElementById('evoTypeBadge').style.display = 'inline-block';
    const evoImg = document.getElementById('evoImg');
    evoImg.src = getPokeImage(evo);
    evoImg.alt = evo.pokemon;
    document.getElementById('evoName').textContent = evo.pokemon;
    
    setTypeBadge('evoTypeBadge', evo.type_1);
    document.getElementById('evoStats').innerHTML = renderStats(evo);

    // Calculate totals
    const currTotal = curr.attack + curr.defense + curr.hp + curr.special_attack + curr.special_defense + curr.speed;
    const evoTotal = evo.attack + evo.defense + evo.hp + evo.special_attack + evo.special_defense + evo.speed;
    const diff = evoTotal - currTotal;

    if (diff >= 0) {
        verdictBox.style.borderLeftColor = '#22c55e';
        verdictTitle.style.color = '#15803d';
        verdictTitle.textContent = 'Recommendation: Evolve! 🚀';
        verdictText.innerHTML = `Yes! Evolving into <strong>${capitalize(evo.pokemon)}</strong> boosts total base stats from <strong>${currTotal}</strong> to <strong>${evoTotal}</strong> — a massive increase of <strong>+${diff}</strong> points!`;
    } else {
        verdictBox.style.borderLeftColor = '#ef4444';
        verdictTitle.style.color = '#b91c1c';
        verdictTitle.textContent = 'Think Twice! ⚠️';
        verdictText.innerHTML = `Caution! Total base stats actually decrease from ${currTotal} to ${evoTotal} (${diff}). Check specific abilities or moves before evolving.`;
    }
}

function setTypeBadge(elementId, type) {
    const badge = document.getElementById(elementId);
    if (!type) {
        badge.style.display = 'none';
        return;
    }
    badge.style.display = 'inline-block';
    badge.textContent = type;
    badge.style.backgroundColor = typeColors[type.toLowerCase()] || '#64748b';
}

function renderStats(p) {
    const statsList = [
        { label: 'HP', val: p.hp },
        { label: 'Attack', val: p.attack },
        { label: 'Defense', val: p.defense },
        { label: 'Sp. Atk', val: p.special_attack },
        { label: 'Sp. Def', val: p.special_defense },
        { label: 'Speed', val: p.speed }
    ];

    return statsList.map(s => {
        const percentage = Math.min(Math.round((s.val / 180) * 100), 100);
        return `
            <div class="stat-row">
                <div class="stat-details">
                    <span>${s.label}</span>
                    <span>${s.val}</span>
                </div>
                <div class="stat-bar-shell">
                    <div class="stat-bar-progress" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}
