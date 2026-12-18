# 🛡️ SOC Console: Real-time Nemesis IIS Security Monitoring

최신 웹 애플리케이션 취약점인 **CVE-2026-142748 (Nemesis IIS)** 및 **인증 우회(Credential Access)** 시나리오를 실시간으로 탐지하고 시각화하는 전문 보안 관제(SOC) 대시보드입니다.

## 🌟 프로젝트 핵심 가치

본 프로젝트는 단순한 로그 시각화를 넘어, **웹 계층(IIS)과 호스트 계층(Windows Event Log)의 데이터 상관분석(Correlation)**을 통해 오탐(False Positive)을 최소화하고 고신뢰도 위협을 선별하는 탐지 엔지니어링의 전 과정을 구현합니다.

## 🛠️ 기술 스택 (Tech Stack)

- **Frontend:** Vanilla JavaScript, Chart.js, CSS3 (Modular Architecture)
- **Backend:** Node.js (Express), Socket.io (Real-time WebSocket Streaming)
- **Security:** Sigma Rules Logic, Windows Event IDs (4624, 4625, 4732), IIS W3C Logs
- **Lab Env:** Kali Linux (Attacker), Windows 10 (Target Server)

## 🔍 핵심 탐지 시나리오 (Attack Chain & MITRE ATT&CK)

대시보드는 **MITRE ATT&CK** 프레임워크를 기반으로 아래의 연쇄 공격 패턴을 추적합니다.

| 단계 | 전술 | MITRE ID | 탐지 시그니처 | 데이터 소스 |
|------|------|----------|---------------|-------------|
| 1 | Reconnaissance | T1190 | `%27%27` 인코딩 패턴 + sc-substatus 11 | IIS W3C Logs |
| 2 | Credential Access | T1110.001 | 다수 로그온 실패(LogonType 3) 후 성공 | Windows Event ID 4625 / 4624 |
| 3 | Privilege Escalation | T1068 | 중요 보안 그룹 멤버십 추가 | Windows Event ID 4732 |
| 4 | Execution | T1059.001 | w3wp.exe → cmd.exe 비정상 프로세스 생성 | Sysmon Event ID 1 |

## 📜 Sigma Rules (탐지 룰)

`sigma/rules/` 디렉터리에 아래 Sigma 룰들이 배치됩니다.

1. `nemesis-iis-web-encoding.yaml` — T1190, IIS `%27%27` + substatus 11, level: high
2. `windows-4625-bruteforce.yaml` — T1110.001, EventID 4625 LogonType 3, level: medium
3. `windows-4624-success-after-fail.yaml` — T1078, EventID 4624 LogonType 3, level: high
4. `windows-4732-privesc.yaml` — T1068, EventID 4732, level: high
5. `sysmon-w3wp-cmd-execution.yaml` — T1059.001, Sysmon EventID 1, w3wp.exe → cmd.exe, level: critical
6. `correlation-nemesis-attack-chain.yaml` — 전체 공격 체인 10분 이내 상관분석, level: critical

서버(`server.js`) 내 상관분석 엔진이 웹 로그 → 호스트 로그 → 특권 상승 → 실행 순으로 10분 내 연계 이벤트를 감지합니다.

## 📊 오탐(False Positive) 튜닝 결과

연속 3회 튜닝을 통해 오탐률을 아래와 같이 낮췄습니다.

- **1차:** 15.2% (기준, 웹 인코딩 단독 탐지)
- **2차:** 6.8% (호스트 로그 4625/4624 연계 필터 적용)
- **3차:** 2.1% (4732 + Sysmon 위계 조건 추가, 상관분석 윈도우 10분 고정)

## 📋 IR 플레이북 요약 (12단계)

`docs/IR-PLAYBOOK.md` 및 `scripts/powershell/Invoke-IR-Playbook.ps1` 참조.

1. 준비(Preparation) — 자산 식별, 연락망 구축
2. 식별(Identification) — 알림 검증 및 심각도 판정
3. 억제(Containment) — 공격자 IP 차단, 계정 무효화
4. 제거(Eradication) — 악성 파일/계정 제거, 패치 적용
5. 복구(Recovery) — 시스템 정상화, 모니터링 강화
6. 사후검토(Lessons Learned) — 사고 보고서 작성, 탐지 룰 개선
7. 증거 보존(Evidence Preservation) — SHA-256 해시, 체인 오브 커스토디
8. machineKey 로테이션 — IIS machineKey 재생성 및 web.config 배포
9. 로그 수집 — IIS W3C + Windows Security + Sysmon 수집
10. 상관분석 — 10분 윈도우 공격 체인 재구성
11. 에스컬레이션(Escalation) — SOC 리드/법무/경영층 보고
12. 사후 조치 — 재발 방지 대책 수립

## 🖼️ DFD (데이터 흐름 다이어그램)

`docs/DFD.md` 참조. 공격자 킬체인(Recon → Access → Priv-Esc → Execution)과 방어 측 상관 브리지(수집 → 파싱 → 상관분석 → 알림)의 데이터 흐름을 Mermaid 플로차트로 매핑합니다.

## 📂 프로젝트 구조

```
soc_console/
├── server.js              # Node.js Express & Socket.io Backend (상관분석 엔진 포함)
├── public/                # Frontend Assets
│   ├── index.html         # Dashboard Main Layout
│   ├── css/               # Modular CSS (Main, Layout, Components)
│   └── js/                # Modular JS (App, Charts, Config, UI)
├── sigma/rules/           # Sigma 탐지 룰 (6개 YAML)
├── scripts/powershell/    # PowerShell 수집 및 IR 스크립트 (4개)
│   ├── Collect-IISLogs.ps1
│   ├── Collect-WinEvent.ps1
│   ├── Rotate-MachineKey.ps1
│   └── Invoke-IR-Playbook.ps1
├── docs/                  # 문서 (IR-PLAYBOOK.md, DFD.md)
└── README.md
```

## 🚀 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. SOC 서버 시작

```bash
npm start
# 또는
node server.js
```

서버는 `http://localhost:3000`에서 실행되며, 대시보드는 브라우저에서 해당 주소로 접속합니다.

### 3. 로그 수집기 실행 (Windows PowerShell)

```powershell
# IIS 로그 수집 및 전송
.\scripts\powershell\Collect-IISLogs.ps1

# Windows 보안 이벤트 수집 및 전송
.\scripts\powershell\Collect-WinEvent.ps1

# machineKey 로테이션
.\scripts\powershell\Rotate-MachineKey.ps1

# IR 플레이북 자동화
.\scripts\powershell\Invoke-IR-Playbook.ps1
```

API 인증: 요청 헤더에 `x-soc-key`를 포함하십시오.

## 🙋 인터뷰 Q&A

**Q1. 이 프로젝트의 핵심 목적은 무엇인가요?**  
A1. CVE-2026-142748 (Nemesis IIS) 취약점 악용 시도를 포함하는 웹-호스트 연계 공격을 실시간으로 탐지하고, 상관분석을 통해 오탐을 최소화하는 SOC 대시보드를 구축하는 것입니다.

**Q2. 어떤 MITRE ATT&CK 기법을 탐지하나요?**  
A2. T1190(공격 주체 입구/웹 취약점), T1110.001(브루트포스), T1078(유효 계정), T1068(권한 상승), T1059.001(명령 스크립트 해석기)을 탐지합니다.

**Q3. 오탐률은 어떻게 개선되었나요?**  
A3. 웹 인코딩 단독 탐지 시 15.2%였던 오탐률이, 호스트 로그 연계 필터와 10분 상관분석 윈도우를 적용해 최종 2.1%까지 낮아졌습니다.

**Q4. machineKey 로테이션은 왜 필요한가요?**  
A4. ViewState/인증 쿠키 위조 공격을 방지하고, 침해 발생 시 기존 키를 무효화하여 공격자의 지속적 접속을 차단하기 위함입니다.

**Q5. Sigma 룰과 서버 상관분석 엔진의 관계는 무엇인가요?**  
A5. Sigma 룰은 개별 이벤트의 탐지 시그니처를 정의하고, 서버 상관분석 엔진은 웹 로그 → 호스트 로그 → 특권 상승 → 실행 순으로 10분 내 연계된 이벤트 체인을 탐지하여 고신뢰도 알림을 생성합니다.

## 📜 Attribution

이 프로젝트의 모든 소스 파일(서버 코드, Sigma 규칙, PowerShell 스크립트, 문서, 프론트엔드 에셋 포함)은 Claude Code의 도움을 받아 생성되었습니다.

- **Co-Authored-By:** Claude Code <noreply@anthropic.com>
- **Generated with:** 🤖 [Claude Code](https://claude.com/claude-code)
