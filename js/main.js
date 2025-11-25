import { UI } from './UI.js';
import { Game } from './Game.js';

const ui = new UI();
const game = new Game(ui);
window.game = game; // Expose for debugging

console.log("Game initialized", game);

// Hook up start button
if (ui.elements.startBtn) {
    ui.elements.startBtn.addEventListener('click', () => {
        console.log("Start button clicked");
        try {
            ui.elements.startScreen.style.display = 'none';
            game.startRound();
        } catch (e) {
            console.error("Error starting game:", e);
        }
    });
} else {
    console.error("Start button not found!");
}
