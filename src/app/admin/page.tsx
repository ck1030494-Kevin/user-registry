"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import styles from "./admin.module.css";

interface User {
  id: string;
  name: string;
  birthdate: string;
  createdAt: string;
}

function calcAge(birthdate: string): number {
  const b = new Date(birthdate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function formatCreated(iso: string) {
  return new Date(iso).toLocaleString("zh-TW", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [sortField, setSortField] = useState<"name" | "birthdate" | "createdAt">("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  async function handleDelete(id: string) {
    if (!confirm("確定要刪除這筆資料嗎？")) return;
    setDeleting(id);
    await fetch(`/api/users?id=${id}`, { method: "DELETE" });
    setDeleting(null);
    fetchUsers();
  }

  function toggleSort(field: typeof sortField) {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  }

  const filtered = users
    .filter(u => u.name.includes(search) || u.birthdate.includes(search))
    .sort((a, b) => {
      const va = a[sortField], vb = b[sortField];
      return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });

  const avgAge = users.length
    ? Math.round(users.reduce((s, u) => s + calcAge(u.birthdate), 0) / users.length)
    : 0;

  return (
    <div className={styles.page}>
      <div className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <div className={styles.logo}>
            <svg width="20" height="20" viewBox="0 0 22 22" fill="none">
              <rect x="1" y="1" width="8" height="8" rx="2" fill="var(--accent)" />
              <rect x="13" y="1" width="8" height="8" rx="2" fill="var(--accent2)" opacity=".6" />
              <rect x="1" y="13" width="8" height="8" rx="2" fill="var(--accent2)" opacity=".6" />
              <rect x="13" y="13" width="8" height="8" rx="2" fill="var(--accent)" opacity=".3" />
            </svg>
            後台管理
          </div>
          <nav className={styles.nav}>
            <span className={`${styles.navItem} ${styles.active}`}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              用戶列表
            </span>
          </nav>
        </div>
        <Link href="/" className={styles.backBtn}>
          ← 回到登記頁面
        </Link>
      </div>

      <div className={styles.content}>
        <header className={styles.topbar}>
          <div>
            <h1 className={styles.pageTitle}>用戶資料管理</h1>
            <p className={styles.pageDesc}>查看與管理所有已登記用戶</p>
          </div>
          <button className={styles.refreshBtn} onClick={fetchUsers} title="重新整理">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 8A5.5 5.5 0 1 1 8 2.5c1.8 0 3.4.87 4.4 2.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M10 4.5L12.5 5 13 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </header>

        {/* Stats */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>總人數</span>
            <span className={styles.statValue}>{users.length}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>平均年齡</span>
            <span className={styles.statValue}>{users.length ? avgAge : "—"}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>今日新增</span>
            <span className={styles.statValue}>
              {users.filter(u => new Date(u.createdAt).toDateString() === new Date().toDateString()).length}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>搜尋結果</span>
            <span className={styles.statValue}>{filtered.length}</span>
          </div>
        </div>

        {/* Search */}
        <div className={styles.toolbar}>
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} width="15" height="15" viewBox="0 0 15 15" fill="none"><circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.5"/><path d="M10 10l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            <input
              className={styles.search}
              type="text"
              placeholder="搜尋姓名或日期..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className={styles.tableWrap}>
          {loading ? (
            <div className={styles.empty}>
              <div className={styles.loadingDots}><span/><span/><span/></div>
              載入中...
            </div>
          ) : filtered.length === 0 ? (
            <div className={styles.empty}>
              {users.length === 0 ? "尚無登記資料" : "找不到符合的資料"}
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>#</th>
                  <th
                    className={`${styles.th} ${styles.sortable} ${sortField === "name" ? styles.sorted : ""}`}
                    onClick={() => toggleSort("name")}
                  >
                    姓名 {sortField === "name" && (sortDir === "asc" ? "↑" : "↓")}
                  </th>
                  <th
                    className={`${styles.th} ${styles.sortable} ${sortField === "birthdate" ? styles.sorted : ""}`}
                    onClick={() => toggleSort("birthdate")}
                  >
                    出生日期 {sortField === "birthdate" && (sortDir === "asc" ? "↑" : "↓")}
                  </th>
                  <th className={styles.th}>年齡</th>
                  <th
                    className={`${styles.th} ${styles.sortable} ${sortField === "createdAt" ? styles.sorted : ""}`}
                    onClick={() => toggleSort("createdAt")}
                  >
                    登記時間 {sortField === "createdAt" && (sortDir === "asc" ? "↑" : "↓")}
                  </th>
                  <th className={styles.th}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u.id} className={styles.tr} style={{ animationDelay: `${i * 30}ms` }}>
                    <td className={`${styles.td} ${styles.idx}`}>{i + 1}</td>
                    <td className={`${styles.td} ${styles.nameCell}`}>
                      <span className={styles.avatar}>{u.name[0]}</span>
                      {u.name}
                    </td>
                    <td className={styles.td}>{formatDate(u.birthdate)}</td>
                    <td className={styles.td}>
                      <span className={styles.ageBadge}>{calcAge(u.birthdate)} 歲</span>
                    </td>
                    <td className={`${styles.td} ${styles.dimText}`}>{formatCreated(u.createdAt)}</td>
                    <td className={styles.td}>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(u.id)}
                        disabled={deleting === u.id}
                        title="刪除"
                      >
                        {deleting === u.id ? "…" : "✕"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
