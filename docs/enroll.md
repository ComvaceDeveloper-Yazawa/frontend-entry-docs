# 研修リポジトリの払い出し（GitHub Actions）

新しい受講生が自分専用の課題リポジトリを作る仕組みです。カリキュラムの #9「8.環境構築_課題のクローン」で受講生が使います。

- 受付リポジトリ: [comvace-it-solution/comvace-training-enroll](https://github.com/comvace-it-solution/comvace-training-enroll)（public）
- 受講生に渡すURL: <https://github.com/comvace-it-solution/comvace-training-enroll/issues/new?template=enroll.yml>
- 中身: `README.md`（運用）、`SETUP.md`（初回セットアップ）、Issueフォーム、ワークフロー1本、点検用スクリプト2本

この資料は、受付リポジトリの `main`（最新コミット `261dcb8`）を読んで書いています。詳しい手順は、リポジトリ内の README と SETUP が正本です。

## 何を置き換えたものか

GitHub Classroom（2026-08-28に廃止）の、「招待URLを開くと、org内に自分専用のプライベートリポジトリができる」流れを、GitHubの標準機能だけで作り直したものです。担当者は受講生が増えても何もする必要がなく、同じURLを渡すだけです。

## 全体の流れ

```
受講生がURLを開く
  └ Issueフォーム（enroll.yml）を送信 ─ enroll ラベルが自動で付く
      └ provision ワークフローが起動（issues: opened）
          1. 「受け付けました」とコメントし、タイトルを書き換え、processing ラベルを付ける
          2. 受付中か（ENROLL_OPEN）、コースが courses.json にあるかを確認する
          3. GitHub App のトークンを発行する
          4. 直近24時間の払い出し数が上限（ENROLL_MAX_PER_DAY）以内かを確認する
          5. テンプレートからプライベートリポジトリを作る
          6. 受講生本人を外部コラボレーター（Write）として招待する
          7. 1のコメントを「完了」に書き換え、SSH URLを載せる
             provisioned ラベルを付けて、Issueをクローズしてロックする
```

受講生には1分ほどで招待メールが届きます。**招待を承認するまで、リポジトリは開けません。**

## 構成要素

| 要素 | 場所 | 役割 |
|---|---|---|
| Issueフォーム | `.github/ISSUE_TEMPLATE/enroll.yml` | 受講生が入力するフォーム。コース（選択式）、お名前、確認チェックの3項目 |
| フォーム以外の禁止 | `.github/ISSUE_TEMPLATE/config.yml` | `blank_issues_enabled: false`。自由記述のIssueは作れない |
| ワークフロー | `.github/workflows/provision.yml` | 払い出しの本体。ジョブは1つ |
| コース定義 | `courses.json` | コース名と、テンプレートリポジトリ・リポジトリ名の接頭辞の対応 |
| GitHub App | `comvace-training-provisioner` | リポジトリを作り、コラボレーターを追加する主体 |
| 点検スクリプト | `scripts/setup-org.sh` | 前提条件を点検し、足りないラベルを作る |
| App登録スクリプト | `scripts/register-app.py` | App Manifestフローで、権限を設定済みの状態でAppを登録する |

### コース定義（現在）

```json
{
  "frontend-basic": {
    "template": "comvace-inc-frontend-basic-training",
    "repoPrefix": "comvace-frontend-training"
  }
}
```

作られるリポジトリ名は `<repoPrefix>-<GitHubアカウント名>` です。例: `comvace-frontend-training-ComvaceDeveloper-Yazawa`

任意の設定に `instructorTeam`（Adminを付けるチーム）と `inviteToOrg`（orgにも招待する）がありますが、現在はどちらも使っていません。

### 設定値

| 種類 | 名前 | 現在 | 意味 |
|---|---|---|---|
| 変数 | `PROVISIONER_APP_ID` | 設定済み | GitHub AppのID |
| シークレット | `PROVISIONER_APP_PRIVATE_KEY` | 設定済み | GitHub Appの秘密鍵 |
| 変数 | `ENROLL_OPEN` | 未設定（受付中） | `false` にすると、申請を自動で却下する |
| 変数 | `ENROLL_MAX_PER_DAY` | 未設定（10件） | 24時間あたりの払い出し上限 |

## 権限の考え方

**トークンの使い分け**
- **`GITHUB_TOKEN`**: 受付リポジトリのIssue操作（コメント、ラベル、クローズ）だけに使います。ワークフローの権限は `contents: read` と `issues: write` に絞っています。
- **GitHub Appのトークン**: リポジトリの作成とコラボレーターの追加に使います。
  - 権限: Administration（Read and write）、Contents（Read-only）、Metadata（Read-only）
  - org単位で発行します（`owner` を指定）。作る先のリポジトリはまだ存在しないので、リポジトリ単位では発行できないためです。
  - 同じ理由で、Appのインストール範囲は **All repositories** にする必要があります。
  - 個人のアクセストークン（PAT）ではなくAppを使うのは、権限を絞れて、担当者が退職したときに失効させる管理が要らないためです。

**「本人と担当者だけが見える」の実現方法**
- **orgの既定の権限（Base permissions）が `No permission`**: 他の受講生からは見えません。
- **受講生本人を外部コラボレーター（Write）として追加**: 本人は読み書きできます。orgのメンバーにはしないので、orgの席を使いません。
- **org Ownerは全リポジトリを見られる**: 担当者は見られます。

**受講生の特定**
- 受講生は、Issueを作ったアカウント（`github.event.issue.user.login`）で特定します。Issue本文の入力は使いません。
- 作成者は偽装できないので、他人のアカウント名で払い出すことはできません。

## 安全対策

招待URLを知っていれば、誰でも払い出せます。Classroomと同じ設計で、名簿による事前の許可はしていません。その代わり、悪用されたときの影響を小さくしています。

| 仕掛け | 効果 |
|---|---|
| orgへの自動招待をしない | 第三者がorgのメンバーにはなれない |
| 24時間あたりの上限（既定10件） | URLが漏れても大量には作られない。上限に達すると、担当者が確認するまでIssueを開いたまま残す |
| 受付スイッチ `ENROLL_OPEN` | 研修の開始時期だけ受付を開けられる |
| リポジトリは常にprivate | 作った人に見えるのは、自分のコピー1つだけ |
| 同時に1件ずつ処理（`concurrency: provision`） | 同時に申請が来ても、上限のチェックをすり抜けない |
| Issue本文は `env` 経由で受け取る | 受講生が入力した文字列を `run:` に直接展開しない。シェルインジェクション対策 |

## 失敗したとき

| 状況 | Issueの扱い | 受講生に出る表示 |
|---|---|---|
| 受付停止中、またはコースが不正 | 「対象外」としてクローズ | 却下の理由 |
| 上限に到達した | 開いたまま。`provision-failed` ラベルを付ける | 担当者に連絡するよう案内 |
| GitHub側の一時エラー、テンプレートの複製が終わらない | 開いたまま。`provision-failed` ラベルを付ける | 時間をおいて再送信するよう案内 |
| 想定外のエラー | 開いたまま。`provision-failed` ラベルを付ける | 「閉じないでください」と、実行ログのURL |

**作り直しても安全な仕組み**
- **一時エラーの再試行**: 5xxと429のときだけ、最大3回再試行します。4xxはすぐに失敗させます。
- **空のリポジトリの片付け**: 作成の途中で失敗して空のリポジトリが残った場合は、サイズとブランチ数がどちらも0であることを確かめてから削除します。
- **二重申請**: すでに中身のあるリポジトリがあれば、作り直さずにそのまま使います。上限の件数にも数えません。

これらのおかげで、受講生がもう一度フォームを送信すれば、二重に作られることなく処理し直せます。

**対応が必要な申請の一覧:** [provision-failed の付いた開いているIssue](https://github.com/comvace-it-solution/comvace-training-enroll/issues?q=is%3Aopen+label%3Aprovision-failed)

## よくある運用

```sh
REPO=comvace-it-solution/comvace-training-enroll

# 受付を止める / 再開する
gh variable set ENROLL_OPEN --repo "$REPO" --body false
gh variable set ENROLL_OPEN --repo "$REPO" --body true

# 一度に大人数を受け入れる前に上限を上げる
gh variable set ENROLL_MAX_PER_DAY --repo "$REPO" --body 30

# 前提条件を点検する（足りないラベルは作られる）
./scripts/setup-org.sh "$REPO"

# 払い出し済みのリポジトリの一覧
gh repo list comvace-it-solution --limit 200 --json name,createdAt \
  --jq '.[] | select(.name | startswith("comvace-frontend-training-")) | [.createdAt, .name] | @tsv' | sort

# 身に覚えのない払い出しを消す
gh repo delete comvace-it-solution/comvace-frontend-training-<アカウント名> --yes
```

- **コースを追加するとき:** `courses.json` と、`enroll.yml` の `options` の両方にコース名を足します。2か所の値は一致させる必要があります。
- **担当者の通知設定:** 受付リポジトリをWatchしておくと、申請のたびに通知が届きます。

## つまずきやすいところ

- **申請しても何も起こらない:** `enroll` ラベルがリポジトリに存在しないと、フォームからの付与が無視され、ワークフローも動きません。`setup-org.sh` を実行してラベルを作ってください。それでも動かなければ、Actionsが無効になっていないか確認します。
- **受講生が「リポジトリが見つからない」と言う:** 招待を承認していません。承認しないと開けないのはGitHubの仕様です。
- **作成が403で失敗する:** Appの権限が足りないか、インストール範囲が All repositories になっていません。Appの権限を後から変えた場合は、org Ownerが承認するまで、古い権限のまま動きます。
- **テンプレートのフラグ:** `comvace-inc-frontend-basic-training` は、Template repository のフラグが有効でないと払い出しに失敗します。現在は有効です。

## 現状と、カリキュラムとのずれ

この資料を作った時点で確認した事実です。

- **動作状況:** 直近のワークフロー実行（8件）はすべて成功しています。Issue #6〜#13 はすべて `provisioned` でクローズされています。
- **リポジトリ名がカリキュラムと違う:** カリキュラム #9 の例は `comvace-frontend-traning-<名前>-<アカウント>` です。現在作られるのは `comvace-frontend-training-<アカウント>` です。綴り（traning / training）も、名前を含むかどうかも違います。#10 の `cd` の例も古い名前のままです。
- **SETUP.mdの説明が実態と違う:** SETUP.md は、受付リポジトリがpublicだと公開される情報を「どのGitHubアカウントがいつ申請したか」と「払い出されたリポジトリ名」としています。実際には、Issue本文に**フォームで入力したフルネーム**が残り、これも誰でも見られます（README の「氏名の申告を含む」という記述のとおりです）。
