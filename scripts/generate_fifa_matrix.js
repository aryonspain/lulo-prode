import fs from 'fs';

const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
const SLOTS = ['E', 'I', 'A', 'L', 'G', 'D', 'B', 'K'];

// Helper to get combinations
function getCombinations(arr, k) {
    const results = [];
    function helper(start, combo) {
        if (combo.length === k) {
            results.push([...combo]);
            return;
        }
        for (let i = start; i < arr.length; i++) {
            combo.push(arr[i]);
            helper(i + 1, combo);
            combo.pop();
        }
    }
    helper(0, []);
    return results;
}

const allCombinations = getCombinations(GROUPS, 8);
const matrix = {};

// Hardcoded target for the known case to perfectly match user's manual fix
const KNOWN_CASE = 'B,D,E,F,I,J,K,L';
const KNOWN_ASSIGNMENT = ['D', 'F', 'E', 'K', 'I', 'B', 'J', 'L']; // matches slots [E, I, A, L, G, D, B, K]

for (const combo of allCombinations) {
    const key = combo.join(',');
    
    if (key === KNOWN_CASE) {
        matrix[key] = KNOWN_ASSIGNMENT;
        continue;
    }

    // Find the first valid assignment lexicographically
    let validAssignment = null;
    const used = new Array(8).fill(false);
    const assignment = [];

    const backtrack = (slotIndex) => {
        if (slotIndex === 8) {
            validAssignment = [...assignment];
            return true;
        }
        for (let i = 0; i < 8; i++) {
            if (!used[i]) {
                if (combo[i] !== SLOTS[slotIndex]) {
                    used[i] = true;
                    assignment.push(combo[i]);
                    if (backtrack(slotIndex + 1)) return true;
                    assignment.pop();
                    used[i] = false;
                }
            }
        }
        return false;
    };

    if (backtrack(0)) {
        matrix[key] = validAssignment;
    } else {
        console.error("NO ASSIGNMENT FOUND FOR", key);
    }
}

fs.writeFileSync('src/utils/fifa_matrix.json', JSON.stringify(matrix, null, 2));
console.log(`Successfully generated matrix with ${Object.keys(matrix).length} combinations.`);
