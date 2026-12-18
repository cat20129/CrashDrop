// 1 matter.js の読み込み
const {Engine, Render, Runner, Bodies, Composite, Events, Body, Vector} = Matter;

//画面サイズ
const WIDTH = 480;
const HEIGHT = 640;

//ゲーム状態
let life = 3;
let startTime = Date.now();
let isGameOver = false;
let blocks = [];

// getElementById
const lifeDisplay = document.getElementById('life-display');
const timeDisplay = document.getElementById('time-display');
const gameOverScreen = document.getElementById('game-over-screen');
const finalTimeDisplay = document.getElementById('final-time');

// 2 物理エンジンの作成、描画エリアの初期化
const engine = Engine.create();
const world = engine.world;

//Canvas作成
const container = document.getElementById('game-container');
const render = Render.create({
  element: container,
  engine: engine,
  options: {
    width: WIDTH,
    height: HEIGHT,
    wireframes: false,
    background: '#136',
  }
});

Render.run(render);
const runner = Runner.create();
Runner.run(runner, engine);

// 3 オブジェクト作成

//壁
const wellOptions = { isStatic: true, restitution: 1, friction: 0, render: { fillStyle: '#124' } };
const topwall = Bodies.rectangle(WIDTH / 2, -10, WIDTH, 20, wellOptions);
const leftwall = Bodies.rectangle(-10, HEIGHT / 2, 20, HEIGHT, wellOptions);
const rightwall = Bodies.rectangle(WIDTH + 10, HEIGHT / 2, 20, HEIGHT, wellOptions);
Composite.add(world, [topwall, leftwall, rightwall]);

//パドル
const paddleWidth = 100;
const paddleHeight = 20;
const paddle = Bodies.rectangle(WIDTH / 2, HEIGHT - 40, paddleWidth, paddleHeight, {
    isStatic: true,
    restitution: 1,
    friction: 0,
    level: 'paddle',
    render: { fillStyle: '#5df' }
});
Composite.add(world, paddle);

//ボール
const ball = Bodies.circle(WIDTH / 2, HEIGHT - 100, 10, {
    restitution: 1,
    friction: 0,
    frictionAir: 0,
    inertia: Infinity,
    label: 'ball',
    render: { fillStyle: '#fff' }
});
Composite.add(world, ball);

// ボール初期処理
Body.setVelocity(ball, { x: 4, y: -6 });

// ブロック配置
const rows = 5;
const cols = 7;
const blockWidth = 56;
const blockHeight = 22;
const padding = 8;
const offsetX = 48;
const offsetY = 60;
const colors = ['#f56', '#fa1', '#fc1', '#3d7', '#a5b'];

for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        const x = offsetX + c * (blockWidth + padding);
        const y = offsetY + r * (blockHeight + padding);
        const block = Bodies.rectangle(x, y, blockWidth, blockHeight, {
            isStatic: true,
            restitution: 0.6,
            label: 'block',
            render: { fillStyle: colors[r % colors.length] }
        });
        blocks.push(block);
    }
}
Composite.add(world, blocks);

// 4 操作
container.addEventListener('mousemove', (e) => {
    if (isGameOver) return;
    const rect = container.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;

    //パドル移動制限
    const halfwidth = paddleWidth / 2;
    if (mouseX < halfwidth) mouseX = halfwidth;
    if (mouseX > WIDTH - halfwidth) mouseX = WIDTH - halfwidth;

    Body.setPosition(paddle, { x: mouseX, y: HEIGHT - 40 });
});

// 5 衝突判定
Events.on(engine, 'collisionStart', (event) => {
    if (isGameOver) return;
    
    event.pairs.forEach((pair) => {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        // ボールとブロックの衝突
        if ((bodyA.label === 'ball' && bodyB.label === 'block') || (bodyA.label === 'block' && bodyB.label === 'ball')) {
            const hitblock = bodyA.label === 'block' ? bodyA : bodyB;

            // ブロック落下(固定解除)
            if (hitblock.isStatic) {
                Body.setStatic(hitblock, false);

                // ラベルを変更して、落下ブロックに変更
                hitblock.label = 'fallingBlock';

                // 回転と加速を追加
                Body.setAngularVelocity(hitblock, (Math.random() - 0.5) /*ランダム*/ );

                // 落下ブロックの色を変更
                hitblock.render.fillStyle = '#888';
            }
        }

        // 落下ブロックとパドルの衝突
        if ((bodyA.label === 'fallingBlock' && bodyB.label === 'paddle') || (bodyA.label === 'paddle' && bodyB.label === 'fallingBlock')) {
            const fallingBlock = bodyA.label === 'fallingBlock' ? bodyA : bodyB;

            // 落下ブロックを削除
            Composite.remove(world, fallingBlock);

            // ライフを減らす
            takeDamage();
        }

    });
});

// 6 ライフ管理
function takeDamage() {
    life--;
    lifeDisplay.textContent = '❤'.repeat(life) + '♡'.repeat(3 - life);

    // ダメージ演出
    paddle.render.fillStyle = '#f00';
    setTimeout(() => {
        if (!isGameOver) paddle.render.fillStyle = '#5df';
    }, 200);

    if (life <= 0) {
        triggerGameOver();
    }
}

function triggerGameOver() {
    isGameOver = true;
    const elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    finalTimeDisplay.textContent = `Time: ${elapsedTime} seconds`;
    gameOverScreen.style.display = 'flex';
}

// 7 ゲームループ
Events.on(engine, 'afterUpdate', () => {
    if (isGameOver) return;

    //生存時間
    const elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    timeDisplay.textContent = `Time: ${elapsedTime} seconds`;

    //ボールの速度を指定
    let vx = ball.velocity.x;
    let vy = ball.velocity.y;

    //ボールがほぼ水平に動いている場合、垂直方向の速度を少し増やす
    const minvy = 3.5;
    if (Math.abs(vy) < minvy) {
        vy = vy < 0 ? -minvy : minvy;
    }

    //ボール加減速抑制
    const speed = Math.hypot(vx, vy);
    const targetSpeed = 7; //目標速度
    if (speed > 0) {
        vx = (vx / speed) * targetSpeed;
        vy = (vy / speed) * targetSpeed;
    }
    Body.setVelocity(ball, { x: vx, y: vy });

    //ボールが画面下に落ちた場合
    if (ball.position.y > HEIGHT + 20) {
        Body.setPosition(ball, { x: WIDTH / 2, y: HEIGHT - 100 });
        Body.setVelocity(ball, { x: 4, y: -6 });
    }

    // 落下ブロックが画面下に落ちた場合
    Composite.allBodies(world).forEach((body) => {
        if (body.label === 'fallingBlock' && body.position.y > HEIGHT + 50) {
            Composite.remove(world, body);
        }
    });
});