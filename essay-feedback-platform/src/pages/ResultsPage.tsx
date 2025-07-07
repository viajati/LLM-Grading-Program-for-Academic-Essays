import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EssayData } from '../App';

interface ResultsPageProps {
  essayData: EssayData | null;
}

interface GrammarIssue {
  id: string;
  text: string;
  feedback: string;
  type: 'grammar' | 'style';
  startIndex: number;
  endIndex: number;
  removed: boolean;
}

interface SectionFeedback {
  id: string;
  title: string;
  content: string;
  expanded: boolean;
}

const ResultsPage: React.FC<ResultsPageProps> = ({ essayData }) => {
  const [activeView, setActiveView] = useState<'grammar' | 'section'>('grammar');
  const [hoveredIssue, setHoveredIssue] = useState<string | null>(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [essayContent, setEssayContent] = useState<string>('');
  const [grammarIssues, setGrammarIssues] = useState<GrammarIssue[]>([]);
  const [sectionFeedback, setSectionFeedback] = useState<SectionFeedback[]>([]);
  const [overallScore, setOverallScore] = useState<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!essayData) {
      navigate('/');
      return;
    }

    // Simulate PDF text extraction and analysis
    const simulateEssayAnalysis = () => {
      // Mock essay content based on uploaded file
      const mockEssayContent = `
        Introduction: The Impact of Technology on Modern Education
        
        Technology has fundamentally transformed the landscape of modern education. In recent years, digital tools and platforms have revolutionized how students learn and teachers instruct. This essay will explore the various ways technology has impacted education, examining both the benefits and challenges it presents.
        
        The integration of technology in classrooms has created new opportunities for interactive learning. Students can now access vast amounts of information instantly, collaborate with peers globally, and engage with multimedia content that makes learning more dynamic. Educational apps and online platforms have made learning more accessible than ever before.
        
        However, the digital divide remains a significant challenge. Not all students have equal access to technology, which can exacerbate existing educational inequalities. Additionally, the overreliance on technology may diminish critical thinking skills and face-to-face social interactions.
        
        Furthermore, teachers must adapt to new teaching methods and continuously update their technological skills. This requires significant investment in professional development and ongoing support. The cost of implementing and maintaining technology infrastructure also poses financial challenges for many educational institutions.
        
        In conclusion, while technology offers tremendous potential to enhance education, its implementation must be carefully planned and executed. Educational stakeholders must work together to ensure that technology serves as a tool for equity and excellence in education, rather than a barrier to learning.
      `;

      // Mock grammar and style issues
      const mockGrammarIssues: GrammarIssue[] = [
        {
          id: '1',
          text: 'In recent years, digital tools and platforms have revolutionized',
          feedback: 'Consider being more specific about the timeframe - "In recent years" is vague. Try "Over the past decade" or "Since 2010".',
          type: 'style',
          startIndex: 156,
          endIndex: 219,
          removed: false
        },
        {
          id: '2',
          text: 'Students can now access vast amounts of information instantly',
          feedback: 'Consider adding a comma after "now" for better flow: "Students can now, more than ever, access vast amounts of information instantly".',
          type: 'grammar',
          startIndex: 445,
          endIndex: 503,
          removed: false
        },
        {
          id: '3',
          text: 'Educational apps and online platforms have made learning more accessible than ever before',
          feedback: 'This sentence could be more concise. Consider: "Educational apps and online platforms have increased learning accessibility".',
          type: 'style',
          startIndex: 665,
          endIndex: 751,
          removed: false
        },
        {
          id: '4',
          text: 'However, the digital divide remains a significant challenge',
          feedback: 'Good use of transitional phrase. Consider strengthening by adding specific statistics or examples.',
          type: 'style',
          startIndex: 754,
          endIndex: 810,
          removed: false
        },
        {
          id: '5',
          text: 'Additionally, the overreliance on technology may diminish critical thinking skills',
          feedback: 'Consider using "over-reliance" (hyphenated) for better readability.',
          type: 'grammar',
          startIndex: 945,
          endIndex: 1023,
          removed: false
        }
      ];

      // Mock section feedback
      const mockSectionFeedback: SectionFeedback[] = [
        {
          id: '1',
          title: 'Introduction',
          content: 'Strong opening that clearly establishes the topic. The thesis statement effectively outlines the essay structure. Consider adding a hook to engage readers from the first sentence.',
          expanded: false
        },
        {
          id: '2',
          title: 'Benefits of Technology in Education',
          content: 'Good coverage of positive aspects. The paragraph flows well and provides concrete examples. Consider adding specific statistics or research findings to strengthen your arguments.',
          expanded: false
        },
        {
          id: '3',
          title: 'Challenges and Limitations',
          content: 'Excellent balance by addressing potential drawbacks. The discussion of digital divide is particularly relevant. Consider expanding on solutions or mitigation strategies.',
          expanded: false
        },
        {
          id: '4',
          title: 'Implementation Challenges',
          content: 'Insightful analysis of practical concerns. The points about teacher training and costs are well-made. This section could benefit from real-world examples or case studies.',
          expanded: false
        },
        {
          id: '5',
          title: 'Conclusion',
          content: 'Solid conclusion that ties together main points. The call for collaborative effort is appropriate. Consider ending with a more specific recommendation or future outlook.',
          expanded: false
        }
      ];

      setEssayContent(mockEssayContent);
      setGrammarIssues(mockGrammarIssues);
      setSectionFeedback(mockSectionFeedback);
      setOverallScore(82);
    };

    simulateEssayAnalysis();
  }, [essayData, navigate]);

  const handleIssueHover = (issue: GrammarIssue, event: React.MouseEvent) => {
    if (!issue.removed) {
      setHoveredIssue(issue.id);
      setHoverPosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleIssueLeave = () => {
    setHoveredIssue(null);
  };

  const removeIssue = (issueId: string) => {
    setGrammarIssues(prev =>
      prev.map(issue =>
        issue.id === issueId ? { ...issue, removed: true } : issue
      )
    );
    setHoveredIssue(null);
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

  const renderHighlightedText = () => {
    if (!essayContent) return null;

    let highlightedContent = essayContent;
    const activeIssues = grammarIssues.filter(issue => !issue.removed);

    // Sort issues by start index in descending order to avoid index shifting
    const sortedIssues = [...activeIssues].sort((a, b) => b.startIndex - a.startIndex);

    sortedIssues.forEach(issue => {
      const beforeText = highlightedContent.substring(0, issue.startIndex);
      const highlightedText = highlightedContent.substring(issue.startIndex, issue.endIndex);
      const afterText = highlightedContent.substring(issue.endIndex);

      const highlightClass = issue.type === 'grammar' ? 'grammar-highlight' : 'style-highlight';

      highlightedContent = beforeText +
        `<span class="${highlightClass}" data-issue-id="${issue.id}">${highlightedText}</span>` +
        afterText;
    });

    return (
      <div
        className="essay-content"
        dangerouslySetInnerHTML={{ __html: highlightedContent.replace(/\n/g, '<br />') }}
        onMouseOver={(e) => {
          const target = e.target as HTMLElement;
          if (target.classList.contains('grammar-highlight') || target.classList.contains('style-highlight')) {
            const issueId = target.getAttribute('data-issue-id');
            const issue = grammarIssues.find(i => i.id === issueId);
            if (issue) {
              handleIssueHover(issue, e as any);
            }
          }
        }}
        onMouseLeave={handleIssueLeave}
      />
    );
  };

  if (!essayData) {
    return null;
  }

  const hoveredIssueData = grammarIssues.find(issue => issue.id === hoveredIssue);

  return (
    <div className="container">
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

                    <div style={{
                      marginTop: '30px',
                      padding: '20px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                      <h4 style={{ marginBottom: '15px', color: '#fff' }}>Legend:</h4>
                      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '20px',
                            height: '20px',
                            background: 'rgba(255, 107, 107, 0.3)',
                            borderRadius: '4px',
                            border: '1px solid rgba(255, 107, 107, 0.5)'
                          }}></div>
                          <span style={{ fontSize: '14px', color: '#e0e0e0' }}>Grammar Issues</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '20px',
                            height: '20px',
                            background: 'rgba(255, 193, 7, 0.3)',
                            borderRadius: '4px',
                            border: '1px solid rgba(255, 193, 7, 0.5)'
                          }}></div>
                          <span style={{ fontSize: '14px', color: '#e0e0e0' }}>Style Suggestions</span>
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
                              padding: '0 20px 20px 20px',
                              borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                            }}>
                              <p style={{
                                margin: 0,
                                color: '#e0e0e0',
                                lineHeight: '1.6',
                                fontSize: '16px'
                              }}>
                                {section.content}
                              </p>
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
                  {essayData.feedback?.overall ||
                    "Your essay demonstrates strong analytical skills and clear organization. The arguments are well-developed and supported with relevant examples. Focus on improving sentence variety and ensuring consistent verb tense throughout. Overall, this is a solid piece of academic writing that effectively communicates your ideas."}
                </p>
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

      {/* Hover Tooltip */}
      {hoveredIssue && hoveredIssueData && (
        <div
          style={{
            position: 'fixed',
            left: `${hoverPosition.x + 10}px`,
            top: `${hoverPosition.y - 10}px`,
            background: 'rgba(0, 0, 0, 0.95)',
            color: 'white',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            maxWidth: '300px',
            fontSize: '14px',
            zIndex: 1000,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
          }}
        >
          <div style={{ marginBottom: '10px' }}>
            <strong style={{
              color: hoveredIssueData.type === 'grammar' ? '#ff6b6b' : '#ffc107'
            }}>
              {hoveredIssueData.type === 'grammar' ? 'Grammar Issue' : 'Style Suggestion'}
            </strong>
          </div>
          <p style={{ margin: '0 0 15px 0', lineHeight: '1.4' }}>
            {hoveredIssueData.feedback}
          </p>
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
              transition: 'background 0.3s ease'
            }}
          >
            Remove Feedback
          </button>
        </div>
      )}

      <style>{`
        .grammar-highlight {
          background: rgba(255, 107, 107, 0.3);
          border-bottom: 2px solid rgba(255, 107, 107, 0.6);
          cursor: pointer;
          transition: background 0.3s ease;
        }
        
        .grammar-highlight:hover {
          background: rgba(255, 107, 107, 0.5);
        }
        
        .style-highlight {
          background: rgba(255, 193, 7, 0.3);
          border-bottom: 2px solid rgba(255, 193, 7, 0.6);
          cursor: pointer;
          transition: background 0.3s ease;
        }
        
        .style-highlight:hover {
          background: rgba(255, 193, 7, 0.5);
        }
        
        .essay-content {
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        
        @media (max-width: 768px) {
          .container > div > .card {
            max-width: 100% !important;
            margin: 0 10px !important;
          }
          
          .card > h1 {
            font-size: 2rem !important;
          }
          
          .card > div {
            flex-direction: column !important;
          }
          
          .card > div > div:last-child {
            width: 100% !important;
            position: static !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ResultsPage;