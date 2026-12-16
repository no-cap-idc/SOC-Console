# 🛡️ SOC Console: Real-time Nemesis IIS Security Monitoring

최신 웹 애플리케이션 취약점인 **CVE-2026-142748 (Nemesis IIS)** 및 **인증 우회(Credential Access)** 시나리오를 실시간으로 탐지하고 시각화하는 전문 보안 관제(SOC) 대시보드입니다.

## 🌟 프로젝트 핵심 가치
본 프로젝트는 단순한 로그 시각화를 넘어, **웹 계층(IIS)과 호스트 계층(Windows Event Log)의 데이터 상관분석(Correlation)**을 통해 오탐(False Positive)을 최소화하고 고신뢰도 위협을 선별하는 탐지 엔지니어링의 전 과정을 구현합니다.

## 🛠️ 기술 스택 (Tech Stack)
- **Frontend:** Vanilla JavaScript, Chart.js, CSS3 (Modular Architecture)
- **Backend:** Node.js (Express), Socket.io (Real-time WebSocket Streaming)
- **Security:** Sigma Rules Logic, Windows Event IDs (4624, 4625, 4732), IIS W3C Logs
- **Lab Env:** Kali Linux (Attacker), Windows 10 (Target Server)

## 🔍 핵심 탐지 시나리오 (Attack Chain)
대시보드는 **MITRE ATT&CK** 프레임워크를 기반으로 아래의 연쇄 공격 패턴을 추적합니다.
1. **Reconnaissance (T1190):** IIS 취약점을 이용한 특수 인코딩 패턴(`%27%27`) 탐지
2. **Credential Access (T1110.001):** 대량의 로그온 실패 후 성공 패턴(Brute-force) 감지
3. **Privilege Escalation (T1068):** 권한 상승 시도 및 중요 보안 그룹 멤버십 변경 감시
4. **Execution (T1059.001):** 웹 서비스 프로세스(`w3wp.exe`) 기반의 비정상 셸 실행 탐지

## 📊 주요 기능 (Key Features)
- **Live Event Stream:** 위험도(Severity) 기반 색상 구분 및 실시간 로그 스트리밍
- **KPI Metrics:** 위협 유형별 누적 통계(Total Events, Web Threats, Critical Alerts)
- **Kill Chain Tracking:** 공격 단계별(Recon -> Access -> Priv-Esc -> Exfil) 진행 상황 시각화
- **Interactive Charts:** 시간대별 위협 분포 및 공격자 IP 통계(Top Attacker IP)

## 📂 프로젝트 구조
```text
soc_console/
├── server.js              # Node.js Express & Socket.io Backend
├── public/                # Frontend Assets
│   ├── index.html         # Dashboard Main Layout
│   ├── css/               # Modular CSS (Main, Layout, Components)
│   └── js/                # Modular JS (App, Charts, Config, UI)
└── README.md
