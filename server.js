const express=require('express');
const fs=require('fs');
const path=require('path');
const app=express();
const PORT=3000;
const ROOT=__dirname;
const DATA=path.join(ROOT,'data','registrations.json');
const PASSWORD='HOLYCROSS_CSE';
fs.mkdirSync(path.dirname(DATA),{recursive:true});
if(!fs.existsSync(DATA)) fs.writeFileSync(DATA,'[]');
app.use(express.json({limit:'12mb'}));
app.use(express.urlencoded({extended:true,limit:'12mb'}));
app.use(express.static(ROOT));
function read(){try{return JSON.parse(fs.readFileSync(DATA,'utf8')||'[]')}catch{return []}}
function write(x){fs.writeFileSync(DATA,JSON.stringify(x,null,2))}
function norm(v){return String(v||'').trim().toLowerCase()}
app.post('/api/register',(req,res)=>{
 const b=req.body||{}; const regs=read();
 if(!b.name||!b.college||!b.department||!b.year||!b.phone||!b.email||!b.technical||!b.nonTechnical||!b.paymentScreenshot) return res.status(400).json({ok:false,message:'Please complete all required fields and payment proof.'});
 const phone=String(b.phone).replace(/\D/g,''); const email=norm(b.email);
 if(!/^\d{10}$/.test(phone)) return res.status(400).json({ok:false,message:'Enter a valid 10-digit phone number.'});
 if(regs.some(r=>norm(r.email)===email || r.phone===phone)) return res.status(409).json({ok:false,message:'This email address or phone number is already registered.'});
 const id='ZYN-'+new Date().getFullYear()+'-'+String(Date.now()).slice(-6);
 const rec={id,name:String(b.name).trim(),college:String(b.college).trim(),department:String(b.department).trim(),year:b.year,phone,email,technical:b.technical,nonTechnical:b.nonTechnical,payment:'Successful',paymentScreenshot:b.paymentScreenshot,registeredAt:new Date().toISOString()};
 regs.push(rec); write(regs); res.json({ok:true,id,message:'Registration successful! Payment proof received.'});
});
app.post('/api/login',(req,res)=>res.json({ok:req.body?.password===PASSWORD}));
app.get('/api/registrations',(req,res)=>res.json(read()));
app.delete('/api/registrations/:id',(req,res)=>{const regs=read();const next=regs.filter(r=>r.id!==req.params.id);if(next.length===regs.length)return res.status(404).json({ok:false,message:'Registration not found.'});write(next);res.json({ok:true});});
app.get('/api/export',(req,res)=>{const regs=read();const fields=['id','name','college','department','year','phone','email','technical','nonTechnical','payment','registeredAt'];const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';let csv=fields.join(',')+'\n';for(const r of regs)csv+=fields.map(f=>esc(r[f])).join(',')+'\n';res.setHeader('Content-Type','text/csv');res.setHeader('Content-Disposition','attachment; filename="zynova26-registrations.csv"');res.send(csv);});
app.listen(PORT,()=>console.log(`ZYNOVA26 running at http://localhost:${PORT}`));
