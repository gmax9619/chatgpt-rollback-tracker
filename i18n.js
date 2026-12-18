"use strict";

// English is the source language. Translations use exact English strings as keys:
// newly edited editorial content falls back to English until translated.
const TrackerI18n = (() => {
  const translations = {
  "Automatic check delayed.": {
    "ko": "자동 검사 지연 중.",
    "ja": "自動チェックが遅れています。"
  },
  "Some official source checks are incomplete.": {
    "ko": "일부 공식 자료의 검사가 완료되지 않았습니다.",
    "ja": "一部の公式情報のチェックが完了していません。"
  },
  "REVIEW.": {
    "ko": "검토 필요",
    "ja": "確認が必要"
  },
  "Last verified: {state} ({date} UTC).": {
    "ko": "마지막 검토 결과: {state} ({date} UTC).",
    "ja": "最終確認結果：{state}（{date} UTC）。"
  },
  "Waiting for a complete automatic check.": {
    "ko": "전체 자동 검사 결과를 기다리고 있습니다.",
    "ja": "すべての自動チェック結果を待っています。"
  },
  "The automatic check is overdue.": {
    "ko": "자동 검사 결과가 오래되었습니다.",
    "ja": "自動チェック結果が古くなっています。"
  },
  "The monitoring feed is unavailable.": {
    "ko": "모니터링 데이터를 불러올 수 없습니다.",
    "ja": "監視データを取得できません。"
  },
  "Official sources are unavailable.": {
    "ko": "공식 자료를 확인할 수 없습니다.",
    "ja": "公式情報を確認できません。"
  },
  "Official wording changed or needs review. A rollback has not been established.": {
    "ko": "공식 문구가 변경되었거나 검토가 필요합니다. 철회는 확인되지 않았습니다.",
    "ja": "公式の文言が変更されたか、確認が必要です。撤回は確認されていません。"
  },
  "Automatic check: {state} · {time}": {
    "ko": "자동 검사: {state} · {time}",
    "ja": "自動チェック：{state} · {time}"
  },
  "Monitored sources passed the configured checks, with no unreviewed relevant text changes detected. This is not proof that every policy detail is unchanged.": {
    "ko": "감시 자료가 설정된 검사를 통과했으며 미검토 관련 문구 변경은 감지되지 않았습니다. 모든 정책 세부 사항이 그대로임을 증명하지는 않습니다.",
    "ja": "監視対象が設定されたチェックを通過し、未確認の関連文言変更は検出されませんでした。すべての詳細が不変であることを証明するものではありません。"
  },
  "One or more source checks need attention. A rollback has not been established.": {
    "ko": "일부 자료의 검토가 필요합니다. 철회는 확인되지 않았습니다.",
    "ja": "一部の情報源の確認が必要です。撤回は確認されていません。"
  },
  "Relevant wording changed; human review required": {
    "ko": "관련 문구 변경 감지 · 직접 검토 필요",
    "ja": "関連文言の変更を検出・人による確認が必要"
  },
  "Watched; no unreviewed change detected": {
    "ko": "감시 중 · 미검토 변경 없음",
    "ja": "監視中・未確認の変更なし"
  },
  "Change detected: {time}": {
    "ko": "변경 감지: {time}",
    "ja": "変更検出：{time}"
  },
  "Watched": {
    "ko": "감시 중",
    "ja": "監視中"
  },
  "Official release notes": {
    "ko": "공식 릴리스 노트",
    "ja": "公式リリースノート"
  },
  "Chat and Work announcement": {
    "ko": "Chat 및 Work 통합 발표",
    "ja": "ChatとWorkの統合発表"
  },
  "page title": {
    "ko": "페이지 제목",
    "ja": "ページタイトル"
  },
  "The monitoring feed could not be loaded. Any source results still displayed are cached.": {
    "ko": "모니터링 데이터를 불러올 수 없습니다. 표시되는 검사 결과는 이전에 저장된 내용입니다.",
    "ja": "監視データを取得できません。表示中の確認結果は以前のキャッシュです。"
  },
  "Checks are scheduled every 15 minutes, but GitHub may delay runs. The site refreshes the published feed every five minutes. Changes require human review.": {
    "ko": "15분마다 검사가 예약되지만 GitHub 실행이 지연될 수 있습니다. 사이트는 게시된 데이터를 5분마다 새로고침합니다. 변경 사항은 직접 검토해야 합니다.",
    "ja": "チェックは15分ごとに予定されますが、GitHub側で遅延する場合があります。サイトは公開データを5分ごとに更新します。変更には人による確認が必要です。"
  },
  "Refresh monitoring feed": {
    "ko": "모니터링 새로고침",
    "ja": "監視データを更新"
  },
  "Plus user reports reaching a limit two hours into work": {
    "ko": "Plus 사용자가 업무 시작 2시간 만에 한도 도달 보고",
    "ja": "Plus利用者が仕事開始から2時間で上限到達を報告"
  },
  "A longtime subscriber describes a much shorter working window and is considering other services.": {
    "ko": "오랫동안 구독한 사용자가 작업 가능 시간이 크게 줄어 다른 서비스를 고민한다고 밝혔습니다.",
    "ja": "長期利用者が作業可能時間の大幅な短縮を報告し、他サービスを検討しています。"
  },
  "Pro subscriber reports rapid weekly depletion": {
    "ko": "Pro 구독자가 빠른 주간 한도 소진 보고",
    "ja": "Pro利用者が週間上限の急速な消費を報告"
  },
  "A $200 plan subscriber reports exhausting their allowance within two to three days despite adjusting model choices.": {
    "ko": "월 200달러 요금제 구독자가 모델을 조절해도 2~3일 안에 한도가 소진된다고 보고했습니다.",
    "ja": "月額200ドルの利用者がモデルを調整しても2〜3日で上限に達すると報告しました。"
  },
  "User tracks consumption across tasks": {
    "ko": "사용자가 작업별 사용량 차감 기록",
    "ja": "利用者がタスク別の消費量を記録"
  },
  "A subscriber records usage dashboard readings for individual tasks and questions the value of the unified allowance.": {
    "ko": "구독자가 작업별 사용량 표시를 기록하고 통합 한도의 실질적인 가치를 문제 삼았습니다.",
    "ja": "利用者が個別タスクの使用量表示を記録し、統合上限の価値に疑問を呈しています。"
  },
  "Different experiences": {
    "ko": "서로 다른 체감",
    "ja": "異なる利用体験"
  },
  "Some Pro users report fewer problems": {
    "ko": "일부 Pro 사용자는 문제가 덜하다고 보고",
    "ja": "一部のPro利用者は問題が少ないと報告"
  },
  "In the discussion, another subscriber using the $100 plan reports having 95% remaining two days into the week. Experiences vary by task and model.": {
    "ko": "같은 토론에서 월 100달러 요금제 사용자는 주간 한도 시작 이틀 후 95%가 남았다고 보고했습니다. 작업과 모델에 따라 체감이 다릅니다.",
    "ja": "同じ議論で月額100ドルの利用者は週の開始から2日後に95%が残っていると報告しました。タスクやモデルで体感は異なります。"
  },
  "Recent discussions remain largely critical, with Plus and Pro subscribers reporting disrupted workflows and rapid depletion. Some users report different experiences. These are individual reports, not measured population sentiment.": {
    "ko": "최근 토론에서 Plus와 Pro 구독자들이 작업 중단과 빠른 한도 소진을 보고하는 등 비판적인 반응이 많습니다. 다른 경험을 보고한 사용자도 있습니다. 전체 이용자의 민심을 측정한 통계는 아닙니다.",
    "ja": "最近の議論ではPlus・Pro利用者から作業の中断や急速な消費など批判的な報告が目立ちます。異なる体験も報告されています。全利用者の意見を測った統計ではありません。"
  },
  "Latest official review: shared allowance remains published": {
    "ko": "최신 공식 검토: 통합 한도 정책 유지",
    "ja": "最新の公式確認：統合上限ポリシーを継続掲載"
  },
  "The official shared-usage article and usage guidance still describe a combined allowance, and the release notes do not announce a reversal.": {
    "ko": "공식 통합 사용량 문서와 사용 가이드는 계속 통합 한도를 설명하며, 릴리스 노트에서 철회 발표는 확인되지 않았습니다.",
    "ja": "公式の利用上限記事と利用ガイドは引き続き統合上限を説明し、リリースノートに撤回の発表は確認されていません。"
  },
  "Primary": {
    "ko": "주 메뉴",
    "ja": "メインナビゲーション"
  },
  "Language": {
    "ko": "언어",
    "ja": "言語"
  },
  "ChatGPT Rollback Tracker home": {
    "ko": "ChatGPT 롤백 트래커 홈",
    "ja": "ChatGPT ロールバックトラッカー ホーム"
  },
  "Policy at a glance": {
    "ko": "정책 한눈에 보기",
    "ja": "ポリシー概要"
  },
  "Community": {
    "ko": "커뮤니티",
    "ja": "コミュニティ"
  },
  "Timeline": {
    "ko": "타임라인",
    "ja": "タイムライン"
  },
  "Sources": {
    "ko": "출처",
    "ja": "情報源"
  },
  "Copy link": {
    "ko": "링크 복사",
    "ja": "リンクをコピー"
  },
  "Has the shared usage policy been reversed?": {
    "ko": "통합 사용량 정책이 철회되었나요?",
    "ja": "利用上限の統合ポリシーは撤回されましたか？"
  },
  "Checking…": {
    "ko": "확인 중…",
    "ja": "確認中…"
  },
  "Loading the latest editorial review.": {
    "ko": "최신 검토 결과를 불러오는 중입니다.",
    "ja": "最新の確認結果を読み込み中です。"
  },
  "Pray for a rollback": {
    "ko": "철회 기원하기",
    "ja": "撤回を祈願"
  },
  "community wishes": {
    "ko": "누적 기원",
    "ja": "祈願回数"
  },
  "Loading…": {
    "ko": "불러오는 중…",
    "ja": "読み込み中…"
  },
  "Loading shared counter…": {
    "ko": "공유 카운터를 불러오는 중…",
    "ja": "共有カウンターを読み込み中…"
  },
  "Refresh count": {
    "ko": "횟수 새로고침",
    "ja": "回数を更新"
  },
  "Counter by": {
    "ko": "카운터 제공:",
    "ja": "カウンター提供："
  },
  "Counts wishes, not unique people.": {
    "ko": "참여 인원이 아닌 기원 횟수입니다.",
    "ja": "人数ではなく祈願回数です。"
  },
  "Last editorial review": {
    "ko": "마지막 검토",
    "ja": "最終確認"
  },
  "Automatic check pending": {
    "ko": "자동 점검 대기 중",
    "ja": "自動チェック待ち"
  },
  "TIME SINCE INTEGRATION ANNOUNCEMENT": {
    "ko": "통합 발표 이후 경과 시간",
    "ja": "統合発表からの経過時間"
  },
  "Public announcement": {
    "ko": "공식 발표",
    "ja": "公式発表"
  },
  "Elapsed from 00:00 UTC on the announcement date; exact rollout time is unknown.": {
    "ko": "발표일 00:00 UTC 기준이며, 정확한 적용 시각은 확인되지 않았습니다.",
    "ja": "発表日の00:00 UTCが基準です。正確な適用時刻は不明です。"
  },
  "PLUS ROLLOUT": {
    "ko": "PLUS 적용 현황",
    "ja": "PLUSへの適用状況"
  },
  "POLICY MONITOR": {
    "ko": "정책 모니터링",
    "ja": "ポリシー監視"
  },
  "Awaiting check": {
    "ko": "점검 대기 중",
    "ja": "チェック待ち"
  },
  "No automatic result loaded yet": {
    "ko": "자동 점검 결과 대기 중",
    "ja": "自動チェック結果の読み込み待ち"
  },
  "View GitHub Actions ↗": {
    "ko": "GitHub Actions 보기 ↗",
    "ja": "GitHub Actionsを見る ↗"
  },
  "Current policy": {
    "ko": "현재 정책",
    "ja": "現在のポリシー"
  },
  "Editorial review": {
    "ko": "검토 결과",
    "ja": "確認結果"
  },
  "Official source checks": {
    "ko": "공식 문서 자동 점검",
    "ja": "公式情報の自動チェック"
  },
  "Pending": {
    "ko": "대기 중",
    "ja": "待機中"
  },
  "Checking the published monitoring feed…": {
    "ko": "자동 점검 데이터를 불러오는 중…",
    "ja": "自動チェックデータを読み込み中…"
  },
  "Checks run approximately every 30 minutes. Expected wording is a signal, not proof that every policy detail is unchanged. A changed or unavailable source requires human review.": {
    "ko": "약 30분마다 점검합니다. 기존 문구 확인만으로 전체 정책이 유지된다고 단정할 수 없습니다. 문구 변경 또는 접속 실패 시 검토가 필요합니다.",
    "ja": "約30分ごとにチェックします。既存の文言だけでポリシー全体が不変とは断定できません。文言の変更や取得失敗時は確認が必要です。"
  },
  "View monitoring runs ↗": {
    "ko": "점검 실행 기록 보기 ↗",
    "ja": "チェック実行履歴を見る ↗"
  },
  "Community pulse": {
    "ko": "커뮤니티 반응",
    "ja": "コミュニティの反応"
  },
  "Editorial highlights": {
    "ko": "주요 반응",
    "ja": "注目の反応"
  },
  "WHAT PEOPLE ARE SAYING": {
    "ko": "사용자들의 목소리",
    "ja": "ユーザーの声"
  },
  "Loading discussion highlights…": {
    "ko": "주요 게시글을 불러오는 중…",
    "ja": "注目の投稿を読み込み中…"
  },
  "Recent Codex issue activity": {
    "ko": "최근 Codex 이슈 현황",
    "ja": "最近のCodexイシュー"
  },
  "Waiting for the automated search.": {
    "ko": "자동 검색 결과를 기다리는 중입니다.",
    "ja": "自動検索結果を待っています。"
  },
  "Browse Codex issues ↗": {
    "ko": "Codex 이슈 보기 ↗",
    "ja": "Codexイシューを見る ↗"
  },
  "Keyword-matched reports from the public issue tracker, including questions and possible bugs. Not a sentiment survey or a verified defect count.": {
    "ko": "공개 이슈 트래커의 키워드 일치 결과입니다. 질문과 버그 의심 사례를 포함하며, 여론조사나 확인된 결함 수가 아닙니다.",
    "ja": "公開イシュートラッカーのキーワード一致結果です。質問や不具合の疑いを含み、世論調査や確認済みの不具合件数ではありません。"
  },
  "Live issue titles are shown in their original language.": {
    "ko": "실시간 수집 이슈 제목은 원문으로 표시됩니다.",
    "ja": "自動取得されたイシューのタイトルは原文で表示されます。"
  },
  "Suggest a source ↗": {
    "ko": "출처 제보하기 ↗",
    "ja": "情報源を提案 ↗"
  },
  "Latest first": {
    "ko": "최신순",
    "ja": "新着順"
  },
  "How this works": {
    "ko": "운영 방식",
    "ja": "仕組み"
  },
  "We track official statements and distinguish them from community reports. A change to a help page or a quota reset is not, by itself, a policy reversal.": {
    "ko": "공식 발표와 커뮤니티 제보를 구분해 추적합니다. 도움말 수정이나 사용량 초기화만으로 정책 철회를 의미하지는 않습니다.",
    "ja": "公式発表とコミュニティからの報告を区別して追跡します。ヘルプページの変更や利用上限のリセットだけでは、ポリシー撤回を意味しません。"
  },
  "Scheduled checks publish machine-readable results separately from the editorial review. The dashboard is not a live account quota meter, public-opinion poll or prediction.": {
    "ko": "자동 점검 결과는 직접 검토한 현황과 별도로 공개합니다. 이 사이트는 실시간 계정 사용량 측정기, 여론조사 또는 예측 서비스가 아닙니다.",
    "ja": "自動チェック結果は管理者による確認結果とは別に公開します。このサイトは個別アカウントのリアルタイム利用量計、世論調査、予測サービスではありません。"
  },
  "Report an update or correction ↗": {
    "ko": "업데이트 또는 정정 제보 ↗",
    "ja": "更新・訂正を報告 ↗"
  },
  "Independent community project. Not affiliated with OpenAI.": {
    "ko": "독립적인 커뮤니티 프로젝트입니다. OpenAI와 관련이 없습니다.",
    "ja": "独立したコミュニティプロジェクトです。OpenAIとは関係ありません。"
  },
  "Open source on GitHub ↗": {
    "ko": "GitHub 오픈소스 ↗",
    "ja": "GitHubでソースを見る ↗"
  },
  "NO.": {
    "ko": "미철회",
    "ja": "未撤回"
  },
  "YES.": {
    "ko": "철회됨",
    "ja": "撤回済み"
  },
  "PARTIAL.": {
    "ko": "일부 철회",
    "ja": "一部撤回"
  },
  "UNKNOWN.": {
    "ko": "확인 불가",
    "ja": "確認不能"
  },
  "Reference: {date} UTC": {
    "ko": "기준: {date} UTC",
    "ja": "基準：{date} UTC"
  },
  "{d}d {h}h {m}m": {
    "ko": "{d}일 {h}시간 {m}분",
    "ja": "{d}日 {h}時間 {m}分"
  },
  "Official": {
    "ko": "공식",
    "ja": "公式"
  },
  "Community report": {
    "ko": "커뮤니티 제보",
    "ja": "コミュニティ報告"
  },
  "Read source": {
    "ko": "출처 보기",
    "ja": "情報源を見る"
  },
  "Reviewed {date}": {
    "ko": "검토: {date}",
    "ja": "確認：{date}"
  },
  "Snapshot {date}": {
    "ko": "기록: {date}",
    "ja": "記録：{date}"
  },
  "↑ {score} score at review": {
    "ko": "↑ {score}점 (기록 당시)",
    "ja": "↑ {score}ポイント（確認時）"
  },
  "Read discussion": {
    "ko": "게시글 보기",
    "ja": "投稿を見る"
  },
  "Unknown time": {
    "ko": "시각 미확인",
    "ja": "時刻不明"
  },
  "The monitoring feed is ready; the first scheduled result has not been published.": {
    "ko": "자동 점검 준비 완료. 첫 결과는 아직 공개되지 않았습니다.",
    "ja": "自動チェックの準備が完了しました。最初の結果はまだ公開されていません。"
  },
  "Check stale": {
    "ko": "점검 지연",
    "ja": "チェック遅延"
  },
  "Wording present": {
    "ko": "기존 문구 확인",
    "ja": "既存の文言を確認"
  },
  "Review needed": {
    "ko": "검토 필요",
    "ja": "要確認"
  },
  "Check unavailable": {
    "ko": "점검 불가",
    "ja": "チェック不可"
  },
  "Automatic check: {state}": {
    "ko": "자동 점검: {state}",
    "ja": "自動チェック：{state}"
  },
  "The latest published check is over two hours old. Do not treat it as a current result.": {
    "ko": "마지막 공개 점검으로부터 2시간 이상 지났습니다. 최신 결과로 간주하지 마세요.",
    "ja": "最終公開チェックから2時間以上経過しています。最新の結果として扱わないでください。"
  },
  "Expected shared-allowance and Instant-chat policy wording was found. The editorial status above remains a separate verification.": {
    "ko": "통합 한도 및 Instant 채팅에 관한 기존 정책 문구를 확인했습니다. 위의 철회 현황은 별도로 검토한 결과입니다.",
    "ja": "統合上限とInstantチャットに関する既存の文言を確認しました。上部の撤回状況は別途確認した結果です。"
  },
  "One or more source checks need attention. This does not establish a rollback; the main status is the last editorial review.": {
    "ko": "일부 공식 문서의 점검 결과에 검토가 필요합니다. 철회를 의미하지 않으며, 메인 현황은 마지막 검토 결과입니다.",
    "ja": "一部の公式情報に確認が必要です。撤回を示すものではなく、メインの状況は最終確認時の結果です。"
  },
  "Missing: {items}": {
    "ko": "미확인 문구: {items}",
    "ja": "未確認の文言：{items}"
  },
  "Expected wording found": {
    "ko": "기존 문구 확인",
    "ja": "既存の文言を確認"
  },
  "Source could not be checked": {
    "ko": "문서 확인 불가",
    "ja": "情報源を確認できません"
  },
  "Matched": {
    "ko": "일치",
    "ja": "一致"
  },
  "Review": {
    "ko": "검토",
    "ja": "確認"
  },
  "Unavailable": {
    "ko": "확인 불가",
    "ja": "取得不可"
  },
  "The latest automatic issue search could not be completed. No issue count is inferred.": {
    "ko": "최근 자동 이슈 검색을 완료하지 못했습니다. 이슈 수를 추정하지 않습니다.",
    "ja": "最新の自動検索を完了できませんでした。イシュー件数は推定しません。"
  },
  "{n} matches": {
    "ko": "일치 {n}건",
    "ja": "{n}件一致"
  },
  "{n}+ indexed matches": {
    "ko": "일치 {n}건 이상",
    "ja": "{n}件以上一致"
  },
  "Since {since} (UTC) · latest {n} results · checked {checked}{stale}.": {
    "ko": "{since} (UTC) 이후 · 최근 {n}건 · 점검 {checked}{stale}.",
    "ja": "{since} (UTC) 以降 · 最新{n}件 · 確認 {checked}{stale}。"
  },
  " · stale": {
    "ko": " · 점검 지연",
    "ja": " · チェック遅延"
  },
  "No matching issues returned by this search.": {
    "ko": "일치하는 이슈가 검색되지 않았습니다.",
    "ja": "一致するイシューが見つかりませんでした。"
  },
  "{n} comments": {
    "ko": "댓글 {n}개",
    "ja": "コメント{n}件"
  },
  "Closed": {
    "ko": "종료",
    "ja": "クローズ"
  },
  "Open": {
    "ko": "열림",
    "ja": "オープン"
  },
  "Feed unavailable": {
    "ko": "데이터 수신 불가",
    "ja": "データ取得不可"
  },
  "See GitHub Actions for run status.": {
    "ko": "GitHub Actions에서 실행 상태를 확인하세요.",
    "ja": "GitHub Actionsで実行状況をご確認ください。"
  },
  "The monitoring feed could not be loaded. The last editorial review is still shown above.": {
    "ko": "자동 점검 데이터를 불러오지 못했습니다. 위에는 마지막 검토 결과가 표시됩니다.",
    "ja": "自動チェックデータを取得できません。上部には最終確認時の結果が表示されています。"
  },
  "Automatic feed unavailable": {
    "ko": "자동 점검 데이터 수신 불가",
    "ja": "自動チェックデータ取得不可"
  },
  "Tracker data could not be loaded. Please check the official usage policy directly.": {
    "ko": "트래커 데이터를 불러오지 못했습니다. 공식 사용량 정책을 직접 확인하세요.",
    "ja": "トラッカーデータを取得できません。公式の利用上限ポリシーをご確認ください。"
  },
  "Official shared usage policy": {
    "ko": "공식 통합 사용량 정책",
    "ja": "公式の統合利用上限ポリシー"
  },
  "Link copied.": {
    "ko": "링크를 복사했습니다.",
    "ja": "リンクをコピーしました。"
  },
  "Copy the address from your browser.": {
    "ko": "브라우저에서 주소를 복사하세요.",
    "ja": "ブラウザからURLをコピーしてください。"
  },
  "Shared usage policy": {
    "ko": "통합 사용량 정책",
    "ja": "統合利用上限ポリシー"
  },
  "Usage guidance": {
    "ko": "사용량 안내",
    "ja": "利用上限ガイド"
  },
  "shared allowance": {
    "ko": "통합 한도",
    "ja": "統合上限"
  },
  "Instant exclusion": {
    "ko": "Instant 차감 제외",
    "ja": "Instantの除外"
  },
  "Plus included": {
    "ko": "Plus 포함",
    "ja": "Plusを含む"
  },
  "Plus rollout": {
    "ko": "Plus 순차 적용",
    "ja": "Plusへの順次適用"
  },
  "Pray for rollback": {
    "ko": "철회 기원하기",
    "ja": "撤回を祈願する"
  },
  "Counter unavailable": {
    "ko": "카운터 사용 불가",
    "ja": "カウンター利用不可"
  },
  "Tap to add a wish. Every click counts.": {
    "ko": "클릭할 때마다 기원 횟수가 증가합니다.",
    "ja": "クリックするたびに祈願回数が増えます。"
  },
  "Shared counter is temporarily unavailable. Try refreshing.": {
    "ko": "공유 카운터에 일시적으로 연결할 수 없습니다. 새로고침해 주세요.",
    "ja": "共有カウンターに一時的に接続できません。更新してください。"
  },
  "Sending wish…": {
    "ko": "기원 전송 중…",
    "ja": "祈願を送信中…"
  },
  "Sending wish · {n} more in queue": {
    "ko": "기원 전송 중 · 대기 {n}건",
    "ja": "祈願を送信中 · 待機{n}件"
  },
  "Wish counted! 🙏": {
    "ko": "기원 완료! 🙏",
    "ja": "祈願しました！ 🙏"
  },
  "{n} wishes counted! 🙏": {
    "ko": "{n}번 기원 완료! 🙏",
    "ja": "{n}回祈願しました！ 🙏"
  },
  "Could not confirm the last wish.": {
    "ko": "마지막 기원 결과를 확인하지 못했습니다.",
    "ja": "最後の祈願結果を確認できませんでした。"
  },
  "{n} queued wishes were not sent.": {
    "ko": "대기 중이던 기원 {n}건이 전송되지 않았습니다.",
    "ja": "待機中の祈願{n}件は送信されませんでした。"
  },
  "Refresh before trying again.": {
    "ko": "새로고침 후 다시 시도하세요.",
    "ja": "更新してから再度お試しください。"
  },
  "OpenAI's published policy still combines ChatGPT higher-reasoning and Codex usage. We have not found an official announcement reversing the policy as of the review date.": {
    "ko": "OpenAI의 공개 정책에 따르면 ChatGPT의 고급 추론과 Codex 사용량은 여전히 하나의 한도를 공유합니다. 검토일 기준 철회를 발표한 공식 공지는 확인되지 않았습니다.",
    "ja": "OpenAIの公開ポリシーでは、ChatGPTの高度な推論とCodexの利用上限は引き続き統合されています。確認日時点で撤回を発表する公式告知は見つかっていません。"
  },
  "Rolling out": {
    "ko": "순차 적용 중",
    "ja": "順次適用中"
  },
  "Official guidance still describes a rollout to Plus; full completion has not been confirmed.": {
    "ko": "공식 안내에는 여전히 Plus 순차 적용이 명시되어 있으며, 전체 적용 완료는 확인되지 않았습니다.",
    "ja": "公式ガイドでは引き続きPlusへの順次適用とされており、全ユーザーへの適用完了は確認されていません。"
  },
  "Shared policy remains published": {
    "ko": "통합 정책 문구 유지",
    "ja": "統合ポリシーの文言を維持"
  },
  "The official help article continues to describe the combined allowance for Plus, Pro and Business. A reversal has not been confirmed.": {
    "ko": "공식 도움말은 여전히 Plus, Pro, Business의 통합 한도를 안내하고 있습니다. 철회는 확인되지 않았습니다.",
    "ja": "公式ヘルプでは引き続きPlus、Pro、Businessの統合上限を説明しています。撤回は確認されていません。"
  },
  "Requests to restore separate allowances grow": {
    "ko": "개별 한도 복구 요구 증가",
    "ja": "個別の利用上限を戻す要望が増加"
  },
  "Subscribers are asking for separate limits and clearer usage accounting in OpenAI's developer forum. Individual reports do not establish overall cancellation rates.": {
    "ko": "OpenAI 개발자 포럼에서 구독자들이 한도를 다시 분리하고 사용량 계산을 명확히 해 달라고 요청하고 있습니다. 개별 제보로 전체 해지율을 알 수는 없습니다.",
    "ja": "OpenAIの開発者フォーラムで、利用上限の再分離と利用量計算の明確化を求める声が上がっています。個別の報告から全体の解約率は判断できません。"
  },
  "Rapid usage depletion reported": {
    "ko": "빠른 사용량 소진 제보",
    "ja": "利用上限の急速な消費が報告"
  },
  "Users report unexpectedly fast allowance consumption after the transition. These reports are not a confirmed diagnosis of a billing or metering bug.": {
    "ko": "전환 이후 예상보다 빠른 한도 소진을 제보하는 사용자가 있습니다. 과금 또는 집계 오류로 확인된 것은 아닙니다.",
    "ja": "移行後、予想以上に早く利用上限を消費するとの報告があります。課金や計測の不具合と確認されたわけではありません。"
  },
  "Chat and Work integration announced": {
    "ko": "Chat과 Work 통합 발표",
    "ja": "ChatとWorkの統合を発表"
  },
  "OpenAI announced a unified interface and shared ChatGPT/Codex usage allowance, with a staged rollout to paying plans.": {
    "ko": "OpenAI가 통합 인터페이스와 ChatGPT/Codex 공유 한도를 발표했으며, 유료 요금제에 순차 적용한다고 안내했습니다.",
    "ja": "OpenAIがインターフェースの統合とChatGPT/Codexの共有上限を発表し、有料プランへ段階的に適用すると案内しました。"
  },
  "OpenAI Help Center": {
    "ko": "OpenAI 도움말 센터",
    "ja": "OpenAIヘルプセンター"
  },
  "Shared usage rules and plan limits": {
    "ko": "통합 사용량 규칙과 요금제별 한도",
    "ja": "統合利用上限のルールとプラン別の上限"
  },
  "OpenAI usage guidance": {
    "ko": "OpenAI 사용량 안내",
    "ja": "OpenAI利用上限ガイド"
  },
  "Plus rollout and what counts toward the shared allowance": {
    "ko": "Plus 적용 현황과 통합 한도 차감 대상",
    "ja": "Plusへの適用状況と統合上限の対象"
  },
  "OpenAI release notes": {
    "ko": "OpenAI 릴리스 노트",
    "ja": "OpenAIリリースノート"
  },
  "Official product and policy announcements": {
    "ko": "공식 제품 및 정책 발표",
    "ja": "公式の製品・ポリシー発表"
  },
  "OpenAI Developer Community": {
    "ko": "OpenAI 개발자 커뮤니티",
    "ja": "OpenAI開発者コミュニティ"
  },
  "Community feedback and requests for separation": {
    "ko": "사용자 의견 및 한도 분리 요청",
    "ja": "ユーザーの意見と上限分離の要望"
  },
  "Codex GitHub issues": {
    "ko": "Codex GitHub 이슈",
    "ja": "Codex GitHubイシュー"
  },
  "User-reported usage and metering issues": {
    "ko": "사용자 제보 및 사용량 집계 문제",
    "ja": "ユーザーからの報告と利用量計測の問題"
  },
  "r/ChatGPT": {
    "ko": "r/ChatGPT",
    "ja": "r/ChatGPT"
  },
  "Public discussion; not representative survey data": {
    "ko": "공개 토론이며 대표성 있는 여론조사 자료가 아닙니다.",
    "ja": "公開の議論であり、代表性のある世論調査ではありません。"
  },
  "Advanced reasoning + Codex": {
    "ko": "고급 추론 + Codex",
    "ja": "高度な推論 + Codex"
  },
  "Shared allowance": {
    "ko": "통합 한도",
    "ja": "統合上限"
  },
  "Advanced models, reasoning, Voice and image generation count toward the shared allowance.": {
    "ko": "고급 모델, 추론, 음성, 이미지 생성은 통합 한도에서 차감됩니다.",
    "ja": "高度なモデル、推論、音声、画像生成は統合上限の対象です。"
  },
  "Instant text chat": {
    "ko": "Instant 텍스트 채팅",
    "ja": "Instantテキストチャット"
  },
  "Unlimited": {
    "ko": "무제한",
    "ja": "無制限"
  },
  "Does not draw from the shared allowance under the published rules, subject to abuse safeguards.": {
    "ko": "공개 정책에 따르면 악용 방지 규칙이 적용되며, 통합 한도를 차감하지 않습니다.",
    "ja": "公開ポリシーでは、不正利用防止の制限を除き、統合上限を消費しません。"
  },
  "Plus limits": {
    "ko": "Plus 한도",
    "ja": "Plusの上限"
  },
  "5-hour + weekly": {
    "ko": "5시간 + 주간",
    "ja": "5時間 + 週間"
  },
  "Both allowances must have remaining capacity.": {
    "ko": "두 가지 한도에 모두 잔여 사용량이 필요합니다.",
    "ja": "両方の利用上限に残量が必要です。"
  },
  "The highlighted discussions are largely critical. Users report faster depletion, disrupted workflows and cancellation intentions; other posts ask for clarification or preservation of capacity.": {
    "ko": "선별한 게시글에서는 비판적인 반응이 주를 이룹니다. 빠른 사용량 소진, 작업 흐름의 문제, 구독 해지 의사를 제보하는 한편, 한도에 대한 설명과 기존 사용량 유지를 요청하는 의견도 있습니다.",
    "ja": "選んだ投稿では批判的な反応が目立ちます。利用上限の急速な消費、作業への影響、解約の意向が報告される一方、詳しい説明や従来の利用量の維持を求める声もあります。"
  },
  "Editorial selection of public posts, not a representative survey. Reddit scores are snapshots, not unique supporters or cancellation counts.": {
    "ko": "공개 게시글을 선별한 기록이며 대표성 있는 여론조사가 아닙니다. Reddit 점수는 확인 당시 수치로, 고유 지지자나 해지 건수를 뜻하지 않습니다.",
    "ja": "公開投稿を選んだ記録であり、代表性のある世論調査ではありません。Redditのスコアは確認時点の値で、賛同者の実人数や解約件数ではありません。"
  },
  "Cancellation reported": {
    "ko": "해지 제보",
    "ja": "解約報告"
  },
  "Plus subscriber says they are cancelling": {
    "ko": "Plus 구독자가 해지 의사 표명",
    "ja": "Plus利用者が解約を表明"
  },
  "A subscriber objects to everyday chats drawing on usage and says they are cancelling Plus.": {
    "ko": "일상적인 대화가 사용량을 차감하는 것에 반발하며 Plus를 해지한다고 밝혔습니다.",
    "ja": "日常会話で利用上限を消費することに反発し、Plusを解約すると述べています。"
  },
  "Workflow disruption": {
    "ko": "작업 흐름 문제",
    "ja": "作業への影響"
  },
  "Shared limits interrupt school and work": {
    "ko": "통합 한도로 학업과 작업에 지장",
    "ja": "統合上限が学業と作業に影響"
  },
  "The poster describes running out of Work usage and losing access to higher-reasoning Chat, then reports cancelling.": {
    "ko": "Work 사용량을 소진한 후 고급 추론 Chat 이용이 어려워졌으며, 구독을 해지했다고 제보했습니다.",
    "ja": "Workの利用上限を使い切ると高度な推論Chatも利用できなくなり、解約したと報告しています。"
  },
  "Subscriber objects to hitting limits after casual conversation": {
    "ko": "일상 대화 중 한도 도달에 반발",
    "ja": "日常会話での上限到達に反発"
  },
  "The poster reports reaching a limit after an hour and describes cancelling.": {
    "ko": "약 한 시간의 대화 이후 한도에 도달했다고 제보하며 구독 해지를 설명했습니다.",
    "ja": "約1時間の会話で上限に達したと報告し、解約について述べています。"
  },
  "Value concerns": {
    "ko": "가치 하락 우려",
    "ja": "価値低下への懸念"
  },
  "Subscriber says Plus value has fallen": {
    "ko": "Plus의 가치가 낮아졌다는 의견",
    "ja": "Plusの価値が低下したとの意見"
  },
  "A long-term subscriber criticizes the shared policy and says it changes their assessment of the paid plan.": {
    "ko": "장기 구독자가 통합 정책을 비판하며 유료 요금제의 가치에 대한 평가가 달라졌다고 밝혔습니다.",
    "ja": "長期利用者が統合ポリシーを批判し、有料プランの価値への評価が変わったと述べています。"
  },
  "Clarification": {
    "ko": "설명 요청",
    "ja": "説明要望"
  },
  "Pro user asks how the weekly allowance changed": {
    "ko": "Pro 사용자가 주간 한도 변경에 대해 질문",
    "ja": "Pro利用者が週間上限の変更について質問"
  },
  "Requests clarification about practical Codex capacity and historical usage percentages following migration.": {
    "ko": "전환 후 실질적인 Codex 사용량과 과거 사용량 비율이 어떻게 바뀌었는지에 대한 설명을 요청합니다.",
    "ja": "移行後のCodexの実質的な利用量と、過去の利用率の扱いについて説明を求めています。"
  },
  "Restore separate limits": {
    "ko": "개별 한도 복구 요청",
    "ja": "個別上限の復元要望"
  },
  "Plus subscriber requests independent usage limits": {
    "ko": "Plus 구독자가 독립적인 사용 한도 복구 요청",
    "ja": "Plus利用者が独立した利用上限の復元を要望"
  },
  "A forum reply from OpenAI Support acknowledges the workflow concern and says there is no documented switch back after migration.": {
    "ko": "OpenAI 지원 측 포럼 답변은 작업 흐름 문제를 인정하고, 전환 후 분리 상태로 되돌리는 공식 방법은 없다고 설명했습니다.",
    "ja": "OpenAIサポートは作業への影響に理解を示し、移行後に個別上限へ戻す公式手段はないと回答しました。"
  },
  "Codex issues": {
    "ko": "Codex 이슈",
    "ja": "Codexイシュー"
  }
};
  const languages = ["en", "ko", "ja"];
  const storageKey = "rollback-tracker:language";
  const select = document.getElementById("language-select");
  let language = "en";
  try {
    const saved = localStorage.getItem(storageKey);
    if (languages.includes(saved)) language = saved;
  } catch { /* default English */ }
  function t(key, values = {}) {
    const translation = language === "en" ? key : translations[key]?.[language] || key;
    return typeof translation === "string" ? translation.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => Object.hasOwn(values, name) ? String(values[name]) : match) : translation;
  }
  function locale() { return language === "ko" ? "ko-KR" : language === "ja" ? "ja-JP" : "en-US"; }
  function applyStatic() {
    document.documentElement.lang = language;
    select.value = language;
    for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = t(node.dataset.i18n);
    for (const node of document.querySelectorAll("[data-i18n-aria]")) node.setAttribute("aria-label", t(node.dataset.i18nAria));
  }
  function change(next) {
    if (!languages.includes(next)) return;
    language = next;
    try { localStorage.setItem(storageKey, language); } catch { /* session only */ }
    applyStatic();
    document.dispatchEvent(new Event("tracker:languagechange"));
  }
  select.addEventListener("change", () => change(select.value));
  applyStatic();
  return { t, locale, change, get language() { return language; } };
})();
