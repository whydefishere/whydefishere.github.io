
(function(){
  var TH={
    green:{bg:'#0b0f0b',fg:'#b6f2b6',ac:'#39ff14',rgb:'11,15,11'},
    amber:{bg:'#120d04',fg:'#ffd9a0',ac:'#ffb000',rgb:'18,13,4'},
    red:{bg:'#120606',fg:'#ffb3b3',ac:'#ff2a2a',rgb:'18,6,6'},
    cyan:{bg:'#04101a',fg:'#b3e9ff',ac:'#00e5ff',rgb:'4,16,26'},
    purple:{bg:'#0e0716',fg:'#e0c8ff',ac:'#b86bff',rgb:'14,7,22'}
  };
  window.__themes=TH;
  window.__applyTheme=function(n){
    var t=TH[n];if(!t)return false;
    var r=document.documentElement.style;
    r.setProperty('--background',t.bg);r.setProperty('--foreground',t.fg);r.setProperty('--accent',t.ac);
    window.__theme={accent:t.ac,bg:t.rgb,name:n};
    try{localStorage.setItem('theme',n);}catch(e){}
    return true;
  };
  var saved='green';try{saved=localStorage.getItem('theme')||'green';}catch(e){}
  if(!TH[saved])saved='green';
  window.__theme={accent:TH[saved].ac,bg:TH[saved].rgb,name:saved};
  if(saved!=='green')window.__applyTheme(saved);
})();

(function(){
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function start(){
    var c=document.createElement('canvas');c.id='rain';c.setAttribute('aria-hidden','true');document.body.prepend(c);
    var x=c.getContext('2d',{alpha:true}),small=innerWidth<700,fs=small?18:16,cols,drops,run=!document.hidden,last=0,raf=0;
    var chars='01{}[]<>/\\|$#%&*+=;:ABCDEF0123456789'.split('');
    function size(){c.width=innerWidth;c.height=innerHeight;cols=Math.ceil(c.width/fs);drops=[];for(var i=0;i<cols;i++)drops[i]=Math.floor(Math.random()*c.height/fs);x.font=fs+'px monospace';}
    size();var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(size,150);});
    function draw(t){
      raf=run?requestAnimationFrame(draw):0;
      if(t-last<(small?90:60))return;last=t;
      var T=window.__theme||{};x.fillStyle='rgba('+(T.bg||'11,15,11')+',0.12)';x.fillRect(0,0,c.width,c.height);
      x.fillStyle=T.accent||'#39ff14';
      for(var i=0;i<cols;i++){
        x.fillText(chars[Math.floor(Math.random()*chars.length)],i*fs,drops[i]*fs);
        if(drops[i]*fs>c.height&&Math.random()>0.975)drops[i]=0;
        drops[i]++;
      }
    }
    document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run&&!raf)raf=requestAnimationFrame(draw);});
    raf=requestAnimationFrame(draw);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isHome=document.body.classList.contains('home-page')||location.pathname==='/'||location.pathname.replace(/index\.html$/,'')==='/';

  /* 3. glitch on name */
  function glitch(){
    document.querySelectorAll('.glitch').forEach(function(el){
      el.setAttribute('data-text',el.textContent);
    });
  }

  /* 2. typing effect for intro */
  function typeIntro(done){
    var el=document.getElementById('intro');
    if(!el){done&&done();return;}
    var full=el.getAttribute('data-text')||el.textContent;
    if(reduce){el.textContent=full;done&&done();return;}
    el.textContent='';
    var i=0,cur=document.createElement('span');cur.className='cursor';
    var tn=document.createTextNode('');el.appendChild(tn);el.appendChild(cur);
    (function step(){
      if(i<=full.length){tn.nodeValue=full.slice(0,i);i++;setTimeout(step,18);}
      else{cur.remove();done&&done();}
    })();
  }

  /* 1. boot sequence */
  function boot(done){
    if(reduce||!isHome||sessionStorage.getItem('booted')||location.search.indexOf('noboot')>-1){done();return;}
    sessionStorage.setItem('booted','1');
    var o=document.createElement('div');o.id='boot';
    var pre=document.createElement('pre');o.appendChild(pre);
    var hint=document.createElement('div');hint.className='hint';hint.textContent='[ click or press any key to skip ]';o.appendChild(hint);
    document.body.appendChild(o);
    var lines=[
      'BIOS v2.0.26 ........................ OK',
      'loading kernel modules ............... OK',
      'mounting /home/aman .................. OK',
      'starting network recon daemon ........ OK',
      'checking vulnerabilities ............. 0 found on this page',
      'establishing secure session .......... OK',
      '',
      'welcome, visitor.'
    ];
    var n=0,finished=false;
    function end(){
      if(finished)return;finished=true;
      document.removeEventListener('keydown',end);o.removeEventListener('click',end);
      o.style.opacity='0';setTimeout(function(){o.remove();done();},350);
    }
    document.addEventListener('keydown',end);o.addEventListener('click',end);
    (function next(){
      if(finished)return;
      if(n<lines.length){pre.textContent+=lines[n++]+'\n';setTimeout(next,260);}
      else setTimeout(end,500);
    })();
  }

  /* 4. fake terminal */
  function terminal(){
    var host=document.getElementById('term');
    if(!host)return;
    host.innerHTML='<div class="term-out" aria-live="polite"></div><label class="term-line"><span class="term-ps">visitor@aman:~$</span><input class="term-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="terminal command"></label>';
    var out=host.querySelector('.term-out'),inp=host.querySelector('.term-in');
    var hist=[],hi=0;
    var C={
      help:['Commands: about, experience, projects, skills, certs, contact, social, resume, whoami, ls, clear, help','Extras : theme <green|amber|red|cyan|purple>, hack (mini game)'],
      whoami:['aman-nasim-khan','CSE undergrad. Security researcher.'],
      about:['B.Tech CSE student at SAREC, UP (graduating 2028).','Web app and API security, bug bounty on Bugcrowd and HackerOne,','security automation, digital forensics, OSINT and IoT.','Open to cybersecurity internships: remote, hybrid or on-site.'],
      experience:['[Jun 2026] Cyber Security Intern, Amroha Police (APCSIP-2026)','   mobile forensics, malware analysis, OSINT, OPSEC, threat intel','[ongoing] Security Researcher, independent','   web app and API testing on public bug bounty programs'],
      projects:['1. Intelligent Attack Discovery Platform  (attack surface recon, Amroha Police)','2. DefScan  (web vulnerability scanner: Python, Flask, Nmap, Nuclei)','3. AI-Powered IoT Microplastic Detector  (SIH 2025, ESP32-S3)','4. IoT ECG Monitoring System  (AD8232, Arduino, ESP32)','details: /projects/'],
      skills:['security : web app security, VAPT, pentesting, forensics, OSINT','tools    : Burp Suite, Nmap, Nuclei, Nikto, Wireshark, Metasploit, Kali','code     : Python, C/C++, JavaScript, SQL','tech     : Linux, Flask, REST APIs, IoT, AWS, Git'],
      certs:['Cisco: Introduction to Cybersecurity (Oct 2025)','Udemy: Digital Forensics, Network Hacking, Web Application Security Testing'],
      contact:['email   : amannasimkhann@gmail.com','linkedin: linkedin.com/in/aman-nasim-khan','x       : @0xPenguin0'],
      social:['linkedin.com/in/aman-nasim-khan','x.com/0xPenguin0'],
      resume:['opening resume ...','/Aman-Nasim-Khan-Resume.pdf'],
      ls:['about/  experience/  projects/  resume/  contact/']
    };
    function print(lines,cls,noscroll){
      lines.forEach(function(l){var d=document.createElement('div');d.className='term-row'+(cls?' '+cls:'');d.textContent=l;out.appendChild(d);});
      if(!noscroll)inp.scrollIntoView({block:'nearest'});
    }
    var G=null;
    var WORDS=['FIREWALL','PAYLOADS','EXPLOITS','BACKDOOR','KEYSTORE','SANDBOX1','ROOTKITS','PHISHING','SHELLCODE','OVERFLOW','TOKENIZE','PROTOCOL','ENCRYPTS','DATABASE','PASSWORD','NETWORKS','MALWARES','INJECTED','SPOOFING','SNIFFING'];
    function like(a,b){var n=0;for(var i=0;i<a.length&&i<b.length;i++)if(a[i]===b[i])n++;return n;}
    function startGame(){
      var pool=WORDS.filter(function(w){return w.length===8;});
      var list=[];
      while(list.length<7&&pool.length){list.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);}
      G={words:list,pw:list[Math.floor(Math.random()*list.length)],tries:4};
      print(['== HACK THE MAINFRAME ==','Find the admin password. 4 attempts.','Each wrong guess shows how many letters are in the right spot.','Type one of the words below. "quit" to give up.','']);
      var row='';list.forEach(function(w,i){row+=w+'   ';if(i%3===2){print([row]);row='';}});
      if(row)print([row]);
    }
    function guess(cmd){
      if(cmd==='quit'||cmd==='exit'){print(['connection closed. the password was '+G.pw+'.']);G=null;return;}
      var w=cmd.toUpperCase();
      if(G.words.indexOf(w)<0){print(['not in the list. pick one of the words shown.']);return;}
      if(w===G.pw){print(['ACCESS GRANTED.','flag{hello_recruiter}','type "hack" to play again, or email me instead :)']);G=null;return;}
      G.tries--;
      if(G.tries<=0){print(['ACCESS DENIED. locked out. the password was '+G.pw+'.','type "hack" to try again.']);G=null;return;}
      print([w+' : '+like(w,G.pw)+'/8 correct. '+G.tries+' attempt'+(G.tries>1?'s':'')+' left.']);
    }
    function run(raw){
      var cmd=raw.trim().toLowerCase();
      print(['visitor@aman:~$ '+raw],'term-cmd');
      if(!cmd)return;
      if(G&&cmd!=='clear'){guess(cmd);return;}
      if(cmd==='hack'||cmd==='play'){startGame();return;}
      if(cmd==='theme'||cmd==='themes'){print(['current: '+window.__theme.name,'usage: theme <'+Object.keys(window.__themes).join('|')+'>']);return;}
      if(cmd.indexOf('theme ')===0){var tn=cmd.slice(6).trim();if(window.__applyTheme(tn))print(['theme set: '+tn]);else print(['unknown theme. options: '+Object.keys(window.__themes).join(', ')]);return;}
      if(cmd==='clear'){out.innerHTML='';return;}
      if(cmd==='resume'){print(C.resume);window.open('/Aman-Nasim-Khan-Resume.pdf','_blank');return;}
      if(C[cmd]){print(C[cmd]);return;}
      if(cmd==='sudo'||cmd.indexOf('sudo ')===0){print(['nice try. permission denied.']);return;}
      if(cmd.indexOf('rm ')===0){print(['this is a read-only portfolio. good attempt.']);return;}
      print(['command not found: '+cmd+'. type "help".']);
    }
    window.__runCmd=run;
    inp.addEventListener('keydown',function(e){
      if(e.key==='Enter'){hist.push(inp.value);hi=hist.length;run(inp.value);inp.value='';}
      else if(e.key==='ArrowUp'&&hist.length){hi=Math.max(0,hi-1);inp.value=hist[hi]||'';e.preventDefault();}
      else if(e.key==='ArrowDown'&&hist.length){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||'';e.preventDefault();}
    });
    host.addEventListener('click',function(){inp.focus();});
    print(['type "help" to see commands.'],'',true);
  }

  document.addEventListener('DOMContentLoaded',function(){
    glitch();terminal();
    if(isHome){boot(function(){typeIntro();});}
    else{typeIntro();}
  });
})();
