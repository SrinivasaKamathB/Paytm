import React, { useState } from 'react';
import { 
  Wallet, Mic, MicOff, AlertCircle, TrendingDown, ShieldAlert, 
  Sparkles, ArrowUpRight, CheckCircle2, PieChart, Volume2, PlusCircle, ArrowDownRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { POCKET_CFO_DATA } from '../data/mockData';
import { voiceService } from '../services/voiceService';

export default function PocketCFO() {
  const [data, setData] = useState(POCKET_CFO_DATA);
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [aiAdvice, setAiAdvice] = useState('');
  const [isRoasting, setIsRoasting] = useState(false);
  const [customInput, setCustomInput] = useState('');

  // Spoken voice logging & Reflex Guard trigger
  const handleVoiceQuery = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setSpokenText('Listening to your voice command...');

    voiceService.startListening(
      (transcript) => {
        setIsListening(false);
        setSpokenText(`"${transcript}"`);
        processFinancialSpeech(transcript);
      },
      (err) => {
        setIsListening(false);
        setSpokenText('Could not catch that, try tapping one of the interactive scenario buttons below!');
      }
    );
  };

  const processFinancialSpeech = (text) => {
    const lower = text.toLowerCase();

    // 1. Reflex Guard Intervention: Overspending attempt
    if (lower.includes('party') || lower.includes('dinner') || lower.includes('3000') || lower.includes('bahar') || lower.includes('afford') || lower.includes('kharch')) {
      setIsRoasting(true);
      const advice = `Reflex Guard Alert! Bhai, aapne is hafte already Food par ₹${data.categories[0].spent} uda diye hain. Agar aaj ₹3,000 ka dinner kiya, toh mahine ke aakhri ${data.daysRemainingInMonth} din sirf paani peena padega. Aaj ghar par daal chawal khao!`;
      setAiAdvice(advice);
      voiceService.speak(advice, null, () => setIsRoasting(false));
      return;
    } 

    // 2. Budget Check Query ("Kitna bacha hai", "Remaining budget")
    if (lower.includes('budget') || lower.includes('kitna') || lower.includes('balance') || lower.includes('check')) {
      const advice = `Aapke paas agle ${data.daysRemainingInMonth} dino ke liye ₹${data.remainingBudget} safe to spend hain. Aapka daily limit ₹${Math.round(data.remainingBudget / data.daysRemainingInMonth)} per day hai.`;
      setAiAdvice(advice);
      voiceService.speak(advice);
      return;
    }

    // 3. Dynamic Amount Extraction
    const numberMatch = text.match(/\d+/);
    const detectedAmount = numberMatch ? parseInt(numberMatch[0], 10) : 80;

    // Detect category
    let category = 'Shopping & Misc';
    let title = `Spoken Expense (₹${detectedAmount})`;

    if (lower.includes('auto') || lower.includes('cab') || lower.includes('uber') || lower.includes('ola') || lower.includes('petrol') || lower.includes('transport')) {
      category = 'Transport & Cab';
      title = `Auto / Transport via Paytm`;
    } else if (lower.includes('coffee') || lower.includes('chai') || lower.includes('tea') || lower.includes('food') || lower.includes('dining') || lower.includes('zomato') || lower.includes('swiggy') || lower.includes('burger')) {
      category = 'Food & Dining';
      title = `Food / Beverage via Paytm`;
    } else if (lower.includes('kirana') || lower.includes('grocery') || lower.includes('ration') || lower.includes('doodh') || lower.includes('milk') || lower.includes('vegetable')) {
      category = 'Grocery & Kirana';
      title = `Kirana Store via Paytm`;
    }

    logNewExpense(title, category, detectedAmount);

    const advice = `₹${detectedAmount} expense logged under ${category}. Your remaining budget is now ₹${data.remainingBudget - detectedAmount}.`;
    setAiAdvice(advice);
    voiceService.speak(advice);
  };

  const logNewExpense = (title, categoryName, amount) => {
    setData(prev => {
      const updatedSpent = prev.spentSoFar + amount;
      const updatedRemaining = Math.max(0, prev.monthlyBudget - updatedSpent);
      const updatedCategories = prev.categories.map(cat => 
        cat.name === categoryName ? { ...cat, spent: cat.spent + amount } : cat
      );
      const newExpense = {
        id: `exp-${Date.now()}`,
        title,
        category: categoryName,
        amount,
        time: 'Just now'
      };

      return {
        ...prev,
        spentSoFar: updatedSpent,
        remainingBudget: updatedRemaining,
        categories: updatedCategories,
        recentExpenses: [newExpense, ...prev.recentExpenses]
      };
    });

    confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
  };

  const handleManualAdd = (e) => {
    e.preventDefault();
    if (!customInput) return;
    processFinancialSpeech(customInput);
    setCustomInput('');
  };

  const percentageSpent = Math.round((data.spentSoFar / data.monthlyBudget) * 100);

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Voice Financial Copilot Trigger */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-[#E8F7FD] rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative">
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F7FD] border border-[#00BAF2]/30 text-[#002970] text-xs font-bold">
              <ShieldAlert className="w-3.5 h-3.5 text-[#00BAF2]" />
              <span>Reflex Guard Active • AI Personal CFO</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#002970] tracking-tight">
              Talk to your Paytm PocketCFO
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Speak expenses (e.g. <span className="text-[#00BAF2] font-semibold">"Paid ₹80 for auto via Paytm"</span>) or ask <span className="text-amber-600 font-semibold">"Can I afford party tonight?"</span>
            </p>
          </div>

          <button
            onClick={handleVoiceQuery}
            className={`w-16 h-16 rounded-2xl flex items-center justify-center transition shadow-lg shrink-0 ${
              isListening
                ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-400/50 scale-105'
                : 'bg-gradient-to-tr from-[#002970] via-[#0045B5] to-[#00BAF2] text-white hover:scale-105'
            }`}
            title="Tap to speak financial question or expense"
          >
            {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
          </button>
        </div>

        {/* Spoken Feedback Box */}
        {(spokenText || aiAdvice) && (
          <div className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-2 transition-all ${
            isRoasting 
              ? 'bg-amber-50 border-amber-300 text-amber-900 ring-2 ring-amber-300/50 shadow-sm' 
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}>
            {spokenText && (
              <p className="text-slate-500 flex items-center gap-1.5 font-medium">
                <span className="font-mono text-xs">You Spoke:</span> {spokenText}
              </p>
            )}
            {aiAdvice && (
              <div className="flex items-start gap-2.5 font-bold">
                <Volume2 className={`w-5 h-5 shrink-0 mt-0.5 ${isRoasting ? 'text-amber-600 animate-bounce' : 'text-[#002970]'}`} />
                <span className="leading-relaxed text-[#002970]">{aiAdvice}</span>
              </div>
            )}
          </div>
        )}

        {/* Interactive Scenario Buttons for Instant Pitch Demo */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <span className="text-xs text-slate-500 font-bold block">Tap to Test Voice Scenarios in Live Pitch:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => processFinancialSpeech('Kya mai aaj 3000 ka party dinner afford kar sakta hoon?')}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              🔥 Test Reflex Guard: "Can I afford ₹3,000 Party?"
            </button>
            <button
              onClick={() => processFinancialSpeech('Paid 80 auto via paytm')}
              className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#002970] text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              🗣️ "Paid ₹80 for Auto via Paytm"
            </button>
            <button
              onClick={() => processFinancialSpeech('Paid 250 coffee via paytm')}
              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              ☕ "Paid ₹250 for Starbucks Coffee"
            </button>
            <button
              onClick={() => processFinancialSpeech('Check my remaining budget')}
              className="px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              📊 "Check Remaining Budget"
            </button>
          </div>
        </div>

        {/* Manual Type Fallback */}
        <form onSubmit={handleManualAdd} className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder="Or type an expense: e.g. 'Paid 150 for lunch'..."
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00BAF2]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#002970] hover:bg-[#003899] text-white text-xs font-bold transition shadow-sm"
          >
            Process
          </button>
        </form>
      </div>

      {/* Financial Health & Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Left Card: Monthly Burn Rate & Meter (1 Col) */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-[#002970] text-base flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#00BAF2]" />
            <span>Monthly Budget Health</span>
          </h3>

          <div className="text-center py-2 space-y-1">
            <span className="text-xs text-slate-500 font-medium block">Remaining Safe to Spend</span>
            <span className="text-3xl font-black text-[#002970] font-mono">₹{data.remainingBudget}</span>
            <span className="text-xs text-[#00BAF2] block font-bold">{data.daysRemainingInMonth} days left in month</span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-500 font-semibold">
              <span>Spent ₹{data.spentSoFar}</span>
              <span className={`font-bold ${percentageSpent > 85 ? 'text-rose-600' : 'text-slate-800'}`}>
                {percentageSpent}% Cap
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden p-0.5 border border-slate-200">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  percentageSpent > 85 ? 'bg-rose-500 animate-pulse' : 'bg-[#002970]'
                }`}
                style={{ width: `${Math.min(100, percentageSpent)}%` }}
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5 font-medium">
            <div className="flex justify-between">
              <span>Daily Safe Spend:</span>
              <strong className="text-[#002970] font-mono font-black">₹{Math.round(data.remainingBudget / data.daysRemainingInMonth)}/day</strong>
            </div>
            <div className="flex justify-between">
              <span>Total Monthly Cap:</span>
              <strong className="text-[#002970] font-mono font-black">₹{data.monthlyBudget}</strong>
            </div>
          </div>
        </div>

        {/* Right Card: Category Breakdown & Recent Logged (2 Cols) */}
        <div className="md:col-span-2 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#002970] text-base">Category Expense Caps</h3>
            <span className="text-xs text-slate-500 font-bold font-mono">Paytm UPI Categorized</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.categories.map((cat, idx) => {
              const catPercent = Math.min(100, Math.round((cat.spent / cat.limit) * 100));
              const isNearLimit = catPercent >= 90;

              return (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-bold text-slate-800">{cat.name}</span>
                    <span className={`text-xs font-mono font-extrabold ${isNearLimit ? 'text-rose-600' : 'text-slate-700'}`}>
                      ₹{cat.spent} / ₹{cat.limit}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        isNearLimit ? 'bg-rose-500' : 'bg-[#002970]'
                      }`}
                      style={{ width: `${catPercent}%` }}
                    />
                  </div>

                  {isNearLimit && (
                    <span className="text-[10px] text-rose-600 font-extrabold block animate-pulse">
                      ⚠️ Approaching limit ({catPercent}%)
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Recent Spoken Expenses */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <span className="text-xs font-bold text-slate-500">Recently Logged Spoken Expenses</span>
            <div className="space-y-1.5">
              {data.recentExpenses.slice(0, 4).map(exp => (
                <div key={exp.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-800">{exp.title}</span>
                    <span className="text-slate-500 text-[10px] ml-2 font-mono">({exp.category})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-[#002970]">₹{exp.amount}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{exp.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
