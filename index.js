import { useState } from "react";

const SUGGESTED_INGREDIENTS = [
    "Eggs", "Chicken", "Pasta", "Rice", "Tomatoes", "Onion", "Garlic",
    "Cheese", "Butter", "Milk", "Spinach", "Potatoes", "Lemon", "Bacon",
    "Mushrooms", "Bell pepper", "Broccoli", "Carrots", "Salmon", "Tofu"
];

export default function FridgeApp() {
    const [input, setInput] = useState("");
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const addIngredient = (name) => {
        const trimmed = name.trim();
        if (trimmed && !ingredients.find(i => i.toLowerCase() === trimmed.toLowerCase())) {
            setIngredients(prev => [...prev, trimmed]);
        }
        setInput("");
    };

    const removeIngredient = (name) => setIngredients(prev => prev.filter(i => i !== name));

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addIngredient(input);
        }
    };

    const getRecipes = async () => {
        if (ingredients.length < 2) return;
        setLoading(true);
        setRecipes(null);
        setError(null);
        try {
            const res = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: "claude-sonnet-4-20250514",
                    max_tokens: 1000,
                    system: `You are a creative chef. Given a list of ingredients, suggest 3 recipes. 
Respond ONLY with a valid JSON array (no markdown, no extra text) in this format:
[
  {
    "name": "Recipe Name",
    "time": "25 mins",
    "difficulty": "Easy",
    "description": "One sentence description.",
    "steps": ["Step 1", "Step 2", "Step 3"],
    "missingIngredients": ["any ingredient not in the user's list but needed"]
  }
]`,
                    messages: [{ role: "user", content: `My ingredients: ${ingredients.join(", ")}` }]
                })
            });
            const data = await res.json();
            const text = data.content.map(b => b.text || "").join("");
            const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
            setRecipes(parsed);
        } catch (e) {
            setError("Something went wrong. Please try again.");
        }
        setLoading(false);
    };

    const diffColor = (d) => d === "Easy" ? "#22c55e" : d === "Medium" ? "#f59e0b" : "#ef4444";

    return (
        <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#f0fdf4,#ecfdf5)", fontFamily: "system-ui,sans-serif", padding: "24px 16px" }}>
            <div style={{ maxWidth: 680, margin: "0 auto" }}>

                {/* Header */}
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div style={{ fontSize: 48 }}>🥦</div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: "#14532d", margin: "8px 0 4px" }}>What's in my fridge?</h1>
                    <p style={{ color: "#4b7a5a", margin: 0 }}>Add your ingredients and get instant recipe ideas.</p>
                </div>

                {/* Input */}
                <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 16 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type an ingredient & press Enter…"
                            style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: "1.5px solid #d1fae5", fontSize: 15, outline: "none" }}
                        />
                        <button onClick={() => addIngredient(input)}
                            style={{ padding: "10px 18px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 20 }}>
                            +
                        </button>
                    </div>

                    {/* Quick add chips */}
                    <div style={{ marginTop: 12 }}>
                        <p style={{ fontSize: 12, color: "#888", margin: "0 0 6px" }}>Quick add:</p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {SUGGESTED_INGREDIENTS.filter(s => !ingredients.includes(s)).slice(0, 10).map(s => (
                                <button key={s} onClick={() => addIngredient(s)}
                                    style={{ padding: "4px 10px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 20, fontSize: 13, cursor: "pointer", color: "#15803d" }}>
                                    + {s}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Ingredient tags */}
                {ingredients.length > 0 && (
                    <div style={{ background: "#fff", borderRadius: 16, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 16 }}>
                        <p style={{ margin: "0 0 10px", fontWeight: 600, color: "#14532d", fontSize: 14 }}>🧺 Your ingredients ({ingredients.length})</p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            {ingredients.map(ing => (
                                <span key={ing} style={{ display: "flex", alignItems: "center", gap: 6, background: "#dcfce7", color: "#15803d", padding: "5px 12px", borderRadius: 20, fontSize: 14, fontWeight: 500 }}>
                                    {ing}
                                    <span onClick={() => removeIngredient(ing)} style={{ cursor: "pointer", color: "#86efac", fontWeight: 700 }}>×</span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* CTA */}
                <button onClick={getRecipes} disabled={ingredients.length < 2 || loading}
                    style={{ width: "100%", padding: "14px", background: ingredients.length < 2 ? "#d1fae5" : "linear-gradient(90deg,#16a34a,#15803d)", color: ingredients.length < 2 ? "#86efac" : "#fff", border: "none", borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: ingredients.length < 2 ? "not-allowed" : "pointer", marginBottom: 24, transition: "opacity .2s" }}>
                    {loading ? "Finding recipes…" : `✨ Find Recipes${ingredients.length < 2 ? " (add at least 2)" : ""}`}
                </button>

                {/* Loading */}
                {loading && (
                    <div style={{ textAlign: "center", padding: 40, color: "#4b7a5a" }}>
                        <div style={{ fontSize: 36, marginBottom: 12 }}>🍳</div>
                        <p style={{ fontWeight: 600 }}>Cooking up ideas…</p>
                    </div>
                )}

                {/* Error */}
                {error && <p style={{ textAlign: "center", color: "#ef4444" }}>{error}</p>}

                {/* Recipes */}
                {recipes && recipes.map((r, i) => (
                    <RecipeCard key={i} recipe={r} diffColor={diffColor} />
                ))}
            </div>
        </div>
    );
}

function RecipeCard({ recipe, diffColor }) {
    const [open, setOpen] = useState(false);
    return (
        <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                    <h3 style={{ margin: "0 0 4px", fontSize: 18, fontWeight: 700, color: "#14532d" }}>{recipe.name}</h3>
                    <p style={{ margin: "0 0 10px", color: "#555", fontSize: 14 }}>{recipe.description}</p>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 13, color: "#666" }}>⏱ {recipe.time}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: diffColor(recipe.difficulty) }}>● {recipe.difficulty}</span>
                        {recipe.missingIngredients?.length > 0 && (
                            <span style={{ fontSize: 13, color: "#f59e0b" }}>🛒 Need: {recipe.missingIngredients.join(", ")}</span>
                        )}
                    </div>
                </div>
                <button onClick={() => setOpen(o => !o)}
                    style={{ marginLeft: 12, padding: "6px 14px", background: open ? "#dcfce7" : "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#15803d", whiteSpace: "nowrap" }}>
                    {open ? "Hide steps" : "Show steps"}
                </button>
            </div>
            {open && (
                <ol style={{ marginTop: 14, paddingLeft: 20, color: "#374151" }}>
                    {recipe.steps.map((s, i) => <li key={i} style={{ marginBottom: 6, fontSize: 14, lineHeight: 1.5 }}>{s}</li>)}
                </ol>
            )}
        </div>
    );
}