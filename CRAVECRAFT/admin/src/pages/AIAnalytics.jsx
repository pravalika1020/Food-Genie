import { useEffect, useState } from "react";

import { getAnalytics } from "../api/analyticsApi";

const formatCurrency = (value) => {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
};

const formatNumber = (value) => {
  return Number(value || 0).toLocaleString("en-IN");
};

const AIAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAnalytics();

      const data =
        response?.data ??
        response?.analytics ??
        response ??
        {};

      setAnalytics(data);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Unable to load AI analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="cc-page">
        <div className="cc-page-header">
          <div>
            <h1>AI Analytics</h1>
            <p>CraveCraft AI and recommendation insights.</p>
          </div>
        </div>

        <div className="cc-page-loading">
          Loading analytics...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cc-page">
        <div className="cc-page-header">
          <div>
            <h1>AI Analytics</h1>
            <p>CraveCraft AI and recommendation insights.</p>
          </div>
        </div>

        <div className="cc-page-error" role="alert">
          <p>{error}</p>

          <button
            type="button"
            className="cc-button cc-button-primary"
            onClick={loadAnalytics}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const aiRequests =
    analytics?.aiRequests ??
    analytics?.totalAIRequests ??
    analytics?.aiUsage?.requests ??
    0;

  const recommendations =
    analytics?.recommendations ??
    analytics?.totalRecommendations ??
    analytics?.aiUsage?.recommendations ??
    0;

  const conversions =
    analytics?.conversions ??
    analytics?.aiUsage?.conversions ??
    0;

  const conversionRate =
    analytics?.conversionRate ??
    analytics?.aiUsage?.conversionRate ??
    0;

  const revenue =
    analytics?.aiRevenue ??
    analytics?.revenueFromAI ??
    analytics?.aiUsage?.revenue ??
    0;

  const conversations =
    analytics?.conversations ??
    analytics?.totalConversations ??
    analytics?.aiUsage?.conversations ??
    0;

  const popularRecommendations =
    analytics?.popularRecommendations ??
    analytics?.topRecommendations ??
    [];

  return (
    <div className="cc-page">
      <div className="cc-page-header">
        <div>
          <h1>AI Analytics</h1>
          <p>
            Monitor CraveCraft AI assistant and
            recommendation activity.
          </p>
        </div>

        <button
          type="button"
          className="cc-button cc-button-primary"
          onClick={loadAnalytics}
        >
          Refresh
        </button>
      </div>

      <div className="cc-stats-grid">
        <div className="cc-stat-card">
          <div className="cc-stat-content">
            <p className="cc-stat-title">
              AI Requests
            </p>
            <h3 className="cc-stat-value">
              {formatNumber(aiRequests)}
            </h3>
            <p className="cc-stat-subtitle">
              Total AI requests
            </p>
          </div>
        </div>

        <div className="cc-stat-card">
          <div className="cc-stat-content">
            <p className="cc-stat-title">
              Conversations
            </p>
            <h3 className="cc-stat-value">
              {formatNumber(conversations)}
            </h3>
            <p className="cc-stat-subtitle">
              AI assistant conversations
            </p>
          </div>
        </div>

        <div className="cc-stat-card">
          <div className="cc-stat-content">
            <p className="cc-stat-title">
              Recommendations
            </p>
            <h3 className="cc-stat-value">
              {formatNumber(recommendations)}
            </h3>
            <p className="cc-stat-subtitle">
              Food recommendations generated
            </p>
          </div>
        </div>

        <div className="cc-stat-card">
          <div className="cc-stat-content">
            <p className="cc-stat-title">
              Conversion Rate
            </p>
            <h3 className="cc-stat-value">
              {Number(conversionRate).toFixed(1)}%
            </h3>
            <p className="cc-stat-subtitle">
              AI recommendation conversions
            </p>
          </div>
        </div>

        <div className="cc-stat-card">
          <div className="cc-stat-content">
            <p className="cc-stat-title">
              AI Conversions
            </p>
            <h3 className="cc-stat-value">
              {formatNumber(conversions)}
            </h3>
            <p className="cc-stat-subtitle">
              Orders attributed to AI
            </p>
          </div>
        </div>

        <div className="cc-stat-card">
          <div className="cc-stat-content">
            <p className="cc-stat-title">
              AI Revenue
            </p>
            <h3 className="cc-stat-value">
              {formatCurrency(revenue)}
            </h3>
            <p className="cc-stat-subtitle">
              Revenue attributed to AI
            </p>
          </div>
        </div>
      </div>

      <div className="cc-content-card">
        <div className="cc-content-card-header">
          <div>
            <h2>Popular AI Recommendations</h2>
            <p>
              Foods or categories most frequently
              recommended by the AI.
            </p>
          </div>
        </div>

        {Array.isArray(popularRecommendations) &&
        popularRecommendations.length > 0 ? (
          <div className="cc-ai-recommendations">
            {popularRecommendations.map(
              (item, index) => (
                <div
                  className="cc-ai-recommendation"
                  key={
                    item._id ||
                    item.id ||
                    item.name ||
                    `recommendation-${index}`
                  }
                >
                  <div>
                    <strong>
                      {item.name ||
                        item.foodName ||
                        item.title ||
                        "Recommendation"}
                    </strong>

                    {item.category ? (
                      <span>
                        {item.category}
                      </span>
                    ) : null}
                  </div>

                  <strong>
                    {formatNumber(
                      item.count ??
                        item.recommendations ??
                        item.usage ??
                        0
                    )}
                  </strong>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="cc-page-empty">
            No AI recommendation data available yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAnalytics;