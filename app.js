// React Components for the Minigame Generator App
const { useState, useEffect, useRef } = React;
const { createRoot } = ReactDOM;

// Loader Component
const Loader = () => (
    <div className="loader">
        <svg width="50" height="50" viewBox="0 0 24 24">
            <path fill="none" stroke="#5e35b1" strokeWidth="2" 
                d="M12,2 a10,10 0 1,0 10,10" 
                strokeLinecap="round" />
        </svg>
    </div>
);

// Modal Component
const MinigameModal = ({ minigame, onClose }) => {
    if (!minigame) return null;
    
    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{minigame.title}</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>
                <img className="modal-image" src={minigame.imageUrl} alt={minigame.title} />
                <div className="modal-body">
                    <p><strong>Description:</strong> {minigame.description}</p>
                    <p><strong>Mechanics:</strong> {minigame.mechanics}</p>
                    <p className="minigame-creator">
                        <img 
                            className="creator-avatar" 
                            src={`https://images.websim.ai/avatar/${minigame.username}`} 
                            alt={minigame.username} 
                        />
                        Created by {minigame.username} on {window.appUtils.formatDate(minigame.created_at)}
                    </p>
                </div>
            </div>
        </div>
    );
};

// Minigame Card Component
const MinigameCard = ({ minigame, onClick }) => {
    return (
        <div className="minigame-card" onClick={() => onClick(minigame)}>
            <img className="minigame-image" src={minigame.imageUrl} alt={minigame.title} />
            <div className="minigame-content">
                <h3 className="minigame-title">{minigame.title}</h3>
                <p className="minigame-description">{minigame.description.substring(0, 100)}...</p>
                <div className="minigame-creator">
                    <img 
                        className="creator-avatar" 
                        src={`https://images.websim.ai/avatar/${minigame.username}`} 
                        alt={minigame.username} 
                    />
                    {minigame.username}
                </div>
            </div>
        </div>
    );
};

// Gallery Component
const MinigameGallery = ({ minigames, onMinigameClick }) => {
    if (minigames.length === 0) {
        return (
            <div className="empty-gallery">
                <h2>No minigames yet!</h2>
                <p>Be the first to create an imaginary minigame</p>
            </div>
        );
    }
    
    return (
        <div className="gallery">
            {minigames.map(minigame => (
                <MinigameCard 
                    key={minigame.id} 
                    minigame={minigame}
                    onClick={onMinigameClick}
                />
            ))}
        </div>
    );
};

// Generator Form Component
const GeneratorForm = ({ onMinigameGenerated }) => {
    const [theme, setTheme] = useState('');
    const [genre, setGenre] = useState('');
    const [setting, setSetting] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!theme || !genre || !setting) return;
        
        setIsGenerating(true);
        try {
            // First LLM call - Generate description
            const gameDescription = await window.appUtils.generateMinigameDescription(theme, genre, setting);
            
            // Second LLM call - Generate image
            const imageUrl = await window.appUtils.generateMinigameImage(gameDescription.imagePrompt);
            
            // Create minigame in database
            await window.room.collection('minigames').create({
                title: gameDescription.title,
                description: gameDescription.description,
                mechanics: gameDescription.mechanics,
                imagePrompt: gameDescription.imagePrompt,
                imageUrl: imageUrl,
                theme,
                genre,
                setting
            });
            
            // Reset form
            setTheme('');
            setGenre('');
            setSetting('');
            
            // Notify parent
            onMinigameGenerated && onMinigameGenerated();
        } catch (error) {
            console.error("Error generating minigame:", error);
            alert("Failed to generate minigame. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };
    
    return (
        <form className="generator-form" onSubmit={handleSubmit}>
            <h2>Generate a Minigame That Doesn't Exist</h2>
            <p className="subtitle">One chance to create something unique!</p>
            
            <div className="form-row">
                <label htmlFor="theme">Theme:</label>
                <input
                    id="theme"
                    type="text"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    placeholder="e.g. Time travel, Dinosaurs, Space exploration"
                    required
                    disabled={isGenerating}
                />
            </div>
            
            <div className="form-row">
                <label htmlFor="genre">Genre:</label>
                <input
                    id="genre"
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    placeholder="e.g. Puzzle, Platformer, Strategy, RPG"
                    required
                    disabled={isGenerating}
                />
            </div>
            
            <div className="form-row">
                <label htmlFor="setting">Setting:</label>
                <input
                    id="setting"
                    type="text"
                    value={setting}
                    onChange={(e) => setSetting(e.target.value)}
                    placeholder="e.g. Underwater city, Medieval castle, Alien planet"
                    required
                    disabled={isGenerating}
                />
            </div>
            
            <button type="submit" disabled={isGenerating || !theme || !genre || !setting}>
                {isGenerating ? 'Generating...' : 'Generate Minigame'}
            </button>
            
            {isGenerating && <Loader />}
        </form>
    );
};

// Main App Component
const App = () => {
    const [minigames, setMinigames] = useState([]);
    const [selectedMinigame, setSelectedMinigame] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Subscribe to minigames collection
    useEffect(() => {
        const unsubscribe = window.room.collection('minigames').subscribe((minigamesList) => {
            // Sort by creation time, newest first
            const sorted = [...minigamesList].sort((a, b) => 
                new Date(b.created_at) - new Date(a.created_at)
            );
            setMinigames(sorted);
            setLoading(false);
        });
        
        return () => unsubscribe();
    }, []);
    
    return (
        <div className="app-container">
            <header>
                <h1>This Multiplayer Minigame Does Not Exist</h1>
                <p className="subtitle">Create imaginary games with AI - games you wish existed!</p>
            </header>
            
            <GeneratorForm onMinigameGenerated={() => {}} />
            
            <h2>Community Gallery</h2>
            {loading ? (
                <Loader />
            ) : (
                <MinigameGallery 
                    minigames={minigames} 
                    onMinigameClick={setSelectedMinigame} 
                />
            )}
            
            {selectedMinigame && (
                <MinigameModal 
                    minigame={selectedMinigame} 
                    onClose={() => setSelectedMinigame(null)} 
                />
            )}
        </div>
    );
};

// Render the app
const root = createRoot(document.getElementById('app'));
root.render(<App />);

