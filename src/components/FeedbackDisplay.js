import './FeedbackDisplay.css';

export default function FeedbackDisplay({ feedback, isLoading }) {
  if (isLoading) {
    return (
      <div className="feedback-loading">
        <div className="spinner"></div>
        <p>Analyzing your paper...</p>
      </div>
    );
  }

  return (
    <div className="feedback-results">
      <h3>Expert Feedback</h3>
      <div className="feedback-content">
        {feedback}
      </div>
    </div>
  );
}