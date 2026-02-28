'use client';

import { useState } from 'react';
import './macrochef.css';

type RecipeData = {
  name: string;
  servings: number;
  totalWeightG: number;
  totalMacros: {
    cal: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  ingredients: Array<{
    name: string;
    weightG: number;
    originalQty: string;
    cal: number;
    protein: number;
    carbs: number;
    fat: number;
  }>;
  instructions?: string[];
  groceryCategories: Array<{
    name: string;
    icon: string;
    items: Array<{
      name: string;
      qty: string;
      note?: string;
      highlight?: string;
    }>;
  }>;
  _source?: string;
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<'url' | 'paste'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [pasteInput, setPasteInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<RecipeData | null>(null);
  const [servings, setServings] = useState(4);
  const [unit, setUnit] = useState<'g' | 'oz'>('g');
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [weighInput, setWeighInput] = useState('');
  const [weighUnit, setWeighUnit] = useState<'g' | 'oz'>('g');
  const [weighResult, setWeighResult] = useState<{ cal: number; protein: number; carbs: number; fat: number } | null>(null);
  const [toast, setToast] = useState('');

  const analyzeRecipe = async () => {
    const input = activeTab === 'url' ? urlInput.trim() : pasteInput.trim();
    if (!input) return;

    setLoading(true);
    setError(null);

    try {
      const body = activeTab === 'url' ? { url: input } : { text: input };
      const res = await fetch('/api/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Failed to analyze recipe');

      setRecipe(data);
      setServings(data.servings || 4);
      setCheckedItems(new Set());
    } catch (err: any) {
      setError(err.message + (activeTab === 'url' ? ' — Try the Paste Text tab instead if the site blocks requests.' : ''));
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (id: string) => {
    const newSet = new Set(checkedItems);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setCheckedItems(newSet);
  };

  const checkAll = () => {
    if (!recipe) return;
    const allIds = recipe.groceryCategories.flatMap((cat, ci) =>
      cat.items.map((_, ii) => `gi-${ci}-${ii}`)
    );
    setCheckedItems(new Set(allIds));
  };

  const uncheckAll = () => setCheckedItems(new Set());

  const copyList = () => {
    if (!recipe) return;
    let text = `🛒 GROCERY LIST — ${recipe.name}\n${'─'.repeat(40)}\n\n`;
    recipe.groceryCategories.forEach(cat => {
      text += `${cat.icon} ${cat.name.toUpperCase()}\n`;
      cat.items.forEach(item => {
        text += ` ☐ ${item.name} — ${item.qty}${item.note ? ` (${item.note})` : ''}\n`;
      });
      text += '\n';
    });
    navigator.clipboard.writeText(text);
    showToast('✓ Grocery list copied!');
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const calcWeighed = () => {
    if (!recipe || !weighInput) return;
    const w = parseFloat(weighInput);
    if (!w || w <= 0) return;
    const g = weighUnit === 'oz' ? w * 28.35 : w;
    const perGram = {
      cal: recipe.totalMacros.cal / recipe.totalWeightG,
      protein: recipe.totalMacros.protein / recipe.totalWeightG,
      carbs: recipe.totalMacros.carbs / recipe.totalWeightG,
      fat: recipe.totalMacros.fat / recipe.totalWeightG,
    };
    setWeighResult({
      cal: Math.round(g * perGram.cal),
      protein: Math.round(g * perGram.protein),
      carbs: Math.round(g * perGram.carbs),
      fat: Math.round(g * perGram.fat),
    });
  };

  const toUnit = (g: number) => (unit === 'oz' ? `${(g / 28.35).toFixed(1)} oz` : `${g}g`);

  const perServingMacros = recipe ? {
    cal: Math.round(recipe.totalMacros.cal / servings),
    protein: Math.round(recipe.totalMacros.protein / servings),
    carbs: Math.round(recipe.totalMacros.carbs / servings),
    fat: Math.round(recipe.totalMacros.fat / servings),
  } : null;

  const servW = recipe ? Math.round(recipe.totalWeightG / servings) : 0;

  const pPro = perServingMacros ? Math.round((perServingMacros.protein * 4) / ((perServingMacros.protein * 4) + (perServingMacros.carbs * 4) + (perServingMacros.fat * 9)) * 100) : 0;
  const pCarb = perServingMacros ? Math.round((perServingMacros.carbs * 4) / ((perServingMacros.protein * 4) + (perServingMacros.carbs * 4) + (perServingMacros.fat * 9)) * 100) : 0;
  const pFat = perServingMacros ? Math.round((perServingMacros.fat * 9) / ((perServingMacros.protein * 4) + (perServingMacros.carbs * 4) + (perServingMacros.fat * 9)) * 100) : 0;

  const totalItems = recipe ? recipe.groceryCategories.reduce((sum, cat) => sum + cat.items.length, 0) : 0;
  const progressPct = totalItems ? Math.round((checkedItems.size / totalItems) * 100) : 0;

  return (
    <>
      <header>
        <div className="logo">Macro<span>Chef</span></div>
        <div className="tagline">Recipe · Macros · Grocery List</div>
      </header>

      <div className="main">
        <div className="hero">
          <h1>Paste a recipe or<br />drop a <em>URL.</em></h1>
          <p>MacroChef extracts macros per serving, a full grocery list organized by aisle, and step-by-step cooking instructions — from any recipe.</p>

          <div className="input-container">
            <div className="input-tabs">
              <button className={`tab-btn ${activeTab === 'url' ? 'active' : ''}`} onClick={() => setActiveTab('url')}>🔗 &nbsp;URL</button>
              <button className={`tab-btn ${activeTab === 'paste' ? 'active' : ''}`} onClick={() => setActiveTab('paste')}>📋 &nbsp;Paste Text</button>
            </div>

            <div className="input-box">
              {activeTab === 'url' && (
                <div className="url-panel active">
                  <input
                    className="url-input"
                    type="url"
                    placeholder="https://www.allrecipes.com/recipe/..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && analyzeRecipe()}
                  />
                </div>
              )}

              {activeTab === 'paste' && (
                <div className="paste-panel active">
                  <div className="paste-label">Paste Recipe Text</div>
                  <textarea
                    className="paste-input"
                    placeholder="Copy the full recipe text from any website and paste it here — ingredients, instructions, everything..."
                    value={pasteInput}
                    onChange={(e) => setPasteInput(e.target.value)}
                    onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && analyzeRecipe()}
                  />
                </div>
              )}

              <div className="input-footer">
                <span className="input-hint">
                  {activeTab === 'url' ? 'Paste a recipe URL above' : 'Copy full recipe text from any site and paste above'}
                </span>
                <button className="analyze-btn" onClick={analyzeRecipe} disabled={loading}>
                  {loading ? 'Analyzing...' : 'Analyze Recipe →'}
                </button>
              </div>
            </div>
          </div>

          <div className="controls-row">
            <div className="control-group">
              <span className="control-label">Servings</span>
              <input
                className="control-input"
                type="number"
                value={servings}
                min="1"
                max="50"
                onChange={(e) => setServings(Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>
            <div className="control-group">
              <span className="control-label">Unit</span>
              <select className="control-input" style={{ width: '100px' }} value={unit} onChange={(e) => setUnit(e.target.value as 'g' | 'oz')}>
                <option value="g">Grams</option>
                <option value="oz">Ounces</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="error-box show">⚠️ {error}</div>
        )}

        {loading && (
          <div className="loading-state show">
            <div className="loading-spinner"></div>
            <div className="loading-text">
              {activeTab === 'url' ? 'Fetching & analyzing recipe...' : 'Analyzing recipe with AI...'}
            </div>
          </div>
        )}

        {recipe && !loading && (
          <div id="results" style={{ animation: 'fadeUp 0.5s ease' }}>
            {/* Recipe Header */}
            <div className="recipe-header">
              <div className="recipe-title-block">
                <div className="recipe-label">Recipe Analyzed</div>
                <div className="recipe-name">
                  {recipe.name}
                  <span className={`source-badge ${recipe._source || 'text'}`}>
                    {recipe._source === 'url' ? '🔗 URL' : '📋 Pasted'}
                  </span>
                </div>
                <div className="recipe-meta">
                  Yield: {servings} servings · Total: {recipe.totalWeightG}g · Per serving: ~{servW}g
                </div>
              </div>
              <div className="serving-badge">
                <span className="num">{servings}</span>
                <span className="lbl">Servings</span>
              </div>
            </div>

            {/* Macro Cards */}
            <div className="macro-grid">
              <div className="macro-card calories">
                <span className="macro-icon">🔥</span>
                <div className="macro-value">{perServingMacros?.cal}</div>
                <div className="macro-unit">kcal per serving</div>
                <div className="macro-label">Calories</div>
              </div>
              <div className="macro-card protein">
                <span className="macro-icon">💪</span>
                <div className="macro-value">{perServingMacros?.protein}</div>
                <div className="macro-unit">grams per serving</div>
                <div className="macro-label">Protein</div>
              </div>
              <div className="macro-card carbs">
                <span className="macro-icon">🌾</span>
                <div className="macro-value">{perServingMacros?.carbs}</div>
                <div className="macro-unit">grams per serving</div>
                <div className="macro-label">Carbohydrates</div>
              </div>
              <div className="macro-card fat">
                <span className="macro-icon">🥑</span>
                <div className="macro-value">{perServingMacros?.fat}</div>
                <div className="macro-unit">grams per serving</div>
                <div className="macro-label">Fat</div>
              </div>
            </div>

            {/* Macro Bar */}
            <div className="macro-bar-section">
              <div className="section-header">Macro Distribution (% of calories)</div>
              <div className="macro-bar-track">
                <div className="bar-segment bar-protein" style={{ width: `${pPro}%` }}></div>
                <div className="bar-segment bar-carbs" style={{ width: `${pCarb}%` }}></div>
                <div className="bar-segment bar-fat" style={{ width: `${pFat}%` }}></div>
              </div>
              <div className="bar-legend">
                <div className="legend-item">
                  <div className="legend-dot" style={{ background: 'var(--green)' }}></div>
                  Protein <strong>{pPro}%</strong>
                </div>
                <div className="legend-item">
                  <div className="legend-dot" style={{ background: 'var(--gold)' }}></div>
                  Carbs <strong>{pCarb}%</strong>
                </div>
                <div className="legend-item">
                  <div className="legend-dot" style={{ background: 'var(--purple)' }}></div>
                  Fat <strong>{pFat}%</strong>
                </div>
              </div>
            </div>

            {/* Two Column Panels */}
            <div className="two-col">
              <div className="panel">
                <div className="panel-title">Ingredient Weights — Full Recipe</div>
                {recipe.ingredients.filter(i => i.weightG > 0).map((ing, idx) => (
                  <div key={idx} className="data-row">
                    <span className="data-name">
                      {ing.name} <span style={{ color: 'var(--muted)', fontSize: '12px' }}>({ing.originalQty})</span>
                    </span>
                    <span className="data-val">{toUnit(ing.weightG)}</span>
                  </div>
                ))}
              </div>

              <div className="panel">
                <div className="panel-title">Nutrition Facts — Per Serving</div>
                <div className="data-row">
                  <span className="data-name">Calories</span>
                  <span className="data-val">{perServingMacros?.cal} kcal</span>
                </div>
                <div className="data-row">
                  <span className="data-name">Protein</span>
                  <span className="data-val green">{perServingMacros?.protein}g &nbsp;({perServingMacros ? perServingMacros.protein * 4 : 0} kcal)</span>
                </div>
                <div className="data-row">
                  <span className="data-name">Carbohydrates</span>
                  <span className="data-val">{perServingMacros?.carbs}g &nbsp;({perServingMacros ? perServingMacros.carbs * 4 : 0} kcal)</span>
                </div>
                <div className="data-row">
                  <span className="data-name">Fat</span>
                  <span className="data-val">{perServingMacros?.fat}g &nbsp;({perServingMacros ? perServingMacros.fat * 9 : 0} kcal)</span>
                </div>
                <div className="data-row">
                  <span className="data-name">Serving weight</span>
                  <span className="data-val">~{servW}g</span>
                </div>
                <div className="data-row">
                  <span className="data-name">Density</span>
                  <span className="data-val">{servW && perServingMacros ? (perServingMacros.cal / servW).toFixed(2) : '—'} kcal/g</span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            {recipe.instructions && recipe.instructions.length > 0 && (
              <div className="instructions-section">
                <div className="instructions-header">
                  <h2>👨‍🍳 Cooking Instructions</h2>
                  <p>Step-by-step guide</p>
                </div>
                <div className="instructions-body">
                  {recipe.instructions.map((step, idx) => (
                    <div key={idx} className="instruction-step">
                      <div className="step-number">{idx + 1}</div>
                      <div className="step-text">{step.replace(/^Step \d+[:.]\s*/i, '')}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grocery List */}
            <div className="grocery-section">
              <div className="grocery-header">
                <div className="grocery-title-wrap">
                  <h2>🛒 Grocery List</h2>
                  <p>Organized by aisle · Tap to check off as you shop</p>
                </div>
                <div className="grocery-actions">
                  <button className="btn-ghost" onClick={checkAll}>Check All</button>
                  <button className="btn-ghost" onClick={uncheckAll}>Reset</button>
                  <button className="btn-accent" onClick={copyList}>📋 Copy List</button>
                </div>
              </div>
              <div>
                {recipe.groceryCategories.map((cat, ci) => (
                  <div key={ci}>
                    <div className="grocery-category">
                      <span>{cat.icon}</span> {cat.name}
                    </div>
                    {cat.items.map((item, ii) => {
                      const id = `gi-${ci}-${ii}`;
                      return (
                        <div key={ii} className={`grocery-item ${checkedItems.has(id) ? 'checked' : ''}`} onClick={() => toggleItem(id)}>
                          <div className="gi-check">✓</div>
                          <div className="gi-name">
                            {item.name}
                            {item.note && <span className="gi-note">— {item.note}</span>}
                          </div>
                          <div className="gi-amount">{item.qty}</div>
                          {item.highlight && <div className="gi-protein">{item.highlight}</div>}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="grocery-footer">
                <div className="grocery-progress-text">{checkedItems.size} of {totalItems} items checked</div>
                <div className="grocery-progress-bar">
                  <div className="grocery-progress-fill" style={{ width: `${progressPct}%` }}></div>
                </div>
              </div>
            </div>

            {/* Weigh Section */}
            <div className="weigh-section">
              <div className="weigh-title">🔬 Weigh Your Portion</div>
              <div className="weigh-subtitle">Put it on the scale — get exact macros for whatever's on your plate</div>
              <div className="weigh-inputs">
                <div className="weigh-group">
                  <label className="weigh-label">Weight on Scale</label>
                  <input
                    className="weigh-input"
                    type="number"
                    placeholder="0"
                    value={weighInput}
                    onChange={(e) => setWeighInput(e.target.value)}
                    onInput={calcWeighed}
                  />
                </div>
                <div className="weigh-group" style={{ minWidth: '90px', flex: 0 }}>
                  <label className="weigh-label">Unit</label>
                  <select className="weigh-input" style={{ fontSize: '14px' }} value={weighUnit} onChange={(e) => { setWeighUnit(e.target.value as 'g' | 'oz'); calcWeighed(); }}>
                    <option value="g">g</option>
                    <option value="oz">oz</option>
                  </select>
                </div>
                <button className="weigh-calc-btn" onClick={calcWeighed}>Calculate</button>
              </div>
              {weighResult && (
                <div className="weigh-result show">
                  <div style={{ fontSize: '10px', color: 'rgba(247,243,237,0.38)', fontFamily: "'DM Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
                    Your Portion
                  </div>
                  <div className="weigh-macros">
                    <div className="weigh-macro-item"><strong>{weighResult.cal}</strong>kcal</div>
                    <div className="weigh-macro-item"><strong>{weighResult.protein}g</strong>protein</div>
                    <div className="weigh-macro-item"><strong>{weighResult.carbs}g</strong>carbs</div>
                    <div className="weigh-macro-item"><strong>{weighResult.fat}g</strong>fat</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!recipe && !loading && !error && (
          <div style={{ textAlign: 'center', padding: '72px 24px' }}>
            <div style={{ fontSize: '60px', marginBottom: '16px' }}>🍳</div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--ink)', marginBottom: '8px' }}>
              Analyze Your First Recipe
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
              Paste a recipe URL or text above to get instant macros and a shopping list
            </p>
          </div>
        )}
      </div>

      {toast && <div className="toast show">{toast}</div>}

      <footer>MacroChef · Powered by Claude AI · URL or paste — your choice</footer>
    </>
  );
}
