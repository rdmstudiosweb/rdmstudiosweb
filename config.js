/*
  DATOS DEL ESTUDIO: el único archivo que hay que rellenar.
  Lo que quede vacío ('') aparece en la web como «pendiente», nunca con un dato inventado.
*/
window.RDM_CONFIG = {
  // Correo público del estudio. También está escrito en el pie de index.html
  correo: 'contact.rdmstudios@gmail.com',

  formulario: {
    // Dirección que recibe los mensajes por POST y responde con un código 2xx si los acepta.
    // Sirve un servicio de formularios (Formspree, Web3Forms, Basin...) o un servidor propio.
    // Mientras esté vacía, el formulario abre el correo del visitante con el mensaje ya escrito.
    destino: '',
    // Campos que pida el servicio. Ejemplo para Web3Forms: { access_key: 'la-clave' }
    camposExtra: {}
  },

  // Titular de la web, para la página de privacidad y aviso legal.
  titular: { nombre: '', nif: '', direccion: '' }
};
