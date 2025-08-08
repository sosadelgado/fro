import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './bolt.css'; // we'll add lightning animations here

const VALUE_THRESHOLD = 12.5;
const SALARY_MAX = 15;

export default function BoltApp() {
  const [propsData, setPropsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchBoard = async () => {
    setLoading(true);
    try {
      const res = await axios.get('https://bolt-back.onrender.com/board');
      const filtered = res.data.filter((item) => {
        const hsLine = parseFloat(item.hs_line);
        const kpr = parseFloat(item.kpr);
        const salary = parseFloat(item.salary);
        if (isNaN(hsLine) || isNaN(kpr) || isNaN(salary)) return false;
        const valueScore = (hsLine * 0.65 + kpr * 0.35) - salary;
        return salary <= SALARY_MAX && valueScore >= VALUE_THRESHOLD;
      });
      setPropsData(filtered);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Error fetching board:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoard();
    const interval = setInterval(fetchBoard, 30 * 60 * 1000); // 30 minutes
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-4xl font-bold text-yellow-400 mb-6">⚡ Bolt Prop Board</h1>
      {loading && <p className="text-gray-400">Loading board...</p>}
      {!loading && (
        <>
          <p className="mb-4 text-sm text-gray-400">
            Last updated: {lastUpdate}
          </p>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-800 text-yellow-400">
                <th className="p-2">Player</th>
                <th className="p-2">Match</th>
                <th className="p-2">Kill Line</th>
                <th className="p-2">HS Line</th>
                <th className="p-2">Salary</th>
                <th className="p-2">KPR</th>
                <th className="p-2">Value Score</th>
              </tr>
            </thead>
            <tbody>
              {propsData.map((prop, idx) => {
                const valueScore = (prop.hs_line * 0.65 + prop.kpr * 0.35) - prop.salary;
                return (
                  <tr
                    key={idx}
                    className="lightning-flash"
                  >
                    <td className="p-2">{prop.player}</td>
                    <td className="p-2">{prop.match}</td>
                    <td className="p-2">{prop.kill_line}</td>
                    <td className="p-2">{prop.hs_line}</td>
                    <td className="p-2">{prop.salary}</td>
                    <td className="p-2">{prop.kpr.toFixed(2)}</td>
                    <td className="p-2 text-green-400 font-bold">{valueScore.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
