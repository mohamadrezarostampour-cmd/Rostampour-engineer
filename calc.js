/* ماشین‌حساب‌های REG — همه آفلاین */
window.REG_CALCS = (function(){
const n = (v)=>{ const x=parseFloat(String(v).replace(',','.')); return isNaN(x)?NaN:x; };
const fmt=(x,d=2)=> (isFinite(x)? (+x).toLocaleString('en-US',{maximumFractionDigits:d}) : '—');
const pvWater = T => { /* kPa, Antoine 1–100°C */ const mm=Math.pow(10, 8.07131-1730.63/(233.426+T)); return mm*0.133322; };
const patm = h => 101.325*Math.pow(1-2.25577e-5*h,5.25588);
const MAT = { steel:{E:200,nu:.30,l:'فولاد'}, di:{E:170,nu:.28,l:'چدن نشکن'}, pvc:{E:3,nu:.38,l:'PVC (تقریبی)'}, pe:{E:0.8,nu:.45,l:'PE100 (تقریبی، کوتاه‌مدت)'}, grp:{E:20,nu:.3,l:'GRP (تقریبی)'} };
return [
 { id:'npsh', title:'NPSHa — NPSH موجود', en:'NPSH available',
   fields:[['T','دمای سیال (°C)',20],['h','ارتفاع محل از سطح دریا (m)',0],['zs','ارتفاع سطح مایع از محور پمپ Zs (m؛ مکش منفی = −)',2],['hf','افت مکش (m)',0.8],['npshr','NPSHr از منحنی (m)',3],['rho','چگالی (kg/m³)',998]],
   run(v){ const T=n(v.T),h=n(v.h),zs=n(v.zs),hf=n(v.hf),r=n(v.npshr),rho=n(v.rho);
     const pa=patm(h), pv=pvWater(T); const a=(pa-pv)*1000/(rho*9.80665)+zs-hf;
     const ratio=a/r; const ok= ratio>=1.3?'ok':ratio>=1.1?'warn':'bad';
     return {rows:[['فشار جو Pa',fmt(pa)+' kPa'],['فشار بخار Pv',fmt(pv)+' kPa'],['NPSHa',fmt(a)+' m'],['NPSHa / NPSHr',fmt(ratio)]],
       note: ok==='ok'?'حاشیه مناسب است (نسبت ≥ ۱٫۳؛ برای سرویس حساس بیشتر بگیرید).': ok==='warn'?'حاشیه کم است؛ پیشنهاد: ≥ ۱٫۳ یا طبق HI و توصیه سازنده.':'خطر کاویتاسیون! NPSHa را بالا ببرید یا پمپ با NPSHr کمتر بگیرید.', level:ok}; } },
 { id:'hammer', title:'ضربه قوچ — ژوکوفسکی', en:'Joukowsky surge',
   fields:[['mat','جنس لوله',Object.keys(MAT).map(k=>[k,MAT[k].l])],['D','قطر داخلی (mm)',300],['e','ضخامت دیواره (mm)',6],['L','طول لوله (m)',1500],['dv','تغییر سرعت ΔV (m/s)',1.5],['tc','زمان بسته‌شدن/توقف (s)',2],['H0','فشار کاری (bar)',6],['c1m','مهار لوله',[['0','اتصال انبساطی (c₁=1)'],['1','مهار بالادست (1−ν/2)'],['2','مهار کامل (1−ν²)']]]],
   run(v){ const m=MAT[v.mat], D=n(v.D)/1000,e=n(v.e)/1000,L=n(v.L),dv=n(v.dv),tc=n(v.tc),H0=n(v.H0);
     const c1= v.c1m==='0'?1: v.c1m==='1'?1-m.nu/2:1-m.nu*m.nu; const K=2.2e9, rho=998, E=m.E*1e9;
     const a=Math.sqrt((K/rho)/(1+(K/E)*(D/e)*c1)); const Tc=2*L/a; const dH=a*dv/9.80665; const dP=rho*a*dv/1e5;
     const full = tc<=Tc; const red = full? dP : dP*Tc/tc;
     return {rows:[['سرعت موج a',fmt(a,0)+' m/s'],['زمان بحرانی 2L/a',fmt(Tc,2)+' s'],['ΔH (ژوکوفسکی)',fmt(dH,1)+' m'],['ΔP (ژوکوفسکی)',fmt(dP,1)+' bar'],[full?'بستن سریع — اعتبار کامل':'بستن کند — برآورد تقریبی (Michaud)',fmt(red,1)+' bar'],['فشار بیشینه تقریبی',fmt(H0+red,1)+' bar']],
       note:'برآورد اولیه است (خط ساده، بستن خطی). برای ایستگاه‌های واقعی، قطع برق و پروفیل لوله حتماً با نرم‌افزار گذرا شبیه‌سازی شود. E لوله‌های پلاستیکی تقریبی است.', level:'warn'}; } },
 { id:'affinity', title:'قوانین تشابه (دور و قطر)', en:'Affinity laws',
   fields:[['q1','دبی Q₁ (m³/h)',100],['h1','هد H₁ (m)',40],['p1','توان P₁ (kW)',15],['n1','دور اولیه (rpm)',2950],['n2','دور جدید (rpm)',2400],['d1','قطر اولیه پروانه (mm)',250],['d2','قطر جدید (mm)',250]],
   run(v){ const r=n(v.n2)/n(v.n1), d=n(v.d2)/n(v.d1), k=r*d; /* ترکیب تقریبی */
     return {rows:[['نسبت دور',fmt(r,3)],['Q₂',fmt(n(v.q1)*r*d)+' m³/h'],['H₂',fmt(n(v.h1)*Math.pow(r*d,2))+' m'],['P₂',fmt(n(v.p1)*Math.pow(r,3)*Math.pow(d,3))+' kW'],['NPSHr تقریباً ×',fmt(r*r,3)]],
       note:'تقریبی و فقط برای نقاط متناظر؛ تراش زیاد پروانه از قانون دقیق دور می‌شود. نقطهٔ کار جدید را با تقاطع منحنی سیستم بررسی کنید.', level:'warn'}; } },
 { id:'power', title:'توان پمپ', en:'Pump power',
   fields:[['q','دبی Q (m³/h)',120],['h','هد H (m)',50],['sg','چگالی نسبی SG',1],['ep','بازده پمپ (%)',72],['em','بازده موتور (%)',92]],
   run(v){ const q=n(v.q),h=n(v.h),sg=n(v.sg),ep=n(v.ep)/100,em=n(v.em)/100; const hyd=q*h*sg/367; return {rows:[['توان هیدرولیکی',fmt(hyd)+' kW'],['توان شفت',fmt(hyd/ep)+' kW'],['توان الکتریکی',fmt(hyd/ep/em)+' kW'],['انرژی ویژه',fmt(hyd/ep/em/q*1000,1)+' Wh/m³']], note:'', level:'ok'}; } }
];
})();
