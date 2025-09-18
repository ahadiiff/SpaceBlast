import { Player, Enemy, Bullet, GameCallbacks } from './types';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: GameCallbacks;
  
  private player: Player;
  private enemies: Enemy[] = [];
  private bullets: Bullet[] = [];
  
  private score = 0;
  private enemySpawnTimer = 0;
  private enemySpawnInterval = 120; // 2 seconds at 60fps
  private nextEnemyId = 1;
  private nextBulletId = 1;
  
  private keys = {
    left: false,
    right: false
  };

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, callbacks: GameCallbacks) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.callbacks = callbacks;
    
    // Initialize player
    this.player = {
      x: canvas.width / 2,
      y: canvas.height - 80,
      width: 40,
      height: 60,
      speed: 5,
      health: 1
    };

    console.log("Game engine created, player initialized at:", this.player.x, this.player.y);
  }

  setPlayerMovement(direction: 'left' | 'right', pressed: boolean) {
    this.keys[direction] = pressed;
  }

  shootBullet() {
    // Limit bullet frequency
    if (this.bullets.length < 10) {
      const bullet: Bullet = {
        id: this.nextBulletId++,
        x: this.player.x + this.player.width / 2 - 2,
        y: this.player.y,
        width: 4,
        height: 12,
        speed: 8,
        direction: { x: 0, y: -1 }
      };
      
      this.bullets.push(bullet);
      console.log("Bullet fired:", bullet.id, "at position:", bullet.x, bullet.y);
    }
  }

  update() {
    this.updatePlayer();
    this.updateBullets();
    this.updateEnemies();
    this.spawnEnemies();
    this.checkCollisions();
    this.updateUI();
  }

  private updatePlayer() {
    // Handle player movement
    if (this.keys.left && this.player.x > 0) {
      this.player.x -= this.player.speed;
    }
    if (this.keys.right && this.player.x < this.canvas.width - this.player.width) {
      this.player.x += this.player.speed;
    }
  }

  private updateBullets() {
    // Update bullet positions
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.y += bullet.speed * bullet.direction.y;
      
      // Remove bullets that are off screen
      if (bullet.y < -bullet.height) {
        this.bullets.splice(i, 1);
        console.log("Bullet", bullet.id, "removed (off screen)");
      }
    }
  }

  private updateEnemies() {
    // Update enemy positions
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.y += enemy.speed;
      
      // Remove enemies that are off screen
      if (enemy.y > this.canvas.height) {
        this.enemies.splice(i, 1);
        console.log("Enemy", enemy.id, "removed (off screen)");
      }
    }
  }

  private spawnEnemies() {
    this.enemySpawnTimer++;
    
    if (this.enemySpawnTimer >= this.enemySpawnInterval) {
      this.enemySpawnTimer = 0;
      
      // Gradually increase difficulty
      if (this.score > 50) this.enemySpawnInterval = 90;
      if (this.score > 100) this.enemySpawnInterval = 60;
      
      const enemy: Enemy = {
        id: this.nextEnemyId++,
        x: Math.random() * (this.canvas.width - 40),
        y: -40,
        width: 40,
        height: 40,
        speed: 2 + Math.random() * 2,
        health: 1
      };
      
      this.enemies.push(enemy);
      console.log("Enemy spawned:", enemy.id, "at position:", enemy.x, enemy.y);
    }
  }

  private checkCollisions() {
    // Bullet vs Enemy collisions
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const enemy = this.enemies[j];
        
        if (this.isColliding(bullet, enemy)) {
          // Remove bullet and enemy
          this.bullets.splice(i, 1);
          this.enemies.splice(j, 1);
          
          // Increase score
          this.score += 10;
          console.log("Hit! Score:", this.score);
          
          this.callbacks.onHit();
          this.callbacks.onScoreIncrease(this.score);
          break;
        }
      }
    }
    
    // Player vs Enemy collisions
    for (const enemy of this.enemies) {
      if (this.isColliding(this.player, enemy)) {
        console.log("Player hit by enemy! Game Over");
        this.callbacks.onGameOver();
        return;
      }
    }
  }

  private isColliding(obj1: { x: number, y: number, width: number, height: number }, 
                     obj2: { x: number, y: number, width: number, height: number }): boolean {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
  }

  private updateUI() {
    // Update score display
    const scoreElement = document.getElementById('score-display');
    if (scoreElement) {
      scoreElement.textContent = `Score: ${this.score}`;
    }
    
    // Update final score on game over
    const finalScoreElement = document.getElementById('final-score');
    if (finalScoreElement) {
      finalScoreElement.textContent = this.score.toString();
    }
  }

  render() {
    // Clear canvas
    this.ctx.fillStyle = '#000011';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw stars background
    this.drawStars();
    
    // Draw player
    this.drawPlayer();
    
    // Draw bullets
    this.drawBullets();
    
    // Draw enemies
    this.drawEnemies();
  }

  private drawStars() {
    this.ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 100; i++) {
      const x = (i * 37) % this.canvas.width;
      const y = (i * 23 + Date.now() * 0.01) % this.canvas.height;
      const size = (i % 3) + 1;
      this.ctx.fillRect(x, y, size, size);
    }
  }

  private drawPlayer() {
    // Draw player as a blue triangle/spaceship
    this.ctx.fillStyle = '#4444ff';
    this.ctx.beginPath();
    this.ctx.moveTo(this.player.x + this.player.width / 2, this.player.y);
    this.ctx.lineTo(this.player.x, this.player.y + this.player.height);
    this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height);
    this.ctx.closePath();
    this.ctx.fill();
    
    // Add engine glow
    this.ctx.fillStyle = '#ff4444';
    this.ctx.fillRect(
      this.player.x + this.player.width / 2 - 3,
      this.player.y + this.player.height,
      6,
      8
    );
  }

  private drawBullets() {
    this.ctx.fillStyle = '#ffff44';
    for (const bullet of this.bullets) {
      this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      
      // Add bullet glow
      this.ctx.shadowColor = '#ffff44';
      this.ctx.shadowBlur = 5;
      this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      this.ctx.shadowBlur = 0;
    }
  }

  private drawEnemies() {
    this.ctx.fillStyle = '#ff4444';
    for (const enemy of this.enemies) {
      // Draw enemy as a red rectangle/spaceship
      this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      // Add darker outline
      this.ctx.strokeStyle = '#aa0000';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
    }
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    
    // Adjust player position if needed
    if (this.player.x > width - this.player.width) {
      this.player.x = width - this.player.width;
    }
    
    console.log("Game resized to:", width, height);
  }

  reset() {
    // Reset game state
    this.score = 0;
    this.enemies = [];
    this.bullets = [];
    this.enemySpawnTimer = 0;
    this.enemySpawnInterval = 120;
    this.nextEnemyId = 1;
    this.nextBulletId = 1;
    
    // Reset player position
    this.player.x = this.canvas.width / 2;
    this.player.y = this.canvas.height - 80;
    this.player.health = 1;
    
    // Reset keys
    this.keys.left = false;
    this.keys.right = false;
    
    console.log("Game state reset");
  }

  getScore(): number {
    return this.score;
  }
}
