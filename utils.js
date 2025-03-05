// Utility functions for the app

// Format timestamp to readable date
function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Generate game title helper
async function generateMinigameDescription(theme, genre, setting) {
    try {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are a creative game designer crafting descriptions for minigames that don't actually exist.
                    Based on the theme, genre, and setting provided, create a JSON response with the following:
                    1. title: A catchy, quirky title for the minigame (max 50 chars)
                    2. description: A 2-3 sentence description of what the game is about (max 200 chars)
                    3. mechanics: Brief explanation of how the game would be played (max 150 chars)
                    4. imagePrompt: A detailed prompt perfect for generating an image of this game concept (make this detailed for good image generation, max 300 chars)
                    Be creative, unexpected, and slightly absurd - these games don't need to be technically feasible.`
                },
                {
                    role: "user",
                    content: `Create a minigame concept with:
                    Theme: ${theme}
                    Genre: ${genre}
                    Setting: ${setting}`
                }
            ],
            json: true
        });
        return JSON.parse(completion.content);
    } catch (error) {
        console.error("Error generating minigame description:", error);
        throw error;
    }
}

// Generate image based on description
async function generateMinigameImage(imagePrompt) {
    try {
        const result = await websim.imageGen({
            prompt: `Game screenshot: ${imagePrompt}. Colorful, detailed, video game art style.`,
            aspect_ratio: "16:9"
        });
        return result.url;
    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
}

// Export utilities
window.appUtils = {
    formatDate,
    generateMinigameDescription,
    generateMinigameImage
};

