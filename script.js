window.onload = function() {
    // Configuration adaptative selon la taille de l'écran
    var isMobile = window.innerWidth <= 768;
    var canvasWidth = isMobile ? Math.min(window.innerWidth - 40, 450) : 900;
    var canvasHeight = isMobile ? Math.min(window.innerHeight * 0.4, 300) : 600;
    var blockSize = isMobile ? 20 : 30;
    
    var ctx;
    var delay = 180;
    var snakee;
    var applee;
    var widthInBlocks = Math.floor(canvasWidth / blockSize);
    var heightInBlocks = Math.floor(canvasHeight / blockSize);
    var score;
    var bestScore = 0;
    var timeout;
    var isEvolved = false;
    var evolutionLevel = 0;
    
    // Couleurs d'évolution du serpent
    var snakeColors = [
        "#ff0000",  // Rouge - Niveau 0
        "#ff6600",  // Orange - Niveau 1
        "#ffcc00",  // Jaune - Niveau 2
        "#00ff00",  // Vert - Niveau 3
        "#00ccff",  // Cyan - Niveau 4
        "#0066ff",  // Bleu - Niveau 5
        "#9933ff",  // Violet - Niveau 6
        "#ff00ff"   // Magenta - Niveau 7+
    ];

    loadBestScore();
    init();

    function loadBestScore() {
        var saved = localStorage.getItem('snakeBestScore');
        if (saved) {
            bestScore = parseInt(saved);
            updateScoreDisplay();
        }
    }

    function saveBestScore() {
        localStorage.setItem('snakeBestScore', bestScore);
    }

    function updateScoreDisplay() {
        document.getElementById('currentScore').textContent = score;
        document.getElementById('bestScore').textContent = bestScore;
        
        var badge = document.getElementById('evolutionBadge');
        if (isEvolved) {
            badge.classList.add('show');
        } else {
            badge.classList.remove('show');
        }
    }

    function checkEvolution() {
        if (score > bestScore) {
            if (!isEvolved) {
                isEvolved = true;
                evolutionLevel = Math.floor(score / 5);
                showEvolutionMessage();
            } else {
                var newLevel = Math.floor(score / 5);
                if (newLevel > evolutionLevel) {
                    evolutionLevel = newLevel;
                    showEvolutionMessage();
                }
            }
            bestScore = score;
            saveBestScore();
        }
    }

    function showEvolutionMessage() {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = getCurrentSnakeColor();
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        ctx.restore();
        
        ctx.save();
        var fontSize = isMobile ? 30 : 50;
        ctx.font = "bold " + fontSize + "px sans-serif";
        ctx.fillStyle = getCurrentSnakeColor();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "white";
        ctx.lineWidth = 3;
        var centerX = canvasWidth / 2;
        var centerY = canvasHeight / 2;
        var message = evolutionLevel === 0 ? "NOUVEAU RECORD!" : "ÉVOLUTION LVL " + (evolutionLevel + 1) + "!";
        ctx.strokeText(message, centerX, centerY + (isMobile ? 20 : 50));
        ctx.fillText(message, centerX, centerY + (isMobile ? 20 : 50));
        ctx.restore();
    }

    function getCurrentSnakeColor() {
        var colorIndex = Math.min(evolutionLevel, snakeColors.length - 1);
        return snakeColors[colorIndex];
    }

    function init() {
        var canvas = document.getElementById('gameCanvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        ctx = canvas.getContext('2d');
        snakee = new Snake([[6,4],[5,4],[4,4],[3,4],[2,4]], "right");
        applee = new Apple([10,10]);
        score = 0;
        isEvolved = false;
        evolutionLevel = 0;
        updateScoreDisplay();
        refreshCanvas();
        
        initMobileControls();
    }

    function initMobileControls() {
        var buttons = [
            { id: 'btnUp', direction: 'up' },
            { id: 'btnDown', direction: 'down' },
            { id: 'btnLeft', direction: 'left' },
            { id: 'btnRight', direction: 'right' }
        ];

        buttons.forEach(function(btn) {
            var element = document.getElementById(btn.id);
            
            // Touch events pour mobile
            element.addEventListener('touchstart', function(e) {
                e.preventDefault();
                snakee.setDirection(btn.direction);
            }, { passive: false });
            
            // Click events pour desktop
            element.addEventListener('click', function(e) {
                e.preventDefault();
                snakee.setDirection(btn.direction);
            });
        });
        
        var restartBtn = document.getElementById('btnRestart');
        restartBtn.addEventListener('touchstart', function(e) {
            e.preventDefault();
            restart();
        }, { passive: false });
        
        restartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            restart();
        });
    }

    function refreshCanvas() {
        snakee.advance();
        if (snakee.checkCollision()) {
            gameOver();
        } else {
            if (snakee.IsEatingApple(applee)) {
                score++;
                checkEvolution();
                updateScoreDisplay();
                snakee.ateApple = true;
                do {
                    applee.setNewPosition();
                } while(applee.isOnSnake(snakee));
            } 
            ctx.clearRect(0, 0, canvasWidth, canvasHeight);
            drawScore();
            snakee.draw();
            applee.draw();
            timeout = setTimeout(refreshCanvas, delay);   
        }
    }

    function gameOver() {
        ctx.save();
        var fontSize = isMobile ? 40 : 70;
        ctx.font = "bold " + fontSize + "px sans-serif";
        ctx.fillStyle = "#000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "white";
        ctx.lineWidth = isMobile ? 3 : 5;
        var centerX = canvasWidth / 2;
        var centerY = canvasHeight / 2;
        
        ctx.strokeText("Game Over", centerX, centerY - (isMobile ? 80 : 180));
        ctx.fillText("Game Over", centerX, centerY - (isMobile ? 80 : 180));
        
        fontSize = isMobile ? 16 : 30;
        ctx.font = "bold " + fontSize + "px sans-serif";
        var message = isMobile ? "Touchez 🔄 pour rejouer" : "Appuyez sur Espace ou 🔄 pour rejouer";
        ctx.strokeText(message, centerX, centerY - (isMobile ? 50 : 120));
        ctx.fillText(message, centerX, centerY - (isMobile ? 50 : 120));
        
        fontSize = isMobile ? 24 : 40;
        ctx.font = "bold " + fontSize + "px sans-serif";
        var finalMessage = "Score: " + score;
        if (isEvolved) {
            ctx.fillStyle = getCurrentSnakeColor();
            finalMessage += " 🎉";
        }
        ctx.strokeText(finalMessage, centerX, centerY - (isMobile ? 20 : 60));
        ctx.fillText(finalMessage, centerX, centerY - (isMobile ? 20 : 60));
        
        ctx.restore();
    }

    function restart() {
        snakee = new Snake([[6,4],[5,4],[4,4],[3,4],[2,4]], "right");
        applee = new Apple([10,10]);
        score = 0;
        isEvolved = false;
        evolutionLevel = 0;
        clearTimeout(timeout);
        updateScoreDisplay();
        refreshCanvas();
    }

    function drawScore() {
        ctx.save();
        var fontSize = isMobile ? 100 : 200;
        ctx.font = "bold " + fontSize + "px sans-serif";
        ctx.fillStyle = "rgba(128, 128, 128, 0.08)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var centerX = canvasWidth / 2;
        var centerY = canvasHeight / 2;
        ctx.fillText(score.toString(), centerX, centerY);
        ctx.restore();
    }

    function drawBlock(ctx, position) {
        var x = position[0] * blockSize;
        var y = position[1] * blockSize;
        ctx.fillRect(x, y, blockSize, blockSize);
    }

    function Snake(body, direction) {
        this.body = body;
        this.direction = direction;
        this.ateApple = false;
        
        this.draw = function() {
            ctx.save();
            ctx.fillStyle = getCurrentSnakeColor();
            
            for(var i = 0; i < this.body.length; i++) {
                if (i === 0) {
                    ctx.globalAlpha = 1;
                } else {
                    ctx.globalAlpha = 0.7 + (0.3 * (this.body.length - i) / this.body.length);
                }
                drawBlock(ctx, this.body[i]);
            }
            ctx.restore();
        };
        
        this.advance = function() {
            var nextPosition = this.body[0].slice();
            switch(this.direction) {
                case "left":
                    nextPosition[0] -= 1;
                    break;
                case "right":
                    nextPosition[0] += 1;
                    break;
                case "down":
                    nextPosition[1] += 1;
                    break;
                case "up":
                    nextPosition[1] -= 1;
                    break;
            }
            this.body.unshift(nextPosition);
            if (!this.ateApple)
                this.body.pop();
            else 
                this.ateApple = false;
        };

        this.setDirection = function(newDirection) {
            var allowedDirections;
            switch(this.direction) { 
                case "left":
                case "right":
                    allowedDirections = ["up", "down"];
                    break;
                case "down":
                case "up":
                    allowedDirections = ["left", "right"];
                    break;
                default:
                    throw("Invalid Direction");
            }
            if (allowedDirections.indexOf(newDirection) > -1) {
                this.direction = newDirection;
            }
        };
        
        this.checkCollision = function() {
            var wallCollision = false;
            var snakeCollision = false;
            var head = this.body[0];
            var rest = this.body.slice(1);
            var snakeX = head[0];
            var snakeY = head[1];
            var minX = 0;
            var minY = 0;
            var maxX = widthInBlocks - 1;
            var maxY = heightInBlocks - 1;
            var isNotBetweenHorizontalWalls = snakeX < minX || snakeX > maxX;
            var isNotBetweenVerticalWalls = snakeY < minY || snakeY > maxY;
            
            if (isNotBetweenHorizontalWalls || isNotBetweenVerticalWalls) {
                wallCollision = true;
            }
            
            for(var i = 0; i < rest.length; i++) {
                if (snakeX === rest[i][0] && snakeY === rest[i][1]) {
                    snakeCollision = true;
                }
            }   
            return wallCollision || snakeCollision;
        };
        
        this.IsEatingApple = function(appleToEat) {
            var head = this.body[0];
            if (head[0] === appleToEat.position[0] && head[1] === appleToEat.position[1]) {
                return true;
            } else {
                return false;
            }
        };
    }

    function Apple(position) {
        this.position = position;
        
        this.draw = function() {
            ctx.save();
            ctx.fillStyle = "#33c333";
            ctx.beginPath();
            var radius = blockSize / 2;
            var x = this.position[0] * blockSize + radius;
            var y = this.position[1] * blockSize + radius;
            ctx.arc(x, y, radius, 0, Math.PI * 2, true);
            ctx.fill();
            ctx.restore();
        };
        
        this.setNewPosition = function() {
            var newX = Math.round(Math.random() * (widthInBlocks - 1));
            var newY = Math.round(Math.random() * (heightInBlocks - 1));
            this.position = [newX, newY];
        };
        
        this.isOnSnake = function(snakeToCheck) {
            var isOnSnake = false;
            for(var i = 0; i < snakeToCheck.body.length; i++) {
                if (this.position[0] === snakeToCheck.body[i][0] && 
                    this.position[1] === snakeToCheck.body[i][1]) {
                    isOnSnake = true;
                }
            }
            return isOnSnake;
        };
    }

    document.onkeydown = function handleKeyDown(e) {
        var key = e.keyCode;
        var newDirection;
        
        switch(key) {
            case 37:    
                newDirection = "left";
                break;
            case 38:
                newDirection = "up";
                break;
            case 39:
                newDirection = "right";
                break;
            case 40:
                newDirection = "down";
                break;
            case 32:
                restart();
                return;
            default:
                return;
        }
        snakee.setDirection(newDirection);
    };

    // Gestion du redimensionnement de la fenêtre
    window.addEventListener('resize', function() {
        var wasMobile = isMobile;
        isMobile = window.innerWidth <= 768;
        
        // Redémarrer le jeu uniquement si on change de mode mobile/desktop
        if (wasMobile !== isMobile) {
            location.reload();
        }
    });
}
