/** Hindi words people type or say in Latin letters. None of them is an English word. */
const HINGLISH =
  /\b(kya|kyu|kyun|kyon|hai|hain|nahi|nahin|mujhe|mera|meri|mere|tum|tumhara|aap|aapka|kaise|kaisa|kaun|kahan|kab|karo|karna|kar|raha|rahi|rahe|batao|bata|chahiye|accha|acha|theek|thik|haan|abhi|yaar|bhai|kitna|kitne|aur|mein|hoon|gaya|dikhao|chalao|kholo|bolo|suno|aaj|kal|mausam)\b/gi;

/** Is this sentence Hindi? One Hindi name in an English sentence doesn't make it Hindi. */
export function isHindi(text: string): boolean {
  const words = text.match(/[\p{L}\p{M}]+/gu) ?? [];
  const deva = words.filter((w) => /[\u0900-\u097f]/.test(w)).length;
  return deva > 0 && deva >= words.length / 3;
}

/** Common Spanish words (accent-insensitive where possible) to tell Spanish from English. */
const SPANISH =
  /\b(hola|gracias|por favor|qué|que|cómo|como|dónde|donde|cuándo|cuando|quién|quien|sí|si|bueno|buenos|días|tardes|noches|quiero|puedes|puedo|necesito|haz|hazme|dime|muéstrame|muestrame|abre|cierra|busca|pon|quita|sube|baja|volumen|hora|tiempo|clima|mañana|manana|hoy|ayer|ahora|correo|mensaje|llama|recuerda|olvida|recordatorio|alarma|avísame|avisame|una|uno|unos|los|las|del|esta|este|esto|eso|aquí|aqui|ahí|ahi|todo|nada|bien|más|mas|menos|muy|también|tambien|pero|porque|está|esta|están|estan|tengo|tienes|hacer|decir|ultron)\b/gi;

/** Is this sentence Spanish? A single Spanish name in an English sentence doesn't make it Spanish. */
export function isSpanish(text: string): boolean {
  const words = text.match(/[\p{L}\p{M}]+/gu) ?? [];
  if (!words.length) return false;
  const hits = text.match(SPANISH)?.length ?? 0;
  return (hits >= 2 && hits >= words.length / 4) || (hits >= 1 && words.length <= 3);
}

/** Added to the rules for one answer: the language of what was just said, so earlier talk in another one doesn't decide. */
export function replyIn(said: string, lang: string): string {
  if (lang.startsWith('es')) return ''; // Spanish chosen in Settings: the prompt already says so
  if (!/^en/.test(lang)) return ''; // Hindi and Portuguese are chosen in Settings
  const words = said.match(/[\p{L}\p{M}]+/gu) ?? [];
  if (!words.length) return '';
  const hinglish = said.match(HINGLISH)?.length ?? 0;
  if (isHindi(said) || (hinglish >= 2 && hinglish >= words.length / 4) || (hinglish === 1 && words.length <= 3))
    return ' The user just spoke Hindi: answer this in simple Hindi, in Devanagari script.';
  if (isSpanish(said)) return ' The user just spoke Spanish: answer this in Spanish.';
  if (words.some((w) => /[^\p{Script=Latin}\p{M}\u0900-\u097f]/u.test(w))) return ' Answer in the language of the user’s last message.';
  return ' The user just spoke English: answer this in English only, whatever language was used earlier.';
}
