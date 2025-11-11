
import React from 'react';
import type { Page } from '../App';
import { Zap, ShieldCheck, Gem, Download, ShoppingCart } from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: Page) => void;
}

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="p-8 glass-card rounded-3xl transition-transform hover:-translate-y-2 duration-300">
        <div className="flex items-center justify-center w-12 h-12 mb-5 bg-indigo-500/20 text-indigo-400 rounded-xl">
            {icon}
        </div>
        <h3 className="mb-2 text-xl font-bold text-white">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
);

const CreditPlanCard: React.FC<{ credits: number; price: number; onNavigate: (page: Page) => void; bestValue?: boolean; }> = ({ credits, price, onNavigate, bestValue }) => (
    <div className={`p-8 glass-card rounded-3xl text-center transition-all hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-500/20 duration-300 flex flex-col relative ${bestValue ? 'border-indigo-500' : ''}`}>
        {bestValue && <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-xs font-bold px-4 py-1 rounded-full">BEST VALUE</div>}
        <div className='flex-grow'>
            <p className="text-4xl font-bold text-indigo-400">{credits}</p>
            <p className="mb-4 text-gray-400">Credits</p>
            <p className="text-5xl font-extrabold text-white mb-8">₹{price}</p>
        </div>
        <button 
          onClick={() => onNavigate('purchase')}
          className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 font-semibold rounded-full shadow-sm transition-colors duration-300 ${bestValue ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
        >
          <ShoppingCart size={18}/> Purchase Now
        </button>
    </div>
);

const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="text-white bg-black overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-24 md:py-40">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"></div>
        <div className="absolute inset-0 aurora-background"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400 leading-tight">
            Create Stunning AI Images in Seconds
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-gray-300">
            Generate stunning AI visuals from text, download them instantly, and manage everything through a credit-based system, with a focus on data privacy and zero image storage.
          </p>
          <div className="mt-10">
            <button
              onClick={() => onNavigate('register')}
              className="px-8 py-4 text-lg font-semibold text-white bg-indigo-600 rounded-full shadow-lg shadow-indigo-500/30 hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all transform hover:scale-105"
            >
              Start Generating for Free
            </button>
            <p className="mt-4 text-sm text-gray-400">25 free credits on signup!</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-black">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold">Why XRY AI Images?</h2>
            <p className="text-lg text-gray-400 mt-2">A toolkit designed for modern creators.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard icon={<Zap size={24}/>} title="Fast Generation" description="Get high-quality images in seconds with our powerful AI engine." />
            <FeatureCard icon={<ShieldCheck size={24}/>} title="Privacy First" description="We never store your prompts or generated images. Your creativity is yours alone." />
            <FeatureCard icon={<Gem size={24}/>} title="Free Credits" description="Start for free with 25 credits just for signing up. No card required." />
            <FeatureCard icon={<Download size={24}/>} title="Instant Downloads" description="Download your creations instantly in high resolution. No waiting, no watermarks." />
          </div>
        </div>
      </section>

      {/* Credit Plans Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 aurora-background opacity-50"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold">Credit Plans</h2>
            <p className="text-lg text-gray-400 mt-2 max-w-xl mx-auto">
              Need more creative power? Top up your account with one of our credit plans.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <CreditPlanCard credits={150} price={199} onNavigate={onNavigate} />
            <CreditPlanCard credits={250} price={299} onNavigate={onNavigate} bestValue={true} />
            <CreditPlanCard credits={300} price={499} onNavigate={onNavigate} />
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
