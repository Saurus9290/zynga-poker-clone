// Constants
const SUITS = ['♠', '♥', '♣', '♦'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const PHASES = {
    PRE_FLOP: 'PRE_FLOP',
    FLOP: 'FLOP',
    TURN: 'TURN',
    RIVER: 'RIVER',
    SHOWDOWN: 'SHOWDOWN'
};

const ACTIONS = {
    FOLD: 'FOLD',
    CHECK: 'CHECK',
    CALL: 'CALL',
    RAISE: 'RAISE'
};

// Card Class
class Card {
    constructor(rank, suit) {
        this.rank = rank;
        this.suit = suit;
        this.faceUp = false;
    }

    get value() {
        const values = {
            '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
            'J': 11, 'Q': 12, 'K': 13, 'A': 14
        };
        return values[this.rank];
    }

    toString() {
        return `${this.rank}${this.suit}`;
    }
}

// Deck Class
class Deck {
    constructor() {
        this.cards = [];
        this.reset();
    }

    reset() {
        this.cards = [];
        for (const suit of SUITS) {
            for (const rank of RANKS) {
                this.cards.push(new Card(rank, suit));
            }
        }
        this.shuffle();
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    deal() {
        return this.cards.pop();
    }
}

// HandEvaluator Class
class HandEvaluator {
    static evaluate(cards) {
        if (!cards || cards.length < 5) return { rank: 0, name: 'Invalid', score: 0 };

        const sortedCards = [...cards].sort((a, b) => b.value - a.value);

        const flushSuit = this.getFlushSuit(sortedCards);
        const isFlush = !!flushSuit;

        const straightHighCard = this.getStraightHighCard(sortedCards);
        const isStraight = !!straightHighCard;

        if (isFlush && isStraight) {
            const flushCards = sortedCards.filter(c => c.suit === flushSuit);
            const straightFlushHigh = this.getStraightHighCard(flushCards);
            if (straightFlushHigh) {
                if (straightFlushHigh === 14) return { rank: 10, name: 'Royal Flush', score: 100000 };
                return { rank: 9, name: 'Straight Flush', score: 90000 + straightFlushHigh };
            }
        }

        const counts = this.getCounts(sortedCards);
        const fourKind = Object.keys(counts).find(key => counts[key] === 4);
        if (fourKind) {
            const kicker = sortedCards.find(c => c.value !== parseInt(fourKind)).value;
            return { rank: 8, name: 'Four of a Kind', score: 80000 + (parseInt(fourKind) * 100) + kicker };
        }

        const threeKind = Object.keys(counts).find(key => counts[key] === 3);
        const pair = Object.keys(counts).find(key => counts[key] === 2);
        if (threeKind && pair) {
            return { rank: 7, name: 'Full House', score: 70000 + (parseInt(threeKind) * 100) + parseInt(pair) };
        }
        const threes = Object.keys(counts).filter(key => counts[key] === 3);
        if (threes.length >= 2) {
            const highThree = Math.max(...threes.map(Number));
            const lowThree = Math.min(...threes.map(Number));
            return { rank: 7, name: 'Full House', score: 70000 + (highThree * 100) + lowThree };
        }

        if (isFlush) {
            const flushCards = sortedCards.filter(c => c.suit === flushSuit);
            return { rank: 6, name: 'Flush', score: 60000 + flushCards[0].value };
        }

        if (isStraight) {
            return { rank: 5, name: 'Straight', score: 50000 + straightHighCard };
        }

        if (threeKind) {
            return { rank: 4, name: 'Three of a Kind', score: 40000 + parseInt(threeKind) };
        }

        const pairs = Object.keys(counts).filter(key => counts[key] === 2);
        if (pairs.length >= 2) {
            const sortedPairs = pairs.map(Number).sort((a, b) => b - a);
            const kicker = sortedCards.find(c => c.value !== sortedPairs[0] && c.value !== sortedPairs[1]).value;
            return { rank: 3, name: 'Two Pair', score: 30000 + (sortedPairs[0] * 100) + (sortedPairs[1] * 10) + kicker };
        }

        if (pairs.length === 1) {
            const pairVal = parseInt(pairs[0]);
            const kickers = sortedCards.filter(c => c.value !== pairVal).slice(0, 3);
            const kickerScore = kickers.reduce((acc, c, i) => acc + c.value * Math.pow(0.1, i + 1), 0);
            return { rank: 2, name: 'Pair', score: 20000 + (pairVal * 100) + kickerScore };
        }

        return { rank: 1, name: 'High Card', score: 10000 + sortedCards[0].value };
    }

    static getFlushSuit(cards) {
        const suits = {};
        for (const card of cards) {
            suits[card.suit] = (suits[card.suit] || 0) + 1;
            if (suits[card.suit] >= 5) return card.suit;
        }
        return null;
    }

    static getStraightHighCard(cards) {
        const uniqueValues = [...new Set(cards.map(c => c.value))].sort((a, b) => b - a);

        if (uniqueValues.includes(14) && uniqueValues.includes(2) && uniqueValues.includes(3) && uniqueValues.includes(4) && uniqueValues.includes(5)) {
            // Wheel check
        }

        for (let i = 0; i < uniqueValues.length - 4; i++) {
            if (uniqueValues[i] - uniqueValues[i + 4] === 4) {
                return uniqueValues[i];
            }
        }

        if (uniqueValues.includes(14) && uniqueValues.includes(5) && uniqueValues.includes(4) && uniqueValues.includes(3) && uniqueValues.includes(2)) {
            return 5;
        }

        return null;
    }

    static getCounts(cards) {
        const counts = {};
        for (const card of cards) {
            counts[card.value] = (counts[card.value] || 0) + 1;
        }
        return counts;
    }
}

// Player Class
class Player {
    constructor(id, name, chips, isBot = false) {
        this.id = id;
        this.name = name;
        this.chips = chips;
        this.isBot = isBot;
        this.hand = [];
        this.status = 'ACTIVE';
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

    decide(gameState) {
        if (!this.isBot) return null;

        const possibleActions = this.getPossibleActions(gameState);
        const rand = Math.random();

        if (possibleActions.includes(ACTIONS.CHECK)) {
            if (rand < 0.7) return { action: ACTIONS.CHECK };
            return { action: ACTIONS.RAISE, amount: gameState.minBet * 2 };
        }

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

// UI Class
class UI {
    constructor() {
        this.elements = {
            communityCards: document.getElementById('community-cards'),
            potAmount: document.getElementById('pot-amount'),
            actionBar: document.getElementById('action-bar'),
            startScreen: document.getElementById('start-screen'),
            startBtn: document.getElementById('btn-start-game'),
            raiseSlider: document.getElementById('raise-slider'),
            raiseAmount: document.getElementById('raise-amount'),
            buttons: {
                fold: document.getElementById('btn-fold'),
                check: document.getElementById('btn-check'),
                call: document.getElementById('btn-call'),
                raise: document.getElementById('btn-raise')
            }
        };

        this.playerElements = {};
        this.currentCallback = null;
    }

    updatePlayers(players) {
        players.forEach(p => {
            if (!this.playerElements[p.id]) {
                this.playerElements[p.id] = {
                    container: document.getElementById(`player-${p.id}`),
                    name: document.querySelector(`#player-${p.id} .name`),
                    chips: document.querySelector(`#player-${p.id} .chips`),
                    hand: document.querySelector(`#player-${p.id} .hand`),
                    status: document.querySelector(`#player-${p.id} .status`),
                    avatar: document.querySelector(`#player-${p.id} .avatar`)
                };
            }

            const el = this.playerElements[p.id];
            el.name.textContent = p.name;
            el.chips.textContent = `$${p.chips}`;

            el.hand.innerHTML = '';
            if (p.hand && p.hand.length > 0) {
                p.hand.forEach(card => {
                    if (p.id === 0 || card.faceUp) {
                        el.hand.appendChild(this.renderCard(card));
                    } else {
                        el.hand.appendChild(this.renderCardBack());
                    }
                });
            }

            if (p.status === 'FOLDED') {
                el.container.style.opacity = '0.5';
                el.status.textContent = 'FOLDED';
            } else {
                el.container.style.opacity = '1';
                el.status.textContent = p.currentBet > 0 ? `Bet: $${p.currentBet}` : '';
            }

            el.avatar.style.borderColor = '#fff';
            el.avatar.style.boxShadow = '0 5px 15px rgba(0,0,0,0.5)';
        });
    }

    highlightActivePlayer(playerId) {
        const el = this.playerElements[playerId];
        if (el) {
            el.avatar.style.borderColor = '#ffd700';
            el.avatar.style.boxShadow = '0 0 20px #ffd700';
        }
    }

    updateState(state) {
        this.elements.potAmount.textContent = `Pot: $${state.pot}`;

        this.elements.communityCards.innerHTML = '';
        state.communityCards.forEach(card => {
            this.elements.communityCards.appendChild(this.renderCard(card));
        });

        this.updatePlayers(state.players);

        this.elements.actionBar.style.pointerEvents = 'none';
        this.elements.actionBar.style.opacity = '0.5';
    }

    enableControls(player, bettingInfo, callback) {
        this.currentCallback = callback;
        this.elements.actionBar.style.pointerEvents = 'auto';
        this.elements.actionBar.style.opacity = '1';

        const { currentBet, minBet } = bettingInfo;

        this.elements.buttons.check.style.display = 'none';
        this.elements.buttons.call.style.display = 'none';

        if (player.currentBet === currentBet) {
            this.elements.buttons.check.style.display = 'inline-block';
            this.elements.buttons.check.onclick = () => this.handleInput(ACTIONS.CHECK);
        } else {
            this.elements.buttons.call.style.display = 'inline-block';
            this.elements.buttons.call.textContent = `Call $${currentBet - player.currentBet}`;
            this.elements.buttons.call.onclick = () => this.handleInput(ACTIONS.CALL);
        }

        this.elements.buttons.fold.onclick = () => this.handleInput(ACTIONS.FOLD);

        const minRaise = currentBet + minBet;
        this.elements.raiseSlider.min = minRaise;
        this.elements.raiseSlider.max = player.chips;
        this.elements.raiseSlider.value = minRaise;
        this.elements.raiseAmount.textContent = `$${minRaise}`;

        this.elements.raiseSlider.oninput = (e) => {
            this.elements.raiseAmount.textContent = `$${e.target.value}`;
        };

        this.elements.buttons.raise.onclick = () => {
            this.handleInput(ACTIONS.RAISE, parseInt(this.elements.raiseSlider.value));
        };
    }

    handleInput(action, amount = 0) {
        this.elements.actionBar.style.pointerEvents = 'none';
        this.elements.actionBar.style.opacity = '0.5';
        if (this.currentCallback) {
            this.currentCallback({ action, amount });
        }
    }

    showWinner(winner) {
        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        overlay.style.background = 'rgba(0,0,0,0.8)';
        overlay.innerHTML = `
            <h1 style="color: #ffd700; font-size: 3rem;">${winner.name} Wins!</h1>
            <h2 style="color: #fff;">$${winner.chips}</h2>
        `;
        document.body.appendChild(overlay);

        setTimeout(() => {
            overlay.remove();
        }, 4000);
    }

    renderCard(card) {
        const el = document.createElement('div');
        el.className = `card ${card.suit === '♥' || card.suit === '♦' ? 'red' : 'black'}`;
        el.innerHTML = `
            <div style="position:absolute; top:5px; left:5px; font-size:0.8em;">${card.rank}</div>
            <div style="font-size:1.5em;">${card.suit}</div>
            <div style="position:absolute; bottom:5px; right:5px; font-size:0.8em; transform:rotate(180deg);">${card.rank}</div>
        `;
        return el;
    }

    renderCardBack() {
        const el = document.createElement('div');
        el.className = 'card card-back';
        return el;
    }
}

// Game Class
class Game {
    constructor(ui) {
        this.ui = ui;
        this.deck = new Deck();
        this.players = [];
        this.pot = 0;
        this.communityCards = [];
        this.dealerIndex = 0;
        this.currentPlayerIndex = 0;
        this.phase = PHASES.PRE_FLOP;
        this.minBet = 100;
        this.currentBet = 0;

        this.initPlayers();
    }

    initPlayers() {
        this.players.push(new Player(0, 'Hero', 10000, false));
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

        this.players.forEach(p => p.resetHand());

        const sbIndex = (this.dealerIndex + 1) % this.players.length;
        const bbIndex = (this.dealerIndex + 2) % this.players.length;

        this.postBlind(this.players[sbIndex], this.minBet / 2);
        this.postBlind(this.players[bbIndex], this.minBet);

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

        if (player.status !== 'ACTIVE') {
            this.nextTurn();
            return;
        }

        this.ui.highlightActivePlayer(player.id);

        if (player.isBot) {
            await new Promise(r => setTimeout(r, 1000));
            const decision = player.decide({
                currentBet: this.currentBet,
                minBet: this.minBet
            });
            this.handleAction(player, decision);
        } else {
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
                break;
            case ACTIONS.RAISE:
                const raiseAmount = decision.amount;
                const added = raiseAmount - player.currentBet;
                player.chips -= added;
                player.currentBet = raiseAmount;
                this.currentBet = raiseAmount;
                this.pot += added;
                break;
        }

        this.updateUI();
        this.nextTurn();
    }

    nextTurn() {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;

        const bbIndex = (this.dealerIndex + 2) % this.players.length;
        const startPlayer = (bbIndex + 1) % this.players.length;

        if (this.currentPlayerIndex === startPlayer) {
            this.nextPhase();
        } else {
            this.processTurn();
        }
    }

    nextPhase() {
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

        setTimeout(() => this.startRound(), 5000);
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

// Main Execution
const ui = new UI();
const game = new Game(ui);
window.game = game;

console.log("Game initialized", game);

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
