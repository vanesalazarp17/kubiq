(() => {
  // Set the Apps Script /exec URL after verifying delivery and browser access.
  const endpoint = '';
  const localIntake = location.origin === 'http://127.0.0.1:8088' ? 'http://127.0.0.1:8787/api/interesados-web' : '';
  const labels = {
    representante: 'Representante',
    email: 'Correo de contacto',
    teléfono: 'Teléfono de contacto',
    contacto_whatsapp: 'Solicita contacto por WhatsApp',
    edad: 'Edad del estudiante',
    curso: 'Curso de interés',
    programa: 'Programa de interés',
    frecuencia: 'Frecuencia preferida',
    pais: 'País',
    dias: 'Días preferidos',
    franja: 'Franjas horarias',
    horario: 'Horario o disponibilidad',
    nombre: 'Persona de contacto',
    'correo institucional': 'Correo institucional',
    institución: 'Institución',
    cargo: 'Cargo',
    'ciudad y país': 'Ciudad y país',
    interés: 'Interés institucional',
    'niveles y edades': 'Niveles o edades',
    participantes: 'Número aproximado de participantes',
    periodo: 'Período estimado',
    mensaje: 'Mensaje',
  };

  document.querySelectorAll('form[data-email-subject]').forEach(form => {
    const button = form.querySelector('button[type="submit"]');
    if (localIntake && form.id === 'programEnrollForm') button.textContent = 'Solicitar matrícula';
    else if (endpoint || (localIntake && ['enrollForm','institutionForm'].includes(form.id))) button.textContent = 'Enviar solicitud';

    const prefix = form.elements.namedItem('prefijo');
    const phone = form.elements.namedItem('teléfono');
    const internationalPhone = () => {
      if (!prefix || !phone) return '';
      let digits = phone.value.trim().replace(/[\s().-]/g, '');
      if (digits.startsWith('00')) digits = '+' + digits.slice(2);
      if (!digits.startsWith('+') && prefix.value !== 'otro') {
        if (prefix.value === '+593' && /^09\d{8}$/.test(digits)) digits = digits.slice(1);
        if (prefix.value === '+593' && /^5939\d{8}$/.test(digits)) digits = '+' + digits;
        else digits = prefix.value + digits;
      }
      return /^\+[1-9]\d{6,14}$/.test(digits) && (prefix.value === 'otro' || digits.startsWith(prefix.value)) ? digits : '';
    };
    if (prefix && phone) {
      const clearError = () => phone.setCustomValidity('');
      phone.addEventListener('input', clearError);
      prefix.addEventListener('change', () => {
        clearError();
        phone.placeholder = prefix.value === 'otro' ? '+ código de país y número' : 'Número sin prefijo';
      });
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      if (prefix && phone) {
        const fullPhone = internationalPhone();
        if (!fullPhone) {
          phone.setCustomValidity('Selecciona el prefijo correcto e introduce un número de WhatsApp válido.');
          phone.reportValidity();
          return;
        }
        data.set('teléfono', fullPhone);
      }
      if (!data.has('consentimiento')) return;
      const status = form.querySelector('[data-email-status]');
      if (endpoint && !(localIntake && ['enrollForm','programEnrollForm','institutionForm'].includes(form.id))) {
        if (button.disabled) return;
        button.disabled = true;
        status.textContent = 'Enviando solicitud…';
        const privateFields = new Set(['representante', 'teléfono', 'nombre']);
        const fields = Object.fromEntries(Object.keys(labels)
          .filter(key => !privateFields.has(key))
          .map(key => [key, data.getAll(key).map(value => String(value).trim()).filter(Boolean).join(', ')]));
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {'Content-Type': 'text/plain;charset=UTF-8'},
            body: JSON.stringify({form: form.id, consent: true, bot: data.get('_website'), fields}),
            signal: AbortSignal.timeout(20000),
          });
          const answer = await response.json();
          if (!response.ok || !answer.ok || !answer.requestId) throw new Error('Solicitud no confirmada');
          status.textContent = `Tu solicitud se envió para revisión. Guarda la referencia ${answer.requestId}.`;
          form.reset();
        } catch {
          status.textContent = 'No pudimos confirmar el envío. Escribe a kubiqacademy@gmail.com para consultar antes de reenviar.';
        } finally {
          button.disabled = false;
        }
        return;
      }

      if (localIntake && ['enrollForm','programEnrollForm','institutionForm'].includes(form.id)) {
        if (button.disabled) return;
        button.disabled = true;
        status.textContent = 'Registrando solicitud…';
        const fields = Object.fromEntries(Object.keys(labels).map(key => [key, data.getAll(key).map(value => String(value).trim()).filter(Boolean).join(', ')]));
        try {
          const response = await fetch(localIntake, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form:form.id,consent:true,bot:data.get('_website'),fields}),signal:AbortSignal.timeout(10000)});
          const answer = await response.json();
          if (!response.ok || !answer.ok) throw new Error('No confirmado');
          status.textContent = '¡Gracias! Tu solicitud ha sido registrada. El equipo KUBIQ se pondrá en contacto contigo.';
          form.reset();
        } catch {
          status.textContent = 'No pudimos registrar la solicitud. Intenta de nuevo.';
          return;
        } finally { button.disabled = false; }
        return;
      }

      status.textContent = 'El envío de solicitudes aún no está disponible. Contacta directamente a kubiqacademy@gmail.com.';
      return;

    });
  });
})();
