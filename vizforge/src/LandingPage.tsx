import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Play, Star, Shield, ArrowRight, Camera, User, Download, Sparkles } from 'lucide-react';

export function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="bg-dark text-white">
      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 px-6 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gold/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-40 left-0 w-80 h-80 bg-gold/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-5xl w-full text-center space-y-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 text-gold text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
          >
            <Sparkles size={12} /> Version 3.0 Pro is Live
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="serif text-5xl md:text-8xl italic transition-all leading-[1.1]"
          >
            Professional Product <br />
            Photoshoots. <span className="text-gold">Instant.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-2xl mx-auto text-white/50 text-lg md:text-xl leading-relaxed"
          >
            Upload your product. Pick a model. Get commercial-grade images in 30 seconds — not 3 days. Save 90% vs traditional shoots.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8"
          >
            <button 
              onClick={onStart}
              className="w-full sm:w-auto px-10 py-5 bg-gradient-to-r from-gold to-gold-light text-dark font-bold text-sm uppercase tracking-widest shadow-[0_0_40px_rgba(201,168,76,0.3)] hover:scale-105 transition-all"
            >
              Start Free — 5 Generations
            </button>
            <button className="flex items-center gap-3 px-10 py-5 border border-white/10 text-white/60 font-bold text-sm uppercase tracking-widest hover:bg-white/5 transition-all">
              See Examples <ChevronRight size={18} />
            </button>
          </motion.div>
        </div>

        {/* MASONRY HERO GRID */}
        <div className="w-full max-w-7xl mx-auto mt-24 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 px-4 opacity-70">
          {[1,2,3,4,5,6].map(i => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`aspect-[3/4] bg-card rounded-sm border border-white/5 overflow-hidden ${i % 2 === 0 ? 'mt-8' : ''}`}
            >
              <img src={`https://images.unsplash.com/photo-${i === 1 ? '1523275335684-37898b6baf30' : i === 2 ? '1542291026-7eec264c27ff' : i === 3 ? '1505740420928-5e560c06d30e' : i === 4 ? '1525966222134-fcfa99b8ae77' : i === 5 ? '1572635196237-14b3f281503f' : '1583337130417-3346a1be7dee'}?w=400&q=80`} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Demo product" />
            </motion.div>
          ))}
        </div>

        <div className="mt-20 py-10 border-y border-white/5 w-full flex flex-col items-center gap-6">
          <div className="flex -space-x-4">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-dark overflow-hidden">
                <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="avatar" />
              </div>
            ))}
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-gold mb-1">
              {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="currentColor" />)}
            </div>
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Trusted by 2,400+ Brands | 180,000+ Images Generated</p>
          </div>
        </div>
      </section>

      {/* LIVE DEMO SECTION */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-20 space-y-4">
          <h2 className="serif text-4xl md:text-6xl italic">See it work in 30 seconds</h2>
          <p className="text-white/40 uppercase tracking-widest text-xs font-bold">NO LOGIN REQUIRED TO TRY PRESETS</p>
        </div>

        <div className="bg-card border border-white/10 rounded-sm p-4 md:p-12 gold-glow relative max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] uppercase tracking-widest text-gold font-bold">1. Select Category</label>
                <div className="flex flex-wrap gap-3">
                  {['Swimwear', 'Jewelry', 'Streetwear'].map(cat => (
                    <button key={cat} className="px-6 py-3 border border-white/10 hover:border-gold hover:text-gold text-[10px] uppercase tracking-widest font-bold transition-all">
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] uppercase tracking-widest text-gold font-bold">2. Analysis Rendering</label>
                <div className="space-y-3">
                  {[
                    "🔍 Scanning texture geometry...",
                    "🎨 Mapping color palettes...",
                    "📸 Crafting campaign cinematography..."
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-white/60">
                      <Shield size={12} className="text-gold" /> {text}
                    </div>
                  ))}
                </div>
              </div>
              <button 
                onClick={onStart}
                className="w-full py-5 bg-white text-dark font-bold text-xs uppercase tracking-widest hover:bg-gold transition-all flex items-center justify-center gap-2"
              >
                Try with YOUR product <ArrowRight size={16} />
              </button>
            </div>
            <div className="relative aspect-square bg-dark border border-white/5 overflow-hidden rounded-lg group">
              <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80" className="w-full h-full object-cover opacity-40 group-hover:opacity-100 transition-all duration-1000" alt="Demo visual" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-20 h-20 rounded-full bg-gold/20 flex items-center justify-center backdrop-blur-sm border border-gold/30">
                    <Play className="text-gold ml-1" size={32} fill="currentColor" />
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <BentoTile 
             icon={<Camera className="text-gold" size={32} />}
             step="01"
             title="Upload Your Product"
             desc="Our vision engine maps your product's geometry, texture, and brand essence automatically."
          />
          <BentoTile 
             icon={<User className="text-gold" size={32} />}
             step="02"
             title="Pick Model & Style"
             desc="Select from our diverse model library and choose a campaign style that fits your business DNA."
          />
          <BentoTile 
             icon={<Download className="text-gold" size={32} />}
             step="03"
             title="Unlock Visuals"
             desc="Generate commercial-grade photoshoots in seconds. Download 4K assets for any platform."
          />
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-20 space-y-4">
          <h2 className="serif text-4xl md:text-6xl italic">Production Grade Plans</h2>
          <p className="text-white/40 uppercase tracking-widest text-xs font-bold">Scaling Cinematic Production for any budget</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <LandingPricingCard 
             name="Starter"
             price="$49"
             limit="50 generations"
             features={["Standard Quality", "Basic Models", "Email Support"]}
             onStart={onStart}
          />
          <LandingPricingCard 
             name="Pro"
             price="$149"
             limit="300 generations"
             popular={true}
             features={["2K Quality", "Premium Models", "Batch Generation", "Priority Support"]}
             onStart={onStart}
          />
          <LandingPricingCard 
             name="Agency"
             price="$499"
             limit="Unlimited generations"
             features={["4K Quality", "All Models", "API Access", "Dedicated Manager"]}
             onStart={onStart}
          />
        </div>
      </section>

      {/* FOOTER CTA */}
      <section className="py-40 px-6 text-center bg-gradient-to-t from-gold/10 to-transparent">
        <h2 className="serif text-5xl md:text-8xl italic mb-12">Your next photoshoot is <br/> 30 seconds away</h2>
        <button 
          onClick={onStart}
          className="px-16 py-8 bg-gold text-dark font-bold text-xl uppercase tracking-[0.2em] shadow-[0_0_60px_rgba(201,168,76,0.4)] hover:scale-105 active:scale-95 transition-all"
        >
          Start Free Now
        </button>
      </section>
    </div>
  );
}

function BentoTile({ icon, step, title, desc }: { icon: any, step: string, title: string, desc: string }) {
  return (
    <div className="p-10 border border-white/5 bg-card hover:border-gold/30 transition-all group flex flex-col gap-6">
      <div className="flex justify-between items-start">
        <div className="p-4 bg-white/5 rounded-sm group-hover:bg-gold/10 transition-colors">
          {icon}
        </div>
        <span className="serif italic text-4xl text-white/5 group-hover:text-gold/20 transition-all font-bold">{step}</span>
      </div>
      <h3 className="text-2xl serif italic text-gold">{title}</h3>
      <p className="text-white/40 leading-relaxed text-sm">{desc}</p>
    </div>
  );
}

function LandingPricingCard({ name, price, limit, features, popular, onStart }: { 
  name: string, price: string, limit: string, features: string[], popular?: boolean, onStart: () => void 
}) {
  return (
    <div className={`p-10 border ${popular ? 'border-gold gold-glow bg-white/[0.03]' : 'border-white/5 bg-card'} relative group hover:scale-[1.02] transition-all flex flex-col gap-8`}>
      {popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-dark text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full">
          Most Popular
        </div>
      )}
      <div className="space-y-2">
        <h3 className="text-2xl serif italic text-white">{name}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold text-gold">{price}</span>
          <span className="text-xs text-white/30 uppercase tracking-widest">/mo</span>
        </div>
      </div>
      <div className="space-y-4 flex-grow">
        <div className="text-[10px] text-white/60 uppercase tracking-widest font-bold border-b border-white/5 pb-2">{limit}</div>
        <div className="space-y-3">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-3 text-xs text-white/40 group-hover:text-white/60 transition-colors">
              <Shield size={14} className="text-gold/50 group-hover:text-gold transition-colors" /> {f}
            </div>
          ))}
        </div>
      </div>
      <button 
        onClick={onStart}
        className={`w-full py-4 font-bold uppercase tracking-widest text-xs transition-all ${
          popular ? 'bg-gold text-dark hover:brightness-110' : 'border border-white/10 text-white/60 hover:border-gold hover:text-gold'
        }`}
      >
        Get Started
      </button>
    </div>
  );
}
