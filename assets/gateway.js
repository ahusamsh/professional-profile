document.documentElement.classList.add('js');
document.getElementById('copy').addEventListener('click',async()=>{
  const prompt=document.getElementById('prompt'),status=document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(prompt.value);
    status.textContent='تم نسخ السؤال';
  } catch {
    prompt.focus();
    prompt.select();
    status.textContent='النص محدّد. اختر «نسخ» من قائمة الجهاز.';
  }
});
