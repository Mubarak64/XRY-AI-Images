
import React, { useState } from 'react';
import { api, creditPlans } from '../services/api';
import type { Page } from '../App';
import { CheckCircle, Loader2 } from 'lucide-react';

interface PurchaseCreditsPageProps {
  onNavigate: (page: Page) => void;
}

const PurchaseCreditsPage: React.FC<PurchaseCreditsPageProps> = ({ onNavigate }) => {
  const [selectedPlan, setSelectedPlan] = useState(creditPlans[0].name);
  const [utrCode, setUtrCode] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const planDetails = creditPlans.find(p => p.name === selectedPlan);
  const inputClasses = "mt-1 block w-full rounded-xl border-0 py-2.5 px-3 bg-white/50 dark:bg-black/20 ring-1 ring-inset ring-gray-300/50 dark:ring-white/10 focus:ring-2 focus:ring-indigo-600";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrCode.trim() || !planDetails) {
        setError("Please fill in all required fields.");
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
        await api.submitPaymentRequest(planDetails.name, planDetails.price, utrCode, paymentDate, note);
        setIsSubmitted(true);
    } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.');
    } finally {
        setIsLoading(false);
    }
  };
  
  if (isSubmitted) {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
            <div className="max-w-md mx-auto glass-card p-10 rounded-3xl shadow-2xl">
                <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-6" />
                <h2 className="text-3xl font-bold mb-3">Request Submitted!</h2>
                <p className="text-gray-500 dark:text-gray-300 mb-8">
                    Your payment request has been sent for verification. An admin will review it shortly. Credits will be added to your account upon approval.
                </p>
                <button onClick={() => onNavigate('generator')} className="px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-full shadow-sm hover:bg-indigo-500">
                    Back to Generator
                </button>
            </div>
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-12">Purchase Credits</h1>
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Instructions and QR */}
          <div className="glass-card p-8 rounded-3xl">
            <h2 className="text-2xl font-semibold mb-6">How to Purchase</h2>
            <ol className="list-decimal list-inside space-y-4 text-gray-600 dark:text-gray-300">
              <li>Select your desired credit plan from the form.</li>
              <li>Scan the QR code below using any UPI app.</li>
              <li>Pay the exact amount for your selected plan.</li>
              <li>After payment, find the <strong>UTR/Transaction ID</strong>.</li>
              <li>Enter the ID in the form and submit for verification.</li>
            </ol>
            <div className="my-8 text-center">
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=xrroot@ptyes" alt="UPI QR Code" className="mx-auto rounded-2xl border-4 border-indigo-500 p-1" />
              <p className="mt-4 font-mono bg-gray-100 dark:bg-gray-900 inline-block px-4 py-2 rounded-full text-sm">
                xrroot@ptyes
              </p>
            </div>
          </div>

          {/* Payment Form */}
          <div className="glass-card p-8 rounded-3xl">
            <h2 className="text-2xl font-semibold mb-6">Submit Payment Details</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="plan" className="block text-sm font-medium">Credit Plan</label>
                <select id="plan" value={selectedPlan} onChange={e => setSelectedPlan(e.target.value)} className={inputClasses}>
                  {creditPlans.map(plan => (
                    <option key={plan.name} value={plan.name}>
                      {plan.credits} Credits for ₹{plan.price}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="utr" className="block text-sm font-medium">UTR / Transaction ID</label>
                <input type="text" id="utr" value={utrCode} onChange={e => setUtrCode(e.target.value)} required placeholder="Enter 12-digit UTR" className={inputClasses} />
              </div>
              <div>
                <label htmlFor="date" className="block text-sm font-medium">Date of Payment</label>
                <input type="date" id="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} required className={inputClasses} />
              </div>
               <div>
                <label htmlFor="note" className="block text-sm font-medium">Note (Optional)</label>
                <textarea id="note" value={note} onChange={e => setNote(e.target.value)} rows={2} className={inputClasses} />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:bg-indigo-400 transition-all transform hover:scale-105">
                {isLoading && <Loader2 className="animate-spin" size={20} />}
                Submit for Verification
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseCreditsPage;
