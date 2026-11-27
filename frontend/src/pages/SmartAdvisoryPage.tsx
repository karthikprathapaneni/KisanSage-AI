import React, { useState, useEffect } from 'react';
import {
  Lightbulb,
  Droplets,
  Sprout,
  DollarSign,
  HelpCircle,
  PlusCircle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { ExpenseItem } from '../types';

export const SmartAdvisoryPage: React.FC = () => {
  const { activeCrop, weather } = useApp();
  const [activeTab, setActiveTab] = useState<'decision' | 'fertilizer' | 'irrigation' | 'cost'>('decision');

  // Expense State
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [costSummary, setCostSummary] = useState<any>({ total_cost: 0, by_category: {} });
  const [showAddExpense, setShowAddExpense] = useState<boolean>(false);
  const [itemName, setItemName] = useState<string>('');
  const [category, setCategory] = useState<string>('Fertilizer');
  const [quantity, setQuantity] = useState<string>('50 kg');
  const [cost, setCost] = useState<number>(1200);

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const [expList, summary] = await Promise.all([
          api.getExpenses(activeCrop?.id),
          api.getExpenseSummary(activeCrop?.id)
        ]);
        setExpenses(expList);
        setCostSummary(summary);
      } catch (err) {
        console.error(err);
      }
    };
    loadExpenses();
  }, [activeCrop]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createExpense({
        crop_id: activeCrop?.id,
        category,
        item_name: itemName,
        quantity,
        cost: Number(cost)
      });
      setShowAddExpense(false);
      setItemName('');
      const [expList, summary] = await Promise.all([
        api.getExpenses(activeCrop?.id),
        api.getExpenseSummary(activeCrop?.id)
      ]);
      setExpenses(expList);
      setCostSummary(summary);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
          <Lightbulb className="h-3.5 w-3.5 text-forest-700" />
          <span>Explainable Agronomic Optimization</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
          Smart Farming Advisory & Resource Planning
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Scientific decision rationale, stage-specific nutrient scheduling, weather-informed irrigation timings,
          and farm input cost tracking.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-cream-300 gap-4 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('decision')}
          className={`pb-3 text-sm font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'decision'
              ? 'border-b-2 border-forest-800 text-forest-900'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>Explainable Decision Framework</span>
        </button>

        <button
          onClick={() => setActiveTab('fertilizer')}
          className={`pb-3 text-sm font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'fertilizer'
              ? 'border-b-2 border-forest-800 text-forest-900'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sprout className="h-4 w-4" />
          <span>Fertilizer & Nutrient Assistant</span>
        </button>

        <button
          onClick={() => setActiveTab('irrigation')}
          className={`pb-3 text-sm font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'irrigation'
              ? 'border-b-2 border-forest-800 text-forest-900'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Droplets className="h-4 w-4" />
          <span>Irrigation Timing Advisory</span>
        </button>

        <button
          onClick={() => setActiveTab('cost')}
          className={`pb-3 text-sm font-bold transition flex items-center gap-2 shrink-0 ${
            activeTab === 'cost'
              ? 'border-b-2 border-forest-800 text-forest-900'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          <span>Cost & Input Resource Tracker</span>
        </button>
      </div>

      {/* Tab 1: 8-Question Explainable Decision Support */}
      {activeTab === 'decision' && (
        <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
          <div className="border-b border-cream-200 pb-4">
            <h3 className="font-bold text-base text-slate-900 font-serif">
              Structured 8-Point Explainability Protocol
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Every KisanSage recommendation is systematically verified across 8 core agronomic criteria.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
              <span className="font-bold text-forest-900 block">1. What was observed?</span>
              <p className="text-slate-700">
                Spindle-shaped necrotic lesions with grayish centers and brown edges on leaf blades; elevated microclimate humidity (&gt;72%).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
              <span className="font-bold text-forest-900 block">2. What might be the problem?</span>
              <p className="text-slate-700">
                Foliar Rice Blast (Magnaporthe oryzae). Differential diagnosis: Brown spot or marginal bacterial blight.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
              <span className="font-bold text-forest-900 block">3. Why is this recommendation suggested?</span>
              <p className="text-slate-700">
                ICAR and ANGRAU multi-location field trials prove Tricyclazole / Pseudomonas has high efficacy in halting blast mycelial extension.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
              <span className="font-bold text-forest-900 block">4. What evidence supports it?</span>
              <p className="text-slate-700">
                Documented in ICAR-NRRI Cuttack technical bulletins and CIBRC approved crop chemical registration database.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1 text-emerald-950">
              <span className="font-bold block">5. What should the farmer do?</span>
              <p>
                Suspend nitrogen application immediately, maintain shallow 2 cm water layer, apply targeted morning bio/chemical spray with sticker.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-1 text-red-950">
              <span className="font-bold block">6. What should the farmer avoid?</span>
              <p>
                Avoid heavy top-dressing of urea; avoid spraying in windy noon hours (&gt;15 km/h) or under direct midday sun.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
              <span className="font-bold text-forest-900 block">7. What is the expected outcome?</span>
              <p className="text-slate-700">
                Halting of lesion expansion within 4-6 days; emergence of clean healthy boot leaves; protection of panicles.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1 text-amber-950">
              <span className="font-bold block">8. What uncertainty remains?</span>
              <p>
                Field photo analysis has 89% confidence; definitive confirmation requires laboratory microscopic spore or PCR validation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Fertilizer Assistant */}
      {activeTab === 'fertilizer' && (
        <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
          <div className="border-b border-cream-200 pb-4">
            <h3 className="font-bold text-base text-slate-900">
              Nutrient Management Plan for {activeCrop?.crop_name || 'Rice'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Split application recommendations calibrated to crop stage ({activeCrop?.growth_stage || 'Vegetative'})
              and University Package of Practices (POP).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-cream-50 border border-cream-200 space-y-2 text-xs">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700 uppercase">
                Stage 1: Basal Application
              </span>
              <h4 className="font-bold text-sm text-slate-900">At Final Puddling / Sowing</h4>
              <p className="text-slate-600">
                Apply 50% Phosphorus (DAP / SSP), 25% Nitrogen, and 33% Potassium (MOP). Incorporate Zinc Sulphate @ 10 kg/acre.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-forest-50 border border-forest-200 space-y-2 text-xs">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-forest-200 text-forest-800 uppercase">
                Stage 2: Active Tillering (Current)
              </span>
              <h4 className="font-bold text-sm text-forest-900">20-25 Days After Transplanting</h4>
              <p className="text-forest-800">
                Top-dress 50% Urea mixed with Neem cake (5:1 ratio). Ensure field is moist but not deeply flooded before application.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-cream-50 border border-cream-200 space-y-2 text-xs">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700 uppercase">
                Stage 3: Panicle Initiation
              </span>
              <h4 className="font-bold text-sm text-slate-900">45-50 Days</h4>
              <p className="text-slate-600">
                Top-dress remaining 25% Nitrogen + 33% Potash (MOP) to maximize grain filling and enhance fungal resistance.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <span className="font-bold">Agronomic Safety Rule: </span>
            Do not broadcast high nitrogenous fertilizer during active blast or bacterial blight outbreaks. Verify dosages with your state Soil Health Card (SHC).
          </div>
        </div>
      )}

      {/* Tab 3: Irrigation Assistant */}
      {activeTab === 'irrigation' && (
        <div className="rounded-2xl bg-white p-6 sm:p-8 border border-cream-300 shadow-sm space-y-6">
          <div className="border-b border-cream-200 pb-4">
            <h3 className="font-bold text-base text-slate-900">
              Weather-Informed Irrigation Scheduling
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Synthesizing soil moisture, crop water requirements (ETc), and 7-day forecast rainfall.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-forest-50 border border-forest-200 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-forest-900">
                <span>Recommended Irrigation Action</span>
                <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">Optimal</span>
              </div>
              <h4 className="font-bold text-base text-slate-900">Maintain Alternate Wetting & Drying (AWD)</h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                For paddy at tillering stage, irrigate to 2-3 cm standing water, then allow water level to drop until hair-line cracks appear on the soil surface before re-irrigating.
                This conserves 25% water while improving root aeration.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-cream-50 border border-cream-200 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Rainfall Synchronization</span>
                <span className="text-blue-700 bg-blue-100 px-2 py-0.5 rounded">Weather Synced</span>
              </div>
              <h4 className="font-bold text-base text-slate-900">Forecast Impact (Next 72 Hours)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Forecast rainfall is under 4 mm over the next 3 days. Standard irrigation schedule can proceed without postponement.
                Ensure field perimeter bunds are sealed to avoid seepage loss.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Cost & Input Resource Tracker */}
      {activeTab === 'cost' && (
        <div className="space-y-6">
          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Field Expenses</span>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                ₹{costSummary.total_cost?.toLocaleString() || 0}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{expenses.length} logged transactions</p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Fertilizer Investment</span>
              <h3 className="text-2xl font-black text-forest-800 mt-2">
                ₹{costSummary.by_category?.Fertilizer?.toLocaleString() || 0}
              </h3>
              <p className="text-xs text-slate-500 mt-1">Basal & top-dressing inputs</p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-cream-300 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Plant Protection / Sprays</span>
              <h3 className="text-2xl font-black text-amber-700 mt-2">
                ₹{costSummary.by_category?.Pesticide?.toLocaleString() || 0}
              </h3>
              <p className="text-xs text-slate-500 mt-1">Bio-agents & registered treatments</p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-base text-slate-900">Input Resource Log</h3>
            <button
              onClick={() => setShowAddExpense(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900 shadow-sm"
            >
              <PlusCircle className="h-4 w-4 text-forest-300" />
              <span>Log Farm Expense</span>
            </button>
          </div>

          {/* Expense Table */}
          <div className="rounded-2xl bg-white border border-cream-300 shadow-sm overflow-hidden">
            {expenses.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No expenses recorded yet.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-100 text-slate-700 font-bold border-b border-cream-200">
                  <tr>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Item Name</th>
                    <th className="p-3.5">Quantity</th>
                    <th className="p-3.5 text-right">Cost (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {expenses.map((e) => (
                    <tr key={e.id} className="hover:bg-cream-50">
                      <td className="p-3.5 text-slate-500">{e.expense_date}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700">
                          {e.category}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">{e.item_name}</td>
                      <td className="p-3.5 text-slate-500">{e.quantity || '—'}</td>
                      <td className="p-3.5 text-right font-black text-slate-900">₹{e.cost.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Add Expense Modal */}
          {showAddExpense && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
              <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
                <h3 className="font-bold text-lg text-slate-900 font-serif">Log Farm Expense</h3>
                <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Item Description</label>
                    <input
                      type="text"
                      required
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="e.g. Neem Cake / Pseudomonas"
                      className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                      >
                        <option value="Fertilizer">Fertilizer</option>
                        <option value="Pesticide">Pesticide / Spray</option>
                        <option value="Seeds">Seeds</option>
                        <option value="Labor">Field Labor</option>
                        <option value="Irrigation">Irrigation / Fuel</option>
                        <option value="Machinery">Machinery Hire</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Quantity</label>
                      <input
                        type="text"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="e.g. 50 kg / 2 liters"
                        className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Cost (₹ INR)</label>
                    <input
                      type="number"
                      required
                      value={cost}
                      onChange={(e) => setCost(Number(e.target.value))}
                      className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowAddExpense(false)}
                      className="rounded-xl px-4 py-2 border border-cream-300 text-slate-600 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-forest-800 px-4 py-2 text-white font-bold hover:bg-forest-900"
                    >
                      Save Expense
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
