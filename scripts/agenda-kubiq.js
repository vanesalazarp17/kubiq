(() => {
  // Configure a verified HTTPS booking host before external deployment.
  const publicBookingHost = '';
  const base = location.origin === 'http://127.0.0.1:8088' ? 'http://127.0.0.1:8787' : publicBookingHost;
  if (!base) return;
  for (const element of document.querySelectorAll('[data-booking]')) {
    const type = element.dataset.booking;
    if (['experiencia','informativa'].includes(type))element.href=base+'/agendar/'+type;
  }
  const gateway=document.querySelector('[data-booking-gateway]');
  if(gateway){
    const type=new URLSearchParams(location.search).get('tipo');
    if(['experiencia','informativa'].includes(type))location.replace(base+'/agendar/'+type);
  }
})();
