const BASE_URL = "https://api.worldbank.org/v2/country/KEN/indicator/FP.CPI.TOTL.ZG?format=json&per_page=60";

export const fetchInflationData = async () => {
    try {
        const response = await fetch(BASE_URL);
        const data = await response.json();

        const inflationData = data[1];

        const cleanedData = inflationData
            .filter(item => item.value !== null)
            .map(item => ({
                year: item.date,
                rate: item.value
            }));
        return cleanedData;
    } catch(error) {
        console.error("Error fetching World Bank Data", error);
        throw error;
    }
};