import { ACTIONS } from './constants.js';

export class Player {
    constructor(id, name, chips, isBot = false) {
        this.id = id;
        this.name = name;
        this.chips = chips;
        this.isBot = isBot;
        this.hand = [];
        this.status = 'ACTIVE'; // ACTIVE, FOLDED, ALL_IN
        this.currentBet = 0;
    }

    resetHand() {
        this.hand = [];
        this.status = this.chips > 0 ? 'ACTIVE' : 'BUSTED';
        this.currentBet = 0;
    }

    receiveCard(card) {
        this.hand.push(card);
    }

    // Simple Bot AI
    decide(gameState) {
        if (!this.isBot) return null; // Humans decide via UI

        // Basic random AI for prototype
        const possibleActions = this.getPossibleActions(gameState);

        // Weighted random choice
        // 10% Fold, 60% Check/Call, 30% Raise
        const rand = Math.random();

        if (possibleActions.includes(ACTIONS.CHECK)) {
            if (rand < 0.7) return { action: ACTIONS.CHECK };
            return { action: ACTIONS.RAISE, amount: gameState.minBet * 2 }; // Min raise
        }

        // If facing a bet
        if (rand < 0.1) return { action: ACTIONS.FOLD };
        if (rand < 0.8) return { action: ACTIONS.CALL };

        return { action: ACTIONS.RAISE, amount: gameState.currentBet * 2 };
    }

    getPossibleActions(gameState) {
        const actions = [ACTIONS.FOLD];
        if (gameState.currentBet === this.currentBet) {
            actions.push(ACTIONS.CHECK);
        } else {
            actions.push(ACTIONS.CALL);
        }

        if (this.chips > gameState.currentBet) {
            actions.push(ACTIONS.RAISE);
        }

        return actions;
    }
}
