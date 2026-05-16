import React, { useState } from 'react';
import { reportAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import LevelUpModal from '../components/game/LevelUpModal';
import BadgeUnlockPopup from '../components/game/BadgeUnlockPopup';
import XPNotification from '../components/game/XPNotification';

const SYMPTOMS = ['DIARRHEA','VOMITING','CHOLERA','TYPHOID','DYSENTERY','JAUNDICE','NAUSEA'];
const SOURCES  = ['MUNICIPAL_TAP','BOREWELL','RIVER','POND','RAINWATER','PACKAGED_WATER'];
const DISEASES = ['Cholera','Typhoid','Dysentery','Jaundice','Gastroenteritis','Diarrhea','Other'];
const RISK_BANNER = {
  LOW:'bg-green-50 border-green-200 text-green-800',
  MEDIUM:'bg-yellow-50 border-yellow-200 text-yellow-800',
  HIGH:'bg-red-50 border-red-200 text-red-800',
  CRITICAL:'bg-gray-950 border-gray-700 text-red-300',
};

export default function ReportPage() {
  const [form,setForm]=useState({name:'',age:'',location:'',symptoms:[],waterSource:'',diseaseType:'',description:'',latitude:'',longitude:''});
  const [loading,setLoading]=useState(false);
  const [result,setResult]=useState(null);
  const [showLevelUp,setShowLevelUp]=useState(false);
  const [showBadge,setShowBadge]=useState(false);
  const [showXP,setShowXP]=useState(false);
  const [xpData,setXpData]=useState(null);

  const toggleSymptom=s=>setForm(f=>({...f,symptoms:f.symptoms.includes(s)?f.symptoms.filter(x=>x!==s):[...f.symptoms,s]}));

  const handleSubmit=async e=>{
    e.preventDefault();
    if(!form.symptoms.length){toast.error('Select at least one symptom');return;}
    setLoading(true);
    try{
      const{data}=await reportAPI.submit({...form,age:Number(form.age)});
      setResult(data);
      const xp=data.xp;
      if(xp){setXpData(xp);setShowXP(true);if(xp.leveledUp)setTimeout(()=>setShowLevelUp(true),1000);if(xp.badgeUnlocked)setTimeout(()=>setShowBadge(true),2200);}
      toast.success(`Report submitted! +${xp?.xpEarned??50} XP 🎉`);
    }catch(err){toast.error(err.response?.data?.message||'Submission failed');}
    finally{setLoading(false);}
  };

  const risk=result?.prediction?.riskLevel;
  return(
    <div className="max-w-2xl mx-auto space-y-6">
      <LevelUpModal level={xpData?.level} show={showLevelUp} onClose={()=>setShowLevelUp(false)}/>
      <BadgeUnlockPopup badge={xpData?.badgeUnlocked?{icon:xpData.badgeUnlocked.split(' ')[0],name:xpData.badgeUnlocked.split(' ').slice(1).join(' ')}:null} show={showBadge} onClose={()=>setShowBadge(false)}/>
      <XPNotification xp={xpData?.xpEarned} reason="Report Submitted" show={showXP} onClose={()=>setShowXP(false)}/>
      <div><h1 className="text-2xl font-bold text-slate-800">📋 Submit Health Report</h1><p className="text-slate-500 text-sm">Report a health concern and earn <strong>+50 XP</strong></p></div>
      <AnimatePresence>{result&&(<motion.div initial={{opacity:0,y:-12}} animate={{opacity:1,y:0}} exit={{opacity:0}} className={`rounded-xl border-2 p-5 ${RISK_BANNER[risk]||RISK_BANNER.LOW}`}><h3 className="font-bold text-lg mb-3">⚡ ML Prediction Result — <span className={`risk-${risk}`}>{risk}</span></h3><div className="grid grid-cols-2 gap-3 text-sm"><div><span className="font-semibold">Outbreak Prob:</span> {(result.prediction?.predictedOutbreakProbability*100).toFixed(1)}%</div><div><span className="font-semibold">Alert:</span> {result.alertTriggered?'🚨 Triggered':'✓ No'}</div><div className="col-span-2"><span className="font-semibold">Action:</span> {result.prediction?.suggestedAction}</div><div className="col-span-2 pt-2 border-t border-current border-opacity-20"><span className="font-bold text-xl">+{xpData?.xpEarned} XP</span><span className="ml-2 text-sm">— Level {xpData?.level}: {xpData?.levelTitle}</span>{xpData?.badgeUnlocked&&<p className="mt-1 text-sm">🏅 {xpData.badgeUnlocked}</p>}</div></div></motion.div>)}</AnimatePresence>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Ramesh Kumar"/></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Age</label><input required type="number" min="1" max="120" value={form.age} onChange={e=>setForm({...form,age:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="34"/></div>
        </div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Location / Zone</label><input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="e.g. Bhopal - Zone 3"/></div>
        <div><label className="block text-sm font-medium text-slate-700 mb-2">Symptoms <span className="text-red-500">*</span></label><div className="flex flex-wrap gap-2">{SYMPTOMS.map(s=>(<button key={s} type="button" onClick={()=>toggleSymptom(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${form.symptoms.includes(s)?'bg-blue-600 text-white border-blue-600':'bg-white text-slate-600 border-slate-300 hover:border-blue-400'}`}>{s}</button>))}</div></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Water Source</label><select required value={form.waterSource} onChange={e=>setForm({...form,waterSource:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"><option value="">Select...</option>{SOURCES.map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Disease Type</label><select required value={form.diseaseType} onChange={e=>setForm({...form,diseaseType:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"><option value="">Select...</option>{DISEASES.map(d=><option key={d} value={d}>{d}</option>)}</select></div>
        </div>
        <div><label className="block text-sm font-medium text-slate-700 mb-1">Description <span className="text-slate-400 text-xs">(optional)</span></label><textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" placeholder="Describe when symptoms started, severity..."/></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Latitude <span className="text-slate-400 text-xs">(optional)</span></label><input type="number" step="any" value={form.latitude} onChange={e=>setForm({...form,latitude:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="23.2599"/></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1">Longitude <span className="text-slate-400 text-xs">(optional)</span></label><input type="number" step="any" value={form.longitude} onChange={e=>setForm({...form,longitude:e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="77.4126"/></div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-700">
          ⚡ <strong>+50 XP</strong> base &nbsp;•&nbsp; <strong>+200 XP</strong> if HIGH/CRITICAL detected &nbsp;•&nbsp; <strong>+30 XP</strong> when verified by admin
        </div>
        <motion.button type="submit" disabled={loading} whileHover={{scale:1.02}} whileTap={{scale:0.98}} className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-blue-200">
          {loading?<><span className="animate-spin">⏳</span> Submitting...</>:<>📤 Submit Report <span className="bg-white bg-opacity-20 px-2 py-0.5 rounded-full text-xs">+50 XP</span></>}
        </motion.button>
      </form>
    </div>
  );
}
