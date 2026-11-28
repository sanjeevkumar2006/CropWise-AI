import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Policy } from '../../types';
import {
  SlidersHorizontal,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Power,
  RotateCcw,
  Save,
  X
} from 'lucide-react';

export const PolicyManagementView: React.FC = () => {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form state
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formAction, setFormAction] = useState<'RECOMMEND' | 'BOOST' | 'PENALIZE' | 'REJECT' | 'WARN'>('BOOST');
  const [formModifier, setFormModifier] = useState<number>(20);
  const [formPriority, setFormPriority] = useState<number>(70);
  const [formTargetCrops, setFormTargetCrops] = useState<string>('Rice (Paddy)');
  const [formDesc, setFormDesc] = useState('');
  const [formReason, setFormReason] = useState('');
  const [formWarning, setFormWarning] = useState('');
  const [formConditionsJson, setFormConditionsJson] = useState('{\n  "soil_type": "Clay",\n  "water_availability": "High"\n}');

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      const data = await api.getPolicies();
      setPolicies(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (policy: Policy) => {
    try {
      await api.togglePolicy(policy.id);
      setPolicies(prev => prev.map(p => p.id === policy.id ? { ...p, is_active: p.is_active ? 0 : 1 } : p));
      setMsg(`Policy '${policy.policy_name}' status toggled.`);
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle policy');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deletePolicy(id);
      setPolicies(prev => prev.filter(p => p.id !== id));
      setDeleteConfirmId(null);
      setMsg('Policy deleted successfully.');
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete policy');
    }
  };

  const openCreateModal = () => {
    setEditingPolicy(null);
    setFormName('');
    setFormCode(`POL-0${policies.length + 10}`);
    setFormAction('BOOST');
    setFormModifier(25);
    setFormPriority(75);
    setFormTargetCrops('ALL');
    setFormDesc('');
    setFormReason('Agro-policy rule applied based on farm condition.');
    setFormWarning('');
    setFormConditionsJson('{\n  "soil_type": "Loamy",\n  "season": "Rabi"\n}');
    setModalOpen(true);
  };

  const openEditModal = (p: Policy) => {
    setEditingPolicy(p);
    setFormName(p.policy_name);
    setFormCode(p.code);
    setFormAction(p.action_type);
    setFormModifier(p.score_modifier);
    setFormPriority(p.priority);
    setFormTargetCrops(p.target_crop_names.join(', '));
    setFormDesc(p.description);
    setFormReason(p.reason_template);
    setFormWarning(p.warning_message || '');
    setFormConditionsJson(JSON.stringify(p.conditions, null, 2));
    setModalOpen(true);
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    let parsedCond = {};
    try {
      parsedCond = JSON.parse(formConditionsJson);
    } catch (err) {
      setErrorMsg('Invalid JSON format for Conditions.');
      return;
    }

    const targetList = formTargetCrops.split(',').map(s => s.trim()).filter(Boolean);

    const payload = {
      policy_name: formName,
      code: formCode,
      conditions: parsedCond,
      action_type: formAction,
      target_crop_names: targetList.length > 0 ? targetList : ['ALL'],
      score_modifier: formModifier,
      priority: formPriority,
      description: formDesc,
      reason_template: formReason,
      warning_message: formWarning,
      is_active: editingPolicy ? editingPolicy.is_active : 1
    };

    try {
      if (editingPolicy) {
        await api.updatePolicy(editingPolicy.id, payload);
        setMsg(`Policy '${formName}' updated successfully.`);
      } else {
        await api.createPolicy(payload);
        setMsg(`New Policy '${formName}' registered successfully.`);
      }
      setModalOpen(false);
      loadPolicies();
      setTimeout(() => setMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving policy');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Agricultural Policy Management Module</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Administrator console to configure, tune, activate, and prioritize IF-THEN rules governing crop recommendations.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Policy Rule</span>
        </button>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{msg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Policies Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Active Decision Policies ({policies.filter(p => p.is_active).length} / {policies.length} Active)
          </h2>
          <span className="text-[11px] text-slate-400">Rules evaluated sequentially by Priority (High to Low)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Policy Name</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Score Effect</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {policies.map((p) => {
                const isActive = Boolean(p.is_active);
                return (
                  <tr key={p.id} className={`hover:bg-slate-50/70 transition-colors ${!isActive ? 'opacity-50' : ''}`}>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{p.code}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{p.policy_name}</p>
                      <p className="text-[11px] text-slate-400 max-w-md line-clamp-1">{p.description}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        p.action_type === 'RECOMMEND' || p.action_type === 'BOOST'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.action_type === 'PENALIZE'
                          ? 'bg-amber-100 text-amber-800'
                          : p.action_type === 'REJECT'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {p.action_type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold">
                      <span className={p.score_modifier >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                        {p.score_modifier > 0 ? `+${p.score_modifier}` : p.score_modifier}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-800">{p.priority}</span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggle(p)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        }`}
                      >
                        <Power className="h-3 w-3" />
                        <span>{isActive ? 'Active' : 'Disabled'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                        title="Edit Policy"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(p.id)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                        title="Delete Policy"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="rounded-2xl bg-white p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center gap-2 text-rose-600 font-bold">
              <AlertTriangle className="h-5 w-5" />
              <span>Confirm Policy Deletion</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete this decision rule? This will affect future crop recommendation evaluations.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Policy Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="rounded-3xl bg-white p-6 max-w-2xl w-full my-8 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-800">
                  {editingPolicy ? 'Edit Agro-Decision Policy' : 'Create New Decision Policy'}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSavePolicy} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Policy Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5"
                    placeholder="e.g. Clay Soil Rice Kharif Rule"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Policy Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 font-mono"
                    placeholder="POL-015"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Action Type</label>
                  <select
                    value={formAction}
                    onChange={(e: any) => setFormAction(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5"
                  >
                    <option value="RECOMMEND">RECOMMEND</option>
                    <option value="BOOST">BOOST</option>
                    <option value="PENALIZE">PENALIZE</option>
                    <option value="REJECT">REJECT</option>
                    <option value="WARN">WARN</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Score Modifier</label>
                  <input
                    type="number"
                    step="5"
                    value={formModifier}
                    onChange={(e) => setFormModifier(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-200 p-2.5"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Priority (1-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formPriority}
                    onChange={(e) => setFormPriority(parseInt(e.target.value) || 50)}
                    className="w-full rounded-xl border border-slate-200 p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Target Crop(s) (comma-separated or ALL)</label>
                <input
                  type="text"
                  value={formTargetCrops}
                  onChange={(e) => setFormTargetCrops(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5"
                  placeholder="Rice (Paddy), Wheat or ALL"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Description & Agronomic Rationale</label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5"
                  placeholder="Explain why this policy triggers and agronomic justification"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Condition Rule Criteria (JSON format)</label>
                <textarea
                  rows={4}
                  value={formConditionsJson}
                  onChange={(e) => setFormConditionsJson(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 font-mono text-[11px] bg-slate-50"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Supported keys: soil_type, season, water_availability, irrigation_type, ph, temperature, rainfall, nitrogen.
                </p>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Triggered Reason Template</label>
                <input
                  type="text"
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5"
                  placeholder="Policy Rule Triggered: {crop} boosted due to {soil} soil."
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Policy</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
