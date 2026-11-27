import React, { useState, useEffect } from 'react';
import {
  Trees,
  PlusCircle,
  MapPin,
  Calendar,
  Layers,
  Droplets,
  Tag,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Farm, Crop } from '../types';

export const MyFarmPage: React.FC = () => {
  const { farms, activeFarm, setActiveFarm, crops, activeCrop, setActiveCrop, refreshFarmsAndCrops } = useApp();

  // Add Farm Modal State
  const [showAddFarmModal, setShowAddFarmModal] = useState<boolean>(false);
  const [newFarmName, setNewFarmName] = useState<string>('');
  const [newFarmerName, setNewFarmerName] = useState<string>('Ramesh Reddy');
  const [newVillage, setNewVillage] = useState<string>('Thullur');
  const [newDistrict, setNewDistrict] = useState<string>('Guntur');
  const [newArea, setNewArea] = useState<number>(4.0);
  const [newSoilType, setNewSoilType] = useState<string>('Red Sandy Loam');
  const [newIrrigation, setNewIrrigation] = useState<string>('Drip & Canal');

  // Add Crop Modal State
  const [showAddCropModal, setShowAddCropModal] = useState<boolean>(false);
  const [newCropName, setNewCropName] = useState<string>('Tomato');
  const [newVariety, setNewVariety] = useState<string>('Arka Rakshak');
  const [newFieldName, setNewFieldName] = useState<string>('East Block Plot C');
  const [newCropArea, setNewCropArea] = useState<number>(1.5);
  const [newGrowthStage, setNewGrowthStage] = useState<string>('Flowering');

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createFarm({
        farmer_name: newFarmerName,
        farm_name: newFarmName,
        village: newVillage,
        district: newDistrict,
        state: 'Andhra Pradesh',
        total_area_acres: newArea,
        soil_type: newSoilType,
        irrigation_type: newIrrigation,
        preferred_language: 'te'
      });
      setShowAddFarmModal(false);
      setNewFarmName('');
      await refreshFarmsAndCrops();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFarm) return;
    try {
      await api.createCrop({
        farm_id: activeFarm.id,
        crop_name: newCropName,
        variety: newVariety,
        field_name: newFieldName,
        area_acres: newCropArea,
        growth_stage: newGrowthStage,
        health_status: 'Healthy'
      });
      setShowAddCropModal(false);
      await refreshFarmsAndCrops();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold mb-2">
            <Trees className="h-3.5 w-3.5 text-forest-700" />
            <span>Multi-Field Geographic Farm Registry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif">
            My Farm & Field Profiles
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your holdings, soil classifications, irrigation systems, and active crop varieties.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddFarmModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-cream-100 transition shadow-sm"
          >
            <PlusCircle className="h-4 w-4 text-forest-700" />
            <span>Add New Farm</span>
          </button>
          <button
            onClick={() => setShowAddCropModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-forest-900 transition shadow-sm"
          >
            <PlusCircle className="h-4 w-4 text-forest-300" />
            <span>Register Field Crop</span>
          </button>
        </div>
      </div>

      {/* Farm Profile Switcher Banner */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {farms.map((f) => (
          <div
            key={f.id}
            onClick={() => setActiveFarm(f)}
            className={`p-4 rounded-2xl border transition cursor-pointer min-w-[240px] shrink-0 ${
              activeFarm?.id === f.id
                ? 'bg-forest-800 text-white border-forest-900 shadow-md'
                : 'bg-white text-slate-800 border-cream-300 hover:border-forest-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span>{f.farmer_name}</span>
              {activeFarm?.id === f.id && <span className="h-2 w-2 rounded-full bg-emerald-400" />}
            </div>
            <h4 className="text-base font-bold mt-1 truncate">{f.farm_name}</h4>
            <div className={`flex items-center gap-1 mt-2 text-xs ${activeFarm?.id === f.id ? 'text-forest-200' : 'text-slate-500'}`}>
              <MapPin className="h-3 w-3" />
              <span>{f.village}, {f.district}</span>
            </div>
            <div className={`mt-3 pt-2 border-t text-[11px] flex justify-between ${
              activeFarm?.id === f.id ? 'border-forest-700 text-forest-200' : 'border-cream-200 text-slate-400'
            }`}>
              <span>{f.total_area_acres} Acres</span>
              <span>{f.soil_type}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Personalized Precision Advisory Card */}
      {activeCrop && (
        <div className="rounded-2xl bg-gradient-to-r from-forest-50 via-cream-50 to-emerald-50 border border-forest-200 p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-forest-100 p-2.5 text-forest-800 shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950">
                Personalized Agronomic Recommendation for {activeFarm?.farm_name}
              </h3>
              <p className="text-xs sm:text-sm text-forest-900/90 mt-1 leading-relaxed">
                Your <b>{activeCrop.crop_name}</b> ({activeCrop.variety || 'Standard Variety'}) in field <b>{activeCrop.field_name}</b> is
                currently in the <b>{activeCrop.growth_stage}</b> stage. Based on current local humidity and temperature telemetry,
                scout lower leaf sheaths for early water-soaked lesions over the next 48 hours. Ensure furrow drainage is clear.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Field Plots & Crops Grid */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-slate-900">
          Field Plots & Active Crops in {activeFarm?.farm_name}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {crops.map((c) => (
            <div
              key={c.id}
              onClick={() => setActiveCrop(c)}
              className={`rounded-2xl bg-white p-5 border transition cursor-pointer shadow-sm ${
                activeCrop?.id === c.id ? 'border-forest-600 ring-2 ring-forest-600/20' : 'border-cream-300 hover:border-forest-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-forest-100 text-forest-800">
                  {c.crop_name}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  c.health_status === 'At Risk' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {c.health_status}
                </span>
              </div>

              <h4 className="font-bold text-base text-slate-900 mt-3">{c.field_name}</h4>
              <p className="text-xs text-slate-500 mt-0.5">Variety: {c.variety || 'Certified Hybrid'}</p>

              <div className="mt-4 pt-3 border-t border-cream-200 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div>
                  <span className="text-slate-400 block text-[10px]">Area</span>
                  <span className="font-semibold text-slate-800">{c.area_acres} Acres</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Stage</span>
                  <span className="font-semibold text-slate-800">{c.growth_stage}</span>
                </div>
              </div>

              {c.notes && (
                <p className="text-xs text-slate-500 mt-3 bg-cream-50 p-2 rounded-lg italic">
                  "{c.notes}"
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Farm Modal */}
      {showAddFarmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900 font-serif">Add Farm Profile</h3>
            <form onSubmit={handleCreateFarm} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Farm Name</label>
                <input
                  type="text"
                  required
                  value={newFarmName}
                  onChange={(e) => setNewFarmName(e.target.value)}
                  placeholder="e.g. Krishna Valley Farm"
                  className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Village</label>
                  <input
                    type="text"
                    value={newVillage}
                    onChange={(e) => setNewVillage(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Acres</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newArea}
                    onChange={(e) => setNewArea(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Soil Type</label>
                  <select
                    value={newSoilType}
                    onChange={(e) => setNewSoilType(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  >
                    <option value="Black Cotton / Alluvial">Black Cotton / Alluvial</option>
                    <option value="Red Sandy Loam">Red Sandy Loam</option>
                    <option value="Clay Loam">Clay Loam</option>
                    <option value="Coastal Sandy">Coastal Sandy</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddFarmModal(false)}
                  className="rounded-xl px-4 py-2 border border-cream-300 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-forest-800 px-4 py-2 text-white font-bold hover:bg-forest-900"
                >
                  Save Farm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Crop Modal */}
      {showAddCropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900 font-serif">Register Field Crop</h3>
            <form onSubmit={handleCreateCrop} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Field Plot Name</label>
                <input
                  type="text"
                  required
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  placeholder="e.g. South Canal Plot D"
                  className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Crop</label>
                  <select
                    value={newCropName}
                    onChange={(e) => setNewCropName(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  >
                    <option value="Rice / Paddy">Rice / Paddy</option>
                    <option value="Tomato">Tomato</option>
                    <option value="Chilli">Chilli</option>
                    <option value="Cotton">Cotton</option>
                    <option value="Brinjal">Brinjal</option>
                    <option value="Maize">Maize</option>
                    <option value="Groundnut">Groundnut</option>
                    <option value="Sugarcane">Sugarcane</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Variety</label>
                  <input
                    type="text"
                    value={newVariety}
                    onChange={(e) => setNewVariety(e.target.value)}
                    placeholder="e.g. BPT 5204"
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Area (Acres)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newCropArea}
                    onChange={(e) => setNewCropArea(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Growth Stage</label>
                  <select
                    value={newGrowthStage}
                    onChange={(e) => setNewGrowthStage(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 p-2.5 focus:border-forest-600 focus:outline-none"
                  >
                    <option value="Seedling">Seedling</option>
                    <option value="Vegetative">Vegetative</option>
                    <option value="Flowering">Flowering</option>
                    <option value="Fruiting">Fruiting</option>
                    <option value="Maturity">Maturity</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddCropModal(false)}
                  className="rounded-xl px-4 py-2 border border-cream-300 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-forest-800 px-4 py-2 text-white font-bold hover:bg-forest-900"
                >
                  Register Crop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
