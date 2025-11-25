import { ACTIONS } from './constants.js';

export class UI {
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

        this.playerElements = {}; // Cache player DOM elements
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

            // Render Hand
            el.hand.innerHTML = '';
            if (p.hand && p.hand.length > 0) {
                p.hand.forEach(card => {
                    // Only show face up if it's the human player or showdown
                    // For now, always show human cards, hide bot cards unless showdown
                    // Simplified: Game logic doesn't pass hidden cards for bots usually, but here we have full objects.
                    // We'll hide bot cards in CSS or here.

                    if (p.id === 0 || card.faceUp) {
                        el.hand.appendChild(this.renderCard(card));
                    } else {
                        el.hand.appendChild(this.renderCardBack());
                    }
                });
            }

            // Status
            if (p.status === 'FOLDED') {
                el.container.style.opacity = '0.5';
                el.status.textContent = 'FOLDED';
            } else {
                el.container.style.opacity = '1';
                el.status.textContent = p.currentBet > 0 ? `Bet: $${p.currentBet}` : '';
            }

            // Remove active highlight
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

        // Community Cards
        this.elements.communityCards.innerHTML = '';
        state.communityCards.forEach(card => {
            this.elements.communityCards.appendChild(this.renderCard(card));
        });

        this.updatePlayers(state.players);

        // Hide controls by default, enable only when human turn
        this.elements.actionBar.style.pointerEvents = 'none';
        this.elements.actionBar.style.opacity = '0.5';
    }

    enableControls(player, bettingInfo, callback) {
        this.currentCallback = callback;
        this.elements.actionBar.style.pointerEvents = 'auto';
        this.elements.actionBar.style.opacity = '1';

        const { currentBet, minBet } = bettingInfo;

        // Reset buttons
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

        // Raise logic
        const minRaise = currentBet + minBet; // Simplified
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
        // Simple alert for now, could be a nice overlay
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
