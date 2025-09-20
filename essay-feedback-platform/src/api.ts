export type Policy = {
  grammar: number;
  sw: number;
  ieee: number;
  structureCritical: number;
  structureWarning: number;
};

export async function uploadEssay(file: File, policy: Policy) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("policy", JSON.stringify(policy));

  // Dev server proxy: /api -> http://localhost:8000
  const res = await fetch("/api/essays", { method: "POST", body: fd });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || `Upload failed (${res.status})`);
  }
  return res.json() as Promise<{ id: string; filename: string; stored_path: string; status: string }>;
}

export async function analyzeUploaded(policy: Policy, upload_id: string) {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ policy, upload_id }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || `Analyze failed (${res.status})`);
  }
  return res.json() as Promise<{
    content: string;
    grammarIssues: any[];
    sectionFeedback: any[];
    scoringSummary: any;
    policyUsed: any;
  }>;
}
