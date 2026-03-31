/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Calculator, Copy, RotateCcw, History, Trash2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const IVA_RATE = 0.19;

interface Calculation {
  id: string;
  net: number;
  iva: number;
  total: number;
  timestamp: Date;
}

export default function App() {
  const [net, setNet] = useState<string>('');
  const [iva, setIva] = useState<string>('');
  const [total, setTotal] = useState<string>('');
  const [history, setHistory] = useState<Calculation[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const formatCLP = (value: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
    }).format(Math.round(value));
  };

  const calculateFromNet = useCallback((value: string) => {
    const n = parseFloat(value);
    if (isNaN(n)) {
      setIva('');
      setTotal('');
      return;
    }
    const i = n * IVA_RATE;
    const t = n + i;
    setIva(i.toFixed(2));
    setTotal(t.toFixed(2));
  }, []);

  const calculateFromIva = useCallback((value: string) => {
    const i = parseFloat(value);
    if (isNaN(i)) {
      setNet('');
      setTotal('');
      return;
    }
    const n = i / IVA_RATE;
    const t = n + i;
    setNet(n.toFixed(2));
    setTotal(t.toFixed(2));
  }, []);

  const calculateFromTotal = useCallback((value: string) => {
    const t = parseFloat(value);
    if (isNaN(t)) {
      setNet('');
      setIva('');
      return;
    }
    const n = t / (1 + IVA_RATE);
    const i = t - n;
    setNet(n.toFixed(2));
    setIva(i.toFixed(2));
  }, []);

  const handleClear = () => {
    setNet('');
    setIva('');
    setTotal('');
  };

  const handleSave = () => {
    const n = parseFloat(net);
    const i = parseFloat(iva);
    const t = parseFloat(total);

    if (!isNaN(n) && !isNaN(i) && !isNaN(t)) {
      const newCalc: Calculation = {
        id: crypto.randomUUID(),
        net: n,
        iva: i,
        total: t,
        timestamp: new Date(),
      };
      setHistory([newCalc, ...history].slice(0, 10));
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(Math.round(parseFloat(text)).toString());
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(history.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0A0A0A]">Calculadora IVA Chile</h1>
            <p className="text-[#9E9E9E] mt-1">Herramienta profesional para contabilidad (IVA 19%)</p>
          </div>
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-[#E5E5E5]">
            <Calculator className="w-6 h-6 text-[#4A4A4A]" />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Calculator Card */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[32px] p-8 shadow-sm border border-[#E5E5E5]"
            >
              <div className="space-y-6">
                {/* Net Input */}
                <div className="relative group">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9E9E9E] mb-2 ml-1">
                    Monto Neto
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-[#9E9E9E] font-medium">$</span>
                    <input
                      type="number"
                      value={net}
                      onChange={(e) => {
                        setNet(e.target.value);
                        calculateFromNet(e.target.value);
                      }}
                      placeholder="0"
                      className="w-full bg-[#F9F9F9] border-none rounded-2xl py-4 pl-8 pr-12 text-xl font-medium focus:ring-2 focus:ring-[#1A1A1A] transition-all outline-none"
                    />
                    <button 
                      onClick={() => copyToClipboard(net, 'net')}
                      className="absolute right-4 p-2 text-[#9E9E9E] hover:text-[#1A1A1A] transition-colors"
                    >
                      {copiedField === 'net' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* IVA Input */}
                <div className="relative group">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9E9E9E] mb-2 ml-1">
                    IVA (19%)
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-[#9E9E9E] font-medium">$</span>
                    <input
                      type="number"
                      value={iva}
                      onChange={(e) => {
                        setIva(e.target.value);
                        calculateFromIva(e.target.value);
                      }}
                      placeholder="0"
                      className="w-full bg-[#F9F9F9] border-none rounded-2xl py-4 pl-8 pr-12 text-xl font-medium focus:ring-2 focus:ring-[#1A1A1A] transition-all outline-none"
                    />
                    <button 
                      onClick={() => copyToClipboard(iva, 'iva')}
                      className="absolute right-4 p-2 text-[#9E9E9E] hover:text-[#1A1A1A] transition-colors"
                    >
                      {copiedField === 'iva' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Total Input */}
                <div className="relative group">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#9E9E9E] mb-2 ml-1">
                    Monto Total
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-[#9E9E9E] font-medium">$</span>
                    <input
                      type="number"
                      value={total}
                      onChange={(e) => {
                        setTotal(e.target.value);
                        calculateFromTotal(e.target.value);
                      }}
                      placeholder="0"
                      className="w-full bg-[#1A1A1A] border-none rounded-2xl py-4 pl-8 pr-12 text-xl font-medium text-white focus:ring-2 focus:ring-[#4A4A4A] transition-all outline-none"
                    />
                    <button 
                      onClick={() => copyToClipboard(total, 'total')}
                      className="absolute right-4 p-2 text-[#9E9E9E] hover:text-white transition-colors"
                    >
                      {copiedField === 'total' ? <CheckCircle2 className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={handleClear}
                    className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl border border-[#E5E5E5] font-semibold text-[#4A4A4A] hover:bg-[#F9F9F9] transition-all active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Limpiar
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!net || !total}
                    className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#1A1A1A] text-white font-semibold hover:bg-[#333] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Guardar en Historial
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] shadow-sm">
                <p className="text-xs font-semibold text-[#9E9E9E] uppercase tracking-wider mb-1">Redondeo CLP</p>
                <p className="text-2xl font-bold">{formatCLP(parseFloat(total) || 0)}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] shadow-sm">
                <p className="text-xs font-semibold text-[#9E9E9E] uppercase tracking-wider mb-1">Factor IVA</p>
                <p className="text-2xl font-bold">1.19x</p>
              </div>
            </div>
          </div>

          {/* History Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-[#E5E5E5] h-full flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Historial
                </h2>
                <span className="text-xs font-medium text-[#9E9E9E] bg-[#F5F5F5] px-2 py-1 rounded-full">
                  Últimos 10
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                <AnimatePresence initial={false}>
                  {history.length === 0 ? (
                    <div className="text-center py-12 text-[#9E9E9E]">
                      <p className="text-sm">No hay cálculos guardados</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="p-4 rounded-2xl bg-[#F9F9F9] border border-[#E5E5E5] group relative"
                      >
                        <button 
                          onClick={() => deleteHistoryItem(item.id)}
                          className="absolute top-2 right-2 p-1 text-[#9E9E9E] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="text-[10px] font-bold text-[#9E9E9E] uppercase mb-2">
                          {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-[#9E9E9E]">Neto:</span>
                            <span className="font-medium">{formatCLP(item.net)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-[#9E9E9E]">IVA:</span>
                            <span className="font-medium">{formatCLP(item.iva)}</span>
                          </div>
                          <div className="flex justify-between text-base font-bold pt-1 border-top border-dashed border-[#E5E5E5]">
                            <span>Total:</span>
                            <span>{formatCLP(item.total)}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E5E5;
          border-radius: 10px;
        }
        input::-webkit-outer-spin-button,
        input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
}
