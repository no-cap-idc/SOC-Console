# SOC Console — Nemesis IIS IR 플레이북

> 12단계 증적 보존 및 machineKey 로테이션 절차 포함. CVE-2026-142748 (Nemesis IIS) 기반 IIS RCE 취약점 대응 매뉴얼.

---
Co-Authored-By: Claude Code <noreply@anthropic.com>
🤖 Generated with [Claude Code](https://claude.com/claude-code)
---

## 1. 목적

본 플레이북은 IIS 10.0 서버(SRV-IIS-01)에서 Nemesis IIS (CVE-2026-142748) 공격을 탐지하고 대응하기 위한 표준 대응 절차입니다. 증적 보존부터 eradicate, recovery까지 전 과정을 포함합니다.

## 2. 적용 범위

- 대상: Windows Server 2019 / Windows 10 + IIS 10.0 (SRV-IIS-01)
- 수집 원천: IIS W3C 로그, Windows Security 이벤트 (4624/4625/4732), Sysmon 텔레메트리
- 대응 도구: SOC Console 대시보드, PowerShell IR 스크립트

## 3. 12단계 IR 절차

| 단계 | 절차 | 상세 내용 | 도구/스크립트 |
|------|------|-----------|---------------|
| 1 | **사고 선언** | 사고 대응 책임자(IC) 지정, 사고 등급 결정, 대응팀 소집 | — |
| 2 | **대상 호스트 격리** | SRV-IIS-01 네트워크 격리 (불필요한 인바운드/아웃바운드 차단) | 방화벽, EDR |
| 3 | **휘발성 메모리 보존** | RAM 덤프 생성 (휘발성 증거 확보) | DumpIt, WinPMem |
| 4 | **IIS W3C 로그 보존** | `C:\inetpub\logs\LogFiles\W3SVC1\` 전체 복사 | `Collect-IISLogs.ps1` |
| 5 | **Windows 이벤트 로그 보존** | Security.evtx, System.evtx 내보내기 | `Collect-WinEvent.ps1`, wevtutil |
| 6 | **Sysmon 텔레메트리 보존** | Microsoft-Windows-Sysmon/Operational.evtx 내보내기 | `Collect-WinEvent.ps1` |
| 7 | **증적 해시 생성** | 수집된 모든 증거 파일의 SHA-256 해시 생성 및 기록 | PowerShell `Get-FileHash` |
| 8 | **증거 보관 대장 작성** | 수집자, 수집 일시, 저장 위치, 해시값 기록 | — |
| 9 | **machineKey 로테이션** | IIS machineKey 재생성 및 적용으로 공격자 세션 무효화 | `Rotate-MachineKey.ps1` |
| 10 | **웹쉘/백도어 제거** | 탐지된 웹쉘 및 백도어 파일 삭제, IIS 웹루트 정리 | 수동 제거, EDR |
| 11 | **Nemesis IIS 패치 적용** | CVE-2026-142748 보안 패치 적용 및 IIS 재시작 | Windows Update, 수동 패치 |
| 12 | **복구 및 사후 검토** | 서비스 복구, 교훈 도출, 탐지 룰/플레이북 개선 | — |

## 4. Step 9 상세: machineKey 로테이션 절차

공격자가 IIS machineKey를 탈취하여 뷰스테이트 위조나 인증 토큰 조작을 수행할 수 있으므로, 인증 키를 즉시 교체합니다.

1. `Rotate-MachineKey.ps1` 실행
2. 새로운 `validationKey` 및 `decryptionKey` 생성 (각각 64바이트, 128 헥스 문자)
3. `web.config`의 `<system.web><machineKey>` 섹션에 신규 값 적용
4. IIS 애플리케이션 풀 재시작 (모든 기존 세션 무효화)
5. 모든 클라이언트 강제 재로그인 유도

> ⚠️ 주의: machineKey 교체 후 기존 발급된 인증 쿠키/뷰스테이트는 모두 무효화됩니다. 운영 영향도를 사전에 검토하십시오.

## 5. Step 4~6 상세: 로그 수집 스크립트 실행

```powershell
# IIS W3C 로그 수집 (Nemesis IIS %27%27 패턴 탐지 포함)
.\scripts\powershell\Collect-IISLogs.ps1

# Windows 보안 이벤트 수집 (4624/4625/4732)
.\scripts\powershell\Collect-WinEvent.ps1

# machineKey 로테이션
.\scripts\powershell\Rotate-MachineKey.ps1
```

## 6. escalation 연락망

| 역할 | 연락처 | 비고 |
|------|--------|------|
| SOC 팀 리드 | +82-2-XXXX-XXXX | 24시간 대응 |
| Windows 시스템 관리자 | +82-2-XXXX-XXXX | IIS 서버 관리 |
| 보안 관리자 (CISO) | +82-2-XXXX-XXXX | 최종 의사결정 |

## 7. 참고 문서

- `sigma/rules/` — Sigma 탐지 룰 세트 (T1190, T1110.001, T1078, T1068, T1059.001)
- `docs/DFD.md` — 공격자 킬체인과 방어자 탐지 브리지 다이어그램
- `README.md` — 프로젝트 개요, FP 튜닝 성과, 인터뷰 Q&A
