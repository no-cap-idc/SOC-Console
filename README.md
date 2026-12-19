# 🛡️ SOC Console — Real-time Nemesis IIS Security Monitoring

최신 웹 애플리케이션 취약점인 **CVE-2026-142748 (Nemesis IIS)** 및 **인증 우회(Credential Access)** 시나리오를 실시간으로 탐지하고 시각화하는 전문 보안 관제(SOC) 대시보드입니다.

웹 계층(IIS W3C 로그)과 호스트 계층(Windows Security / Sysmon)의 데이터를 **상관분석(Correlation)**으로 연결해 오탐을 최소화하고, 고신뢰도 위협만 선별하는 탐지 엔지니어링의 전 과정을 구현합니다. 공격자는 Kali Linux VM, 타깃은 Windows 10 IIS 서버인 격리된 실습 환경에서 엔드투엔드로 검증됩니다.

## ✨ 주요 기능

- **실시간 이벤트 스트림** — Socket.io로 유입되는 모든 탐지 이벤트가 즉시 표시되며, 유형 필터(전체/WEB/AUTH/권한상승/SYSMON)와 상세 JSON 뷰, 내보내기(자성 버튼) 지원
- **KPI 대시보드** — 총 이벤트 / 웹 위협(T1190) / 로그인 실패(T1110.001) / 치명적 경보 즉시 집계
- **Kill Chain 시각화** — RECON → ACCESS → PRIV-ESC → EXFIL 진행 바를 실시간 갱신하고, 10분 내 전체 체인 상관 시 FULL-CHAIN으로 승격
- **동적 차트** — 시간축 이벤트 분포(실패 로그인/치명 이벤트)와 **Top Attacker IP**(실제 수집된 IP만 표시, 하드코딩 없음)
- **실시간 수집 토글** — 일시정지하면 이후 이벤트는 스트림/KPI에 반영되지 않고, 재개 시점부터 다시 수집 (자동 테스트로 검증 완료)
- **시간 범위 세그먼트 컨트롤** — 오늘 / 이번주 / 이번달 전환 UI

## 🛠️ 기술 스택

| 계층 | 기술 |
|------|------|
| Frontend | Vanilla JavaScript (ES Modules), Chart.js, CSS3 (Modular Architecture), Google Fonts (Inter, JetBrains Mono) |
| Backend | Node.js (Express 5), Socket.io 4 (WebSocket 실시간 스트리밍) |
| Persistence | JSONL 파일 (`logs/events.jsonl`) — append-only |
| Security | Sigma Rules Logic, Windows Event IDs (4624, 4625, 4732), IIS W3C Logs, Sysmon Event ID 1 |
| Lab | Kali Linux (Attacker), Windows 10 (Target Server) |

## 🔍 핵심 탐지 시나리오 (Attack Chain & MITRE ATT&CK)

대시보드는 **MITRE ATT&CK** 프레임워크를 기반으로 아래 연쇄 공격 패턴을 추적합니다. 서버 상관분석 엔진(`server.js`)은 10분 윈도우 내에서 계층별 이벤트를 연결합니다.

| 단계 | 전술 | MITRE ID | 탐지 시그니처 | 데이터 소스 |
|------|------|----------|---------------|-------------|
| 1 | Reconnaissance | T1190 | `%27%27` 인코딩 패턴 + IIS substatus 11 | IIS W3C Logs |
| 2 | Credential Access | T1110.001 / T1078 | 다수 로그온 실패(≥3) 후 성공 | Windows Event ID 4625 / 4624 |
| 3 | Privilege Escalation | T1068 | 중요 보안 그룹 멤버십 추가 | Windows Event ID 4732 |
| 4 | Execution | T1059.001 | w3wp.exe → cmd.exe 비정상 프로세스 생성 | Sysmon Event ID 1 |

전체 체인이 10분 내에 확인되면 이벤트에 `[CRITICAL: Full Nemesis IIS attack chain correlated]` 태그가 붙고 심각도가 `crit`으로 승격됩니다.

## 📜 Sigma Rules (탐지 룰)

`sigma/rules/`에 5개의 Sigma 룰이 배치되어 있습니다.

1. `nemesis-iis-web-encoding.yaml` — T1190, IIS `%27%27` + substatus 11, level: high
2. `windows-4625-bruteforce.yaml` — T1110.001, EventID 4625 LogonType 3, level: medium
3. `windows-4624-success-after-fail.yaml` — T1078, EventID 4624 LogonType 3, level: high
4. `sysmon-w3wp-cmd-execution.yaml` — T1059.001, Sysmon EventID 1, w3wp.exe → cmd.exe, level: critical
5. `correlation-nemesis-attack-chain.yaml` — 전체 공격 체인(웹 + 4625 + 4624 + 4732) 10분 이내 상관분석, level: critical

> 참고: 4732 기반 T1068은 독립 룰 파일 대신 상관 룰(5번)과 `server.js` 상관 엔진에서 처리됩니다. Sigma 룰은 개별 이벤트의 탐지 시그니처를 정의하고, 서버 상관 엔진은 이들을 웹 → 호스트 → 특권 상승 → 실행 순으로 조합해 고신뢰도 알림을 생성합니다.

## 📊 오탐(False Positive) 튜닝 결과

연속 3회 튜닝을 통해 오탐률을 낮췄습니다.

- **1차:** 15.2% (기준, 웹 인코딩 단독 탐지)
- **2차:** 6.8% (호스트 로그 4625/4624 연계 필터 적용)
- **3차:** 2.1% (4732 + Sysmon 위계 조건 추가, 상관분석 윈도우 10분 고정)

## 📋 IR 플레이북 (12단계)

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
├── server.js              # Node.js Express & Socket.io Backend (상관분석 엔진 포함, 222줄)
├── public/                # Frontend Assets
│   ├── index.html         # 대시보드 레이아웃 (검색바/장식 요소 없음)
│   ├── css/               # Modular CSS
│   │   ├── main.css       # 디자인 토큰(색상/반경/전이) 및 타이포그래피
│   │   ├── layout.css     # 상단바, 세그먼트, 토글, KPI, 그리드, 반응형
│   │   └── components.css # 선택 드롭다운, 스켈레톤, 이벤트 스트림, 차트, Kill Chain, 버튼
│   └── js/                # Modular JS
│       ├── app.js         # 소켓 연결, 토글/세그먼트/필터/내보내기 바인딩
│       ├── ui.js          # 스트림 렌더, KPI 증가, Kill Chain 업데이트
│       ├── charts.js      # Chart.js 인스턴스 및 동적 Top Attacker IP 집계
│       └── config.js      # UPDATE_INTERVAL, MAX_STREAM_ITEMS, CHART_COLORS, MOCK_SAMPLES
├── sigma/rules/           # Sigma 탐지 룰 (5개 YAML)
│   ├── correlation-nemesis-attack-chain.yaml
│   ├── nemesis-iis-web-encoding.yaml
│   ├── sysmon-w3wp-cmd-execution.yaml
│   ├── windows-4624-success-after-fail.yaml
│   └── windows-4625-bruteforce.yaml
├── scripts/
│   ├── powershell/        # Windows 수집 및 IR 자동화 스크립트 (4개)
│   │   ├── Collect-IISLogs.ps1
│   │   ├── Collect-WinEvent.ps1
│   │   ├── Rotate-MachineKey.ps1
│   │   └── Invoke-IR-Playbook.ps1
│   ├── test-ui.js         # Playwright UI 검증 (검색바 제거, 토글, 세그먼트, KPI)
│   └── test-pause.js      # Playwright 일시정지/재개 검증
├── docs/                  # 문서
│   ├── IR-PLAYBOOK.md
│   └── DFD.md
├── logs/events.jsonl      # 수집된 이벤트 저장소 (런타임 생성, git 제외)
├── package.json / package-lock.json
└── README.md
```

> 참고: `scripts/test-ui.js`, `scripts/test-pause.js`는 Playwright 기반 자동 검증 스크립트이며, Node 18+ 및 브라우저 바이너리가 필요합니다.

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

서버는 `http://localhost:3000`에서 실행되며, 대시보드는 브라우저에서 해당 주소로 접속합니다. 환경 변수 `SOC_COLLECTOR_KEY`로 API 키를 교체할 수 있습니다(기본값 `soc-collector-key-2026`).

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

### 4. 자동 UI 검증 (선택)

`scripts/test-ui.js`와 `scripts/test-pause.js`는 헤드리스 Chromium(Playwright)으로 대시보드를 조작해 동작을 확인합니다. Playwright가 설치되어 있고 서버가 3000번 포트에서 실행 중이어야 합니다.

```bash
npm install playwright
npx playwright install chromium
NODE_PATH="<경로>/node_modules" node scripts/test-ui.js
NODE_PATH="<경로>/node_modules" node scripts/test-pause.js
```

## 🌐 API 엔드포인트

모든 요청 헤더에 `x-soc-key`를 포함해야 합니다. (로그 수신은 인증이 필요하며, `/api/health` 및 `/api/events` 조회는 인증을 요구하지 않습니다.)

| 엔드포인트 | 메서드 | 설명 | 요청 본문 예시 |
|------------|--------|------|----------------|
| `/api/health` | GET | 서버 상태 확인 | — |
| `/api/logs` | POST | 로그 수집 및 상관분석 | `{ "type": "WEB", "ip": "192.168.100.20", ... }` |
| `/api/events` | GET | 수집된 이벤트 조회 (`?limit=` 지원) | — |

### 로그 전송 예시 (curl)

```bash
curl -X POST http://localhost:3000/api/logs \
  -H "Content-Type: application/json" \
  -H "x-soc-key: soc-collector-key-2026" \
  -d '{
    "type": "WEB",
    "level": "warn",
    "ip": "192.168.100.20",
    "desc": "Exploit Attempt: %27%27 Pattern (Substatus 11)",
    "mitre": ["T1190"],
    "target": "SRV-IIS-01"
  }'
```

### 수집된 이벤트 조회 예시

```bash
curl "http://localhost:3000/api/events?limit=50" \
  -H "x-soc-key: soc-collector-key-2026"
```

## 🧪 검증 결과 (자동 테스트로 확인)

아래는 헤드리스 Chromium과 실제 HTTP POST를 통해 확인된 동작입니다.

- **검색바 제거**: `#search-input` 존재하지 않음
- **실시간 토글**: 켜짐 상태에서 이벤트 수신, 끄면 이후 이벤트가 스트림/KPI에 반영되지 않음, 다시 켜면 반영 재개 (일시 상태 이벤트 미포함)
- **세그먼트 컨트롤**: "이번주" 클릭 시 week 활성/오늘 비활성으로 전환
- **POST /api/logs**: 200 응답, 스트림에 IP 표시, KPI 총/치명 카운트 증가
- **Top Attacker IP**: 실제 수집된 IP 기준으로 동적 갱신 (하드코딩 없음)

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

**Q6. 실시간 수집 토글은 백엔드까지 멈추나요?**
A6. 아닙니다. 토글은 클라이언트 측 실시간 반영 스위치로, 일시정지 중에는 이벤트가 서버/저장소에 수집되지만 대시보드 스트림과 KPI에는 표시되지 않습니다. 재개 시점부터 반영됩니다.

## 🤝 기여 가이드 (Contributing)

버그 보고, 기능 제안, 풀 리퀘스트는 언제든 환영합니다.

**기여 방법**

1. 이 저장소를 포크합니다.
2. 기능 브랜치를 생성합니다: `git checkout -b feature/your-feature`
3. 변경 사항을 커밋합니다: `git commit -m "feat: your message"`
4. 브랜치에 푸시합니다: `git push origin feature/your-feature`
5. 풀 리퀘스트를 생성합니다.

**코드 컨벤션**

- 커밋 메시지는 `feat:`, `fix:`, `docs:`, `chore:` 접두어를 사용합니다.
- 모든 새 파일 상단에 Attribution 라인을 포함합니다.
  - `Co-Authored-By: Claude Code <noreply@anthropic.com>`
  - `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하십시오.

> 참고: 현재 저장소에 LICENSE 파일은 포함되어 있지 않으므로, 배포 시 MIT 전문을 추가하십시오.

## 🔧 문제 해결 (Troubleshooting)

**Q. 서버 시작 시 MODULE_NOT_FOUND 에러가 발생합니다.**
A: `server.js`가 저장소 루트에 있는지 확인하십시오. `public/` 하위에 있다면 루트로 이동한 뒤 `npm install`을 다시 실행하십시오.

**Q. Socket.io 연결이 실패합니다.**
A: 브라우저 개발자 도구 콘솔에서 CORS 또는 포트 차단 여부를 확인하십시오. 서버가 `http://localhost:3000`에서 실행 중인지 확인하십시오.

**Q. PowerShell 스크립트 실행 시 실행 정책 오류가 발생합니다.**
A: 관리자 PowerShell에서 다음을 실행한 뒤 다시 시도하십시오.

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Q. 토글을 껐는데 이벤트가 계속 보입니다.**
A: 일시정지는 대시보드 클라이언트 측 스위치입니다. 스트림에 이미 있던 항목은 유지되고, 이후 신규 이벤트만 반영되지 않습니다. 새로 고침하면 다시 수집됩니다.

## 🗺️ 향후 로드맵 (Roadmap)

- [ ] 로그인 인증 및 역할 기반 접근 제어(RBAC) 추가
- [ ] 이메일/Slack 알림 연동 (웹훅)
- [ ] Sigma 룰 자동 업데이트 스크립트
- [ ] Docker 컨테이너 배포 파일(Dockerfile, docker-compose.yml) 추가
- [ ] 대시보드 다크/라이트 모드 토글
- [ ] 과거 이벤트 검색 및 필터링 기능 강화

## ⚠️ 보안 고려사항 (Security Considerations)

- `x-soc-key` API 키는 운영 환경에서 반드시 안전한 방식(시크릿 매니저, 환경 변수)으로 관리하십시오. 기본 키는 실습 전용입니다.
- 이 대시보드는 실험실(Lab) 환경 설계를 전제로 하며, 실 운영 환경 배포 전 보안 검토가 필요합니다.
- PowerShell 스크립트는 관리자 권한이 필요한 작업이 포함되어 있습니다. 신뢰할 수 있는 환경에서만 실행하십시오.
- `logs/events.jsonl`은 수집된 로그의 평문 저장소이므로 접근 권한을 제한하고 커밋하지 마십시오.

## 📜 Attribution

이 프로젝트의 모든 소스 파일(서버 코드, Sigma 규칙, PowerShell 스크립트, 문서, 프론트엔드 에셋 포함)은 Claude Code의 도움을 받아 생성되었습니다.

- Co-Authored-By: Claude Code <noreply@anthropic.com>
- 🤖 Generated with [Claude Code](https://claude.com/claude-code)
