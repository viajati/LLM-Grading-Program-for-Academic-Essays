import React, { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeRaw from "rehype-raw";

// ✅ Helper function to generate markdown from cleaned data
const generateMarkdownFromData = (data: any) => {
  console.log("🔍 DEBUG: Generating markdown from data:", data);
  
  let markdown = `# Essay Feedback\n\n`;
  markdown += `**Score:** ${data.score}%\n\n`;
  
  // Debug logging
  console.log("📊 Grammar issues count:", data.grammarIssues?.length || 0);
  console.log("📊 Section feedback count:", data.sectionFeedback?.length || 0);
  
  if (data.grammarIssues && data.grammarIssues.length > 0) {
    markdown += `## Grammar Issues\n\n`;
    data.grammarIssues.forEach((issue: any, index: number) => {
      markdown += `### Issue ${index + 1}\n`;
      markdown += `**Text:** ${issue.text}\n\n`;
      
      if (issue.grammar && issue.grammar.length > 0) {
        markdown += `**Grammar Suggestions:**\n`;
        issue.grammar.forEach((suggestion: string) => {
          markdown += `- ${suggestion}\n`;
        });
        markdown += `\n`;
      }
      
      if (issue["S&W"] && issue["S&W"].length > 0) {
        markdown += `**Strunk & White Suggestions:**\n`;
        issue["S&W"].forEach((suggestion: string) => {
          markdown += `- ${suggestion}\n`;
        });
        markdown += `\n`;
      }
      
      if (issue.IEEE && issue.IEEE.length > 0) {
        markdown += `**IEEE Suggestions:**\n`;
        issue.IEEE.forEach((suggestion: string) => {
          markdown += `- ${suggestion}\n`;
        });
        markdown += `\n`;
      }
    });
  } else {
    markdown += `## Grammar Issues\n\nNo grammar issues found.\n\n`;
  }
  
  if (data.sectionFeedback && data.sectionFeedback.length > 0) {
    markdown += `## Section Feedback\n\n`;
    data.sectionFeedback.forEach((section: any) => {
      markdown += `### ${section.title}\n\n`;
      if (section.rules && section.rules.length > 0) {
        section.rules.forEach((rule: any) => {
          markdown += `**${rule.status} ${rule.rule}**\n`;
          markdown += `${rule.explanation}\n\n`;
        });
      }
    });
  } else {
    markdown += `## Section Feedback\n\nNo section feedback found.\n\n`;
  }
  
  console.log("📝 Generated markdown length:", markdown.length);
  return markdown;
};

// ✅ Helper function to generate markdown from history entry
const generateMarkdownFromHistory = (entry: any) => {
  console.log("🔍 DEBUG: generateMarkdownFromHistory called with:", entry);
  return generateMarkdownFromData({
    score: entry.score,
    grammarIssues: entry.grammarIssues || [],
    sectionFeedback: entry.sectionFeedback || []
  });
};

export default function FeedbackPage() {
  const { filename } = useParams<{ filename: string }>();
  const { state } = useLocation() as { state?: { title?: string; date?: string } };
  const [md, setMd] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!filename) return;
    
    setIsLoading(true); // ✅ Start loading
    console.log("🔍 DEBUG: FeedbackPage loading for filename:", filename);
    
    // ✅ NEW: Try to get data from sessionStorage first (from View History)
    const cleanedData = sessionStorage.getItem("cleanedAnalysis");
    console.log("🔍 DEBUG: SessionStorage data:", cleanedData ? "Found" : "Not found");
    
    if (cleanedData) {
      try {
        const data = JSON.parse(cleanedData);
        console.log("🔍 DEBUG: Parsed sessionStorage data:", data);
        // Generate markdown from the cleaned data
        const markdown = generateMarkdownFromData(data);
        setMd(markdown);
        setIsLoading(false); // ✅ Stop loading
        return;
      } catch (e) {
        console.warn("Failed to parse cleaned data from sessionStorage:", e);
      }
    }
    
    // ✅ FALLBACK: Get from backend history
    console.log("🔍 DEBUG: Fetching from backend history...");
    fetch(`http://localhost:8000/api/debug_history`)
      .then(r => r.json())
      .then(data => {
        console.log("🔍 DEBUG: Backend history data:", data);
        if (data.latest_entry) {
          const markdown = generateMarkdownFromHistory(data.latest_entry);
          setMd(markdown);
        } else {
          setMd(`# No history found`);
        }
        setIsLoading(false); // ✅ Stop loading
      })
      .catch((error) => {
        console.error("🔍 DEBUG: Backend fetch failed:", error);
        setMd(`# Not found\nFile \`${filename}.md\` not found on server.`);
        setIsLoading(false); // ✅ Stop loading
      });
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
    accent: "#FFD166",
    codeBg: "#f3f4f6",
    blockquoteBg: "#fffbe6",
    blockquoteBorder: "#ffd166",
    tableHeader: "#f3f4f8",
    tableBorder: "#e0e0e0",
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
      fontWeight: 500,
      fontSize: 16,
      transition: "background 0.2s",
    } as React.CSSProperties,
    title: { fontWeight: 700, fontSize: 22, color: "#fff", letterSpacing: 0.2 },
    date: { fontSize: 13, color: "rgba(255,255,255,.85)" },
    content: {
      padding: "28px 34px 40px",
      color: PALETTE.ink,
      background:
        "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,.98) 100%)",
      maxHeight: "70vh",
      overflowY: "auto",
    } as React.CSSProperties,
    prose: {
      maxWidth: "72ch",
      margin: "0 auto",
      lineHeight: 1.7,
      fontSize: "1.08rem",
      color: PALETTE.ink,
    } as React.CSSProperties,
    divider: {
      borderBottom: "1px solid #eee",
      margin: "0 22px",
    } as React.CSSProperties,
  };

  // ✅ Loading Spinner Component
  const LoadingSpinner = () => (
    <div style={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      padding: "60px 20px",
      textAlign: "center"
    }}>
      <div style={{
        width: "60px",
        height: "60px",
        border: "4px solid rgba(124, 58, 237, 0.1)",
        borderTop: "4px solid #7C3AED",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
        marginBottom: "20px"
      }}></div>
      <p style={{
        color: PALETTE.headerA,
        fontSize: "1.1rem",
        fontWeight: "500",
        margin: 0
      }}>
        Loading feedback content...
      </p>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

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
          <div style={S.divider} />
          <article style={S.content}>
            {isLoading ? (
              <LoadingSpinner />
            ) : (
              <div style={S.prose}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw, rehypeSlug, rehypeAutolinkHeadings]}
                  components={{
                    h1: (props) => <h1 style={{ color: PALETTE.headerA, fontSize: "2rem", margin: "32px 0 18px" }} {...props} />,
                    h2: (props) => <h2 style={{ color: PALETTE.headerB, fontSize: "1.4rem", margin: "28px 0 14px" }} {...props} />,
                    h3: (props) => <h3 style={{ color: PALETTE.headerB, fontSize: "1.15rem", margin: "20px 0 10px" }} {...props} />,
                    ul: (props) => <ul style={{ marginLeft: 24, marginBottom: 12 }} {...props} />,
                    ol: (props) => <ol style={{ marginLeft: 24, marginBottom: 12 }} {...props} />,
                    li: (props) => <li style={{ marginBottom: 6 }} {...props} />,
                    code: (props) => (
                      <code style={{
                        background: PALETTE.codeBg,
                        borderRadius: 4,
                        padding: "2px 6px",
                        fontSize: 15,
                        color: PALETTE.headerA
                      }} {...props} />
                    ),
                    blockquote: (props) => (
                      <blockquote style={{
                        borderLeft: `4px solid ${PALETTE.blockquoteBorder}`,
                        background: PALETTE.blockquoteBg,
                        margin: "12px 0",
                        padding: "8px 16px",
                        color: PALETTE.headerB,
                        fontStyle: "italic"
                      }} {...props} />
                    ),
                    strong: (props) => <strong style={{ color: PALETTE.ink }} {...props} />,
                    p: (props) => <p style={{ margin: "10px 0" }} {...props} />,
                    table: (props) => (
                      <table style={{
                        borderCollapse: "collapse",
                        width: "100%",
                        margin: "16px 0",
                        background: "#fff"
                      }} {...props} />
                    ),
                    th: (props) => (
                      <th style={{
                        border: `1px solid ${PALETTE.tableBorder}`,
                        padding: "8px",
                        background: PALETTE.tableHeader,
                        fontWeight: 600
                      }} {...props} />
                    ),
                    td: (props) => (
                      <td style={{
                        border: `1px solid ${PALETTE.tableBorder}`,
                        padding: "8px"
                      }} {...props} />
                    ),
                  }}
                >
                  {md}
                </ReactMarkdown>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
