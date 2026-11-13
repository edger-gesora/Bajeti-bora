import Loader from "./components/Loader";
import ErrorMessage from "./components/ErrorMessage";

function App() {
  return(
    <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 24 }}>
      <h2>Loader test</h2>
      <Loader />
      <Loader message="Fetchinginflation data..." />

      <h2>ErrorMessage test</h2>
      <ErrorMessage />
      <ErrorMessage
        message="Could not load prices. Check your connection."
        onRetry={() => alert("Retrying...")}
      />
    </div>
  );
}

export default App;
