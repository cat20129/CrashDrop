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