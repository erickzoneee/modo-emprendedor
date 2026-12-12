/* ==========================================================================
   js/data/mision-voces.js — lo que dice cada vecino en la misión real, con
   su propia voz. Datos puros. Dueño: P3 (docs/plan-interfaz.md, 3.3).

   { 'm1-01': { quien, entrada, campos: { <key del campo>: '…' } }, … }
   · quien: el vecino que presenta la lección de esa misión (intro.con).
   · entrada: lo que dice al abrir la misión. Los retos reales no tienen
     vecino: ahí habla Chispa con la frase del reto (js/screens/mission.js).
   · campos: la pregunta de cada paso. Si un campo no tiene línea (o la
     personalización trajo otro key), pregunta Chispa: «Cuéntame: {label}».
   Reglas de voz (las revisa tools/check-voces-mision.js): Mau escribe en
   minúsculas y sin acentos; Don Ramiro trata de usted; nadie regaña ni
   supone el género de quien juega; cada línea usa la muletilla del vecino
   como mucho una vez.
   ========================================================================== */
window.MISION_VOCES = {
  'm1-01': {
    quien: 'beto',
    entrada: '¿Qué crees? Mi panadería empezó oyendo las quejas de la fila. Hoy te toca a ti: anota tres, con las palabras de quien las dijo.',
    campos: {
      q1: 'La primera queja que oigas, apúntala tal cual te la dijeron. Sin arreglarla.',
      q2: 'Otra más. Puede ser en la tienda, en el camión o en tu casa: donde hay gente, hay quejas.',
      q3: 'La tercera y ya. Si alguna se repite, mejor: eso quiere decir que duele de verdad.'
    }
  },
  'm1-02': {
    quien: 'mau',
    entrada: 'ok modo detective. 5 problemas que veas hoy y a cada uno ponle si es de tiempo, de dinero o de incomodidad',
    campos: {
      lista: 'uno por linea porfa. y al lado su tipo: tiempo, dinero o incomodidad',
      top: 'y de esos cual duele mas? dime por que, si no no me la creo jaja'
    }
  },
  'm1-03': {
    quien: 'vale',
    entrada: 'Literal, ya tienes más de lo que crees. Vamos a hacer la lista honesta: lo que sabes, lo que tienes y a quién conoces.',
    campos: {
      habilidades: '¿Qué te sale fácil que a otros les cuesta? Eso cuenta, aunque te parezca poquito.',
      activos: 'Herramientas, máquinas, un rincón libre… lo que ya está en tu casa también es capital.',
      acceso: '¿A qué grupos o personas puedes llegar hoy mismo? Un grupo de chat cuenta muchísimo.'
    }
  },
  'm1-04': {
    quien: 'mau',
    entrada: 'ok, a quien le vas a vender primero? no me digas que a todos jaja. vamos paso a paso',
    campos: {
      grupo: 'quien te compraria primero? un grupo con nombre, no todos',
      necesidad: 'y que les falta o les cuesta? dilo como lo dirian ellos',
      donde: 'donde se juntan de verdad? yo en el grupo de la colonia, ahi todos preguntan info?',
      pago: 'cuanto pagan hoy por algo parecido? con un numero basta'
    }
  },
  'm1-05': {
    quien: 'beto',
    entrada: '¿Qué crees? Mis primeras cuentas las hice en una servilleta. Números aproximados: vale más eso que nada.',
    campos: {
      alcance: '¿A cuántas personas puedes llegar? Vecinos, contactos, el grupo de la colonia: cuéntalas por encima.',
      conv: 'De cada cien, ¿cuántas crees que te comprarían? Pon solo el número.',
      freq: '¿Cuántas veces al año te compraría cada quien? En conchas son casi diario; lo tuyo quizá menos.',
      ticket: '¿Y cuánto deja cada compra, más o menos? En pesos, sin el signo.'
    }
  },
  'm1-06': {
    quien: 'lupe',
    entrada: 'Ay, corazón, aquí todo el mundo vende algo. Vamos a ver a tres que vendan lo mismo que tú y qué se les está pasando.',
    campos: {
      c1: 'El primero: ¿qué promete y cuánto cobra? Apúntalo como lo dice su letrero.',
      c2: 'Otro más. Fíjate en lo que cobra y en lo que tarda.',
      c3: 'Y el tercero. Si no lo conoces, pregunta como si fueras a comprar.',
      hueco: '¿Qué no está dando nadie? Eso que la gente pide y se queda con las ganas.',
      diferencia: 'Ahora lo tuyo, en una frase que yo pueda comprobar. Sin «calidad», que eso lo dicen todos.'
    }
  },
  'm1-07': {
    quien: 'vale',
    entrada: 'Me muero, ya llegaste a tu idea en una frase. Va hasta arriba de tu expediente: escríbela como si la defendieras mañana.',
    campos: {
      idea: 'Quién te paga, cuánto, por qué y cómo vas a saber que funciona. Todo en una frase.',
      riesgo: '¿Qué parte te da más miedo que falle? Decirla no la hace más frágil: la hace visible.'
    }
  }
};
