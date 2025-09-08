import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Icon placeholders
const TerminalIcon = () => <span>[Terminal]</span>;
const BrainIcon = () => <span>[Brain]</span>;

// Helper: Convert any base string to BigInt safely
function bigIntFromBase(str, base) {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = window.BigInt(0);
    let b = window.BigInt(base);
    str = str.toLowerCase();
    for (let i = 0; i < str.length; i++) {
        const digit = window.BigInt(chars.indexOf(str[i]));
        result = result * b + digit;
    }
    return result;
}

function App() {
    const [output, setOutput] = useState(null);
    const [testCase, setTestCase] = useState('testCase1');
    const [isLoading, setIsLoading] = useState(false);
    const [chartData, setChartData] = useState([]);
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);

    const testCases = {
        testCase1: {
            "keys": { "n": 4, "k": 3 },
            "1": { "base": "10", "value": "4" },
            "2": { "base": "2", "value": "111" },
            "3": { "base": "10", "value": "12" },
            "6": { "base": "4", "value": "213" }
        },
        testCase2: {
            "keys": { "n": 10, "k": 7 },
            "1": { "base": "6", "value": "13444211440455345511" },
            "2": { "base": "15", "value": "aed7015a346d635" },
            "3": { "base": "15", "value": "6aeeb669631c227c" },
            "4": { "base": "16", "value": "e1b5e05623d881f" },
            "5": { "base": "8", "value": "316034514573652620673" },
            "6": { "base": "3", "value": "2122212201122002221120200210011020220200" },
            "7": { "base": "3", "value": "20120221122211000100210021102001201112121" },
            "8": { "base": "6", "value": "20220554335330240002224253" },
            "9": { "base": "12", "value": "45153788322a1255483" },
            "10": { "base": "7", "value": "1101613130313526312514143" }
        }
    };

    // Mock AI analysis (no API key needed)
    const fetchAiAnalysis = async (degree, constant_c) => {
        setIsAiLoading(true);
        setAiAnalysis('');
        setTimeout(() => {
            setAiAnalysis(The polynomial of degree ${degree} has a constant term c = ${constant_c}, which represents the value of the polynomial when x = 0.);
            setIsAiLoading(false);
        }, 500);
    };

    const solvePolynomial = (input) => {
        setIsLoading(true);
        setOutput(null);
        setChartData([]);

        setTimeout(() => {
            const { keys, ...roots } = input;
            const k = keys.k;
            const degree = k - 1;

            // Convert input values safely to BigInt
            const points = Object.entries(roots).map(([xStr, data]) => {
                const x = window.BigInt(xStr);
                const y = bigIntFromBase(data.value, parseInt(data.base));
                return { x, y };
            }).slice(0, k);

            // Prepare chart data
            const processedChartData = points.map(p => ({ x: Number(p.x), y: Number(p.y) }));
            setChartData(processedChartData);

            // Lagrange interpolation to find constant c
            let c = window.BigInt(0);
            for (let j = 0; j < k; j++) {
                let numerator = window.BigInt(1);
                let denominator = window.BigInt(1);
                for (let m = 0; m < k; m++) {
                    if (m !== j) {
                        numerator *= -points[m].x;
                        denominator *= (points[j].x - points[m].x);
                    }
                }
                const term = points[j].y * numerator / denominator;
                c += term;
            }

            const finalC = c.toString();
            setOutput(finalC);
            setIsLoading(false);
            fetchAiAnalysis(degree, finalC);
        }, 500);
    };

    useEffect(() => {
        solvePolynomial(testCases[testCase]);
    }, [testCase]);

    return (
        <div style={{ padding: '20px', fontFamily: 'monospace' }}>
            <h1>Project Insight - AI-Assisted Polynomial Analysis</h1>

            <div style={{ marginTop: '20px' }}>
                <h2><TerminalIcon /> Input Configuration</h2>
                <label>Select Test Case: </label>
                <select value={testCase} onChange={(e) => setTestCase(e.target.value)}>
                    <option value="testCase1">Sample Test Case 1</option>
                    <option value="testCase2">Sample Test Case 2</option>
                </select>
                <pre style={{ backgroundColor: '#eee', padding: '10px', overflowX: 'auto' }}>
                    {JSON.stringify(testCases[testCase], null, 2)}
                </pre>
            </div>

            <div style={{ marginTop: '20px' }}>
                <h2>Data Point Visualization</h2>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="x" />
                            <YAxis allowDataOverflow={true} type="number" domain={['auto', 'auto']} />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="y" name="P(x)" stroke="#2DD4BF" strokeWidth={2} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div style={{ marginTop: '20px' }}>
                <h2>Calculated Constant (c)</h2>
                {isLoading ? <p>Analyzing Polynomial...</p> : <p>{output}</p>}
            </div>

            <div style={{ marginTop: '20px' }}>
                <h2><BrainIcon /> AI-Powered Analysis</h2>
                {isAiLoading ? <p>Loading AI analysis...</p> : <p>{aiAnalysis}</p>}
            </div>
        </div>
    );
}

export default App;
