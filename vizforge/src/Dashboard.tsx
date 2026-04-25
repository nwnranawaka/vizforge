import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Grid, Eye, Download, Trash2, RefreshCw, Filter, Package, Share2, MoreVertical } from 'lucide-react';
import { supabase } from './lib/supabase';

function StatCard({ label, value }: { label: string, value: string }) {
  return (
    <div className="p-6 bg-white/[0.02] border border-white/5 rounded-sm group hover:border-gold/20 transition-all">
      <div className="text-[9px] uppercase tracking-[0.2em] text-white/30 font-bold mb-2 group-hover:text-gold transition-colors">{label}</div>
      <div className="text-2xl serif italic text-white group-hover:text-gold transition-colors">{value}</div>
    </div>
  );
}

export function Dashboard() {
  const [generations, setGenerations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('generations')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error) setGenerations(data || []);
    setLoading(false);
  };

  const deleteGen = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    const { error } = await supabase.from('generations').delete().eq('id', id);
    if (!error) setGenerations(prev => prev.filter(g => g.id !== id));
  };

  const filtered = filter === 'All' ? generations : generations.filter(g => g.shoot_type === filter);

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
        <div>
          <h2 className="serif text-4xl italic text-gold mb-2">Internal Assets</h2>
          <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold">Total Generated: {generations.length} Images</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {['All', 'HERO_SHOT', 'LIFESTYLE_SCENE', 'SOCIAL_AD_9x16', 'ECOMMERCE_WHITE'].map(type => (
            <button 
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 border rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all ${
                filter === type ? 'bg-gold text-dark border-gold' : 'border-white/10 text-white/40 hover:border-gold/30'
              }`}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* STATS SUMMARY */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <StatCard label="Direct Renders" value={generations.length.toString()} />
         <StatCard label="Storage Capacity" value={`${(generations.length * 0.4).toFixed(1)}MB / 1GB`} />
         <StatCard label="Style Density" value={new Set(generations.map(g => g.shoot_type)).size.toString()} />
         <StatCard label="Platform Rank" value="Elite" />
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-4 text-white/20">
          <RefreshCw className="animate-spin" size={40} />
          <span className="uppercase tracking-widest text-[10px] font-bold">Synchronizing history...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-40 text-center space-y-4">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-white/10">
            <Package size={32} />
          </div>
          <h3 className="serif text-2xl italic text-white/30">No history found.</h3>
          <p className="text-white/20 text-xs uppercase tracking-widest">Start a new photoshoot campaign to populate your dashboard.</p>
          <a href="#tool" className="inline-block mt-4 text-gold text-xs uppercase tracking-widest font-bold hover:underline">Launch Tool →</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filtered.map((gen) => (
            <motion.div 
              key={gen.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative bg-dark-alt border border-white/5 rounded-sm overflow-hidden gold-glow-hover transition-all"
            >
              <div className="aspect-square relative overflow-hidden">
                <img src={gen.image_url} alt={gen.product_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => window.open(gen.image_url, '_blank')} className="p-2 bg-white/10 hover:bg-gold hover:text-dark rounded-sm transition-all"><Eye size={16} /></button>
                    <button className="p-2 bg-white/10 hover:bg-gold hover:text-dark rounded-sm transition-all"><Share2 size={16} /></button>
                  </div>
                  <div className="flex gap-2">
                    <a href={gen.image_url} download className="flex-1 bg-white text-dark py-2 text-[10px] font-bold uppercase tracking-widest text-center">Download HD</a>
                    <button onClick={() => deleteGen(gen.id)} className="p-2 bg-red-500/80 text-white rounded-sm hover:bg-red-600 transition-all"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-gold font-bold uppercase tracking-widest">{gen.shoot_type.replace('_', ' ')}</span>
                  <span className="text-[9px] text-white/20 font-bold">{new Date(gen.created_at).toLocaleDateString()}</span>
                </div>
                <h4 className="serif italic text-white/80">{gen.product_name}</h4>
                <div className="flex items-center gap-2 text-[9px] text-white/30 uppercase tracking-widest">
                  <Filter size={10} /> {gen.business_niche}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
