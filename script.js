/**
 * =========================================================================
 * ENGINE PERMAINAN FANTASY MATH RULE (30 Levels & Custom Hint Modal)
 * Developer: Mukti Madazzaman - Universitas Bumigora
 * =========================================================================
 */

const gameState = {
    level: 1,
    maxLevels: 30, // Jangka panjang hingga Level 30
    score: 0,
    coins: 10,
    combo: 0,
    playerHp: 100,
    playerMaxHp: 100,
    enemyHp: 50,
    enemyMaxHp: 50,
    currentZone: 'Forest',
    currentAnswer: '',
    correctAnswer: '',
    timeLimit: 15, 
    timeLeft: 15,
    timerInterval: null,
    isBossBattle: false,
    questionBaseText: ''
};

// DATABASE MONSTER 30 LEVEL LENGKAP
const monsterDatabase = [
    // === ZONE 1: FOREST (Level 1 - 7) ===
    { name: "Goblin Kroco", avatar: "👹", hp: 40, zone: "Forest" },
    { name: "Slime Beracun", avatar: "🦠", hp: 48, zone: "Forest" },
    { name: "Orc Hutan Liar", avatar: "🐗", hp: 55, zone: "Forest" },
    { name: "Kelelawar Bayangan", avatar: "🦇", hp: 62, zone: "Forest" },
    { name: "TREANT PENJAGA (BOSS)", avatar: "🌳", hp: 110, zone: "Forest" }, 
    { name: "Laba-Laba Berbisa", avatar: "🕷️", hp: 70, zone: "Forest" },
    { name: "Ular Sanca Mistis", avatar: "🐍", hp: 78, zone: "Forest" },

    // === ZONE 2: CAVE (Level 8 - 14) ===
    { name: "Kecoak Purba", avatar: "🪳", hp: 85, zone: "Cave" },
    { name: "Prajurit Tengkorak", avatar: "💀", hp: 92, zone: "Cave" },
    { name: "GOLEM BATU RAKSASA (BOSS)", avatar: "🗿", hp: 160, zone: "Cave" }, 
    { name: "Mumi Kutukan", avatar: "🧻", hp: 100, zone: "Cave" },
    { name: "Hantu Penambang", avatar: "👻", hp: 108, zone: "Cave" },
    { name: "Kalajengking Batu", avatar: "🦂", hp: 115, zone: "Cave" },
    { name: "Penyihir Kegelapan", avatar: "🧙", hp: 122, zone: "Cave" },

    // === ZONE 3: ICE KINGDOM (Level 15 - 22) ===
    { name: "YETI SALJU BESAR (BOSS)", avatar: "🧌", hp: 210, zone: "Ice Kingdom" }, 
    { name: "Serigala Es Kutub", avatar: "🐺", hp: 130, zone: "Ice Kingdom" },
    { name: "Beruang Es Ganas", avatar: "🐻‍❄️", hp: 138, zone: "Ice Kingdom" },
    { name: "Pinguin Cyborg", avatar: "🐧", hp: 145, zone: "Ice Kingdom" },
    { name: "RATU ES ABADI (BOSS)", avatar: "👑", hp: 260, zone: "Ice Kingdom" }, 
    { name: "Golem Kristal", avatar: "💎", hp: 155, zone: "Ice Kingdom" },
    { name: "Burung Phoenix Es", avatar: "🦅", hp: 162, zone: "Ice Kingdom" },
    { name: "Prajurit Armor Beku", avatar: "🥶", hp: 170, zone: "Ice Kingdom" },

    // === ZONE 4: DRAGON CASTLE (Level 23 - 30) ===
    { name: "Gargoyle Kastil", avatar: "🗿", hp: 180, zone: "Dragon Castle" },
    { name: "Penjaga Gerbang Neraka", avatar: "🐕‍🦺", hp: 190, zone: "Dragon Castle" },
    { name: "KSATRIA API HITAM (BOSS)", avatar: "😈", hp: 320, zone: "Dragon Castle" }, 
    { name: "Penyihir Kultus Merah", avatar: "🧙‍♀️", hp: 205, zone: "Dragon Castle" },
    { name: "Komodo Magma", avatar: "🦎", hp: 215, zone: "Dragon Castle" },
    { name: "Chimera Singa Api", avatar: "🦁", hp: 225, zone: "Dragon Castle" },
    { name: "Mata Iblis Terbang", avatar: "👁️", hp: 235, zone: "Dragon Castle" },
    { name: "RAJA NAGA MERAH (FINAL BOSS)", avatar: "🐉", hp: 450, zone: "Dragon Castle" } 
];

const soundFX = {
    ctx: null,
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    play(type) {
        this.init();
        if (!this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        const now = this.ctx.currentTime;

        switch(type) {
            case 'click':
                osc.type = 'sine'; osc.frequency.setValueAtTime(450, now);
                gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                osc.start(now); osc.stop(now + 0.06);
                break;
            case 'hit-enemy':
                osc.type = 'triangle'; osc.frequency.setValueAtTime(220, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
                gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.start(now); osc.stop(now + 0.22);
                break;
            case 'hit-player':
                osc.type = 'sawtooth'; osc.frequency.setValueAtTime(160, now);
                osc.frequency.linearRampToValueAtTime(70, now + 0.25);
                gain.gain.setValueAtTime(0.25, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
                osc.start(now); osc.stop(now + 0.27);
                break;
            case 'victory':
                osc.type = 'square';
                [440, 554, 659, 880].forEach((f, i) => {
                    const o = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    o.connect(g); g.connect(this.ctx.destination);
                    o.frequency.setValueAtTime(f, now + (i * 0.08));
                    g.gain.setValueAtTime(0.12, now + (i * 0.08));
                    g.gain.exponentialRampToValueAtTime(0.001, now + (i * 0.08) + 0.2);
                    o.start(now + (i * 0.08)); o.stop(now + (i * 0.08) + 0.22);
                });
                break;
        }
    }
};

const gameEngine = {
    startAdventure() {
        soundFX.play('click');
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('game-arena').classList.remove('hidden');
        
        gameState.level = 1;
        gameState.score = 0;
        gameState.coins = 10;
        gameState.playerHp = 100;
        gameState.combo = 0;
        
        this.generateParticles();
        this.loadLevel();
    },

    backToMenu() {
        soundFX.play('click');
        clearInterval(gameState.timerInterval);
        document.getElementById('game-arena').classList.add('hidden');
        document.getElementById('main-menu').classList.remove('hidden');
    },

    loadLevel() {
        const monster = monsterDatabase[gameState.level - 1];
        gameState.enemyHp = monster.hp;
        gameState.enemyMaxHp = monster.hp;
        gameState.currentZone = monster.zone;
        
        gameState.isBossBattle = monster.name.includes("(BOSS)") || monster.name.includes("FINAL BOSS");
        
        const bScreen = document.getElementById('battle-screen');
        bScreen.className = "battlefield-panel glass"; 
        if(monster.zone === 'Forest') bScreen.classList.add('bg-zone-forest');
        else if(monster.zone === 'Cave') bScreen.classList.add('bg-zone-cave');
        else if(monster.zone === 'Ice Kingdom') bScreen.classList.add('bg-zone-ice');
        else if(monster.zone === 'Dragon Castle') bScreen.classList.add('bg-zone-castle');

        document.getElementById('zone-name').innerText = monster.zone + (gameState.isBossBattle ? " (BOSS)" : "");
        document.getElementById('level-indicator').innerText = `Level ${gameState.level}/${gameState.maxLevels}`;
        document.getElementById('enemy-name').innerText = monster.name;
        document.getElementById('enemy-avatar').innerText = monster.avatar;

        this.updateUiVitals();
        this.generatePuzzle();
    },

    updateUiVitals() {
        document.getElementById('score-text').innerText = gameState.score;
        document.getElementById('coin-text').innerText = gameState.coins;
        
        const pPct = Math.max(0, (gameState.playerHp / gameState.playerMaxHp) * 100);
        document.getElementById('player-hp-bar').style.width = `${pPct}%`;
        document.getElementById('player-hp-text').innerText = `${gameState.playerHp}/${gameState.playerMaxHp}`;

        const ePct = Math.max(0, (gameState.enemyHp / gameState.enemyMaxHp) * 100);
        document.getElementById('enemy-hp-bar').style.width = `${ePct}%`;
        document.getElementById('enemy-hp-text').innerText = `${gameState.enemyHp}/${gameState.enemyMaxHp}`;

        const cBox = document.getElementById('combo-box');
        if (gameState.combo >= 2) {
            document.getElementById('combo-counter').innerText = gameState.combo;
            cBox.classList.add('active');
        } else {
            cBox.classList.remove('active');
        }
    },

    generatePuzzle() {
        gameState.currentAnswer = '';
        const container = document.getElementById('input-container');
        container.innerHTML = '';

        let puzzleType = 'HITUNG CEPAT';
        const rng = Math.floor(Math.random() * 3) + 1;

        // Reset waktu standar ke 15 detik
        gameState.timeLimit = 15;

        if (gameState.level <= 2) {
            this.buildStandardMathPuzzle(1, 15);
            puzzleType = "MANTRA PENJUMLAHAN";
        } else if (rng === 1) {
            this.buildOperatorChallenge();
            puzzleType = "OPERATOR CHALLENGE";
        } else if (rng === 2) {
            // SISWA BERPIKIR LEBIH LAMA: Khusus Pola Angka Logika jadi 25 detik
            gameState.timeLimit = 25; 
            this.buildNumberPatternPuzzle();
            puzzleType = "POLA ANGKA LOGIKA";
        } else {
            this.buildMultipleChoiceChallenge();
            puzzleType = "TEBAK SIMBOL SIHIR";
        }

        document.getElementById('puzzle-type-badge').innerText = puzzleType;
        this.startCountdownTimer();
    },

    buildStandardMathPuzzle(min, max) {
        const a = Math.floor(Math.random() * max) + min;
        const b = Math.floor(Math.random() * 10) + 2;
        const ops = ['+', '-', '×'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        
        gameState.questionBaseText = `${a} ${op} ${b} = `;
        document.getElementById('puzzle-question-text').innerText = gameState.questionBaseText + "?";
        
        if(op === '+') gameState.correctAnswer = (a + b).toString();
        else if(op === '-') gameState.correctAnswer = (a - b).toString();
        else gameState.correctAnswer = (a * b).toString();

        this.injectKeypadInterface();
    },

    buildOperatorChallenge() {
        const a = Math.floor(Math.random() * 9) + 2;
        const b = Math.floor(Math.random() * 8) + 2;
        const ops = [{txt:'+', val:'+'},{txt:'-', val:'-'},{txt:'×', val:'×'}];
        const pick = ops[Math.floor(Math.random() * ops.length)];

        let res = 0;
        if(pick.val === '+') res = a + b;
        else if(pick.val === '-') res = a - b;
        else res = a * b;

        document.getElementById('puzzle-question-text').innerText = `${a} ? ${b} = ${res}`;
        gameState.correctAnswer = pick.txt;

        this.injectMcqInterface(['+', '-', '×', '÷']);
    },

    buildNumberPatternPuzzle() {
        const start = Math.floor(Math.random() * 15) + 1;
        const step = Math.floor(Math.random() * 5) + 2;
        
        const p1 = start;
        const p2 = start + step;
        const p3 = start + (step * 2);
        const target = start + (step * 3);

        document.getElementById('puzzle-question-text').innerText = `${p1}, ${p2}, ${p3}, [ ? ]`;
        gameState.correctAnswer = target.toString();

        const fake1 = target + step;
        const fake2 = target - 1;
        const fake3 = target + 3;
        
        this.injectMcqInterface([gameState.correctAnswer, fake1.toString(), fake2.toString(), fake3.toString()]);
    },

    buildMultipleChoiceChallenge() {
        const tipeSihir = Math.floor(Math.random() * 2) + 1;
        const a = Math.floor(Math.random() * 4) + 2; 
        const b = Math.floor(Math.random() * 3) + 1; 
        
        if (tipeSihir === 1) {
            document.getElementById('puzzle-question-text').innerText = `Jika ${a} 🌟 ${b} = ${a + b}, maka ${a + 2} 🌟 ${b + 1} = ?`;
            gameState.correctAnswer = ((a + 2) + (b + 1)).toString();
        } else {
            document.getElementById('puzzle-question-text').innerText = `Jika ${a} 🌟 ${b} = ${a * b}, maka ${a + 1} 🌟 ${b} = ?`;
            gameState.correctAnswer = ((a + 1) * b).toString();
        }

        const ans = parseInt(gameState.correctAnswer);
        const fake1 = (ans + 2).toString();
        const fake2 = (ans - 1).toString();
        const fake3 = (ans + 4).toString();
        
        this.injectMcqInterface([gameState.correctAnswer, fake1, fake2, fake3]);
    },

    injectKeypadInterface() {
        const area = document.getElementById('input-container');
        const grid = document.createElement('div');
        grid.className = 'keypad-layout';

        const keys = ['7','8','9','4','5','6','1','2','3','0','-'];
        keys.forEach(k => {
            const b = document.createElement('button');
            b.className = 'btn-key';
            b.innerText = k;
            b.onclick = () => { 
                soundFX.play('click'); 
                gameState.currentAnswer += k; 
                document.getElementById('puzzle-question-text').innerText = gameState.questionBaseText + gameState.currentAnswer; 
            };
            grid.appendChild(b);
        });
        area.appendChild(grid);
    },

    injectMcqInterface(arrOptions) {
        const area = document.getElementById('input-container');
        const grid = document.createElement('div');
        grid.className = 'mcq-layout';

        arrOptions.sort(() => Math.random() - 0.5);

        arrOptions.forEach(opt => {
            const b = document.createElement('button');
            b.className = 'btn-choice';
            b.innerText = opt;
            b.onclick = () => {
                soundFX.play('click');
                gameState.currentAnswer = opt;
                gameEngine.submitAnswer();
            };
            grid.appendChild(b);
        });
        area.appendChild(grid);
    },

    clearInput() {
        soundFX.play('click');
        gameState.currentAnswer = '';
        if(gameState.questionBaseText !== '') {
            document.getElementById('puzzle-question-text').innerText = gameState.questionBaseText + "?";
        }
    },

    startCountdownTimer() {
        clearInterval(gameState.timerInterval);
        gameState.timeLeft = gameState.timeLimit;
        const tBar = document.getElementById('timer-bar');
        tBar.style.width = '100%';
        tBar.style.backgroundColor = 'var(--primary-glow)';

        gameState.timerInterval = setInterval(() => {
            gameState.timeLeft -= 0.1;
            const pct = (gameState.timeLeft / gameState.timeLimit) * 100;
            tBar.style.width = `${pct}%`;

            if(pct < 35) tBar.style.backgroundColor = 'var(--danger-red)';

            if (gameState.timeLeft <= 0) {
                clearInterval(gameState.timerInterval);
                this.executeBattleTurn(false, true); 
            }
        }, 100);
    },

    // KUSTOMISASI BARU: Fitur Hint berbasis Modal Game RPG (Bukan Alert Website)
    useHint() {
        if (gameState.coins >= 10) {
            soundFX.play('click');
            gameState.coins -= 10;
            document.getElementById('coin-text').innerText = gameState.coins;
            
            this.showFeedbackModal(true, "💡 SIHIR BOCORAN", `Mantra rahasia terdeteksi! Jawabannya adalah: "${gameState.correctAnswer}"`);
            
            const modalBtn = document.getElementById('modal-btn-action');
            modalBtn.onclick = () => {
                soundFX.play('click');
                document.getElementById('modal-overlay').classList.add('hidden');
                modalBtn.onclick = () => this.closeModal(); // Kembalikan fungsi tombol normal
            };
        } else {
            soundFX.play('hit-player');
            this.showFeedbackModal(false, "❌ KOIN KURANG", "Koin emas tidak cukup untuk menebus sihir bocoran!");
            
            const modalBtn = document.getElementById('modal-btn-action');
            modalBtn.onclick = () => {
                soundFX.play('click');
                document.getElementById('modal-overlay').classList.add('hidden');
                modalBtn.onclick = () => this.closeModal(); // Kembalikan fungsi tombol normal
            };
        }
    },

    submitAnswer() {
        if (gameState.currentAnswer === '') return;
        clearInterval(gameState.timerInterval);

        const isCorrect = (gameState.currentAnswer.toString().trim() === gameState.correctAnswer.toString().trim());
        this.executeBattleTurn(isCorrect, false);
    },

    executeBattleTurn(isCorrect, isTimeout) {
        const arena = document.getElementById('game-arena');
        const hero = document.querySelector('.hero-sprite');
        const mon = document.getElementById('enemy-avatar');

        if (isCorrect) {
            gameState.combo++;
            soundFX.play('hit-enemy');
            
            let dmg = 15 + (gameState.combo * 2);
            let isCrit = false;
            
            if (gameState.timeLeft > (gameState.timeLimit / 1.5)) { 
                dmg *= 2; 
                isCrit = true; 
            }

            gameState.enemyHp = Math.max(0, gameState.enemyHp - dmg);
            gameState.score += (isCrit ? 40 : 20);
            gameState.coins += 5;

            hero.classList.add('attack-hero');
            document.getElementById('battle-screen').classList.add('flash-correct');
            this.createFloatingText(mon, `-${dmg} HP${isCrit ? ' CRITICAL!' : ''}`, isCrit ? 'var(--gold-accent)' : '#2ecc71');

            setTimeout(() => {
                hero.classList.remove('attack-hero');
                document.getElementById('battle-screen').classList.remove('flash-correct');
                this.checkBattleStatus();
            }, 300);

        } else {
            gameState.combo = 0;
            soundFX.play('hit-player');

            let penaltyDmg = gameState.isBossBattle ? 25 : 15;
            gameState.playerHp = Math.max(0, gameState.playerHp - penaltyDmg);

            mon.classList.add('attack-monster');
            arena.classList.add('shake-effect');
            document.getElementById('battle-screen').classList.add('flash-wrong');
            this.createFloatingText(hero, `-${penaltyDmg} HP`, 'var(--danger-red)');

            setTimeout(() => {
                mon.classList.remove('attack-monster');
                arena.classList.remove('shake-effect');
                document.getElementById('battle-screen').classList.remove('flash-wrong');
                this.checkBattleStatus();
            }, 350);
        }

        this.updateUiVitals();
    },

    checkBattleStatus() {
        if (gameState.enemyHp <= 0) {
            soundFX.play('victory');
            if (gameState.level === gameState.maxLevels) {
                this.showEndgameOverlay(true); 
            } else {
                this.showFeedbackModal(true, "VICTORY! 🎉", `Kamu berhasil memusnahkan ${monsterDatabase[gameState.level-1].name}! Bersiap untuk tantangan berikutnya.`);
            }
        } else if (gameState.playerHp <= 0) {
            this.showEndgameOverlay(false);
        } else {
            this.generatePuzzle();
        }
    },

    showFeedbackModal(isSuccess, title, msg) {
        const overlay = document.getElementById('modal-overlay');
        const box = document.getElementById('modal-box');
        
        document.getElementById('modal-icon').innerText = isSuccess ? "⚔️" : "❌";
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-message').innerText = msg;
        
        box.className = isSuccess ? "modal-box glass border-success" : "modal-box glass border-danger";
        overlay.classList.remove('hidden');
    },

    closeModal() {
        soundFX.play('click');
        document.getElementById('modal-overlay').classList.add('hidden');
        gameState.level++;
        this.loadLevel();
    },

    showEndgameOverlay(isVictory) {
        clearInterval(gameState.timerInterval);
        const overlay = document.getElementById('modal-overlay');
        
        if (isVictory) {
            document.getElementById('modal-icon').innerText = "🏆";
            document.getElementById('modal-title').innerText = "TAMAT! MAHA PENYIHIR";
            document.getElementById('modal-message').innerText = `Selamat! Kamu berhasil menaklukkan Istana Naga Merah dan menamatkan Fantasy Math Rule!\nTotal Skor Akhirmu: ${gameState.score} Poin.`;
            document.getElementById('modal-btn-action').innerText = "Main Lagi";
        } else {
            document.getElementById('modal-icon').innerText = "💀";
            document.getElementById('modal-title').innerText = "GAME OVER";
            document.getElementById('modal-message').innerText = `Sihir pelindungmu pecah di Level ${gameState.level} saat berada di ${gameState.currentZone}. Koin emasmu dijarah monster!`;
            document.getElementById('modal-btn-action').innerText = "Bangkit Lagi (Restart)";
        }

        document.getElementById('modal-btn-action').onclick = () => {
            document.getElementById('modal-overlay').classList.add('hidden');
            document.getElementById('modal-btn-action').onclick = () => this.closeModal(); 
            this.startAdventure();
        };

        overlay.classList.remove('hidden');
    },

    createFloatingText(targetEl, text, color) {
        const rect = targetEl.getBoundingClientRect();
        const fTxt = document.createElement('div');
        fTxt.className = 'damage-floating-txt';
        fTxt.innerText = text;
        fTxt.style.color = color;
        fTxt.style.left = `${rect.left + (rect.width / 2) - 20}px`;
        fTxt.style.top = `${rect.top}px`;
        
        document.body.appendChild(fTxt);
        setTimeout(() => fTxt.remove(), 700);
    },

    generateParticles() {
        const bg = document.getElementById('particles-bg');
        if(!bg) return;
        bg.innerHTML = '';
        for (let i = 0; i < 15; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 6 + 3;
            p.style.width = `${size}px`;
            p.style.height = `${size}px`;
            p.style.left = `${Math.random() * 100}%`;
            p.style.animationDuration = `${Math.random() * 5 + 4}s`;
            p.style.animationDelay = `${Math.random() * 3}s`;
            bg.appendChild(p);
        }
    }
};

window.onload = () => {
    gameEngine.generateParticles();
};