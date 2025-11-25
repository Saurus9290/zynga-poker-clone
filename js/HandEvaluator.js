export class HandEvaluator {
    static evaluate(cards) {
        // cards is an array of 5-7 Card objects
        // Returns { rank: number, name: string, score: number }
        // Rank: 1 (High Card) to 10 (Royal Flush)

        if (!cards || cards.length < 5) return { rank: 0, name: 'Invalid', score: 0 };

        // Sort by value descending
        const sortedCards = [...cards].sort((a, b) => b.value - a.value);

        // Check for Flush
        const flushSuit = this.getFlushSuit(sortedCards);
        const isFlush = !!flushSuit;

        // Check for Straight
        const straightHighCard = this.getStraightHighCard(sortedCards);
        const isStraight = !!straightHighCard;

        // Royal Flush / Straight Flush
        if (isFlush && isStraight) {
            // Need to verify if the straight is in the flush suit
            const flushCards = sortedCards.filter(c => c.suit === flushSuit);
            const straightFlushHigh = this.getStraightHighCard(flushCards);
            if (straightFlushHigh) {
                if (straightFlushHigh === 14) return { rank: 10, name: 'Royal Flush', score: 100000 };
                return { rank: 9, name: 'Straight Flush', score: 90000 + straightFlushHigh };
            }
        }

        // Four of a Kind
        const counts = this.getCounts(sortedCards);
        const fourKind = Object.keys(counts).find(key => counts[key] === 4);
        if (fourKind) {
            const kicker = sortedCards.find(c => c.value !== parseInt(fourKind)).value;
            return { rank: 8, name: 'Four of a Kind', score: 80000 + (parseInt(fourKind) * 100) + kicker };
        }

        // Full House
        const threeKind = Object.keys(counts).find(key => counts[key] === 3);
        const pair = Object.keys(counts).find(key => counts[key] === 2);
        if (threeKind && pair) {
            return { rank: 7, name: 'Full House', score: 70000 + (parseInt(threeKind) * 100) + parseInt(pair) };
        }
        // Edge case: Two 3-of-a-kinds (take higher as 3, lower as 2)
        const threes = Object.keys(counts).filter(key => counts[key] === 3);
        if (threes.length >= 2) {
            const highThree = Math.max(...threes.map(Number));
            const lowThree = Math.min(...threes.map(Number));
            return { rank: 7, name: 'Full House', score: 70000 + (highThree * 100) + lowThree };
        }


        // Flush
        if (isFlush) {
            const flushCards = sortedCards.filter(c => c.suit === flushSuit);
            return { rank: 6, name: 'Flush', score: 60000 + flushCards[0].value };
        }

        // Straight
        if (isStraight) {
            return { rank: 5, name: 'Straight', score: 50000 + straightHighCard };
        }

        // Three of a Kind
        if (threeKind) {
            return { rank: 4, name: 'Three of a Kind', score: 40000 + parseInt(threeKind) };
        }

        // Two Pair
        const pairs = Object.keys(counts).filter(key => counts[key] === 2);
        if (pairs.length >= 2) {
            const sortedPairs = pairs.map(Number).sort((a, b) => b - a);
            const kicker = sortedCards.find(c => c.value !== sortedPairs[0] && c.value !== sortedPairs[1]).value;
            return { rank: 3, name: 'Two Pair', score: 30000 + (sortedPairs[0] * 100) + (sortedPairs[1] * 10) + kicker };
        }

        // One Pair
        if (pairs.length === 1) {
            const pairVal = parseInt(pairs[0]);
            const kickers = sortedCards.filter(c => c.value !== pairVal).slice(0, 3);
            const kickerScore = kickers.reduce((acc, c, i) => acc + c.value * Math.pow(0.1, i + 1), 0);
            return { rank: 2, name: 'Pair', score: 20000 + (pairVal * 100) + kickerScore };
        }

        // High Card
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

        // Check for A-5 straight (A=14, so 14, 5, 4, 3, 2)
        if (uniqueValues.includes(14) && uniqueValues.includes(2) && uniqueValues.includes(3) && uniqueValues.includes(4) && uniqueValues.includes(5)) {
            // If it's 5-high straight, but we also have 6,7,8,9,10 etc, we need to be careful.
            // But standard check below will catch higher straights.
            // We just need to return 5 if no higher straight exists.
        }

        for (let i = 0; i < uniqueValues.length - 4; i++) {
            if (uniqueValues[i] - uniqueValues[i + 4] === 4) {
                return uniqueValues[i];
            }
        }

        // Special check for Wheel (A, 2, 3, 4, 5)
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
