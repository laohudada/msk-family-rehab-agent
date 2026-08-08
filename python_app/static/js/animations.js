/**
 * 肌骨家庭康复 — SVG人体运动动画引擎
 * ==========================================
 * 基于SVG的骨骼人体动画系统，支持:
 * - 10+ 标准运动动画
 * - 关节角度标注 + ROM弧线
 * - 颜色分段人体 (头/躯干/上肢/下肢)
 * - 呼吸节奏指示器
 * - 疼痛区域高亮
 * - 运动轨迹预览
 */

const SVGAnimationEngine = {

  // SVG画布尺寸
  W: 400, H: 500, CX: 200, CY: 180,

  // 人体比例参数
  body: {
    headR: 28, neckLen: 20,
    torsoLen: 110, shoulderW: 60, hipW: 45,
    upperArmLen: 70, forearmLen: 65, handLen: 15,
    thighLen: 95, shinLen: 85, footLen: 30,
    spineY: 0, // 脊柱屈曲角度
  },

  // 颜色方案
  colors: {
    head: '#fbbf24', torso: '#34d399', upperArm: '#60a5fa',
    forearm: '#60a5fa', hand: '#fbbf24',
    thigh: '#f472b6', shin: '#f472b6', foot: '#fbbf24',
    joint: '#ef4444', jointGlow: '#fecaca',
    targetMuscle: '#f59e0b', targetGlow: '#fef3c7',
    painZone: '#ef4440', painGlow: '#fee2e2',
    romArc: '#3b82f6', romArcBg: '#dbeafe',
    breathIn: '#06b6d4', breathOut: '#8b5cf6',
    gridLine: '#e5e7eb',
  },

  // 当前动画状态
  state: {
    exerciseId: null,
    currentPhase: 0,
    progress: 0,      // 0-1 当前阶段进度
    isPlaying: false,
    loopCount: 0,
    targetReps: 10,
    completedReps: 0,
    speed: 1.0,
  },

  timer: null,

  // ═══════════════════════════════════════
  // 初始化
  // ═══════════════════════════════════════
  init(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    this._createSVG();
    this._bindControls();
    this._drawGrid();
  },

  _createSVG() {
    this.container.innerHTML = `
    <div class="animation-stage">
      <svg id="exercise-svg" viewBox="0 0 ${this.W} ${this.H}"
           xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:400px;">

        <!-- 网格线 -->
        <g id="grid-group"></g>

        <!-- ROM弧线层 -->
        <g id="rom-arcs"></g>

        <!-- 阴影 -->
        <ellipse id="body-shadow" cx="${this.CX}" cy="${this.H-20}" rx="60" ry="8"
                 fill="rgba(0,0,0,0.08)"/>

        <!-- 人体组 -->
        <g id="human-figure" transform="translate(${this.CX},${this.CY})">
          <!-- 脊柱 (后) -->
          <line id="spine" x1="0" y1="0" x2="0" y2="${this.body.torsoLen}"
                stroke="#d1d5db" stroke-width="3" stroke-linecap="round" opacity="0.5"/>

          <!-- 骨盆 -->
          <ellipse id="pelvis" cx="0" cy="${this.body.torsoLen}" rx="${this.body.hipW/2}" ry="18"
                   fill="none" stroke="#9ca3af" stroke-width="2"/>

          <!-- 躯干 -->
          <rect id="torso" x="${-this.body.shoulderW/2}" y="0"
                width="${this.body.shoulderW}" height="${this.body.torsoLen}"
                rx="12" fill="${this.colors.torso}" opacity="0.85"
                stroke="rgba(0,0,0,0.1)" stroke-width="1"/>

          <!-- 头 -->
          <circle id="head" cx="0" cy="${-this.body.neckLen - this.body.headR}"
                  r="${this.body.headR}" fill="${this.colors.head}" opacity="0.85"
                  stroke="rgba(0,0,0,0.1)" stroke-width="1"/>
          <!-- 眼睛 -->
          <circle cx="-8" cy="${-this.body.neckLen - this.body.headR - 3}" r="3" fill="#1f2937"/>
          <circle cx="8" cy="${-this.body.neckLen - this.body.headR - 3}" r="3" fill="#1f2937"/>
          <!-- 微笑 -->
          <path d="M-6,${-this.body.neckLen - this.body.headR + 8} Q0,${-this.body.neckLen - this.body.headR + 15} 6,${-this.body.neckLen - this.body.headR + 8}"
                fill="none" stroke="#1f2937" stroke-width="1.5" stroke-linecap="round"/>

          <!-- 左臂组 -->
          <g id="left-arm">
            <line id="left-upper-arm" x1="${-this.body.shoulderW/2}" y1="0"
                  x2="${-this.body.shoulderW/2}" y2="${this.body.upperArmLen}"
                  stroke="${this.colors.upperArm}" stroke-width="14" stroke-linecap="round" opacity="0.85"/>
            <line id="left-forearm" x1="${-this.body.shoulderW/2}" y1="${this.body.upperArmLen}"
                  x2="${-this.body.shoulderW/2}" y2="${this.body.upperArmLen + this.body.forearmLen}"
                  stroke="${this.colors.forearm}" stroke-width="11" stroke-linecap="round" opacity="0.85"/>
            <circle id="left-hand" cx="${-this.body.shoulderW/2}" cy="${this.body.upperArmLen + this.body.forearmLen + 5}"
                    r="${this.body.handLen/2}" fill="${this.colors.hand}" opacity="0.85"/>
          </g>

          <!-- 右臂组 (镜像) -->
          <g id="right-arm">
            <line id="right-upper-arm" x1="${this.body.shoulderW/2}" y1="0"
                  x2="${this.body.shoulderW/2}" y2="${this.body.upperArmLen}"
                  stroke="${this.colors.upperArm}" stroke-width="14" stroke-linecap="round" opacity="0.85"/>
            <line id="right-forearm" x1="${this.body.shoulderW/2}" y1="${this.body.upperArmLen}"
                  x2="${this.body.shoulderW/2}" y2="${this.body.upperArmLen + this.body.forearmLen}"
                  stroke="${this.colors.forearm}" stroke-width="11" stroke-linecap="round" opacity="0.85"/>
            <circle id="right-hand" cx="${this.body.shoulderW/2}" cy="${this.body.upperArmLen + this.body.forearmLen + 5}"
                    r="${this.body.handLen/2}" fill="${this.colors.hand}" opacity="0.85"/>
          </g>

          <!-- 左腿组 -->
          <g id="left-leg">
            <line id="left-thigh" x1="${-this.body.hipW/4}" y1="${this.body.torsoLen}"
                  x2="${-this.body.hipW/4}" y2="${this.body.torsoLen + this.body.thighLen}"
                  stroke="${this.colors.thigh}" stroke-width="18" stroke-linecap="round" opacity="0.85"/>
            <line id="left-shin" x1="${-this.body.hipW/4}" y1="${this.body.torsoLen + this.body.thighLen}"
                  x2="${-this.body.hipW/4}" y2="${this.body.torsoLen + this.body.thighLen + this.body.shinLen}"
                  stroke="${this.colors.shin}" stroke-width="15" stroke-linecap="round" opacity="0.85"/>
            <rect id="left-foot" x="${-this.body.hipW/4 - 8}" y="${this.body.torsoLen + this.body.thighLen + this.body.shinLen}"
                  width="16" height="${this.body.footLen}" rx="6"
                  fill="${this.colors.foot}" opacity="0.85"/>
          </g>

          <!-- 右腿组 (镜像) -->
          <g id="right-leg">
            <line id="right-thigh" x1="${this.body.hipW/4}" y1="${this.body.torsoLen}"
                  x2="${this.body.hipW/4}" y2="${this.body.torsoLen + this.body.thighLen}"
                  stroke="${this.colors.thigh}" stroke-width="18" stroke-linecap="round" opacity="0.85"/>
            <line id="right-shin" x1="${this.body.hipW/4}" y1="${this.body.torsoLen + this.body.thighLen}"
                  x2="${this.body.hipW/4}" y2="${this.body.torsoLen + this.body.thighLen + this.body.shinLen}"
                  stroke="${this.colors.shin}" stroke-width="15" stroke-linecap="round" opacity="0.85"/>
            <rect id="right-foot" x="${this.body.hipW/4 - 8}" y="${this.body.torsoLen + this.body.thighLen + this.body.shinLen}"
                  width="16" height="${this.body.footLen}" rx="6"
                  fill="${this.colors.foot}" opacity="0.85"/>
          </g>

          <!-- 关节标记点 -->
          <g id="joints" fill="${this.colors.joint}" opacity="0.8">
            <circle cx="${-this.body.shoulderW/2}" cy="0" r="5"/>     <!-- 左肩 -->
            <circle cx="${this.body.shoulderW/2}" cy="0" r="5"/>      <!-- 右肩 -->
            <circle cx="${-this.body.shoulderW/2}" cy="${this.body.upperArmLen}" r="4"/>  <!-- 左肘 -->
            <circle cx="${this.body.shoulderW/2}" cy="${this.body.upperArmLen}" r="4"/>   <!-- 右肘 -->
            <circle cx="${-this.body.hipW/4}" cy="${this.body.torsoLen}" r="5"/>          <!-- 左髋 -->
            <circle cx="${this.body.hipW/4}" cy="${this.body.torsoLen}" r="5"/>           <!-- 右髋 -->
            <circle cx="${-this.body.hipW/4}" cy="${this.body.torsoLen + this.body.thighLen}" r="4"/> <!-- 左膝 -->
            <circle cx="${this.body.hipW/4}" cy="${this.body.torsoLen + this.body.thighLen}" r="4"/>  <!-- 右膝 -->
          </g>
        </g>

        <!-- 呼吸指示器 -->
        <g id="breath-indicator" transform="translate(${this.W-60},30)">
          <circle cx="0" cy="0" r="20" fill="none" stroke="${this.colors.breathIn}" stroke-width="2" opacity="0.3"/>
          <circle id="breath-circle" cx="0" cy="0" r="4" fill="${this.colors.breathIn}">
            <animate attributeName="r" values="4;18;4" dur="4s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="1;0.3;1" dur="4s" repeatCount="indefinite"/>
          </circle>
          <text id="breath-text" x="0" y="35" text-anchor="middle" font-size="9" fill="#6b7280">呼吸</text>
        </g>

        <!-- 信息标签 -->
        <g id="info-overlay" transform="translate(10,${this.H-10})">
          <text id="phase-label" x="0" y="0" font-size="10" fill="#6b7280"></text>
        </g>
      </svg>

      <!-- 控制栏 -->
      <div class="animation-controls">
        <button id="btn-prev-phase" class="ctrl-btn" title="上一阶段">⏮</button>
        <button id="btn-play" class="ctrl-btn primary" title="播放/暂停">▶</button>
        <button id="btn-next-phase" class="ctrl-btn" title="下一阶段">⏭</button>
        <div class="progress-bar">
          <div id="animation-progress" class="progress-fill" style="width:0%"></div>
        </div>
        <span id="rep-counter" class="rep-counter">0/10</span>
        <button id="btn-speed" class="ctrl-btn speed-btn" title="速度">1×</button>
      </div>

      <!-- 阶段指示点 -->
      <div id="phase-dots" class="phase-dots"></div>
    </div>
    `;
  },

  // ═══════════════════════════════════════
  // 加载运动
  // ═══════════════════════════════════════
  async loadExercise(exerciseId) {
    try {
      const resp = await fetch(`/api/exercise/${exerciseId}`);
      if (!resp.ok) throw new Error('Exercise not found');
      this.exercise = await resp.json();
      this.state.exerciseId = exerciseId;
      this.state.currentPhase = 0;
      this.state.completedReps = 0;
      this.state.loopCount = 0;
      this._updatePhaseDots();
      this._renderPhase(0);
      this._updateInfo();
      return this.exercise;
    } catch(e) {
      console.error('Load exercise error:', e);
      return null;
    }
  },

  // ═══════════════════════════════════════
  // 渲染阶段
  // ═══════════════════════════════════════
  _renderPhase(idx) {
    if (!this.exercise) return;
    const phases = this.exercise.phases;
    if (idx >= phases.length) idx = 0;
    const phase = phases[idx];

    // 更新阶段圆点
    document.querySelectorAll('.phase-dot').forEach((d,i) => {
      d.classList.toggle('active', i === idx);
    });

    // 更新呼吸文字
    const breathText = document.getElementById('breath-text');
    if (phase.description.includes('吸气')) {
      breathText.textContent = '吸气 ↑';
      breathText.setAttribute('fill', this.colors.breathIn);
    } else if (phase.description.includes('呼气')) {
      breathText.textContent = '呼气 ↓';
      breathText.setAttribute('fill', this.colors.breathOut);
    } else {
      breathText.textContent = '自然呼吸';
      breathText.setAttribute('fill', '#6b7280');
    }

    // 更新关节高亮
    this._highlightTarget(phase);

    // 绘制ROM弧线
    this._drawROMArc(phase);

    // 根据svgKey应用动画变换
    this._applyPose(phase);

    document.getElementById('phase-label').textContent =
      `${idx+1}/${phases.length} · ${phase.description}`;
  },

  _applyPose(phase) {
    const svgKey = this.exercise.svgKey;
    const angle = phase.angle || 0;
    const rad = angle * Math.PI / 180;

    // 通用的脊柱动画变换
    const torso = document.getElementById('torso');
    const head = document.getElementById('head');
    const spine = document.getElementById('spine');

    switch(svgKey) {
      case 'spine_flexion':
        // 猫牛式: 脊柱屈伸
        if (torso) {
          torso.setAttribute('transform',
            angle > 0
              ? `rotate(${angle*0.4},0,0) skewX(${-angle*0.15})`
              : `rotate(${angle*0.3},0,0) skewX(${-angle*0.1})`);
        }
        if (head) {
          head.setAttribute('transform',
            angle > 0 ? `rotate(${angle*1.5},0,${-this.body.neckLen - this.body.headR})`
                      : `rotate(${angle*0.8},0,${-this.body.neckLen - this.body.headR})`);
        }
        break;

      case 'cervical_retraction':
        // 收下巴: 头部向后平移
        if (head) {
          head.setAttribute('transform', `translate(0,${angle})`);
        }
        break;

      case 'scapula_retraction':
        // 肩胛后缩
        const shoulderMove = angle * 1.2;
        document.getElementById('left-upper-arm')?.setAttribute('transform', `translate(${-shoulderMove},0)`);
        document.getElementById('right-upper-arm')?.setAttribute('transform', `translate(${shoulderMove},0)`);
        document.getElementById('left-forearm')?.setAttribute('transform', `translate(${-shoulderMove},0)`);
        document.getElementById('right-forearm')?.setAttribute('transform', `translate(${shoulderMove},0)`);
        document.getElementById('left-hand')?.setAttribute('transform', `translate(${-shoulderMove},0)`);
        document.getElementById('right-hand')?.setAttribute('transform', `translate(${shoulderMove},0)`);
        break;

      case 'knee_extension':
        // 坐位伸膝
        const kneeAngle = 90 - Math.abs(angle); // 0=伸直, 90=屈曲
        const kneeRad = kneeAngle * Math.PI / 180;
        // 左腿动画
        const lShin = document.getElementById('left-shin');
        const lFoot = document.getElementById('left-foot');
        if (lShin) {
          const tx = Math.sin(kneeRad) * this.body.shinLen;
          const ty = -Math.cos(kneeRad) * this.body.shinLen + this.body.shinLen;
          lShin.setAttribute('x2', -this.body.hipW/4 + tx);
          lShin.setAttribute('y2', this.body.torsoLen + this.body.thighLen - ty);
        }
        if (lFoot) {
          const tx = Math.sin(kneeRad) * (this.body.shinLen + 10);
          const ty = -Math.cos(kneeRad) * (this.body.shinLen + 10) + this.body.shinLen;
          lFoot.setAttribute('x', -this.body.hipW/4 + tx - 8);
          lFoot.setAttribute('y', this.body.torsoLen + this.body.thighLen - ty);
        }
        break;

      case 'bridge':
        // 桥式: 骨盆上抬
        if (torso) {
          torso.setAttribute('transform', `translate(0,${angle * 2}) rotate(${angle * 0.3},0,${this.body.torsoLen})`);
        }
        if (spine) {
          spine.setAttribute('transform', `rotate(${angle * 0.2},0,${this.body.torsoLen})`);
        }
        break;

      case 'clamshell':
        // 蚌式开合 — 左膝外展
        const abductAngle = Math.abs(angle) * Math.PI / 180;
        const lThigh = document.getElementById('left-thigh');
        if (lThigh) {
          lThigh.setAttribute('transform', `rotate(${-angle},${-this.body.hipW/4},${this.body.torsoLen})`);
        }
        break;

      case 'pendulum':
        // 钟摆运动
        const pendulumArm = document.getElementById('left-arm');
        if (pendulumArm) {
          pendulumArm.setAttribute('transform', `rotate(${Math.sin(Date.now()/500)*angle},${-this.body.shoulderW/2},0)`);
        }
        break;

      case 'calf_stretch':
        // 腓肠肌拉伸
        const leanAngle = angle * 0.8;
        if (torso) {
          torso.setAttribute('transform', `rotate(${leanAngle},0,${this.body.torsoLen})`);
        }
        const lLeg = document.getElementById('left-leg');
        if (lLeg) {
          lLeg.setAttribute('transform', `rotate(${-leanAngle*0.3},${-this.body.hipW/4},${this.body.torsoLen})`);
        }
        break;

      default:
        // 通用: 轻微动态呼吸动画
        if (torso) {
          const breathe = Math.sin(Date.now()/2000) * 2;
          torso.setAttribute('transform', `scale(1,${1 + breathe*0.01})`);
        }
    }
  },

  _highlightTarget(phase) {
    // 根据运动类型高亮目标肌肉区域
    const torso = document.getElementById('torso');
    const lThigh = document.getElementById('left-thigh');
    const rThigh = document.getElementById('right-thigh');
    const lUpperArm = document.getElementById('left-upper-arm');
    const rUpperArm = document.getElementById('right-upper-arm');

    // 重置所有颜色
    [torso, lThigh, rThigh, lUpperArm, rUpperArm].forEach(el => {
      if (el) el.setAttribute('opacity', '0.85');
    });

    const bp = this.exercise.bodyPart;
    const targets = {
      'spine': [torso], 'knee': [lThigh, rThigh],
      'hip': [lThigh, rThigh], 'shoulder': [lUpperArm, rUpperArm],
      'cervical': [torso], 'scapula': [lUpperArm, rUpperArm],
      'ankle': [lThigh, rThigh],
    };

    (targets[bp] || []).forEach(el => {
      if (el) {
        el.setAttribute('opacity', '1');
        el.setAttribute('stroke', this.colors.targetMuscle);
        el.setAttribute('stroke-width', el.getAttribute('stroke-width')?.replace('18','20').replace('14','16') || '20');
      }
    });
  },

  _drawROMArc(phase) {
    const arcsGroup = document.getElementById('rom-arcs');
    if (!arcsGroup) return;
    arcsGroup.innerHTML = '';

    const angle = Math.abs(phase.angle || 0);
    if (angle < 5) return;

    const cx = this.CX, cy = this.CY;
    const r = 40 + angle * 2;
    const startAngle = -90 - angle/2;
    const endAngle = -90 + angle/2;

    const x1 = cx + r * Math.cos(startAngle * Math.PI/180);
    const y1 = cy + this.body.torsoLen + r * Math.sin(startAngle * Math.PI/180);
    const x2 = cx + r * Math.cos(endAngle * Math.PI/180);
    const y2 = cy + this.body.torsoLen + r * Math.sin(endAngle * Math.PI/180);

    const arc = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arc.setAttribute('d', `M${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2}`);
    arc.setAttribute('fill', 'none');
    arc.setAttribute('stroke', this.colors.romArc);
    arc.setAttribute('stroke-width', '3');
    arc.setAttribute('stroke-dasharray', '6,3');
    arc.setAttribute('opacity', '0.6');

    // 角度标注
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', cx + r + 8);
    text.setAttribute('y', cy + this.body.torsoLen);
    text.setAttribute('font-size', '11');
    text.setAttribute('fill', this.colors.romArc);
    text.setAttribute('font-weight', '600');
    text.textContent = `${Math.round(angle)}°`;

    arcsGroup.appendChild(arc);
    arcsGroup.appendChild(text);
  },

  _drawGrid() {
    const grid = document.getElementById('grid-group');
    if (!grid) return;
    let html = '';
    // 水平线
    for (let y = 50; y < this.H - 30; y += 40) {
      html += `<line x1="20" y1="${y}" x2="${this.W-20}" y2="${y}" stroke="${this.colors.gridLine}" stroke-width="0.5" opacity="0.3"/>`;
    }
    // 垂直线
    for (let x = 40; x < this.W - 30; x += 40) {
      html += `<line x1="${x}" y1="20" x2="${x}" y2="${this.H-30}" stroke="${this.colors.gridLine}" stroke-width="0.5" opacity="0.3"/>`;
    }
    grid.innerHTML = html;
  },

  // ═══════════════════════════════════════
  // 播放控制
  // ═══════════════════════════════════════
  play() {
    if (!this.exercise) return;
    this.state.isPlaying = true;
    document.getElementById('btn-play').textContent = '⏸';
    this._animateLoop();
  },

  pause() {
    this.state.isPlaying = false;
    document.getElementById('btn-play').textContent = '▶';
    if (this.timer) clearTimeout(this.timer);
  },

  toggle() {
    this.state.isPlaying ? this.pause() : this.play();
  },

  _animateLoop() {
    if (!this.state.isPlaying || !this.exercise) return;

    const phases = this.exercise.phases;
    const phase = phases[this.state.currentPhase];
    const duration = (phase.hold || 2) * 1000 / this.state.speed;

    this._renderPhase(this.state.currentPhase);

    // 更新进度条
    const totalPhases = phases.length;
    const progress = ((this.state.currentPhase + this.state.loopCount % 1) / totalPhases * 100);
    document.getElementById('animation-progress').style.width = `${progress}%`;

    this.timer = setTimeout(() => {
      this.state.currentPhase++;
      if (this.state.currentPhase >= totalPhases) {
        this.state.currentPhase = 0;
        this.state.completedReps++;
        document.getElementById('rep-counter').textContent =
          `${this.state.completedReps}/${this.state.targetReps}`;

        if (this.state.completedReps >= this.state.targetReps) {
          this.pause();
          this.state.completedReps = 0;
          return;
        }
      }
      this._animateLoop();
    }, duration);
  },

  nextPhase() {
    if (!this.exercise) return;
    this.state.currentPhase = (this.state.currentPhase + 1) % this.exercise.phases.length;
    this._renderPhase(this.state.currentPhase);
  },

  prevPhase() {
    if (!this.exercise) return;
    this.state.currentPhase = (this.state.currentPhase - 1 + this.exercise.phases.length) % this.exercise.phases.length;
    this._renderPhase(this.state.currentPhase);
  },

  toggleSpeed() {
    const speeds = [0.5, 1.0, 1.5, 2.0];
    const idx = speeds.indexOf(this.state.speed);
    this.state.speed = speeds[(idx + 1) % speeds.length];
    document.getElementById('btn-speed').textContent = `${this.state.speed}×`;
  },

  _updatePhaseDots() {
    if (!this.exercise) return;
    const dots = document.getElementById('phase-dots');
    if (!dots) return;
    dots.innerHTML = this.exercise.phases.map((_, i) =>
      `<span class="phase-dot${i === 0 ? ' active' : ''}" data-idx="${i}"></span>`
    ).join('');
    // 点击圆点跳转
    dots.querySelectorAll('.phase-dot').forEach(d => {
      d.addEventListener('click', () => {
        this.state.currentPhase = parseInt(d.dataset.idx);
        this._renderPhase(this.state.currentPhase);
      });
    });
  },

  _updateInfo() {
    if (!this.exercise) return;
    const info = document.getElementById('info-overlay');
    if (!info) return;
  },

  _bindControls() {
    document.getElementById('btn-play')?.addEventListener('click', () => this.toggle());
    document.getElementById('btn-prev-phase')?.addEventListener('click', () => this.prevPhase());
    document.getElementById('btn-next-phase')?.addEventListener('click', () => this.nextPhase());
    document.getElementById('btn-speed')?.addEventListener('click', () => this.toggleSpeed());

    // 键盘控制
    document.addEventListener('keydown', (e) => {
      if (e.key === ' ') { e.preventDefault(); this.toggle(); }
      if (e.key === 'ArrowRight') this.nextPhase();
      if (e.key === 'ArrowLeft') this.prevPhase();
    });
  },

  // ═══════════════════════════════════════
  // 公共API
  // ═══════════════════════════════════════
  reset() {
    this.pause();
    this.state.currentPhase = 0;
    this.state.completedReps = 0;
    this.state.loopCount = 0;
    document.getElementById('animation-progress').style.width = '0%';
    document.getElementById('rep-counter').textContent = '0/10';
    if (this.exercise) this._renderPhase(0);
  },
};
