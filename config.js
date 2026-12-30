/*
  DATOS DEL ESTUDIO: el único archivo que hay que rellenar.
  Lo que quede vacío ('') aparece en la web como «pendiente», nunca con un dato inventado.
*/
window.RDM_CONFIG = {
  // Correo público del estudio. También está escrito en el pie de index.html
  correo: 'contact.rdmstudios@gmail.com',

  formulario: {
    // FormSubmit (gratis, sin cuenta ni claves) reenvía cada mensaje a este correo.
    // La primera vez manda un correo de activación: hay que pulsar su enlace para empezar a recibir.
    // Si se deja vacía, el formulario abre el correo del visitante con el mensaje ya escrito.
    destino: 'https://formsubmit.co/ajax/contact.rdmstudios@gmail.com',
    // Opciones de FormSubmit: formato del correo y web a la que pertenece el formulario
    camposExtra: { _template: 'table', _url: 'https://rdmstudios.es/' },
    // Contra el spam. Si el mensaje lleva una de estas expresiones, no se envía y se avisa a quien escribe
    bloqueadas: ['viagra', 'cialis', 'casino online', 'online casino', 'payday loan', 'crypto investment', 'bitcoin investment', 'guest post', 'buy backlinks', 'seo services', 'buy followers', 'adult dating'],
    // Mensajes que se pueden enviar por hora desde un mismo navegador
    maximoPorHora: 3
  }
};
