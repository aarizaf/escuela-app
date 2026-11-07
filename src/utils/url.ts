/** Solo se aceptan enlaces web; evita esquemas como javascript: o file:. */
export const isWebUrl = (value: string) => /^https?:\/\/[^\s/$.?#][^\s]*$/i.test(value.trim());

/** "https://www.sitio.edu.co/noticias/x" -> "sitio.edu.co" */
export const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0] ?? url;
