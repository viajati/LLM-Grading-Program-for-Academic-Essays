import React, { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeRaw from "rehype-raw";

export default function FeedbackPage() {
  const { filename } = useParams<{ filename: string }>();
  const { state } = useLocation() as { state?: { title?: string; date?: string } };
  const [md, setMd] = useState("");

  useEffect(() => {
    if (!filename) return;
    fetch(`http://localhost:8000/api/markdown/${filename}`)
      .then(r => {
        if (!r.ok) throw new Error("not found");
        return r.text();
      })
      .then(setMd)
      .catch(() =>
        setMd(`# Not found\nFile \`${filename}.md\` not found on server.`)
      );
  }, [filename]);

  // Palette
  const PALETTE = {
    pageBgTop: "#F5F3FF",
    pageBgBot: "#EEF2FF",
    headerA: "#7C3AED",
    headerB: "#6366F1",
    ink: "#0F172A",
    paper: "#FFFFFF",
    border: "rgba(15,23,42,0.12)",
  };

  const S = {
    pageBg: {
      minHeight: "100vh",
      background: `linear-gradient(180deg, ${PALETTE.pageBgTop}, ${PALETTE.pageBgBot})`,
      padding: "32px 16px",
    } as React.CSSProperties,
    shell: { maxWidth: 1120, margin: "0 auto" },
    paper: {
      width: "min(920px, 100%)",
      margin: "0 auto",
      background: PALETTE.paper,
      borderRadius: 18,
      boxShadow: "0 28px 60px rgba(17,24,39,.12), 0 10px 24px rgba(17,24,39,.08)",
      border: `1px solid ${PALETTE.border}`,
      overflow: "hidden",
    } as React.CSSProperties,
    header: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "18px 22px",
      background: `linear-gradient(135deg, ${PALETTE.headerA}, ${PALETTE.headerB})`,
      color: "#fff",
    } as React.CSSProperties,
    back: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 10px",
      borderRadius: 10,
      textDecoration: "none",
      background: "rgba(255,255,255,.14)",
      color: "#fff",
      border: "1px solid rgba(255,255,255,.25)",
      backdropFilter: "blur(4px)",
    } as React.CSSProperties,
    title: { fontWeight: 700, fontSize: 20, color: "#fff" },
    date: { fontSize: 13, color: "rgba(255,255,255,.85)" },
    content: {
      padding: "28px 34px 40px",
      color: PALETTE.ink,
      background:
        "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,.98) 100%)",
    } as React.CSSProperties,
    prose: {
      maxWidth: "72ch",
      margin: "0 auto",
      lineHeight: 1.7,
      fontSize: "1.05rem",
      color: PALETTE.ink,
    } as React.CSSProperties,
  };

  return (
    <div style={S.pageBg}>
      <div style={S.shell}>
        <div style={S.paper}>
          <div style={S.header}>
            <Link to="/history" style={S.back}>← Back</Link>
            <div style={{ textAlign: "right" }}>
              <div style={S.title}>{state?.title ?? filename}</div>
              {state?.date && <div style={S.date}>Date: {state.date}</div>}
            </div>
          </div>

          <article style={S.content}>
            <div style={S.prose}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, rehypeSlug, rehypeAutolinkHeadings]}
              >
                {md}
              </ReactMarkdown>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
