import { useState } from 'react';
import { Route, MapPin, Shield, Navigation, AlertCircle } from 'lucide-react';

export default function RoutePlanner() {
  const [womenSafety, setWomenSafety] = useState(false);
  const [calculated, setCalculated] = useState(false);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setCalculated(true);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 flex flex-col lg:flex-row gap-8">
      {/* Input Panel */}
      <div className="w-full lg:w-1/3 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3 mb-2">
            <Route className="w-8 h-8 text-blue-500" />
            Route Planner
          </h1>
          <p className="text-slate-400">Find the safest path to your destination.</p>
        </div>

        <form onSubmit={handleCalculate} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-5 shadow-xl">
          <div className="relative">
            <div className="absolute left-4 top-3.5">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
            <input 
              type="text" 
              required
              placeholder="Current Location" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
          
          <div className="relative">
            <div className="absolute left-4 top-3.5">
              <MapPin className="w-4 h-4 text-red-500" />
            </div>
            <input 
              type="text" 
              required
              placeholder="Destination" 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-800">
            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${womenSafety ? 'bg-pink-500/20 text-pink-400' : 'bg-slate-800 text-slate-400'}`}>
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-slate-200">Women Safety Mode</p>
                  <p className="text-xs text-slate-500">Prioritizes well-lit, populated areas</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full transition-colors relative ${womenSafety ? 'bg-pink-500' : 'bg-slate-700'}`} onClick={() => setWomenSafety(!womenSafety)}>
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${womenSafety ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </div>
            </label>
          </div>

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
            <Navigation className="w-5 h-5" /> Find Safe Route
          </button>
        </form>
      </div>

      {/* Results Panel */}
      <div className="w-full lg:w-2/3">
        {calculated ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Safety Score */}
            <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-500/20 rounded-2xl p-6 flex items-center justify-between">
              <div>
                <h3 className="text-emerald-400 font-bold mb-1">Route Safety Score</h3>
                <p className="text-slate-400 text-sm">Based on historical data and real-time reports</p>
              </div>
              <div className="text-4xl font-black text-emerald-400">
                92<span className="text-xl text-emerald-600">/100</span>
              </div>
            </div>

            {/* Route Map Placeholder */}
            <div className="bg-slate-800 rounded-2xl border border-slate-700 h-64 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 opacity-20 pointer-events-none" 
                   style={{ backgroundImage: 'radial-gradient(circle at center, #334155 2px, transparent 2px)', backgroundSize: '24px 24px' }}>
              </div>
              <div className="text-center z-10 p-4 bg-slate-900/80 backdrop-blur rounded-xl border border-slate-700">
                <Route className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-slate-200 font-medium">Safe Route Calculated</p>
                <p className="text-slate-400 text-sm">Map rendering placeholder</p>
              </div>
            </div>

            {/* Route Details */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
              <h3 className="font-bold text-slate-100 mb-4">Route Details</h3>
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-700 before:to-transparent">
                {[
                  { time: '10:00 AM', text: 'Start from Current Location' },
                  { time: '10:15 AM', text: 'Avoiding reported pothole on Main St', alert: true },
                  { time: '10:30 AM', text: 'Taking well-lit route via 5th Ave', highlight: womenSafety },
                  { time: '10:45 AM', text: 'Arrive at Destination' }
                ].map((step, i) => (
                  <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-700 text-slate-300 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      {step.alert ? <AlertCircle className="w-4 h-4 text-amber-500" /> : <div className="w-2 h-2 bg-slate-400 rounded-full" />}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-800 bg-slate-950 shadow">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-blue-400 font-bold">{step.time}</span>
                      </div>
                      <p className={`text-slate-300 ${step.highlight ? 'text-pink-400' : ''}`}>{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500">
            <MapPin className="w-16 h-16 mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-slate-300 mb-2">Ready to Guide You</h3>
            <p>Enter your destination to calculate the safest route using real-time community data.</p>
          </div>
        )}
      </div>
    </div>
  );
}
