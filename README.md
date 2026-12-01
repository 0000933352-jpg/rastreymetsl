# RASTREMEYTAL — SISTEMA INTELIGENTE DE VIDEOMONITORAMENTO E CONTROLE INDUSTRIAL 4.0
## Caldeiraria & Rastreabilidade de Peças Metálicas

> **Projeto:** Sistema de Controle de Produção e Videomonitoramento Industrial  
> **Equipe:** Jacira Santos, Thalita Soares, Priscila Souza, Jhonata Oliveira, Juliano Ramos  
> **Orientação / Coordenação:** Prof. Anderson Batista  
> **Área:** Caldeiraria Industrial & Indústria 4.0  

---

## 📌 1. Visão Geral do Sistema

O **RASTREMEYTAL** foi desenvolvido sob medida para resolver a ausência de rastreabilidade de peças metálicas na indústria, eliminando registros manuais suscetíveis a falhas e implementando um controle metrológico automatizado por visão computacional e mecanismo Poka-Yoke.

---

## 🏭 2. Como Cada Especificação do Documento foi Atendida

| Requisito do Documento | Implementação no Sistema RASTREMEYTAL |
| :--- | :--- |
| **Identificar o operador em cada setor** | **Módulo 1 (IHM Tablet):** Identificação por crachá RFID ou matrícula funcional, vinculando operador, setor, lote e número de série da peça. |
| **Poka-Yoke: Só opera na peça após registro** | **Travamento Físico/Lógico:** A máquina permanece bloqueada (`🔒 MÁQUINA BLOQUEADA`) com alerta visual e sonoro até a conclusão do credenciamento e validação na IHM. |
| **Três câmeras inteligentes** | **Módulo 2 (Videomonitoramento):** Três câmeras dedicadas (CAM-01 Corte/Calandragem, CAM-02 Solda/Furação CNC, CAM-03 Acabamento Metrológico) em 60 FPS com HUD metrológico. |
| **Captar mm, cm e diâmetro (Ø)** | **Metrologia Óptica Contínua:** Retículos e cotas dinâmicas exibem medições em milímetros (mm), centímetros (cm) e diâmetro ($\varnothing$) com tolerâncias nominais ($\pm 0.15\text{ mm}$). |
| **Horário de início e horário final entregue ao próximo setor** | **Rastreabilidade de Ciclo:** Registro automático do timestamp exato de início de trabalho e horário final de entrega ao setor subsequente com cálculo do tempo de ciclo. |
| **Monitores onde ficará visível o processo para o supervisor** | **Módulo 3 (Telão da Fábrica):** Dashboard panorâmico em tempo real para os 3 postos simultaneamente, com barra de progresso, KPIs e feed de eventos da linha. |
| **Somente a gestão poderá modificar o processo** | **Módulo 4 (Portal de Gestão Restrito):** Painel protegido por autenticação com senha onde somente engenheiros/gestores podem calibrar tolerâncias nominais e gerenciar operadores. |
| **Treinamento dos colaboradores** | **Módulo 5 (Central de Treinamento):** Trilha didática interativa em 4 etapas, simulador de testes práticos (Quiz) e emissor de Certificado Oficial imprimível em folha A4. |
| **Histórico e Laudo de Inspeção** | **Módulo 6 (Rastreabilidade Total):** Tabela completa de registros, busca dinâmica, exportação com 1 clique para planilha Excel (CSV) e emissão de laudo técnico. |

---

## 🚀 3. Como Abrir e Executar

1. **Pelo Atalho Windows:**
   - Dê um duplo-clique no arquivo [`ABRIR_SISTEMA.bat`](file:///c:/Users/Jacira/Downloads/DOCUMENTO/ABRIR_SISTEMA.bat).
2. **Direto pelo Navegador:**
   - Dê um duplo-clique no arquivo [`index.html`](file:///c:/Users/Jacira/Downloads/DOCUMENTO/index.html). O sistema abrirá no Google Chrome, Microsoft Edge ou Firefox.
3. **100% Autônomo:** Não requer instalação de servidores, Node.js ou bancos de dados externos.

---

## 🎮 4. Roteiro Recomendado para Apresentação

1. **Passo 1 (Áudio Industrial):** Ao abrir o sistema, clique no botão `🔊 Áudio: Ativo` no canto superior direito para ouvir os bipes de crachá e a liberação de máquinas.
2. **Passo 2 (Mecanismo Poka-Yoke):** No **Módulo 1 (IHM Tablet)**, mostre que os botões de usinagem estão travados. Clique em `⚡ Crachá RFID` e em seguida `🔓 Validar Registro & Desbloquear Máquina`. A máquina destrava com sinal verde e som harmônico!
3. **Passo 3 (Início e Entrega):** Clique em `▶️ Iniciar Processamento da Peça`. O cronômetro inicia e o horário de início é registrado. Ao término, clique em `⏩ Finalizar Processo & Entregar ao Próximo Setor`.
4. **Passo 4 (Videomonitoramento 3 Câmeras):** Abra o **Módulo 2** para visualizar os 3 feeds com miras laser e medição milimétrica. Clique em `⚠️ Simular Desvio Dimensional` para demonstrar a sirene de alarme e o alerta de peça fora de tolerância.
5. **Passo 5 (Telão do Supervisor):** Acesse o **Módulo 3** para exibir o status em tempo real de todos os postos e os KPIs da caldeiraria.
6. **Passo 6 (Portal de Gestão):** No **Módulo 4**, mostre a barreira de segurança com senha e entre com `admin123` para demonstrar a alteração de tolerâncias nominais.
7. **Passo 7 (Certificado Oficial):** No **Módulo 5**, responda ao teste avaliativo e demonstre a geração do Certificado Oficial de Habilitação do operador.
8. **Passo 8 (Auditoria & Excel):** No **Módulo 6**, mostre os horários de início e término registrados e clique em `📥 Exportar para Planilha Excel (CSV)`.

---

## 📁 5. Estrutura de Arquivos

```text
DOCUMENTO/
├── ABRIR_SISTEMA.bat      # Atalho de execução rápida para Windows
├── index.html             # Interface gráfica completa com os 6 módulos industriais
├── style.css              # Design industrial moderno dark mode com retículos metrológicos
├── app.js                 # Lógica dos módulos, Poka-Yoke, Web Audio API e simulação Canvas
├── README.md              # Documentação técnica e guia de apresentação
└── Cópia de Projeto TCC.docx  # Documento original de especificações
```
