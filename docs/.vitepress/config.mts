import { defineConfig } from "vitepress";

export default defineConfig({
  lang: "ja",
  base: "/frontend-entry-docs/",
  title: "フロントエンドエントリー",
  description: "フロントエンドエントリーコースについての資料",
  cleanUrls: true,
  // 問題点のページは一旦非表示。戻すときはこの行を消し、nav と sidebar に /issues を足す
  srcExclude: ["issues.md"],
  lastUpdated: true,
  themeConfig: {
    nav: [
      { text: "教育の目的", link: "/purpose" },
      { text: "スキルマップ", link: "/skills" },
      { text: "カリキュラム", link: "/curriculum" },
      { text: "払い出し", link: "/enroll" },
    ],
    sidebar: [
      { text: "はじめに", link: "/" },
      { text: "教育の目的", link: "/purpose" },
      { text: "スキルマップ", link: "/skills" },
      { text: "カリキュラムまとめ", link: "/curriculum" },
      { text: "リポジトリの払い出し", link: "/enroll" },
    ],
    outline: { level: [2, 3], label: "目次" },
    search: { provider: "local" },
    docFooter: { prev: "前のページ", next: "次のページ" },
    lastUpdated: { text: "最終更新" },
    darkModeSwitchLabel: "表示モード",
    sidebarMenuLabel: "メニュー",
    returnToTopLabel: "ページトップへ",
  },
});
