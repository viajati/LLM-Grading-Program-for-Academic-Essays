import React, { useState, useEffect, ReactElement, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { EssayData } from '../App';
import ReactMarkdown from 'react-markdown';
import { Components } from 'react-markdown';
import { useAuth } from '../components/AuthContext';
import Sidebar from '../components/Sidebar';

interface ResultsPageProps {
  essayData: EssayData | null;
}

interface GrammarIssue {
  id: string;
  text: string;
  grammar?: string[];
  "S&W"?: string[];
  IEEE?: string[];
  type: 'combined';
  removed: boolean;
  severity: 'critical' | 'major' | 'minor'; // <-- new field
  category: 'grammar' | 'sw' | 'ieee' | 'structure'; // <-- new field
}


interface SectionFeedback {
  id: string;
  title: string;
  expanded: boolean;
  rules: {
    rule: string;
    status: '✅' | '⚠️' | '❌';   // emoji status only
    explanation: string;
  }[];
}


const markdownComponents: Components = {
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong style={{ color: '#ffd166' }} {...props} />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p style={{ marginBottom: '8px', color: '#e0e0e0', fontSize: '15px', lineHeight: '1.6' }} {...props} />
  ),
};

const HISTORY_KEY = 'essay-feedback-history';

const ResultsPage: React.FC<ResultsPageProps> = ({ essayData }) => {
  const [activeView, setActiveView] = useState<'grammar' | 'section'>('grammar');
  const [hoveredIssue, setHoveredIssue] = useState<string | null>(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [essayContent, setEssayContent] = useState<string>('');
  const [grammarIssues, setGrammarIssues] = useState<GrammarIssue[]>([]);
  const [sectionFeedback, setSectionFeedback] = useState<SectionFeedback[]>([]);
  const [overallScore, setOverallScore] = useState<number>(100);
  const [feedbackCardVisible, setFeedbackCardVisible] = useState(false);
  const [policy, setPolicy] = useState<any | null>(null);
  const [baseScore, setBaseScore] = useState<number>(100);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [overallSummary, setOverallSummary] = useState<string>("")
  const [lastUpdated, setLastUpdated] = useState<string>("")
  const [showScoreDetails, setShowScoreDetails] = useState<boolean>(false)
  const [liveCounts, setLiveCounts] = useState<{ grammar: number; sw: number; ieee: number; structureCritical: number; structureWarning: number }>({ grammar: 0, sw: 0, ieee: 0, structureCritical: 0, structureWarning: 0 })
  const [liveDeductions, setLiveDeductions] = useState<{ grammar: number; sw: number; ieee: number; structure: number; total: number }>({ grammar: 0, sw: 0, ieee: 0, structure: 0, total: 0 })

  type Policy = Record<'grammar' | 'sw' | 'ieee' | 'structureCritical' | 'structureWarning', number>;

function loadPolicy(): Policy | null {
  // If you already store it on essayData, prefer that:
  // return (essayData as any)?.policy ?? ...
  const raw = localStorage.getItem('essay-feedback-policy');
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (
      typeof p.grammar === 'number' &&
      typeof p.sw === 'number' &&
      typeof p.ieee === 'number' &&
      typeof p.structureCritical === 'number' &&
      typeof p.structureWarning === 'number'
    ) return p;
  } catch {}
  return null;
}

  
  // 🔑 helper to normalize backend JSON (object) → array
  function normalizeSectionFeedback(raw: any): SectionFeedback[] {
    if (!raw || typeof raw !== 'object') return [];
    return Object.entries(raw).map(([title, section]: [string, any], idx) => ({
      id: `sec-${idx}`,
      title,
      expanded: false,
      rules: Array.isArray(section.rules)
        ? section.rules.map((r: any) => ({
            rule: r.rule,
            status: r.status as '✅' | '⚠️' | '❌',
            explanation: r.explanation
          }))
        : []
    }));
  }

  useEffect(() => {
  if (!essayData) {
    navigate('/');
    return;
  }

  const loadedPolicy = loadPolicy();
  if (!loadedPolicy) {
    // No policy saved (user refreshed Results page or bypassed modal)
    alert('Scoring policy missing. Please upload again and fill the policy.');
    navigate('/');
    return;
  }
  setPolicy(loadedPolicy);

  (async () => {
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: "This is just a test text",
          policy: loadedPolicy,
        }),
      });

      const data = await res.json();
      console.log('✅ Full API response:', data);

      if (!res.ok) {
        // backend returns {detail: {...}} on HTTPException
        const msg =
          (data?.detail?.message || data?.error || 'Analysis failed');
        console.error('❌ API error:', msg, data?.detail);
        alert(`Analyze failed: ${msg}`);
        return;
      }

      setEssayContent(data.content);
      setGrammarIssues(data.grammarIssues);
      setSectionFeedback(normalizeSectionFeedback(data.sectionFeedback));
      // Use backend base score (typically 100) for recalculation baseline
      setBaseScore((data.scoringSummary?.policy_used?.base_score as number) || 100);
      // Initialize display with backend-calculated final score
      setOverallScore((data.scoringSummary?.final_score as number) || 100);
      setOverallSummary(data.overallSummary || "")


      // history save (guard email is non-null string)
      if (user && typeof user.email === 'string' && user.email) {
        const allHistory: Record<string, any[]> = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
        const emailKey = user.email as string;
        const userHistory = Array.isArray(allHistory[emailKey]) ? allHistory[emailKey] : [];
        const newEntry = {
          essayTitle: essayData.file.name,
          date: new Date().toISOString().slice(0, 10),
          markdownSummary: data.scoringSummary?.mistake_summary_markdown || 'No summary.'
        };
        allHistory[emailKey] = [newEntry, ...userHistory];
        localStorage.setItem(HISTORY_KEY, JSON.stringify(allHistory));
      }
    } catch (err) {
      console.error('❌ Backend connection failed:', err);
      alert('Backend connection failed');
    }
  })();
}, [essayData, navigate, user]);


  // Debug: confirm page code is the latest
  useEffect(() => {
    console.log('[ResultsPage] mounted - debug badge should be visible');
  }, []);


  const handleIssueHover = (issue: GrammarIssue, event: React.MouseEvent) => {
    if (!issue.removed) {
      setHoveredIssue(issue.id);
      setHoverPosition({ x: event.clientX, y: event.clientY });
      setFeedbackCardVisible(true);
    }
  };

  const handleIssueLeave = () => {
    // Do not hide feedback card on mouse leave
  };

  const dismissFeedbackCard = () => {
    setFeedbackCardVisible(false);
    setHoveredIssue(null);
  };

  // Recalculate score based on remaining issues using the same logic as backend
  function recalculateScoreFromBase(issues: GrammarIssue[], policy: any, baseScore: number) {
    if (!policy) {
      setOverallScore(baseScore);
      return;
    }

    // Count remaining issues by category (same as backend logic)
    let grammarCount = 0;
    let swCount = 0;
    let ieeeCount = 0;
    let structureCriticalCount = 0;
    let structureWarningCount = 0;

    // Count grammar and stylistic issues from remaining (non-removed) issues
    issues.forEach(issue => {
      if (!issue.removed) {
        if (issue.grammar && issue.grammar.length > 0) {
          grammarCount += issue.grammar.length;
        }
        if (issue["S&W"] && issue["S&W"].length > 0) {
          swCount += issue["S&W"].length;
        }
        if (issue.IEEE && issue.IEEE.length > 0) {
          ieeeCount += issue.IEEE.length;
        }
      }
    });

    // Count structure issues from section feedback
    sectionFeedback.forEach(section => {
      section.rules.forEach(rule => {
        if (rule.status === '❌') {
          structureCriticalCount++;
        } else if (rule.status === '⚠️') {
          structureWarningCount++;
        }
      });
    });

    // Apply deductions using the same policy structure as backend
    // The policy comes from localStorage with keys: grammar, sw, ieee, structureCritical, structureWarning
    const grammarDeduction = Math.min(grammarCount * policy.grammar, 15);
    const swDeduction = Math.min(swCount * policy.sw, 20);
    const ieeeDeduction = Math.min(ieeeCount * policy.ieee, 10);
    const structureDeduction = Math.min(
      structureCriticalCount * policy.structureCritical + 
      structureWarningCount * policy.structureWarning,
      20
    );

    const totalDeduction = grammarDeduction + swDeduction + ieeeDeduction + structureDeduction;
    const newScore = Math.max(0, baseScore - totalDeduction);
    
    console.log('Score Recalculation:', {
      baseScore,
      counts: { grammar: grammarCount, sw: swCount, ieee: ieeeCount, structureCritical: structureCriticalCount, structureWarning: structureWarningCount },
      deductions: { grammar: grammarDeduction, sw: swDeduction, ieee: ieeeDeduction, structure: structureDeduction },
      totalDeduction,
      newScore
    });
    
    const rounded = Math.round(newScore * 10) / 10;
    setOverallScore(rounded); // Round to 1 decimal place like backend
    setLastUpdated(new Date().toLocaleTimeString());
    setLiveCounts({ grammar: grammarCount, sw: swCount, ieee: ieeeCount, structureCritical: structureCriticalCount, structureWarning: structureWarningCount });
    setLiveDeductions({ grammar: Number(grammarDeduction.toFixed(1)), sw: Number(swDeduction.toFixed(1)), ieee: Number(ieeeDeduction.toFixed(1)), structure: Number(structureDeduction.toFixed(1)), total: Number(totalDeduction.toFixed(1)) });
    console.log(`Current score: ${Math.round(newScore * 10) / 10}%`);
  }

  // Auto-recalculate when issues/sections/policy/baseScore change
  useEffect(() => {
    if (!policy) return;
    console.log('[Auto] Recalculating score due to state change');
    recalculateScoreFromBase(grammarIssues, policy, baseScore);
  }, [grammarIssues, sectionFeedback, policy, baseScore]);

  const removeIssue = (issueId: string) => {
    console.log('[UI] Remove issue clicked:', { issueId });
    setGrammarIssues(prev => {
      const updated = prev.map(issue =>
        issue.id === issueId ? { ...issue, removed: true } : issue
      );
      recalculateScoreFromBase(updated, policy, baseScore);
      return updated;
    });
    setHoveredIssue(null);
    setFeedbackCardVisible(false);
  };

  const removeFeedbackItem = (issueId: string, type: 'grammar' | 'S&W' | 'IEEE', idx: number) => {
    console.log('[UI] Remove suggestion clicked:', { issueId, type, idx });
    setGrammarIssues(prev => {
      const updated = prev.map(issue => {
        if (issue.id !== issueId) return issue;
        const updatedIssue = { ...issue };
        if (Array.isArray(updatedIssue[type])) {
          updatedIssue[type] = [...updatedIssue[type]!];
          updatedIssue[type]!.splice(idx, 1);
        }
        if (
          (!updatedIssue.grammar || updatedIssue.grammar.length === 0) &&
          (!updatedIssue["S&W"] || updatedIssue["S&W"].length === 0) &&
          (!updatedIssue.IEEE || updatedIssue.IEEE.length === 0)
        ) {
          updatedIssue.removed = true;
        }
        return updatedIssue;
      });
      recalculateScoreFromBase(updated, policy, baseScore);
      return updated;
    });
    setHoveredIssue(null);
    setFeedbackCardVisible(false);
  };

  const toggleSectionExpansion = (sectionId: string) => {
    setSectionFeedback(prev =>
      prev.map(section =>
        section.id === sectionId
          ? { ...section, expanded: !section.expanded }
          : section
      )
    );
  };

  const removeStructureRule = (sectionId: string, ruleIndex: number) => {
    console.log('[UI] Remove structure rule clicked:', { sectionId, ruleIndex });
    setSectionFeedback(prev => {
      const updated = prev.map(section => {
        if (section.id !== sectionId) return section;
        const updatedRules = [...section.rules];
        updatedRules.splice(ruleIndex, 1);
        return { ...section, rules: updatedRules };
      });
      
      // Recalculate score after structure change
      recalculateScoreFromBase(grammarIssues, policy, baseScore);
      return updated;
    });
  };

  const renderHighlightedText = () => {
    if (!essayContent) return null;

    const activeIssues = grammarIssues.filter(issue => !issue.removed);
    let htmlContent = essayContent;

    activeIssues.forEach(issue => {
      const hasGrammar = Array.isArray(issue.grammar) && issue.grammar.length > 0;
      const hasSW = Array.isArray(issue["S&W"]) && issue["S&W"].length > 0;
      const hasIEEE = Array.isArray(issue.IEEE) && issue.IEEE.length > 0;

      let highlightClass = '';
      if (hasGrammar && !hasSW && !hasIEEE) {
        highlightClass = 'highlight-grammar-only';
      } else if (!hasGrammar && (hasSW || hasIEEE) && !(hasSW && hasIEEE)) {
        highlightClass = 'highlight-style-only';
      } else if (!hasGrammar && hasSW && hasIEEE) {
        highlightClass = 'highlight-style-both';
      } else if (hasGrammar && (hasSW || hasIEEE)) {
        highlightClass = 'highlight-grammar-style';
      }

      const escapedText = issue.text.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
      const regex = new RegExp(escapedText, 'g');
      htmlContent = htmlContent.replace(regex, (match) =>
        `<span class="${highlightClass}" data-issue-id="${issue.id}">${match}</span>`
      );
    });

    return (
      <div
        className="essay-content"
        dangerouslySetInnerHTML={{ __html: htmlContent.replace(/\n/g, '<br />') }}
        onMouseOver={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.classList.contains('highlight-grammar-only') ||
            target.classList.contains('highlight-style-only') ||
            target.classList.contains('highlight-style-both') ||
            target.classList.contains('highlight-grammar-style')
          ) {
            const issueId = target.getAttribute('data-issue-id');
            const issue = grammarIssues.find(i => i.id === issueId);
            if (issue) handleIssueHover(issue, e as any);
          }
        }}
        onMouseLeave={handleIssueLeave}
      />
    );
  };

  function renderFeedbackCard() {
    if (!(feedbackCardVisible && hoveredIssue && hoveredIssueData)) return null;
    const CARD_WIDTH = 320;
    const CARD_HEIGHT = 370;
    const PADDING = 16;
    let left = hoverPosition.x + 10;
    let top = hoverPosition.y - 10;
    const winW = window.innerWidth;
    const winH = window.innerHeight;

    // Shift left if card would overflow right
    if (left + CARD_WIDTH + PADDING > winW) {
      left = winW - CARD_WIDTH - PADDING;
    }
    // Flip up if card would overflow bottom
    if (top + CARD_HEIGHT + PADDING > winH) {
      top = hoverPosition.y - CARD_HEIGHT - 10;
      if (top < PADDING) top = winH - CARD_HEIGHT - PADDING;
    }
    // Prevent negative positions
    if (left < PADDING) left = PADDING;
    if (top < PADDING) top = PADDING;

    return (
      <div
        style={{
          position: 'fixed',
          left: `${left}px`,
          top: `${top}px`,
          background: 'rgba(0, 0, 0, 0.95)',
          color: 'white',
          padding: '15px',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          maxWidth: `${CARD_WIDTH}px`,
          fontSize: '14px',
          zIndex: 1000,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          overflowY: 'auto',
          maxHeight: `${CARD_HEIGHT}px`,
        }}
      >
        <div style={{ marginBottom: '10px' }}>
          <strong style={{ color: '#ffc107' }}>Feedback</strong>
        </div>
        {/* Grammar */}
        {hoveredIssueData.grammar && hoveredIssueData.grammar.length > 0 && (
          <div style={{ marginBottom: '10px' }}>
            <strong style={{ color: '#ff6b6b' }}>Grammar:</strong>
            <ul style={{ paddingLeft: '16px', margin: '4px 0' }}>
              {hoveredIssueData.grammar.map((item, index) => (
                <li key={`g-${index}`} style={{ marginBottom: '4px' }}>
                  {item}
                  <button
                    style={{ marginLeft: 8, fontSize: 11, color: '#fff', background: '#ff6b6b', border: 'none', borderRadius: 3, cursor: 'pointer', padding: '2px 6px' }}
                    onClick={() => removeFeedbackItem(hoveredIssueData.id, 'grammar', index)}
                  >Remove suggestion</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* Strunk & White */}
        {hoveredIssueData["S&W"] && hoveredIssueData["S&W"].length > 0 && (
          <div style={{ marginBottom: '10px' }}>
            <strong style={{ color: '#ffc107' }}>Strunk & White:</strong>
            <ul style={{ paddingLeft: '16px', margin: '4px 0' }}>
              {hoveredIssueData["S&W"].map((item, index) => (
                <li key={`sw-${index}`} style={{ marginBottom: '4px' }}>
                  {item}
                  <button
                    style={{ marginLeft: 8, fontSize: 11, color: '#fff', background: '#ffc107', border: 'none', borderRadius: 3, cursor: 'pointer', padding: '2px 6px' }}
                    onClick={() => removeFeedbackItem(hoveredIssueData.id, 'S&W', index)}
                  >Remove suggestion</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* IEEE */}
        {hoveredIssueData.IEEE && hoveredIssueData.IEEE.length > 0 && (
          <div>
            <strong style={{ color: '#ffd54f' }}>IEEE:</strong>
            <ul style={{ paddingLeft: '16px', margin: '4px 0' }}>
              {hoveredIssueData.IEEE.map((item, index) => (
                <li key={`ie-${index}`} style={{ marginBottom: '4px' }}>
                  {item}
                  <button
                    style={{ marginLeft: 8, fontSize: 11, color: '#fff', background: '#64b5f6', border: 'none', borderRadius: 3, cursor: 'pointer', padding: '2px 6px' }}
                    onClick={() => removeFeedbackItem(hoveredIssueData.id, 'IEEE', index)}
                  >Remove suggestion</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* Remove button */}
        <button
          onClick={() => removeIssue(hoveredIssueData.id)}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            marginTop: '12px',
            transition: 'background 0.3s ease'
          }}
        >
          Remove issue
        </button>
        <button
          onClick={dismissFeedbackCard}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            marginTop: '8px',
            transition: 'background 0.3s ease'
          }}
        >
          Dismiss
        </button>
      </div>
    );
  }

  if (!essayData) return null;
  const hoveredIssueData = grammarIssues.find(issue => issue.id === hoveredIssue);


  return (
    <div className="container">
      <Sidebar />
      <div style={{ marginLeft: 80, transition: 'margin 0.3s' }}>
        <div style={{ minHeight: '100vh', padding: '20px 0' }}>
          <div className="card" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{
              textAlign: 'center',
              marginBottom: '30px',
              fontSize: '2.5rem',
              fontWeight: '600'
            }}>
              Essay Analysis Results
            </h1>
            {/* Debug badge to verify updated UI is loaded */}
            <div style={{
              textAlign: 'center',
              marginTop: '-20px',
              marginBottom: '20px',
              color: '#9e9e9e',
              fontSize: 12
            }}>
              DEBUG: Results page updated build is active
            </div>

            <div style={{
              display: 'flex',
              gap: '30px',
              alignItems: 'flex-start'
            }}>
              {/* Main Content Area */}
              <div style={{ flex: '1', minWidth: '0' }}>
                {/* Toggle Buttons */}
                <div style={{
                  display: 'flex',
                  marginBottom: '30px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '4px'
                }}>
                  <button
                    onClick={() => setActiveView('grammar')}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      border: 'none',
                      borderRadius: '6px',
                      background: activeView === 'grammar' ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                      color: 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      fontSize: '16px',
                      fontWeight: '500'
                    }}
                  >
                    Grammar & Stylistic Feedback
                  </button>
                  <button
                    onClick={() => setActiveView('section')}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      border: 'none',
                      borderRadius: '6px',
                      background: activeView === 'section' ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                      color: 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      fontSize: '16px',
                      fontWeight: '500'
                    }}
                  >
                    Section Feedback
                  </button>
                </div>

                {/* Content Area */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  padding: '30px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  minHeight: '500px'
                }}>
                  {activeView === 'grammar' ? (
                    <div>
                      <h3 style={{ marginBottom: '20px', color: '#fff' }}>
                        Your Essay with Highlighted Issues
                      </h3>
                      <div style={{
                        lineHeight: '1.8',
                        fontSize: '16px',
                        color: '#e0e0e0',
                        position: 'relative'
                      }}>
                        {renderHighlightedText()}
                      </div>

                      {/* Updated Legend */}
                      <div style={{
                        marginTop: '30px',
                        padding: '20px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '8px',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}>
                        <h4 style={{ marginBottom: '15px', color: '#fff' }}>Legend:</h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '20px', height: '20px', background: 'rgba(255, 107, 107, 0.3)',
                              borderRadius: '4px', border: '1px solid rgba(255, 107, 107, 0.5)'
                            }}></div>
                            <span style={{ fontSize: '14px', color: '#e0e0e0' }}>Grammar Only</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '20px', height: '20px', background: 'rgba(255, 193, 7, 0.3)',
                              borderRadius: '4px', border: '1px solid rgba(255, 193, 7, 0.5)'
                            }}></div>
                            <span style={{ fontSize: '14px', color: '#e0e0e0' }}>Style Only</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '20px', height: '20px', background: 'rgba(100, 181, 246, 0.3)',
                              borderRadius: '4px', border: '1px solid rgba(100, 181, 246, 0.5)'
                            }}></div>
                            <span style={{ fontSize: '14px', color: '#e0e0e0' }}>Strunk & IEEE</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '20px', height: '20px', background: 'rgba(186, 104, 200, 0.3)',
                              borderRadius: '4px', border: '1px solid rgba(186, 104, 200, 0.5)'
                            }}></div>
                            <span style={{ fontSize: '14px', color: '#e0e0e0' }}>Grammar + Style</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 style={{ marginBottom: '20px', color: '#fff' }}>
                        Section-by-Section Feedback
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {sectionFeedback.map((section) => (
                          <div
                            key={section.id}
                            style={{
                              background: 'rgba(255, 255, 255, 0.05)',
                              borderRadius: '8px',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              overflow: 'hidden'
                            }}
                          >
                            <div
                              onClick={() => toggleSectionExpansion(section.id)}
                              style={{
                                padding: '20px',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: section.expanded ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                                transition: 'background 0.3s ease'
                              }}
                            >
                              <h4 style={{ margin: 0, color: '#fff', fontSize: '18px' }}>
                                {section.title}
                              </h4>
                              <span style={{
                                fontSize: '20px',
                                color: '#fff',
                                transform: section.expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.3s ease'
                              }}>
                                ▼
                              </span>
                            </div>
                            {section.expanded && (
                              <div style={{
                                padding: '20px',
                                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '15px'
                              }}>
                                {section.rules.map((rule, index) => {
                                let borderColor = '#ff6b6b'; // ❌ red default
                                if (rule.status === '✅') borderColor = '#4CAF50';
                                else if (rule.status === '⚠️') borderColor = '#ffc107';

                                let statusLabel =
                                  rule.status === '✅' ? 'Followed' :
                                  rule.status === '⚠️' ? 'Partially Followed' :
                                  'Not Followed';

                                return (
                                  <div key={index} style={{
                                    padding: '15px',
                                    borderRadius: '8px',
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    borderLeft: `4px solid ${borderColor}`,
                                    position: 'relative'
                                  }}>
                                    <div style={{ fontWeight: 'bold', color: '#ffd166', marginBottom: '6px' }}>
                                      {rule.status} {statusLabel}: {rule.rule}
                                    </div>
                                    <ReactMarkdown components={markdownComponents}>
                                      {rule.explanation}
                                    </ReactMarkdown>
                                    {(rule.status === '❌' || rule.status === '⚠️') && (
                                      <button
                                        onClick={() => removeStructureRule(section.id, index)}
                                        style={{
                                          position: 'absolute',
                                          top: '10px',
                                          right: '10px',
                                          background: rule.status === '❌' ? '#ff6b6b' : '#ffc107',
                                          border: 'none',
                                          borderRadius: '4px',
                                          color: 'white',
                                          padding: '4px 8px',
                                          fontSize: '11px',
                                          cursor: 'pointer',
                                          transition: 'background 0.3s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.background = rule.status === '❌' ? '#ff5252' : '#ffb300';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.background = rule.status === '❌' ? '#ff6b6b' : '#ffc107';
                                        }}
                                      >
                                        Remove
                                      </button>
                                    )}
                                  </div>
                                );
                              })}

                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Sidebar - Score and Overall Feedback */}
              <div style={{
                width: '300px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                position: 'sticky',
                top: '20px'
              }}>
                {/* Score Card */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  padding: '25px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '100px',
                    height: '100px',
                    margin: '0 auto 20px',
                    borderRadius: '50%',
                    background: `conic-gradient(#4CAF50 ${overallScore * 3.6}deg, rgba(255, 255, 255, 0.2) 0deg)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative'
                  }}>
                    <div style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      background: 'rgba(30, 30, 30, 0.9)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      fontWeight: 'bold',
                      color: '#fff'
                    }}>
                      {overallScore}%
                    </div>
                  </div>
                  <h3 style={{ margin: '0 0 10px 0', color: '#fff' }}>Overall Score</h3>
                  <p style={{ margin: 0, color: '#e0e0e0', fontSize: '14px' }}>
                    {overallScore >= 90 ? 'Excellent' :
                      overallScore >= 80 ? 'Good' :
                        overallScore >= 70 ? 'Satisfactory' : 'Needs Improvement'}
                  </p>
                  {/* Small debug/visibility aid */}
                  <div style={{ marginTop: 8, fontSize: 12, color: '#9e9e9e' }}>
                    {lastUpdated ? `Last updated: ${lastUpdated}` : 'Waiting for interaction…'}
                  </div>
                  <button
                    onClick={() => recalculateScoreFromBase(grammarIssues, policy, baseScore)}
                    style={{
                      marginTop: 10,
                      fontSize: 12,
                      padding: '6px 10px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: 6,
                      color: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    Recalculate now
                  </button>
                </div>

                {/* Overall Feedback Card */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  padding: '25px',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#fff' }}>Overall Feedback</h3>
                  <p style={{
                    margin: 0,
                    color: '#e0e0e0',
                    lineHeight: '1.6',
                    fontSize: '15px'
                  }}>
                    {overallSummary || 
                      "Your essay demonstrates strong analytical skills and clear organization. The arguments are well-developed and supported with relevant examples. Focus on improving sentence variety and ensuring consistent verb tense throughout."}
                  </p>
                </div>

                {/* Score Details Panel */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, color: '#fff', fontSize: 16 }}>Score Details</h3>
                    <button
                      onClick={() => setShowScoreDetails(v => !v)}
                      style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: 6,
                        color: '#fff',
                        padding: '6px 10px',
                        fontSize: 12,
                        cursor: 'pointer'
                      }}
                    >
                      {showScoreDetails ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {showScoreDetails && (
                    <div style={{ marginTop: 12, color: '#e0e0e0', fontSize: 14 }}>
                      <div style={{ marginBottom: 8 }}><strong style={{ color: '#ffd166' }}>Counts</strong></div>
                      <div>Grammar: {liveCounts.grammar}</div>
                      <div>Strunk & White: {liveCounts.sw}</div>
                      <div>IEEE: {liveCounts.ieee}</div>
                      <div>Structure ❌: {liveCounts.structureCritical}</div>
                      <div>Structure ⚠️: {liveCounts.structureWarning}</div>
                      <div style={{ margin: '12px 0 8px' }}><strong style={{ color: '#ffd166' }}>Deductions</strong></div>
                      <div>Grammar: {liveDeductions.grammar}</div>
                      <div>Strunk & White: {liveDeductions.sw}</div>
                      <div>IEEE: {liveDeductions.ieee}</div>
                      <div>Structure: {liveDeductions.structure}</div>
                      <div style={{ marginTop: 8 }}>Total deductions: <strong>{liveDeductions.total}</strong></div>
                    </div>
                  )}
                </div>


                {/* Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    onClick={() => navigate('/')}
                    className="btn"
                    style={{
                      width: '100%',
                      padding: '12px',
                      fontSize: '16px'
                    }}
                  >
                    Analyze Another Essay
                  </button>
                  <button
                    onClick={() => window.print()}
                    style={{
                      width: '100%',
                      padding: '12px',
                      fontSize: '16px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '8px',
                      color: '#fff',
                      cursor: 'pointer',
                      transition: 'background 0.3s ease'
                    }}
                  >
                    Export Results
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Tooltip */}
      {renderFeedbackCard()}


      <style>{`
        .highlight-grammar-only {
          background: rgba(255, 107, 107, 0.3);
          border-bottom: 2px solid rgba(255, 107, 107, 0.6);
          cursor: pointer;
        }

        .highlight-style-only {
          background: rgba(255, 193, 7, 0.3);
          border-bottom: 2px solid rgba(255, 193, 7, 0.6);
          cursor: pointer;
        }

        .highlight-style-both {
          background: rgba(100, 181, 246, 0.3);
          border-bottom: 2px solid rgba(100, 181, 246, 0.6);
          cursor: pointer;
        }

        .highlight-grammar-style {
          background: rgba(186, 104, 200, 0.3);
          border-bottom: 2px solid rgba(186, 104, 200, 0.6);
          cursor: pointer;
        }

        .essay-content {
          white-space: pre-wrap;
          word-wrap: break-word;
        }
      `}</style>
    </div>
  );
};

export default ResultsPage;