(() => {
  'use strict';
  const texts = {
    ko: ['API 요금제','일일 입력 (백만 토큰)','일일 출력 (백만 토큰)','캐시 적중률 (%)','미적중 중 캐시 생성 비율 (%)','월 API 사용일','로컬 평균 전력 (W)','일일 가동 시간','로컬 월 가동일','전기료 ($/kWh)','기타 로컬 월 비용 ($)','구매가 A ($)','구매가 B ($)','환율 (원/$)','월 API 비용','월 전력량','월 로컬 운영비','월 순절감액','A 회수 기간','B 회수 기간','개월','회수 불가','클라우드','로컬 A','로컬 B','누적 비용 ($)','가정 기반 계산이며 성능·처리량이 같다고 전제합니다. 전력은 평균값, 캐시 생성 비율은 미적중 입력 중 비율입니다. 최대 60개월을 표시합니다.'],
    en: ['API pricing','Daily input (million tokens)','Daily output (million tokens)','Cache hit rate (%)','Share of misses written to cache (%)','API days/month','Local average power (W)','Hours/day','Local days/month','Electricity ($/kWh)','Other local monthly costs ($)','Purchase A ($)','Purchase B ($)','Exchange rate (KRW/$)','Monthly API cost','Monthly energy','Monthly local operating cost','Monthly net savings','A payback','B payback','months','No payback','Cloud','Local A','Local B','Cumulative cost ($)','Scenario only: equal quality and throughput assumed. Power is an average; cache writes are a share of misses. Chart covers 60 months.'],
    ja: ['API 料金','1日入力（百万トークン）','1日出力（百万トークン）','キャッシュヒット率 (%)','ミスのうちキャッシュ作成割合 (%)','月間 API 利用日','平均電力 (W)','1日稼働時間','月間ローカル稼働日','電気料金 ($/kWh)','その他ローカル月額費用 ($)','購入額 A ($)','購入額 B ($)','為替 (KRW/$)','月間 API 費用','月間電力量','月間ローカル運用費','月間純節約額','A 回収期間','B 回収期間','か月','回収不可','クラウド','ローカル A','ローカル B','累積費用 ($)','仮定による計算であり、品質と処理量は同等とする。電力は平均値、作成割合はミスのうちの比率。グラフは60か月まで。']
  };
  const plans = { sonnet: [2,.1,10,2.5], luna: [.1,.01,.5,.125] };
  const fields = [
    ['input',20,0,100,.5],['output',.5,0,10,.1],['hit',90,0,100,1],['write',0,0,100,1],
    ['apiDays',22,0,31,1],['watts',140,0,500,5],['hours',24,0,24,1],['localDays',30,0,31,1],
    ['electric',.17,0,1,.01],['extra',0,0,1000,1],['a',4399,0,100000,1],['b',7499,0,100000,1],['fx',1333.29,0,10000,.01]
  ];
  for (const root of document.querySelectorAll('.spark-tco')) {
    const locale = Object.hasOwn(texts, root.dataset.locale) ? root.dataset.locale : 'ko';
    const t = texts[locale], fmt = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
    const money = n => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
    const wrap = document.createElement('div'); wrap.className = 'st-fields'; root.append(wrap);
    const planLabel = document.createElement('label'); planLabel.textContent = t[0];
    const plan = document.createElement('select');
    for (const [value, label] of [['sonnet','Claude Sonnet 5.5/5.6'],['luna','GPT-6 Luna Standard Short']]) {
      const option = document.createElement('option'); option.value=value; option.textContent=label; plan.append(option);
    }
    planLabel.append(plan); wrap.append(planLabel);
    const controls = {};
    for (const [i,[key,value,min,max,step]] of fields.entries()) {
      const label=document.createElement('label'); label.textContent=t[i+1];
      const field=document.createElement('input'); field.type=i<9?'range':'number';
      Object.assign(field,{min,max,step,value}); field.dataset.field=key;
      const out=document.createElement('span'); out.className='st-value';
      label.append(field,out); wrap.append(label); controls[key]={field,out,min,max};
    }
    const results=document.createElement('div'); results.className='st-results'; results.setAttribute('aria-live','polite'); root.append(results);
    const slots=t.slice(14,20).map((name,i)=>{
      const box=document.createElement('div'); box.className='st-result'; box.append(name);
      const strong=document.createElement('strong'); strong.dataset.result=i; const small=document.createElement('small');
      box.append(strong,small); results.append(box); return {strong,small};
    });
    const legend=document.createElement('div'); legend.className='st-legend';
    const colors=['#368cba','#24936d','#ba7836'];
    for(let i=0;i<3;i++){const s=document.createElement('span'); s.textContent=t[22+i]; s.style.setProperty('--line',colors[i]);legend.append(s);}
    const canvas=document.createElement('canvas'); canvas.setAttribute('role','img'); root.append(legend,canvas);
    const note=document.createElement('p'); note.textContent=t[26];root.append(note);
    let latest;
    function draw(){
      if(!latest)return;
      const {api,local,a,b}=latest, w=canvas.clientWidth,h=canvas.clientHeight;
      if(w<1||h<1)return;
      const dpr=window.devicePixelRatio||1; canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      const c=canvas.getContext('2d'); if(!c)return;c.scale(dpr,dpr);
      const color=getComputedStyle(root).color; c.font='11px system-ui'; c.fillStyle=color;c.strokeStyle=color;
      const ceiling=Math.max(1,60*api,a+60*local,b+60*local);
      const nice=Math.pow(10,Math.floor(Math.log10(ceiling))); const max=Math.ceil(ceiling/nice)*nice;
      const left=Math.min(100,Math.max(64,c.measureText('$'+fmt.format(max)).width+10)), right=w-12,top=18,bottom=h-32;
      if(right<=left)return;
      const x=m=>left+(right-left)*m/60, y=n=>bottom-(bottom-top)*n/max;
      c.fillText(t[25],4,11);
      for(let i=0;i<=4;i++){const n=max*i/4;c.globalAlpha=.18;c.beginPath();c.moveTo(left,y(n));c.lineTo(right,y(n));c.stroke();c.globalAlpha=1;c.fillText('$'+fmt.format(n),2,y(n)+4);}
      for(let i=0;i<=60;i+=12){c.textAlign=i===60?'right':i===0?'left':'center';c.fillText(i+'',x(i),bottom+15);}
      c.textAlign='center';c.fillText(t[20],(left+right)/2,h-2);c.textAlign='left';
      [[0,api],[a,local],[b,local]].forEach(([start,monthly],i)=>{c.strokeStyle=colors[i];c.lineWidth=2.5;c.setLineDash(i===0?[]:i===1?[8,4]:[2,4]);c.beginPath();c.moveTo(x(0),y(start));c.lineTo(x(60),y(start+60*monthly));c.stroke();});
      c.setLineDash([]);
      canvas.setAttribute('aria-label',t[25]+': '+t[22]+' '+money(60*api)+'; '+t[23]+' '+money(a+60*local)+'; '+t[24]+' '+money(b+60*local)+' (60 '+t[20]+')');
    }
    function update(){
      const v={};
      for(const [key,{field,out,min,max}] of Object.entries(controls)){const num=Number(field.value);v[key]=Math.max(min,Math.min(max,Number.isFinite(num)?num:0));out.textContent=fmt.format(v[key]);}
      const [input,hit,output,write]=plans[plan.value];
      const miss=v.input*(1-v.hit/100), written=miss*v.write/100;
      const api=v.apiDays*((miss-written)*input+written*write+v.input*v.hit/100*hit+v.output*output);
      const energy=v.watts/1000*v.hours*v.localDays, local=energy*v.electric+v.extra, net=api-local;
      const pay=p=>p===0?'0 '+t[20]:net>0?fmt.format(p/net)+' '+t[20]:t[21];
      const vals=[money(api),fmt.format(energy)+' kWh',money(local),money(net),pay(v.a),pay(v.b)];
      slots.forEach(({strong,small},i)=>{strong.textContent=vals[i];const converted=[api,null,local,net,v.a,v.b][i];small.textContent=converted===null?'':'₩'+Math.round(converted*v.fx).toLocaleString(locale);});
      latest={api,local,a:v.a,b:v.b};draw();
    }
    root.addEventListener('input',update);root.addEventListener('change',update);
    if(typeof ResizeObserver==='function')new ResizeObserver(draw).observe(canvas);
    new MutationObserver(draw).observe(document.documentElement,{attributes:true});
    if(document.body)new MutationObserver(draw).observe(document.body,{attributes:true});
    if(window.matchMedia){const mq=window.matchMedia('(prefers-color-scheme: dark)');mq.addEventListener?.('change',draw);}
    update();
  }
})();
