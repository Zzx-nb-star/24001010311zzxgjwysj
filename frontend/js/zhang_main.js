/**
 * 姓名：张梓轩 | 学号：24001010311 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：canvas 粒子背景动画（漂浮粒子 + 近距离连线 + 鼠标吸附）
 */
(function () {
  'use strict';

  const zhang_canvas = document.getElementById('zhang_bgCanvas');
  const zhang_ctx = zhang_canvas.getContext('2d');

  const zhang_config = {
    zhang_particleDensity: 0.00009, // 每平方像素粒子数量
    zhang_maxParticles: 130,
    zhang_linkDistance: 140, // 连线距离
    zhang_mouseDistance: 180, // 鼠标影响半径
    zhang_speed: 0.35,
    zhang_colors: ['94, 168, 255', '167, 139, 250', '124, 214, 255']
  };

  let zhang_width = 0;
  let zhang_height = 0;
  let zhang_particles = [];
  let zhang_mouse = { x: -9999, y: -9999 };

  function zhang_random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function zhang_resizeCanvas() {
    const zhang_ratio = window.devicePixelRatio || 1;
    zhang_width = window.innerWidth;
    zhang_height = window.innerHeight;

    zhang_canvas.width = zhang_width * zhang_ratio;
    zhang_canvas.height = zhang_height * zhang_ratio;
    zhang_canvas.style.width = zhang_width + 'px';
    zhang_canvas.style.height = zhang_height + 'px';
    zhang_ctx.setTransform(zhang_ratio, 0, 0, zhang_ratio, 0, 0);

    zhang_createParticles();
  }

  function zhang_createParticles() {
    const zhang_count = Math.min(
      Math.round(zhang_width * zhang_height * zhang_config.zhang_particleDensity),
      zhang_config.zhang_maxParticles
    );

    zhang_particles = [];
    for (let zhang_i = 0; zhang_i < zhang_count; zhang_i++) {
      zhang_particles.push({
        x: zhang_random(0, zhang_width),
        y: zhang_random(0, zhang_height),
        vx: zhang_random(-zhang_config.zhang_speed, zhang_config.zhang_speed),
        vy: zhang_random(-zhang_config.zhang_speed, zhang_config.zhang_speed),
        radius: zhang_random(1, 2.4),
        color: zhang_config.zhang_colors[Math.floor(Math.random() * zhang_config.zhang_colors.length)]
      });
    }
  }

  function zhang_updateParticles() {
    zhang_particles.forEach((zhang_particle) => {
      zhang_particle.x += zhang_particle.vx;
      zhang_particle.y += zhang_particle.vy;

      // 边界反弹
      if (zhang_particle.x < 0 || zhang_particle.x > zhang_width) {
        zhang_particle.vx *= -1;
      }
      if (zhang_particle.y < 0 || zhang_particle.y > zhang_height) {
        zhang_particle.vy *= -1;
      }

      // 鼠标轻微吸附
      const zhang_dx = zhang_mouse.x - zhang_particle.x;
      const zhang_dy = zhang_mouse.y - zhang_particle.y;
      const zhang_dist = Math.hypot(zhang_dx, zhang_dy);
      if (zhang_dist < zhang_config.zhang_mouseDistance && zhang_dist > 0) {
        zhang_particle.x += (zhang_dx / zhang_dist) * 0.35;
        zhang_particle.y += (zhang_dy / zhang_dist) * 0.35;
      }
    });
  }

  function zhang_drawParticles() {
    zhang_ctx.clearRect(0, 0, zhang_width, zhang_height);

    // 粒子
    zhang_particles.forEach((zhang_particle) => {
      zhang_ctx.beginPath();
      zhang_ctx.arc(zhang_particle.x, zhang_particle.y, zhang_particle.radius, 0, Math.PI * 2);
      zhang_ctx.fillStyle = 'rgba(' + zhang_particle.color + ', 0.75)';
      zhang_ctx.fill();
    });

    // 近距离连线
    for (let zhang_i = 0; zhang_i < zhang_particles.length; zhang_i++) {
      for (let zhang_j = zhang_i + 1; zhang_j < zhang_particles.length; zhang_j++) {
        const zhang_p1 = zhang_particles[zhang_i];
        const zhang_p2 = zhang_particles[zhang_j];
        const zhang_distance = Math.hypot(zhang_p1.x - zhang_p2.x, zhang_p1.y - zhang_p2.y);

        if (zhang_distance < zhang_config.zhang_linkDistance) {
          const zhang_alpha = (1 - zhang_distance / zhang_config.zhang_linkDistance) * 0.28;
          zhang_ctx.beginPath();
          zhang_ctx.moveTo(zhang_p1.x, zhang_p1.y);
          zhang_ctx.lineTo(zhang_p2.x, zhang_p2.y);
          zhang_ctx.strokeStyle = 'rgba(120, 170, 255, ' + zhang_alpha.toFixed(3) + ')';
          zhang_ctx.lineWidth = 0.8;
          zhang_ctx.stroke();
        }
      }
    }
  }

  function zhang_animate() {
    zhang_updateParticles();
    zhang_drawParticles();
    window.requestAnimationFrame(zhang_animate);
  }

  window.addEventListener('resize', zhang_resizeCanvas);
  window.addEventListener('mousemove', (zhang_event) => {
    zhang_mouse.x = zhang_event.clientX;
    zhang_mouse.y = zhang_event.clientY;
  });
  window.addEventListener('mouseout', () => {
    zhang_mouse.x = -9999;
    zhang_mouse.y = -9999;
  });

  zhang_resizeCanvas();
  zhang_animate();
})();
