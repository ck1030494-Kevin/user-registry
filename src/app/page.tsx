"use client";
import { useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !birthdate) {
      setStatus("error");
      setMessage("請填寫所有欄位");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, birthdate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "提交失敗");
      setStatus("success");
      setMessage(`✓ ${data.user.name}，您的資料已成功登記！`);
      setName("");
      setBirthdate("");
      setTimeout(() => setStatus("idle"), 4000);
    } catch (err: unknown) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "發生錯誤，請稍後再試");
    }
  }

  return (
    <div className={styles.page}>
      {/* background grid */}
      <div className={styles.grid} aria-hidden />

      <header className={styles.header}>
        <span className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="1" y="1" width="8" height="8" rx="2" fill="var(--accent)" />
            <rect x="13" y="1" width="8" height="8" rx="2" fill="var(--accent2)" opacity=".6" />
            <rect x="1" y="13" width="8" height="8" rx="2" fill="var(--accent2)" opacity=".6" />
            <rect x="13" y="13" width="8" height="8" rx="2" fill="var(--accent)" opacity=".3" />
          </svg>
          登記系統
        </span>
        <Link href="/admin" className={styles.adminLink}>
          後台管理 →
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.card} style={{ animation: "fadeUp .6s ease both" }}>
          <div className={styles.cardHeader}>
            <h1 className={styles.title}>用戶資料登記</h1>
            <p className={styles.subtitle}>請輸入您的姓名與出生年月日</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="name">
                姓名
              </label>
              <input
                id="name"
                className={styles.input}
                type="text"
                placeholder="請輸入您的姓名"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={status === "loading"}
                autoComplete="name"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="birthdate">
                出生年月日
              </label>
              <input
                id="birthdate"
                className={styles.input}
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                disabled={status === "loading"}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>

            {(status === "success" || status === "error") && (
              <div className={`${styles.toast} ${styles[status]}`} role="alert">
                {message}
              </div>
            )}

            <button
              type="submit"
              className={styles.btn}
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <span className={styles.spinner} />
              ) : (
                "提交登記"
              )}
            </button>
          </form>
        </div>

        <p className={styles.hint}>
          資料僅供系統管理使用，不會對外公開。
        </p>
      </main>
    </div>
  );
}
