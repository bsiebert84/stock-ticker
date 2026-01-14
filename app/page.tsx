"use client"
import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, X, ChevronDown, ChevronUp } from 'lucide-react';

export default function StockCards() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedStock, setExpandedStock] = useState(null);
  const [stockDetails, setStockDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const stockSymbols = [
    { symbol: 'AAPL', logo: 'https://financialmodelingprep.com/image-stock/AAPL.png' },
    { symbol: 'MSFT', logo: 'https://financialmodelingprep.com/image-stock/MSFT.png' },
    { symbol: 'GOOGL', logo: 'https://financialmodelingprep.com/image-stock/GOOGL.png' },
    { symbol: 'AMZN', logo: 'https://financialmodelingprep.com/image-stock/AMZN.png' },
    { symbol: 'NVDA', logo: 'https://financialmodelingprep.com/image-stock/NVDA.png' },
    { symbol: 'NFLX', logo: 'https://financialmodelingprep.com/image-stock/NFLX.png' },
    { symbol: 'META', logo: 'https://financialmodelingprep.com/image-stock/META.png' },
    { symbol: 'BRK.B', logo: 'https://financialmodelingprep.com/image-stock/BRK.B.png' },
    { symbol: 'UNH', logo: 'https://financialmodelingprep.com/image-stock/UNH.png' },
    { symbol: 'JNJ', logo: 'https://financialmodelingprep.com/image-stock/JNJ.png' },
    { symbol: 'V', logo: 'https://financialmodelingprep.com/image-stock/V.png' },
    { symbol: 'PG', logo: 'https://financialmodelingprep.com/image-stock/PG.png' },
    { symbol: 'MA', logo: 'https://financialmodelingprep.com/image-stock/MA.png' },
    { symbol: 'HD', logo: 'https://financialmodelingprep.com/image-stock/HD.png' },
    { symbol: 'CVX', logo: 'https://financialmodelingprep.com/image-stock/CVX.png' },
  ];

  const fetchStockData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY;
      
      if (!apiKey) {
        throw new Error('API key not found. Please add NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY to your .env.local file');
      }

      const stockPromises = stockSymbols.map(async ({ symbol, logo }) => {
        const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data['Global Quote']) {
          const quote = data['Global Quote'];
          return {
            symbol: quote['01. symbol'],
            name: symbol,
            price: parseFloat(quote['05. price']),
            change: parseFloat(quote['09. change']),
            changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
            logo: logo
          };
        }
        return null;
      });

      const results = await Promise.all(stockPromises);
      const validStocks = results.filter(stock => stock !== null);
      setStocks(validStocks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStockDetails = async (symbol) => {
    setDetailsLoading(true);
    
    try {
      const apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY;
      
      // Fetch company overview
      const overviewUrl = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${symbol}&apikey=${apiKey}`;
      const overviewResponse = await fetch(overviewUrl);
      const overviewData = await overviewResponse.json();
      
      console.log('Overview data:', overviewData);
      
      // Fetch time series daily data
      const timeSeriesUrl = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`;
      const timeSeriesResponse = await fetch(timeSeriesUrl);
      const timeSeriesData = await timeSeriesResponse.json();
      
      console.log('Time series data:', timeSeriesData);
      
      let processedTimeSeries = [];
      
      if (timeSeriesData['Time Series (Daily)']) {
        const dailyData = timeSeriesData['Time Series (Daily)'];
        const dates = Object.keys(dailyData).slice(0, 30);
        
        processedTimeSeries = dates.map((date, index) => {
          const currentClose = parseFloat(dailyData[date]['4. close']);
          const previousDate = dates[index + 1];
          const previousClose = previousDate ? parseFloat(dailyData[previousDate]['4. close']) : currentClose;
          const percentChange = previousDate ? ((currentClose - previousClose) / previousClose) * 100 : 0;
          
          return {
            date,
            close: currentClose,
            volume: parseInt(dailyData[date]['5. volume']),
            percentChange
          };
        });
      } else {
        console.error('No time series data found:', timeSeriesData);
      }
      
      setStockDetails({
        overview: overviewData,
        timeSeries: processedTimeSeries
      });
    } catch (err) {
      console.error('Error fetching stock details:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCardClick = async (symbol) => {
    if (expandedStock === symbol) {
      setExpandedStock(null);
      setStockDetails(null);
    } else {
      setExpandedStock(symbol);
      await fetchStockDetails(symbol);
    }
  };

  useEffect(() => {
    fetchStockData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8">Stock Market Dashboard</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(15)].map((_, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-5 border border-white/20 animate-pulse"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/20"></div>
                    <div>
                      <div className="h-6 w-16 bg-white/20 rounded mb-2"></div>
                      <div className="h-4 w-24 bg-white/20 rounded"></div>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-white/20"></div>
                </div>
                <div className="mb-3">
                  <div className="h-8 w-32 bg-white/20 rounded"></div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-5 w-16 bg-white/20 rounded"></div>
                  <div className="h-5 w-20 bg-white/20 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="bg-red-500/20 border border-red-500 rounded-xl p-6 max-w-md">
          <p className="text-red-400 text-lg font-semibold mb-2">Error Loading Stocks</p>
          <p className="text-white">{error}</p>
          <button
            onClick={fetchStockData}
            className="mt-4 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white">Stock Market Dashboard</h1>
          <button
            onClick={fetchStockData}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {stocks.map((stock) => (
            <div key={stock.symbol} className={expandedStock === stock.symbol ? "col-span-full" : ""}>
              <div
                onClick={() => handleCardClick(stock.symbol)}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-5 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 cursor-pointer"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={stock.logo}
                      alt={`${stock.symbol} logo`}
                      className="w-10 h-10 rounded-lg object-contain"
                      onError={(e) => {
                        e.target.src = '';
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `<div class="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center"><span class="text-white font-bold text-lg">${stock.symbol.charAt(0)}</span></div>`;
                      }}
                    />
                    <div>
                      <h3 className="text-xl font-bold text-white">{stock.symbol}</h3>
                      <p className="text-sm text-gray-400 truncate">{stock.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${stock.change >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                      {stock.change >= 0 ? (
                        <TrendingUp className="w-5 h-5 text-green-400" />
                      ) : (
                        <TrendingDown className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                    {expandedStock === stock.symbol ? (
                      <ChevronUp className="w-5 h-5 text-white" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-white" />
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-3xl font-bold text-white">${stock.price.toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                  </span>
                  <span className={`text-sm font-semibold ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                  </span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedStock === stock.symbol && (
                <div className="mt-4 bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                  {detailsLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="w-8 h-8 text-white animate-spin mx-auto mb-2" />
                      <p className="text-white">Loading details...</p>
                    </div>
                  ) : stockDetails ? (
                    <>
                      {/* Company Overview */}
                      <div className="mb-6">
                        <div className="flex items-center gap-4 mb-4">
                          <img 
                            src={stock.logo} 
                            alt={`${stock.symbol} logo`}
                            className="w-16 h-16 rounded-lg object-contain"
                            onError={(e) => {
                              e.target.src = '';
                              e.target.style.display = 'none';
                              e.target.parentElement.innerHTML = `<div class="w-16 h-16 rounded-lg bg-white/20 flex items-center justify-center"><span class="text-white font-bold text-2xl">${stock.symbol.charAt(0)}</span></div>`;
                            }}
                          />
                          <h2 className="text-2xl font-bold text-white">Company Overview</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-gray-400 text-sm">Symbol</p>
                            <p className="text-white text-lg font-semibold">{stockDetails.overview?.Symbol || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-sm">Name</p>
                            <p className="text-white text-lg font-semibold">{stockDetails.overview?.Name || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-sm">Asset Type</p>
                            <p className="text-white text-lg font-semibold">{stockDetails.overview?.AssetType || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-sm">Exchange</p>
                            <p className="text-white text-lg font-semibold">{stockDetails.overview?.Exchange || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-sm">Sector</p>
                            <p className="text-white text-lg font-semibold">{stockDetails.overview?.Sector || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-sm">Industry</p>
                            <p className="text-white text-lg font-semibold">{stockDetails.overview?.Industry || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-gray-400 text-sm">Market Capitalization</p>
                            <p className="text-white text-lg font-semibold">
                              {stockDetails.overview?.MarketCapitalization 
                                ? `$${(parseInt(stockDetails.overview.MarketCapitalization) / 1000000000).toFixed(2)}B`
                                : 'N/A'}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-gray-400 text-sm mb-2">Description</p>
                          <p className="text-white leading-relaxed">{stockDetails.overview?.Description || 'N/A'}</p>
                        </div>
                      </div>

                      {/* Historical Prices */}
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-4">Historical Prices (Last 30 Days)</h3>

                        {stockDetails.timeSeries.length === 0 ? (
                          <div className="bg-yellow-500/20 border border-yellow-500 rounded-lg p-4">
                            <p className="text-yellow-400">No historical price data available. This might be due to API rate limits.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b border-white/20">
                                  <th className="text-left text-gray-400 font-semibold py-3 px-4">Date</th>
                                  <th className="text-right text-gray-400 font-semibold py-3 px-4">Close Price</th>
                                  <th className="text-right text-gray-400 font-semibold py-3 px-4">Volume</th>
                                  <th className="text-right text-gray-400 font-semibold py-3 px-4">% Change</th>
                                </tr>
                              </thead>
                              <tbody>
                                {stockDetails.timeSeries.map((item, index) => (
                                  <tr key={index} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                                    <td className="text-white py-3 px-4">{item.date}</td>
                                    <td className="text-white text-right py-3 px-4 font-semibold">
                                      ${item.close.toFixed(2)}
                                    </td>
                                    <td className="text-gray-300 text-right py-3 px-4">
                                      {item.volume.toLocaleString()}
                                    </td>
                                    <td className="text-right py-3 px-4">
                                      <span className={`font-semibold flex items-center justify-end gap-1 ${
                                        item.percentChange >= 0 ? 'text-green-400' : 'text-red-400'
                                      }`}>
                                        {item.percentChange >= 0 ? (
                                          <TrendingUp className="w-4 h-4" />
                                        ) : (
                                          <TrendingDown className="w-4 h-4" />
                                        )}
                                        {item.percentChange >= 0 ? '+' : ''}{item.percentChange.toFixed(2)}%
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </>
                  ) : null}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}