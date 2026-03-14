// Tri-Lingua Empire Question Database (MVP Phase 1: English Grades 1-5)

const questionDB = {
    // Grade 1: Foundation (Visual recognition, simple words)
    1: [
        { id: "g1_1", q: "What letter comes after 'A'?", options: ["B", "C", "D", "E"], answer: "B", loot: { xp: 50, gold: 10, wood: 5 } },
        { id: "g1_2", q: "Which of these is a fruit?", media: "🍎", options: ["Apple", "Car", "Dog", "Book"], answer: "Apple", loot: { xp: 50, gold: 10, wood: 5 } },
        { id: "g1_3", q: "Find the missing letter: C _ T", media: "🐈", options: ["A", "E", "I", "O"], answer: "A", loot: { xp: 75, wood: 10, stone: 5 } },
        { id: "g1_4", q: "What color is the sky?", options: ["Blue", "Red", "Green", "Yellow"], answer: "Blue", loot: { xp: 50, gold: 10 } },
        { id: "g1_5", q: "How many legs does a dog have?", media: "🐕", options: ["Four", "Two", "Six", "Eight"], answer: "Four", loot: { xp: 50, gold: 10, stone: 2 } },
        { id: "g1_6", q: "Choose the correct word:", media: "☀️", options: ["Sun", "Moon", "Star", "Cloud"], answer: "Sun", loot: { xp: 50, wood: 10 } },
        { id: "g1_7", q: "The opposite of 'Big' is...", options: ["Small", "Tall", "Fast", "Happy"], answer: "Small", loot: { xp: 75, gold: 15, gems: 1 } },
        { id: "g1_8", q: "What animal says 'Meow'?", media: "🐈", options: ["Cat", "Dog", "Cow", "Bird"], answer: "Cat", loot: { xp: 50, wood: 10 } },
        { id: "g1_9", q: "Which number comes after 3?", options: ["4", "5", "6", "2"], answer: "4", loot: { xp: 50, stone: 10 } },
        { id: "g1_10", q: "What color is an apple usually?", options: ["Red", "Blue", "Black", "White"], answer: "Red", loot: { xp: 60, gold: 10 } }
    ],
    // Grade 2: Foundation
    2: [
        { id: "g2_1", q: "Fill in the blank: The bird ___ in the sky.", options: ["flies", "swims", "runs", "reads"], answer: "flies", loot: { xp: 100, wood: 20 } },
        { id: "g2_2", q: "Which word rhymes with 'Cat'?", options: ["Hat", "Dog", "Car", "Ball"], answer: "Hat", loot: { xp: 75, gold: 20 } },
        { id: "g2_3", q: "What is the plural of 'Book'?", options: ["Books", "Bookes", "Bookies", "Book"], answer: "Books", loot: { xp: 100, stone: 15 } },
        { id: "g2_4", q: "Identify the naming word (noun):", options: ["Apple", "Jump", "Quickly", "Red"], answer: "Apple", loot: { xp: 100, wood: 20 } },
        { id: "g2_5", q: "A person who teaches is a...", options: ["Teacher", "Doctor", "Farmer", "Driver"], answer: "Teacher", loot: { xp: 100, gold: 25, gems: 2 } },
        { id: "g2_6", q: "A baby dog is called a...", options: ["Puppy", "Kitten", "Calf", "Foal"], answer: "Puppy", loot: { xp: 80, wood: 15 } }
    ],
    // Grade 3: Foundation
    3: [
        { id: "g3_1", q: "Choose the correct spelling:", options: ["Because", "Becuz", "Beacause", "Becuase"], answer: "Because", loot: { xp: 150, stone: 25 } },
        { id: "g3_2", q: "The past tense of 'Go' is...", options: ["Went", "Goed", "Going", "Gone"], answer: "Went", loot: { xp: 200, gems: 5 } },
        { id: "g3_3", q: "Which is an action word (verb)?", options: ["Run", "Happy", "Table", "Blue"], answer: "Run", loot: { xp: 150, wood: 30 } },
        { id: "g3_4", q: "I have ___ apple.", options: ["an", "a", "the", "some"], answer: "an", loot: { xp: 100, gold: 50, wood: 10 } },
        { id: "g3_5", q: "What do you use an umbrella for?", media: "☔", options: ["Rain", "Sleep", "Eat", "Write"], answer: "Rain", loot: { xp: 100, stone: 20 } }
    ],
    // Grade 4: Primary (Sentence building, basic grammar)
    4: [
        { id: "g4_1", q: "Identify the adjective in the sentence: 'The red car is fast.'", options: ["red", "car", "is", "The"], answer: "red", loot: { xp: 200, stone: 40 } },
        { id: "g4_2", q: "What is a synonym for 'Happy'?", options: ["Joyful", "Sad", "Angry", "Tired"], answer: "Joyful", loot: { xp: 150, gems: 10 } },
        { id: "g4_3", q: "Fill in the blank: She is ____ than her brother.", options: ["taller", "tall", "tallest", "more tall"], answer: "taller", loot: { xp: 200, gold: 100 } },
        { id: "g4_4", q: "Which of these is a complete sentence?", options: ["The big dog barks at the mailman.", "Running fast in the park.", "A very sunny day.", "Under the table."], answer: "The big dog barks at the mailman.", loot: { xp: 250, stone: 50, wood: 20 } }
    ],
    // Grade 5: Primary (Comprehension)
    5: [
        { id: "g5_1", q: "Which sentence uses the correct punctuation?", options: ["Where are you going?", "Where are you going.", "Where are you going!", "where are you going?"], answer: "Where are you going?", loot: { xp: 300, gems: 15 } },
        { id: "g5_2", q: "Find the antonym for 'Brave':", options: ["Cowardly", "Strong", "Fearless", "Smart"], answer: "Cowardly", loot: { xp: 250, stone: 60 } },
        { id: "g5_3", q: "What is the subject of the sentence? 'The fluffy cat slept on the mat.'", options: ["The fluffy cat", "slept", "on the mat", "the mat"], answer: "The fluffy cat", loot: { xp: 350, gems: 20, gold: 50 } },
        { id: "g5_4", q: "Complete the proverb: A piece of ___", options: ["cake", "bread", "pie", "candy"], answer: "cake", loot: { xp: 300, wood: 100, stone: 50 } }
    ]
};

// Custom Shuffle Array utility
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// "AI Generation" Engine Mock
const QuestionEngine = {
    generateBattleSet: function(grade, count, answeredHistory = []) {
        let gradeQuestions = questionDB[grade] || questionDB[1];
        
        // Filter out questions the player has already answered
        let availableQuestions = gradeQuestions.filter(q => !answeredHistory.includes(q.id));
        
        // Dynamic Question Generation to support "100+ Levels" without running out
        // If we don't have enough static questions, generate dynamic ones on the fly
        while (availableQuestions.length < count) {
            const isMath = Math.random() > 0.5;
            let dynamicQ;
            let randHash = Math.random().toString(36).substring(2, 7);
            
            if (isMath) {
                const a = Math.floor(Math.random() * (5 * grade)) + 1;
                const b = Math.floor(Math.random() * (5 * grade)) + 1;
                const ans = a + b;
                const wrong1 = ans + Math.floor(Math.random() * 3) + 1;
                const wrong2 = ans - Math.floor(Math.random() * 3) - 1;
                const wrong3 = ans + 10;
                
                dynamicQ = {
                    id: `dyn_math_${a}_${b}_${randHash}`,
                    q: `What is ${a} + ${b}?`,
                    media: "🧮",
                    options: [ans.toString(), wrong1.toString(), wrong2.toString(), wrong3.toString()],
                    answer: ans.toString(),
                    loot: { xp: 50 * grade, gold: 15 * grade, gems: grade }
                };
            } else {
                const vocab = ["Happy", "Fast", "Big", "Strong", "Smart", "Brave", "Quick", "Calm"];
                const target = vocab[Math.floor(Math.random() * vocab.length)];
                
                const scrambled = target.split('').sort(() => 0.5 - Math.random()).join('');
                const wrongOptions = vocab.filter(v => v !== target).sort(() => 0.5 - Math.random()).slice(0, 3);
                
                dynamicQ = {
                    id: `dyn_word_${target}_${randHash}`,
                    q: `Unscramble this word: ${scrambled.toUpperCase()}`,
                    media: "📝",
                    options: [target, ...wrongOptions],
                    answer: target,
                    loot: { xp: 60 * grade, wood: 20 * grade, stone: 15 * grade }
                };
            }
            availableQuestions.push(dynamicQ);
        }

        // Shuffle and pick 'count' questions
        let selected = shuffle([...availableQuestions]).slice(0, count);
        
        // Return a deep copy and shuffle the options on the fly
        return selected.map(q => {
            const shuffledOptions = shuffle([...q.options]);
            return {
                originalId: q.id,
                id: Math.random().toString(36).substr(2, 9),
                question: q.q,
                media: q.media || null,
                options: shuffledOptions,
                correctAnswer: q.answer,
                loot: q.loot
            };
        });
    }
};