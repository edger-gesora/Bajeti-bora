import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  Linechart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import "./Trends.css";

// Sample data only. Replace once the team decides where real data comes from.
const SAMPLE_DATA = [
  { year: 2020, rate: 3 },
  { year: 2021, rate: 5 },
  { year: 2022, rate: 7 },
  { year: 2023, rate: 6 },
  { year: 2024, rate: 4 },
  { year: 2025, rate: 5 },
];

// Set to true to test the error message and the "Try again" button.
const SIMULATE_ERROR = false;

function fetchTrends() {
  return new Promise((resolve, reject) => {
   setTimeout(() => {
    if (SIMULATE_ERROR) {
      reject(new Error("Failed to load"));
    } else {
      resolve(SAMPLE_DATA);  
    }
   }, 800);
  });
}

function Trends() {
  const [data, setData] = useState([]);
  const [Loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  
  useEffect(() => {
    let active = true 

    fetchTrends()
      .then((result) => {
        if (active) setData(result);
  })
  .catch(() => {
        if (active) setError("Could not load inflation trends. Please try again.");
  })
  .finally(() => {
        if (active) setLoading(false);
  });

return () => {
      active = false;
};
}, [attempt]);

 function handleRetry() {
    setLoading(true);
    setError("");
    setAttempt((count) => count + 1);
}

 if (loading) return <Loader message="Loading inflation trends..." />;
  if (error) return <ErrorMessage message={error} onRetry={handleRetry} />;

  const highest = data.reduce((a, b) => (b.rate > a.rate ? b : a));

  return (
    <div className="trends">
      <h1>Inflation Trends</h1>
      <p>How fast prices rose each year.</p>
      <p>
        Highest in this period: <strong>{highest.year}</strong> ({highest.rate}%)
      </p>

      <div className="trends-chart">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis tickFormatter={(value) => `${value}%`} />
            <Tooltip formatter={(value) => [`${value}%`, "Inflation"]} />
            <Line
              type="monotone"
              dataKey="rate"
              stroke="#1f6f5c"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <small>Sample data for now, not real figures. Estimates, not financial advice.</small>
    </div>
  );
}

export default Trends;