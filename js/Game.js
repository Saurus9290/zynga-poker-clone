import { Deck } from './Deck.js';
import { Player } from './Player.js';
import { HandEvaluator } from './HandEvaluator.js';
import { PHASES, ACTIONS } from './constants.js';

export class Game {
    constructor(ui) {
        this.ui = ui;
        this.deck = new Deck();
        this.players = [];
        this.pot = 0;
        this.communityCards = [];
        this.dealerIndex = 0;
        this.currentPlayerIndex = 0;
        this.phase = PHASES.PRE_FLOP;
        this.minBet = 100; // Big Blind
        this.currentBet = 0;

        this.initPlayers();
    }

    initPlayers() {
        this.players.push(new Player(0, 'Hero', 10000, false)); // Human
        for (let i = 1; i <= 4; i++) {
            this.players.push(new Player(i, `Bot ${i}`, 10000, true));
        }
        this.ui.updatePlayers(this.players);
    }

    startRound() {
        console.log("Starting Round");
        this.deck.reset();
        this.pot = 0;
        this.communityCards = [];
        this.currentBet = this.minBet;
        this.phase = PHASES.PRE_FLOP;

        // Reset players
        this.players.forEach(p => p.resetHand());

        // Blinds
        const sbIndex = (this.dealerIndex + 1) % this.players.length;
        const bbIndex = (this.dealerIndex + 2) % this.players.length;

        this.postBlind(this.players[sbIndex], this.minBet / 2);
        this.postBlind(this.players[bbIndex], this.minBet);

        // Deal Cards
        for (let i = 0; i < 2; i++) {
            this.players.forEach(p => {
                if (p.status !== 'BUSTED') {
                    p.receiveCard(this.deck.deal());
                }
            });
        }

        this.currentPlayerIndex = (bbIndex + 1) % this.players.length;

        this.updateUI();
        this.processTurn();
    }

    postBlind(player, amount) {
        player.chips -= amount;
        player.currentBet = amount;
        this.pot += amount;
    }

    async processTurn() {
        const player = this.players[this.currentPlayerIndex];

        // Skip folded or busted players
        if (player.status !== 'ACTIVE') {
            this.nextTurn();
            return;
        }

        this.ui.highlightActivePlayer(player.id);

        if (player.isBot) {
            await new Promise(r => setTimeout(r, 1000)); // Think time
            const decision = player.decide({
                currentBet: this.currentBet,
                minBet: this.minBet
            });
            this.handleAction(player, decision);
        } else {
            // Enable UI controls for human
            this.ui.enableControls(player, {
                currentBet: this.currentBet,
                minBet: this.minBet
            }, (action) => this.handleAction(player, action));
        }
    }

    handleAction(player, decision) {
        console.log(`${player.name} performs ${decision.action}`);

        switch (decision.action) {
            case ACTIONS.FOLD:
                player.status = 'FOLDED';
                break;
            case ACTIONS.CALL:
                const callAmount = this.currentBet - player.currentBet;
                player.chips -= callAmount;
                player.currentBet = this.currentBet;
                this.pot += callAmount;
                break;
            case ACTIONS.CHECK:
                // Do nothing
                break;
            case ACTIONS.RAISE:
                const raiseAmount = decision.amount; // Total bet amount
                const added = raiseAmount - player.currentBet;
                player.chips -= added;
                player.currentBet = raiseAmount;
                this.currentBet = raiseAmount;
                this.pot += added;
                // Reset round for others to call? Simplified for now.
                break;
        }

        this.updateUI();
        this.nextTurn();
    }

    nextTurn() {
        // Check if round is complete (simplified logic: just one pass for now)
        // Real poker needs to check if everyone matched the bet.

        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;

        // If back to start (simplified), go to next phase
        // TODO: Proper betting round end logic
        const bbIndex = (this.dealerIndex + 2) % this.players.length;
        const startPlayer = (bbIndex + 1) % this.players.length;

        if (this.currentPlayerIndex === startPlayer) {
            this.nextPhase();
        } else {
            this.processTurn();
        }
    }

    nextPhase() {
        // Reset player bets for the new round
        this.players.forEach(p => p.currentBet = 0);
        this.currentBet = 0;

        switch (this.phase) {
            case PHASES.PRE_FLOP:
                this.phase = PHASES.FLOP;
                this.communityCards.push(this.deck.deal(), this.deck.deal(), this.deck.deal());
                break;
            case PHASES.FLOP:
                this.phase = PHASES.TURN;
                this.communityCards.push(this.deck.deal());
                break;
            case PHASES.TURN:
                this.phase = PHASES.RIVER;
                this.communityCards.push(this.deck.deal());
                break;
            case PHASES.RIVER:
                this.phase = PHASES.SHOWDOWN;
                this.handleShowdown();
                return;
        }

        this.updateUI();
        // Start betting from SB
        this.currentPlayerIndex = (this.dealerIndex + 1) % this.players.length;
        this.processTurn();
    }

    handleShowdown() {
        console.log("Showdown!");
        let winner = null;
        let bestScore = -1;

        const activePlayers = this.players.filter(p => p.status === 'ACTIVE');

        activePlayers.forEach(p => {
            const result = HandEvaluator.evaluate([...p.hand, ...this.communityCards]);
            console.log(`${p.name} has ${result.name}`);
            if (result.score > bestScore) {
                bestScore = result.score;
                winner = p;
            }
        });

        if (winner) {
            console.log(`Winner is ${winner.name}`);
            winner.chips += this.pot;
            this.ui.showWinner(winner);
        }

        setTimeout(() => this.startRound(), 5000); // New round after 5s
    }

    updateUI() {
        this.ui.updateState({
            pot: this.pot,
            communityCards: this.communityCards,
            players: this.players,
            phase: this.phase
        });
    }
}
