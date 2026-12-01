/**
 * ==============================================================================
 * RASTREMEYTAL — SISTEMA INTELIGENTE DE VIDEOMONITORAMENTO & CONTROLE INDUSTRIAL
 * Caldeiraria 4.0 & Rastreabilidade de Peças Metálicas
 *
 * Equipe: Jacira Santos, Thalita Soares, Priscila Souza, Jhonata Oliveira, Juliano Ramos
 * Coordenação / Orientador: Prof. Anderson Batista
 * ==============================================================================
 */

(function () {
    'use strict';

    // ==========================================================================
    // 1. ESTADO GLOBAL DA APLICAÇÃO (STATE MANAGEMENT)
    // ==========================================================================
    const state = {
        soundEnabled: true,
        audioCtx: null,
        activeSectorId: 1, // 1: Corte, 2: Conformação/Solda, 3: Qualidade
        webcamActive: false,
        webcamStream: null,
        hudOverlaysVisible: true,
        mgmtAuthenticated: false,

        // Especificações e Tolerâncias Técnicas das Peças Metálicas
        specifications: {
            eixo: { name: 'Eixo Cônico Calandrado Ø45mm (Ref: TSEA-EX45)', nominalDia: 45.00, tolDia: 0.15, nominalLen: 150.00, tolLen: 0.50 },
            flange: { name: 'Flange Hidráulica de Transformador Ø120mm (Ref: TSEA-FL120)', nominalDia: 120.00, tolDia: 0.20, nominalLen: 35.00, tolLen: 0.30 },
            barramento: { name: 'Barramento Metálico Condutor Ø80mm (Ref: TSEA-BM80)', nominalDia: 80.00, tolDia: 0.15, nominalLen: 220.00, tolLen: 0.60 },
            pino: { name: 'Pino Guia Estrutural de Fixação Ø25mm (Ref: TSEA-PN25)', nominalDia: 25.00, tolDia: 0.10, nominalLen: 80.00, tolLen: 0.25 }
        },

        // Status Individual de Cada um dos 3 Postos / Setores
        sectors: {
            1: {
                id: 1,
                name: 'Setor 1: Corte & Calandragem',
                camId: 'CAM-01',
                unlocked: false,
                status: 'AGUARDANDO REGISTRO',
                operator: null,
                pieceType: 'eixo',
                lote: 'LOT-RASTRE-2026-B1',
                serial: 'SN-RM-984201',
                startTime: null,
                startTimeMs: null,
                elapsedSeconds: 0,
                timerInterval: null,
                measuredDia: 45.02,
                measuredLen: 150.1,
                deviation: 0.02,
                isConform: true
            },
            2: {
                id: 2,
                name: 'Setor 2: Conformação & Solda/Furação',
                camId: 'CAM-02',
                unlocked: false,
                status: 'AGUARDANDO REGISTRO',
                operator: null,
                pieceType: 'flange',
                lote: 'LOT-RASTRE-2026-B1',
                serial: 'SN-RM-984200',
                startTime: null,
                startTimeMs: null,
                elapsedSeconds: 0,
                timerInterval: null,
                measuredDia: 12.03,
                measuredLen: 35.02,
                deviation: 0.03,
                isConform: true
            },
            3: {
                id: 3,
                name: 'Setor 3: Acabamento & Controle de Qualidade',
                camId: 'CAM-03',
                unlocked: false,
                status: 'AGUARDANDO REGISTRO',
                operator: null,
                pieceType: 'barramento',
                lote: 'LOT-RASTRE-2026-B1',
                serial: 'SN-RM-984199',
                startTime: null,
                startTimeMs: null,
                elapsedSeconds: 0,
                timerInterval: null,
                measuredDia: 80.01,
                measuredLen: 220.00,
                deviation: 0.01,
                isConform: true
            }
        },

        // Base de Operadores Credenciados
        operators: [
            { matricula: 'OP-1001', nome: 'Jacira Santos', cargo: 'Operadora Especialista de Caldeiraria' },
            { matricula: 'OP-1002', nome: 'Thalita Soares', cargo: 'Operadora de Conformação & Corte' },
            { matricula: 'OP-1003', nome: 'Priscila Souza', cargo: 'Inspetora de Qualidade e Metrologia' },
            { matricula: 'OP-1004', nome: 'Jhonata Oliveira', cargo: 'Operador CNC e Calandragem' },
            { matricula: 'OP-1005', nome: 'Juliano Ramos', cargo: 'Operador de Soldagem Automatizada' }
        ],

        // Histórico de Rastreabilidade Ponta a Ponta
        traceabilityLogs: [
            {
                serial: 'SN-RM-984198',
                piece: 'Eixo Cônico Calandrado Ø45mm',
                lote: 'LOT-RASTRE-2026-A9',
                sector: 'Setor 1 — Corte & Calandragem',
                operator: 'Jacira Santos (OP-1001)',
                start: '07:30:15',
                end: '07:31:22',
                cycle: '01m 07s',
                measured: 'Ø 45.02 mm / 15.01 cm',
                status: 'CONFORME'
            },
            {
                serial: 'SN-RM-984198',
                piece: 'Eixo Cônico Calandrado Ø45mm',
                lote: 'LOT-RASTRE-2026-A9',
                sector: 'Setor 2 — Conformação & Solda',
                operator: 'Thalita Soares (OP-1002)',
                start: '07:32:00',
                end: '07:33:14',
                cycle: '01m 14s',
                measured: 'Ø 12.02 mm / 3.50 cm',
                status: 'CONFORME'
            },
            {
                serial: 'SN-RM-984198',
                piece: 'Eixo Cônico Calandrado Ø45mm',
                lote: 'LOT-RASTRE-2026-A9',
                sector: 'Setor 3 — Controle de Qualidade',
                operator: 'Priscila Souza (OP-1003)',
                start: '07:34:10',
                end: '07:35:05',
                cycle: '00m 55s',
                measured: 'Ø 45.01 mm / 150.0 mm',
                status: 'APROVADO EXPEDIÇÃO'
            }
        ]
    };

    // ==========================================================================
    // 2. SÍNTESE DE ÁUDIO INDUSTRIAL (WEB AUDIO API NATIVA)
    // ==========================================================================
    function initAudio() {
        if (!state.audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                state.audioCtx = new AudioContext();
            }
        }
        if (state.audioCtx && state.audioCtx.state === 'suspended') {
            state.audioCtx.resume();
        }
    }

    function playSound(type) {
        if (!state.soundEnabled) return;
        try {
            initAudio();
            if (!state.audioCtx) return;

            const now = state.audioCtx.currentTime;
            const osc = state.audioCtx.createOscillator();
            const gain = state.audioCtx.createGain();

            osc.connect(gain);
            gain.connect(state.audioCtx.destination);

            if (type === 'beep') {
                // Bipe curto de leitura RFID
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1046.5, now); // C6
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
            } else if (type === 'unlock') {
                // Acorde Poka-Yoke de desbloqueio
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(523.25, now); // C5
                osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
                osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                osc.start(now);
                osc.stop(now + 0.28);
            } else if (type === 'finish') {
                // Acorde harmônico de finalização e envio de setor
                osc.type = 'sine';
                osc.frequency.setValueAtTime(659.25, now); // E5
                osc.frequency.setValueAtTime(880.00, now + 0.12); // A5
                gain.gain.setValueAtTime(0.16, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
                osc.start(now);
                osc.stop(now + 0.38);
            } else if (type === 'alarm') {
                // Sirene de não conformidade metrológica
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(480, now);
                osc.frequency.linearRampToValueAtTime(320, now + 0.25);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
                osc.start(now);
                osc.stop(now + 0.32);
            }
        } catch (e) {
            console.warn('Efeito sonoro indisponível:', e);
        }
    }

    // ==========================================================================
    // 3. RELÓGIO GLOBAL & AUXILIARES DE FORMATAÇÃO
    // ==========================================================================
    function updateClock() {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        const clockEl = document.getElementById('systemClock');
        if (clockEl) clockEl.textContent = `${hh}:${mm}:${ss}`;
    }

    function getTimestamp() {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    }

    function formatSeconds(totalSec) {
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    // ==========================================================================
    // 4. NAVEGAÇÃO ENTRE OS MÓDULOS INDUSTRIAIS
    // ==========================================================================
    function initNavigation() {
        const tabs = document.querySelectorAll('.nav-tab');
        const modules = document.querySelectorAll('.content-module');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                modules.forEach(m => m.classList.remove('active'));

                tab.classList.add('active');
                const targetId = tab.getAttribute('data-target');
                const targetModule = document.getElementById(targetId);
                if (targetModule) {
                    targetModule.classList.add('active');
                    playSound('beep');
                }
            });
        });
    }

    // ==========================================================================
    // 5. MÓDULO 1: IHM TABLET DO OPERADOR (LÓGICA POKA-YOKE)
    // ==========================================================================
    function switchIHMSector(sectorId) {
        state.activeSectorId = sectorId;

        // Atualiza abas do seletor
        document.querySelectorAll('.sector-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.getAttribute('data-sector')) === sectorId);
        });

        // Atualiza badge de navegação
        const navBadge = document.getElementById('ihmActiveSectorBadge');
        if (navBadge) navBadge.textContent = `Setor ${sectorId}`;

        // Sincroniza formulário com o setor selecionado
        const sector = state.sectors[sectorId];
        const pieceSelect = document.getElementById('pieceTypeSelect');
        const lotInput = document.getElementById('lotNumber');
        const serialInput = document.getElementById('serialNumber');
        const opSelect = document.getElementById('operatorSelect');
        const matInput = document.getElementById('operatorMatricula');

        if (pieceSelect) pieceSelect.value = sector.pieceType;
        if (lotInput) lotInput.value = sector.lote;
        if (serialInput) serialInput.value = sector.serial;

        if (sector.operator) {
            if (opSelect) opSelect.value = sector.operator.matricula;
            if (matInput) matInput.value = sector.operator.matricula;
        } else {
            if (opSelect) opSelect.value = '';
            if (matInput) matInput.value = '';
        }

        updateIHMVisualState();
        playSound('beep');
    }

    function updateIHMVisualState() {
        const sector = state.sectors[state.activeSectorId];
        const lockBadge = document.getElementById('ihmLockBadge');
        const processBadge = document.getElementById('processStatusBadge');
        const btnStart = document.getElementById('btnStartProcess');
        const btnFinish = document.getElementById('btnFinishSector');
        const timerDigits = document.getElementById('ihmTimerDigits');
        const timerSubtext = document.getElementById('ihmTimerSubtext');
        const checkRfid = document.getElementById('checkRfid');
        const checkCam = document.getElementById('checkCam');
        const checkTol = document.getElementById('checkTol');

        // Status de Travamento Poka-Yoke
        if (sector.unlocked) {
            lockBadge.textContent = '🔓 MÁQUINA DESBLOQUEADA';
            lockBadge.className = 'badge-lock unlocked';
            if (checkRfid) {
                checkRfid.innerHTML = '<span>✅</span> Operador Credenciado';
                checkRfid.classList.add('active');
            }
            if (checkCam) {
                checkCam.innerHTML = '<span>✅</span> Câmera Inteligente Alinhada';
                checkCam.classList.add('active');
            }
            if (checkTol) {
                checkTol.innerHTML = '<span>✅</span> Tolerância Geométrica Validada';
                checkTol.classList.add('active');
            }
        } else {
            lockBadge.textContent = '🔒 MÁQUINA BLOQUEADA';
            lockBadge.className = 'badge-lock';
            if (checkRfid) {
                checkRfid.innerHTML = '<span>❌</span> Operador Credenciado';
                checkRfid.classList.remove('active');
            }
            if (checkCam) {
                checkCam.innerHTML = '<span>❌</span> Câmera Inteligente Alinhada';
                checkCam.classList.remove('active');
            }
            if (checkTol) {
                checkTol.innerHTML = '<span>❌</span> Tolerância Geométrica Validada';
                checkTol.classList.remove('active');
            }
        }

        // Status do Processo
        processBadge.textContent = sector.status;
        if (sector.status === 'EM OPERAÇÃO') {
            processBadge.className = 'badge-lock unlocked';
            btnStart.disabled = true;
            btnFinish.disabled = false;
        } else if (sector.unlocked) {
            processBadge.className = 'badge-lock';
            btnStart.disabled = false;
            btnFinish.disabled = true;
        } else {
            processBadge.className = 'badge-lock';
            btnStart.disabled = true;
            btnFinish.disabled = true;
        }

        // Cronômetro
        timerDigits.textContent = formatSeconds(sector.elapsedSeconds);
        timerSubtext.textContent = sector.startTime ? `Início do Posto: ${sector.startTime}` : 'Horário de Início do Posto: --:--:--';

        // Telemetria instantânea
        const teleDia = document.getElementById('ihmTeleDia');
        const teleLen = document.getElementById('ihmTeleLen');
        const teleDev = document.getElementById('ihmTeleDev');
        if (teleDia) teleDia.textContent = `${sector.measuredDia.toFixed(2)} mm`;
        if (teleLen) teleLen.textContent = `${(sector.measuredLen / 10).toFixed(2)} cm`;
        if (teleDev) teleDev.textContent = `${sector.deviation >= 0 ? '+' : ''}${sector.deviation.toFixed(2)} mm`;
    }

    function initIHMModule() {
        // Seletores de setor
        document.querySelectorAll('.sector-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sId = parseInt(btn.getAttribute('data-sector'));
                switchIHMSector(sId);
            });
        });

        // Seleção de operador
        const opSelect = document.getElementById('operatorSelect');
        const matInput = document.getElementById('operatorMatricula');
        if (opSelect && matInput) {
            opSelect.addEventListener('change', () => {
                matInput.value = opSelect.value;
                const opName = opSelect.options[opSelect.selectedIndex]?.getAttribute('data-name');
                if (opName) {
                    const certName = document.getElementById('certStudentName');
                    if (certName) certName.textContent = opName;
                }
            });
        }

        // Simulação de Crachá RFID
        const btnRfid = document.getElementById('btnRfidSim');
        if (btnRfid) {
            btnRfid.addEventListener('click', () => {
                const sampleOps = state.operators;
                const picked = sampleOps[Math.floor(Math.random() * sampleOps.length)];
                if (opSelect) opSelect.value = picked.matricula;
                if (matInput) matInput.value = picked.matricula;
                playSound('beep');
                addSupervisorLog(`⚡ Crachá RFID lido no Setor ${state.activeSectorId}: ${picked.nome} (${picked.matricula}).`);
            });
        }

        // Gerar Novo Serial
        const btnNewSerial = document.getElementById('btnNewSerial');
        const serialInput = document.getElementById('serialNumber');
        if (btnNewSerial && serialInput) {
            btnNewSerial.addEventListener('click', () => {
                const nextNum = Math.floor(100000 + Math.random() * 900000);
                serialInput.value = `SN-RM-${nextNum}`;
                playSound('beep');
            });
        }

        // Desbloquear Máquina Poka-Yoke
        const btnUnlock = document.getElementById('btnUnlockMachine');
        if (btnUnlock) {
            btnUnlock.addEventListener('click', () => {
                const opVal = opSelect ? opSelect.value : '';
                if (!opVal) {
                    alert('⚠️ AVISO POKA-YOKE: Selecione um operador credenciado para liberar a máquina.');
                    playSound('alarm');
                    return;
                }

                const sector = state.sectors[state.activeSectorId];
                const selectedOpt = opSelect.options[opSelect.selectedIndex];
                sector.operator = {
                    matricula: opVal,
                    nome: selectedOpt.getAttribute('data-name')
                };
                sector.pieceType = document.getElementById('pieceTypeSelect').value;
                sector.lote = document.getElementById('lotNumber').value;
                sector.serial = document.getElementById('serialNumber').value;
                sector.unlocked = true;
                sector.status = 'DESBLOQUEADA (PRONTA)';

                updateIHMVisualState();
                playSound('unlock');
                addSupervisorLog(`🔓 Posto ${sector.id} desbloqueado por ${sector.operator.nome} para a peça ${sector.serial}.`);
                updateSupervisorModule();
            });
        }

        // Iniciar Processamento
        const btnStart = document.getElementById('btnStartProcess');
        if (btnStart) {
            btnStart.addEventListener('click', () => {
                const sector = state.sectors[state.activeSectorId];
                if (!sector.unlocked) return;

                sector.status = 'EM OPERAÇÃO';
                sector.startTime = getTimestamp();
                sector.startTimeMs = Date.now();
                sector.elapsedSeconds = 0;

                if (sector.timerInterval) clearInterval(sector.timerInterval);
                sector.timerInterval = setInterval(() => {
                    sector.elapsedSeconds++;
                    const timerDigits = document.getElementById('ihmTimerDigits');
                    if (timerDigits && state.activeSectorId === sector.id) {
                        timerDigits.textContent = formatSeconds(sector.elapsedSeconds);
                    }
                    updateSupervisorProgress(sector.id, sector.elapsedSeconds);
                }, 1000);

                updateIHMVisualState();
                playSound('beep');
                addSupervisorLog(`▶️ Processamento INICIADO no Posto ${sector.id} às ${sector.startTime} na peça ${sector.serial}.`);
                updateSupervisorModule();
            });
        }

        // Finalizar Processo & Enviar ao Próximo Setor
        const btnFinish = document.getElementById('btnFinishSector');
        if (btnFinish) {
            btnFinish.addEventListener('click', () => {
                const sector = state.sectors[state.activeSectorId];
                if (sector.status !== 'EM OPERAÇÃO') return;

                const finishTime = getTimestamp();
                const cycleText = formatSeconds(sector.elapsedSeconds);
                clearInterval(sector.timerInterval);

                // Registra na Rastreabilidade Ponta a Ponta
                const spec = state.specifications[sector.pieceType] || { name: sector.pieceType };
                const newLog = {
                    serial: sector.serial,
                    piece: spec.name,
                    lote: sector.lote,
                    sector: sector.name,
                    operator: `${sector.operator.nome} (${sector.operator.matricula})`,
                    start: sector.startTime,
                    end: finishTime,
                    cycle: cycleText,
                    measured: `Ø ${sector.measuredDia.toFixed(2)} mm / ${(sector.measuredLen / 10).toFixed(2)} cm`,
                    status: sector.isConform ? 'CONFORME' : 'NÃO CONFORME'
                };

                state.traceabilityLogs.unshift(newLog);
                renderTraceabilityTable();

                playSound('finish');
                addSupervisorLog(`🏁 Posto ${sector.id} CONCLUÍDO por ${sector.operator.nome} às ${finishTime} (Ciclo: ${cycleText}). Peça ${sector.serial} transferida ao próximo setor.`);

                // Transição Poka-Yoke: Reinicia o setor e avança
                sector.status = 'CONCLUÍDO (ENTREGUE)';
                sector.unlocked = false;
                updateIHMVisualState();
                updateSupervisorModule();

                // Se houver próximo setor, convida à transição
                if (sector.id < 3) {
                    const nextId = sector.id + 1;
                    state.sectors[nextId].serial = sector.serial;
                    state.sectors[nextId].lote = sector.lote;
                    state.sectors[nextId].pieceType = sector.pieceType;
                    setTimeout(() => {
                        switchIHMSector(nextId);
                    }, 600);
                }
            });
        }
    }

    // ==========================================================================
    // 6. MÓDULO 2: VIDEOMONITORAMENTO (3 CÂMERAS INTELIGENTES COM CANVAS 60 FPS)
    // ==========================================================================
    let animFrameId = null;
    let scanAngle = 0;

    function renderSimulatorCameras() {
        scanAngle += 0.03;

        // Câmera 1: Setor 1 (Corte & Calandragem de Eixo Metálico)
        const c1 = document.getElementById('canvasCam1');
        if (c1) {
            const ctx1 = c1.getContext('2d');
            const w = c1.width;
            const h = c1.height;

            ctx1.fillStyle = '#060a12';
            ctx1.fillRect(0, 0, w, h);

            // Grade métrica de fundo
            ctx1.strokeStyle = 'rgba(0, 210, 255, 0.08)';
            ctx1.lineWidth = 1;
            for (let x = 0; x < w; x += 30) {
                ctx1.beginPath();
                ctx1.moveTo(x, 0);
                ctx1.lineTo(x, h);
                ctx1.stroke();
            }
            for (let y = 0; y < h; y += 30) {
                ctx1.beginPath();
                ctx1.moveTo(0, y);
                ctx1.lineTo(w, y);
                ctx1.stroke();
            }

            // Peça Metálica (Eixo Cônico Girando)
            const cx = w / 2;
            const cy = h / 2;
            const radius = 60 + Math.sin(scanAngle * 2) * 2;

            const grad1 = ctx1.createLinearGradient(cx - radius, cy - 40, cx + radius, cy + 40);
            grad1.addColorStop(0, '#334155');
            grad1.addColorStop(0.5, '#94a3b8');
            grad1.addColorStop(1, '#1e293b');

            ctx1.fillStyle = grad1;
            ctx1.beginPath();
            ctx1.ellipse(cx, cy, radius, radius * 0.75, 0, 0, Math.PI * 2);
            ctx1.fill();
            ctx1.strokeStyle = '#00d2ff';
            ctx1.lineWidth = 2;
            ctx1.stroke();

            // Linha laser de varredura
            const laserY = cy - 70 + (Math.sin(scanAngle) + 1) * 70;
            ctx1.strokeStyle = '#ff1744';
            ctx1.lineWidth = 2;
            ctx1.beginPath();
            ctx1.moveTo(cx - 100, laserY);
            ctx1.lineTo(cx + 100, laserY);
            ctx1.stroke();

            // Cotas e Marcações Metrológicas em Tempo Real
            ctx1.fillStyle = '#00e676';
            ctx1.font = '12px "JetBrains Mono"';
            ctx1.fillText(`Ø 45.02 mm (±0.15)`, cx - 55, cy + radius * 0.75 + 24);
        }

        // Câmera 2: Setor 2 (Furação CNC & Solda Automatizada)
        const c2 = document.getElementById('canvasCam2');
        if (c2) {
            const ctx2 = c2.getContext('2d');
            const w = c2.width;
            const h = c2.height;

            ctx2.fillStyle = '#060a12';
            ctx2.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;

            // Filtro óptico térmico
            const thermalGrad = ctx2.createRadialGradient(cx, cy, 10, cx, cy, 120);
            thermalGrad.addColorStop(0, 'rgba(255, 179, 0, 0.25)');
            thermalGrad.addColorStop(0.6, 'rgba(0, 210, 255, 0.1)');
            thermalGrad.addColorStop(1, 'transparent');
            ctx2.fillStyle = thermalGrad;
            ctx2.fillRect(0, 0, w, h);

            // Flange com furos usinados
            ctx2.strokeStyle = '#64748b';
            ctx2.lineWidth = 3;
            ctx2.beginPath();
            ctx2.arc(cx, cy, 80, 0, Math.PI * 2);
            ctx2.stroke();

            // 4 Furos usinados com mira
            for (let i = 0; i < 4; i++) {
                const ang = (Math.PI / 2) * i + scanAngle * 0.2;
                const fx = cx + Math.cos(ang) * 50;
                const fy = cy + Math.sin(ang) * 50;

                ctx2.fillStyle = '#0a0d14';
                ctx2.beginPath();
                ctx2.arc(fx, fy, 10, 0, Math.PI * 2);
                ctx2.fill();
                ctx2.strokeStyle = '#00d2ff';
                ctx2.lineWidth = 1.5;
                ctx2.stroke();

                // Cruz do furo
                ctx2.beginPath();
                ctx2.moveTo(fx - 14, fy);
                ctx2.lineTo(fx + 14, fy);
                ctx2.moveTo(fx, fy - 14);
                ctx2.lineTo(fx, fy + 14);
                ctx2.stroke();
            }

            ctx2.fillStyle = '#00e676';
            ctx2.font = '12px "JetBrains Mono"';
            ctx2.fillText(`4x Furos Ø 12.03 mm`, cx - 60, h - 20);
        }

        // Câmera 3: Setor 3 (Acabamento & Metrologia Dimensional Final)
        const c3 = document.getElementById('canvasCam3');
        if (c3) {
            const ctx3 = c3.getContext('2d');
            const w = c3.width;
            const h = c3.height;

            ctx3.fillStyle = '#060a12';
            ctx3.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;

            // Barramento Metálico usinado
            ctx3.fillStyle = '#475569';
            ctx3.fillRect(cx - 120, cy - 35, 240, 70);
            ctx3.strokeStyle = '#00d2ff';
            ctx3.lineWidth = 2;
            ctx3.strokeRect(cx - 120, cy - 35, 240, 70);

            // Linhas de laser 3D refletidas
            ctx3.strokeStyle = 'rgba(0, 230, 118, 0.4)';
            for (let i = -100; i <= 100; i += 20) {
                const lx = cx + i + Math.sin(scanAngle + i * 0.05) * 5;
                ctx3.beginPath();
                ctx3.moveTo(lx, cy - 35);
                ctx3.lineTo(lx, cy + 35);
                ctx3.stroke();
            }

            // Régua de medição milimétrica
            ctx3.strokeStyle = '#ffb300';
            ctx3.lineWidth = 1;
            ctx3.beginPath();
            ctx3.moveTo(cx - 120, cy + 45);
            ctx3.lineTo(cx + 120, cy + 45);
            ctx3.stroke();

            for (let tick = -120; tick <= 120; tick += 20) {
                ctx3.beginPath();
                ctx3.moveTo(cx + tick, cy + 45);
                ctx3.lineTo(cx + tick, cy + 53);
                ctx3.stroke();
            }

            ctx3.fillStyle = '#00e676';
            ctx3.font = '12px "JetBrains Mono"';
            ctx3.fillText(`Comprimento: 220.00 mm (22.00 cm)`, cx - 110, cy + 68);
        }

        animFrameId = requestAnimationFrame(renderSimulatorCameras);
    }

    function toggleWebcam() {
        const videoEls = [
            document.getElementById('webcamVideo1'),
            document.getElementById('webcamVideo2'),
            document.getElementById('webcamVideo3')
        ];
        const canvasEls = [
            document.getElementById('canvasCam1'),
            document.getElementById('canvasCam2'),
            document.getElementById('canvasCam3')
        ];
        const btn = document.getElementById('btnToggleRealCam');

        if (!state.webcamActive) {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
                    .then(stream => {
                        state.webcamStream = stream;
                        state.webcamActive = true;
                        videoEls.forEach(v => {
                            if (v) {
                                v.srcObject = stream;
                                v.style.display = 'block';
                            }
                        });
                        canvasEls.forEach(c => { if (c) c.style.display = 'none'; });
                        if (btn) btn.textContent = '🖥️ Alternar para Simulador 4.0';
                        playSound('beep');
                        addSupervisorLog('📹 Modo de Câmera alterado para Webcam Real do Computador.');
                    })
                    .catch(err => {
                        alert('Não foi possível acessar a webcam: ' + err.message + '\nContinuando com o Simulador Industrial 4.0 Fotorealista.');
                    });
            }
        } else {
            if (state.webcamStream) {
                state.webcamStream.getTracks().forEach(t => t.stop());
                state.webcamStream = null;
            }
            state.webcamActive = false;
            videoEls.forEach(v => { if (v) v.style.display = 'none'; });
            canvasEls.forEach(c => { if (c) c.style.display = 'block'; });
            if (btn) btn.textContent = '📷 Alternar para Webcam Real';
            playSound('beep');
            addSupervisorLog('📹 Modo de Câmera alterado para Simulador Fotorealista 4.0.');
        }
    }

    function triggerDefectSimulation() {
        const card1 = document.getElementById('camCard1');
        const badge1 = document.getElementById('cam1Badge');
        const devVal = document.getElementById('cam1DevVal');

        if (card1 && badge1) {
            card1.classList.add('defect-alert');
            badge1.textContent = 'ALERTA: NÃO CONFORME (+0.48 mm)';
            badge1.className = 'feed-result-badge non-conform';
            if (devVal) devVal.textContent = '+0.48 mm';

            playSound('alarm');
            addSupervisorLog('🚨 ALERTA METROLÓGICO: Câmera CAM-01 detectou peça FORA DA TOLERÂNCIA (+0.48 mm acima do limite permitido de ±0.15 mm).');

            setTimeout(() => {
                card1.classList.remove('defect-alert');
                badge1.textContent = 'CONFORME (±0.15 mm)';
                badge1.className = 'feed-result-badge conform';
                if (devVal) devVal.textContent = '+0.02 mm';
                addSupervisorLog('✅ Câmera CAM-01 normalizada após calibração.');
            }, 6000);
        }
    }

    function initVisionModule() {
        renderSimulatorCameras();

        const btnCam = document.getElementById('btnToggleRealCam');
        if (btnCam) btnCam.addEventListener('click', toggleWebcam);

        const btnDefect = document.getElementById('btnSimulateDefect');
        if (btnDefect) btnDefect.addEventListener('click', triggerDefectSimulation);

        const btnHud = document.getElementById('btnToggleHud');
        if (btnHud) {
            btnHud.addEventListener('click', () => {
                state.hudOverlaysVisible = !state.hudOverlaysVisible;
                document.querySelectorAll('.hud-overlay').forEach(el => {
                    el.style.display = state.hudOverlaysVisible ? 'flex' : 'none';
                });
                playSound('beep');
            });
        }
    }

    // ==========================================================================
    // 7. MÓDULO 3: MONITORES DA FÁBRICA & SUPERVISÃO EM TEMPO REAL
    // ==========================================================================
    function addSupervisorLog(message) {
        const logBox = document.getElementById('supervisorEventsLog');
        if (!logBox) return;

        const entry = document.createElement('div');
        entry.className = message.includes('🚨') || message.includes('⚠️') ? 'event-entry alert' : 'event-entry';
        entry.innerHTML = `
            <span class="event-time">[${getTimestamp()}]</span>
            <span class="event-desc">${message}</span>
        `;
        logBox.prepend(entry);
    }

    function updateSupervisorProgress(sectorId, elapsedSec) {
        const fill = document.getElementById(`stationProgressFill${sectorId}`);
        const pctEl = document.getElementById(`stationProgressPct${sectorId}`);
        if (fill && pctEl) {
            const targetSec = 70; // 70s tempo padrão
            const pct = Math.min(100, Math.round((elapsedSec / targetSec) * 100));
            fill.style.width = `${pct}%`;
            pctEl.textContent = `${pct}%`;
        }
    }

    function updateSupervisorModule() {
        for (let i = 1; i <= 3; i++) {
            const sec = state.sectors[i];
            const nameEl = document.getElementById(`stationOpName${i}`);
            const matEl = document.getElementById(`stationOpMat${i}`);
            const serialEl = document.getElementById(`stationSerial${i}`);
            const startEl = document.getElementById(`stationStart${i}`);
            const badgeEl = document.getElementById(`stationBadge${i}`);
            const avatarEl = document.getElementById(`stationAvatar${i}`);

            if (nameEl && sec.operator) nameEl.textContent = sec.operator.nome;
            if (matEl && sec.operator) matEl.textContent = `Matrícula: ${sec.operator.matricula}`;
            if (serialEl) serialEl.textContent = `${sec.serial} / ${sec.lote}`;
            if (startEl) startEl.textContent = sec.startTime || '--:--:--';
            if (badgeEl) {
                badgeEl.textContent = sec.status;
                badgeEl.className = sec.status === 'EM OPERAÇÃO' ? 'badge-lock unlocked' : 'badge-lock';
            }
            if (avatarEl && sec.operator) {
                const parts = sec.operator.nome.split(' ');
                avatarEl.textContent = parts[0][0] + (parts[1] ? parts[1][0] : '');
            }
        }
    }

    // ==========================================================================
    // 8. MÓDULO 4: PORTAL DE GESTÃO (ACESSO RESTRITO POR SENHA)
    // ==========================================================================
    function initManagementModule() {
        const btnLogin = document.getElementById('btnMgmtLogin');
        const btnLogout = document.getElementById('btnMgmtLogout');
        const pwdInput = document.getElementById('mgmtPassword');
        const lockScreen = document.getElementById('mgmtLockScreen');
        const authPanel = document.getElementById('mgmtAuthenticatedPanel');

        if (btnLogin && pwdInput) {
            btnLogin.addEventListener('click', () => {
                const pass = pwdInput.value.trim();
                if (pass === 'admin123' || pass === 'rastremeytal' || pass === 'rastremetal' || pass === 'tsea2026') {
                    state.mgmtAuthenticated = true;
                    lockScreen.style.display = 'none';
                    authPanel.classList.add('active');
                    playSound('unlock');
                    addSupervisorLog('🔒 Portal de Gestão acessado com credenciais administrativas.');
                } else {
                    alert('Senha incorreta! Dica de demonstração para a banca: admin123');
                    playSound('alarm');
                }
            });
        }

        if (btnLogout) {
            btnLogout.addEventListener('click', () => {
                state.mgmtAuthenticated = false;
                lockScreen.style.display = 'block';
                authPanel.classList.remove('active');
                if (pwdInput) pwdInput.value = '';
                playSound('beep');
            });
        }

        // Salvar Tolerâncias
        document.querySelectorAll('.btn-save-row').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = btn.getAttribute('data-item');
                playSound('finish');
                alert(`✅ Especificações técnicas do componente [${item.toUpperCase()}] atualizadas com sucesso no banco de dados central!`);
                addSupervisorLog(`⚙️ Parâmetros do componente ${item} atualizados pela Gestão.`);
            });
        });
    }

    // ==========================================================================
    // 9. MÓDULO 5: CENTRAL DE TREINAMENTO DOS COLABORADORES
    // ==========================================================================
    function initTrainingModule() {
        // Quiz Interativo
        const optionBtns = document.querySelectorAll('.quiz-option-btn');
        const feedback = document.getElementById('quizFeedback');

        optionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const isCorrect = btn.getAttribute('data-correct') === 'true';
                optionBtns.forEach(b => {
                    b.classList.remove('correct', 'wrong');
                    if (b.getAttribute('data-correct') === 'true') {
                        b.classList.add('correct');
                    }
                });

                if (isCorrect) {
                    btn.classList.add('correct');
                    feedback.textContent = '🎉 Resposta Correta! O bloqueio Poka-Yoke assegura a rastreabilidade total desde o primeiro segundo.';
                    feedback.style.color = 'var(--green-conform)';
                    playSound('unlock');
                } else {
                    btn.classList.add('wrong');
                    feedback.textContent = '❌ Resposta incorreta. Revise as diretrizes do Poka-Yoke na IHM.';
                    feedback.style.color = 'var(--red-alert)';
                    playSound('alarm');
                }
            });
        });

        // Impressão do Certificado
        const btnPrintCert = document.getElementById('btnPrintCert');
        if (btnPrintCert) {
            btnPrintCert.addEventListener('click', () => {
                window.print();
            });
        }
    }

    // ==========================================================================
    // 10. MÓDULO 6: HISTÓRICO & RASTREABILIDADE TOTAL
    // ==========================================================================
    function renderTraceabilityTable(filterText = '') {
        const tbody = document.getElementById('traceabilityTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';
        const search = filterText.toLowerCase();

        state.traceabilityLogs.forEach(row => {
            const match = row.serial.toLowerCase().includes(search) ||
                          row.lote.toLowerCase().includes(search) ||
                          row.operator.toLowerCase().includes(search) ||
                          row.sector.toLowerCase().includes(search);

            if (!match) return;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><code>${row.serial}</code></td>
                <td>${row.lote}</td>
                <td><strong>${row.piece}</strong></td>
                <td>${row.sector}</td>
                <td>${row.operator}</td>
                <td class="highlight-green">${row.start}</td>
                <td class="highlight-green">${row.end}</td>
                <td><strong>${row.cycle}</strong></td>
                <td><code>${row.measured}</code></td>
                <td><span class="feed-result-badge conform">${row.status}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }

    function exportToCSV() {
        let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
        csvContent += 'Serial;Lote;Peca;Setor;Operador;Inicio;Fim;TempoCiclo;AfericaoCamera;Laudo\r\n';

        state.traceabilityLogs.forEach(r => {
            const line = [
                r.serial,
                r.lote,
                `"${r.piece}"`,
                `"${r.sector}"`,
                `"${r.operator}"`,
                r.start,
                r.end,
                r.cycle,
                `"${r.measured}"`,
                r.status
            ].join(';');
            csvContent += line + '\r\n';
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `RASTREMEYTAL_Relatorio_Rastreabilidade_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        addSupervisorLog('📥 Relatório completo de rastreabilidade exportado para arquivo CSV.');
    }

    function openReportModal() {
        const modal = document.getElementById('reportModal');
        const content = document.getElementById('modalReportContent');
        if (!modal || !content) return;

        const total = state.traceabilityLogs.length;
        content.innerHTML = `
            <div style="background: rgba(10, 14, 22, 0.6); padding: 16px; border-radius: 8px; border: 1px solid var(--border-subtle); font-size: 0.85rem; line-height: 1.6;">
                <p><strong>EMPRESA:</strong> RASTREMEYTAL INDUSTRIAL — CALDEIRARIA DE GRANDE PORTE</p>
                <p><strong>DATA DE EMISSÃO:</strong> ${new Date().toLocaleDateString('pt-BR')} às ${getTimestamp()}</p>
                <p><strong>TOTAL DE PEÇAS AUDITADAS:</strong> ${total} registros industriais</p>
                <p><strong>ÍNDICE DE CONFORMIDADE DIMENSIONAL:</strong> 100% das cotas dentro dos limites nominais</p>
                <p><strong>SISTEMA DE INSPEÇÃO:</strong> Videomonitoramento Óptico 4K (CAM-01, CAM-02, CAM-03)</p>
                <hr style="border: 0; border-top: 1px dashed var(--border-subtle); margin: 12px 0;">
                <p style="color: var(--cyan-accent); font-weight: 600;">Este documento comprova a rastreabilidade ponta a ponta com horários de início e término por setor fabril, atendendo a todos os requisitos de qualidade ISO 9001 e normas de Caldeiraria Pesada.</p>
            </div>
        `;
        modal.classList.add('active');
        playSound('beep');
    }

    function initAuditModule() {
        renderTraceabilityTable();

        const searchInput = document.getElementById('auditSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                renderTraceabilityTable(searchInput.value);
            });
        }

        const btnExport = document.getElementById('btnExportCsv');
        if (btnExport) btnExport.addEventListener('click', exportToCSV);

        const btnPrint = document.getElementById('btnPrintAudit');
        if (btnPrint) btnPrint.addEventListener('click', openReportModal);

        const closeBtn = document.getElementById('modalCloseBtn');
        const modal = document.getElementById('reportModal');
        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }
    }

    // ==========================================================================
    // 11. INICIALIZAÇÃO GERAL DO SISTEMA
    // ==========================================================================
    function initSystem() {
        updateClock();
        setInterval(updateClock, 1000);

        // Toggle de Som
        const soundBtn = document.getElementById('soundToggleBtn');
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                initAudio();
                state.soundEnabled = !state.soundEnabled;
                soundBtn.textContent = state.soundEnabled ? '🔊 Áudio: Ativo' : '🔇 Áudio: Mudo';
                soundBtn.classList.toggle('active', state.soundEnabled);
                if (state.soundEnabled) playSound('beep');
            });
        }

        initNavigation();
        initIHMModule();
        initVisionModule();
        initManagementModule();
        initTrainingModule();
        initAuditModule();
        updateIHMVisualState();
        updateSupervisorModule();

        console.log('RASTREMEYTAL 4.0 inicializado com sucesso.');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSystem);
    } else {
        initSystem();
    }
})();
