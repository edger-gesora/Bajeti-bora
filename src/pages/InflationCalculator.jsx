import { useState } from "react";
import ErrorMessage from "../components/ErrorMessage";

function formatKsh(value) {
    return "KSh " + new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(value); 
}

function InflationCalculator() {
    const [amount, setAmount] = useState("");
    const [rate, setRate] = useState("");
    const [years, setYears] = useState("");
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    function handleSubmit(event) {
      event.preventDefault();

      const amountNum = Number(amount);
      const rateNum = Number(rate);
      const yearsNum = Number(years);

      const isValid =
      amount !== "" &&
      rate !== "" &&
      years !== "" &&
      amountNum > 0 &&
      rateNum > 0 &&
      yearsNum > 0;

      if (!isValid) {
        setResult(null);
        setError("Please fill in all three fields with positive numbers.");
        return;
     }

     const growth = Math.pow(1 + rateNum / 100, yearsNum);

     setError("");
     setResult({
        amount: amountNum,
        years: yearsNum,
        futureCost: amountNum * growth,
        buyingPower: amountNum / growth,
     });
    }

    return (
        <div className="calculator">
          <h1>Inflation Calculator</h1>
          <p>See how rising prices change what your money can buy.</p>

          <form onSubmit={handleSubmit} className="calculator-form">
            <label>
              Amount (KSh):
              <input
                type="number"
                min="0"
                value={amount} 
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 1000"
              />
            </label>

            <label>
              Yearly inflation rate (%)
              <input
                type="number"
                min="0"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="e.g. 5"
              />
            </label>

            <label>
              Number of years
              <input
                type="number"
                min="0"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                placeholder="e.g. 3"
              />
            </label>

            <button type="submit">Calculate</button>
           </form> 

           {error && <ErrorMessage message={error} />}

           {result && (
            <div className="calculator-result">
              <p>
                Something that costs {formatKsh(result.amount)} today will cost about{" "}
                <strong>{formatKsh(result.futureCost)}</strong> in {result.years} years.
                </p>     
                <p>
                  Or: {formatKsh(result.amount)} in {result.years} years will only buy what{" "}
                  <strong>{formatKsh(result.buyingPower)}</strong> buys today.
                </p>
                <small>This is an estimate, not financial advice.</small>
              </div>
           )}
         </div>
    );
}

export default InflationCalculator;
