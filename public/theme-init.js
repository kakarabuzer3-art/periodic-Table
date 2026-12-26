// Apply saved theme before first paint (external file: CSP script-src 'self').
try{var t=JSON.parse(localStorage.getItem('pt-theme-v1')||'"dark"');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}
